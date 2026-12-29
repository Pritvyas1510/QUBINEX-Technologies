# QUBINEX Technologies

A responsive full-stack company website combining React, TypeScript, Redux Toolkit,
Tailwind CSS and Express. MongoDB provides persistent business data; Cloudinary stores
media. The same MVC API serves the local Node application and Cloudflare Worker deployment.

## Local development

Use Node.js 22.19+ (or Node 24 LTS) and npm. This project includes an npm lockfile.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Consult the private configuration guide included with the
project before enabling email, uploads and verification. Do not commit environment
files, provider credentials, or the private configuration guide to a public repository.

## Verification and build

```bash
npm run lint
npm test
npm run build
npm run worker:check
```

The automated API tests use an isolated in-memory test database and simulated
providers. They never send real email, create production records or use live credentials.

## Project structure

- `src/` — React website, components, state, and client API layer.
- `server/` — MVC backend, services, models, and middleware.
- `server.ts` — Node development / production entry point.
- `worker.ts` — Cloudflare Worker entry point.
- `tests/` — API regression tests.

## Deployment

Build and deploy with Wrangler after setting your private environment configuration.
See the private configuration guide for setup and verification instructions.
