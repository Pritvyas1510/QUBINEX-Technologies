import mongoose from 'mongoose';
import { AsyncLocalStorage } from 'node:async_hooks';

import {
  withRequestConnection,
  WorkerDatabaseUnavailable,
} from './workerDatabaseLifecycle.ts';

let mongoConnected = false;
let listenersAttached = false;
let connectInFlight: Promise<boolean> | null = null;
let lastMongoIssue = '';

const requestDatabase =
  new AsyncLocalStorage<mongoose.Connection>();

let workerDatabaseMode = false;

export function isWorkerRuntime(): boolean {
  return workerDatabaseMode;
}

export function enableWorkerDatabaseMode(): void {
  workerDatabaseMode = true;
}

// Cloudflare Worker database connection
export async function withWorkerDatabase<T>(
  uri: string,
  callback: () => Promise<T>
): Promise<T> {
  return withRequestConnection(
    () =>
      mongoose.createConnection(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        maxPoolSize: 5,
        minPoolSize: 0,
        bufferCommands: false,
        autoIndex: false,
        autoCreate: false,
      }),

    connection =>
      requestDatabase.run(connection, callback)
  );
}

// Resolve model from the current database context
export function getScopedModel<
  T extends mongoose.Model<any>
>(model: T): T {
  const connection = requestDatabase.getStore();

  if (!connection) {
    if (workerDatabaseMode) {
      throw new Error(
        'Missing Worker database context'
      );
    }

    return model;
  }

  return (
    connection.models[model.modelName] ||
    connection.model(
      model.modelName,
      model.schema,
      model.collection.name
    )
  ) as T;
}

// Safe MongoDB error information
function summarizeMongoError(
  err: unknown
): string {
  const raw =
    err instanceof Error
      ? err.message
      : String(err);

  if (
    /whitelist|could not connect to any servers|econnrefused|etimedout/i.test(
      raw
    )
  ) {
    return 'Atlas cluster unreachable. Verify Atlas Network Access permits your deployment and the cluster is not paused.';
  }

  if (
    /auth|bad auth|authentication failed/i.test(raw)
  ) {
    return 'MongoDB authentication failed. Double-check the database username and password in MONGODB_URI.';
  }

  if (/querytxt|enotfound|srv/i.test(raw)) {
    return 'Could not resolve the MongoDB host. Double-check the connection string format in MONGODB_URI.';
  }

  return 'Could not connect to MongoDB Atlas. Check MONGODB_URI and Atlas Network Access settings.';
}

function attachConnectionListeners(): void {
  if (listenersAttached) return;

  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    mongoConnected = true;
    lastMongoIssue = '';
  });

  mongoose.connection.on('disconnected', () => {
    mongoConnected = false;
  });
}

// Local Node.js database connection
export async function connectDatabase(): Promise<boolean> {
  if (connectInFlight) {
    return connectInFlight;
  }

  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    mongoConnected = false;
    lastMongoIssue = '';
    return false;
  }

  if (workerDatabaseMode) {
    return isMongoConnected();
  }

  attachConnectionListeners();

  connectInFlight = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        family: 4,
      });

      mongoConnected = true;
      lastMongoIssue = '';

      return true;
    } catch (err) {
      mongoConnected = false;
      lastMongoIssue = summarizeMongoError(err);

      console.warn(
        `MongoDB unavailable (${lastMongoIssue}) Using in-memory store for now.`
      );

      return false;
    } finally {
      connectInFlight = null;
    }
  })();

  return connectInFlight;
}

export function getDatabaseIssue(): string {
  return lastMongoIssue;
}

export function isMongoConnected(): boolean {
  const connection = requestDatabase.getStore();

  if (workerDatabaseMode) {
    if (!connection) {
      throw new Error(
        'Missing Worker database context'
      );
    }

    // Prevent temporary memory-store fallback
    // when MongoDB disconnects in production.
    if (connection.readyState !== 1) {
      throw new WorkerDatabaseUnavailable();
    }

    return true;
  }

  return (
    mongoConnected &&
    mongoose.connection.readyState === 1
  );
}

export function isValidObjectId(
  id: string
): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}