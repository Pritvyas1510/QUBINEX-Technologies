export class WorkerDatabaseUnavailable extends Error {
  readonly originalError?: unknown;

  constructor(originalError?: unknown) {
    super('Database temporarily unavailable');
    this.name = 'WorkerDatabaseUnavailable';
    this.originalError = originalError;
  }
}

const transientNames = new Set([
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoServerSelectionError',
  'MongooseServerSelectionError',
  'MongoNotConnectedError',
  'MongoTopologyClosedError',
  'MongoPoolClearedError',
  'MongoWaitQueueTimeoutError',
]);

const transientCodes = new Set([
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'EAI_AGAIN',
  'ENETUNREACH',
]);

const safeNames = new Set([
  ...transientNames,
  'WorkerDatabaseUnavailable',
  'MongoParseError',
  'MongoServerError',
  'MongoInvalidArgumentError',
  'TypeError',
  'Error',
]);

export function safeErrorDetails(
  error: unknown
): {
  errorName: string;
  errorCode?: string | number;
} {
  const value =
    error instanceof WorkerDatabaseUnavailable &&
    error.originalError
      ? error.originalError
      : error;

  const candidate = value as {
    name?: unknown;
    code?: unknown;
  } | null;

  const name =
    typeof candidate?.name === 'string' &&
    safeNames.has(candidate.name)
      ? candidate.name
      : 'UnknownError';

  const code = candidate?.code;

  return {
    errorName: name,
    ...(typeof code === 'number' &&
    Number.isSafeInteger(code)
      ? { errorCode: code }
      : typeof code === 'string' &&
          transientCodes.has(code)
        ? { errorCode: code }
        : {}),
  };
}

export function isDatabaseUnavailable(
  error: unknown
): boolean {
  if (error instanceof WorkerDatabaseUnavailable) {
    return true;
  }

  const details = safeErrorDetails(error);

  return (
    transientNames.has(details.errorName) ||
    (
      typeof details.errorCode === 'string' &&
      transientCodes.has(details.errorCode)
    )
  );
}

interface RequestConnection {
  asPromise(): Promise<unknown>;
  destroy(): Promise<unknown>;
}

export async function withRequestConnection<
  C extends RequestConnection,
  T
>(
  create: () => C,
  run: (connection: C) => Promise<T>,
  pause: () => Promise<void> = () =>
    new Promise(resolve => setTimeout(resolve, 150)),
  now: () => number = Date.now
): Promise<T> {
  const startedAt = now();

  for (let attempt = 1; attempt <= 2; attempt++) {
    let connection: C | undefined;

    try {
      connection = create();
      await connection.asPromise();
    } catch (error) {
      if (connection) {
        await connection.destroy().catch(() => {});
      }

      // Retry only an early transient connection failure.
      const retry =
        attempt === 1 &&
        now() - startedAt < 2000 &&
        isDatabaseUnavailable(error);

      console.warn(
        '[QUBINEX database] Connection failed',
        {
          attempt,
          retry,
          elapsedMs: now() - startedAt,
          ...safeErrorDetails(error),
        }
      );

      if (retry) {
        await pause();
        continue;
      }

      throw new WorkerDatabaseUnavailable(error);
    }

    try {
      return await run(connection);
    } finally {
      await connection.destroy().catch(error => {
        console.warn(
          '[QUBINEX database] Connection cleanup failed',
          safeErrorDetails(error)
        );
      });
    }
  }

  throw new WorkerDatabaseUnavailable();
}