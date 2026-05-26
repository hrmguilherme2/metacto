# metacto-app

NYC taxi ontology dashboard built on the gsoftware OSDK. This directory holds source code AND a pre-built deploy artifact for Vercel.

## Layout

```
metacto/app/
├── src/                    source — React + TypeScript, edits live here
├── api/auth-token.ts       Vercel serverless function: OAuth client_credentials broker
├── build/site/             pre-built static SPA (commit this for Vercel to serve)
├── public/                 static assets bundled into the build
├── scripts/                ontology lifecycle scripts (deploy, purge, codegen)
├── playwright/             end-to-end tests
├── postman/                API collection
├── ontology.json           ontology schema snapshot used by codegen
├── vite.config.mts         dev server config (includes local token-broker middleware)
├── tsconfig.json
├── package.json
├── vercel.json             rewrites + serverless function routing
├── .env.local              local secrets (gitignored)
├── .env.local.sample       env template
├── .gitignore
└── .vercelignore           tells Vercel to ship only build/site + api/
```

## Local development

This app uses `workspace:~` to consume `@gsoftware/*` packages from the gsoftware/osdk-ts monorepo. To install deps:

**Option A — develop inside the monorepo (recommended).** Edit source here, sync to `gsoftware/osdk-ts/packages/e2e.sandbox.nyctaxi/src/`, run `pnpm install` and `pnpm dev` from the monorepo.

**Option B — sibling workspace.** Add `metacto/app` as a workspace entry in `gsoftware/osdk-ts/pnpm-workspace.yaml` (via relative path `../../metacto/app`), then `pnpm install` from the osdk-ts root.

Either way, the dev server runs at `http://localhost:5176`. `vite.config.mts` includes a token-broker middleware that mirrors `api/auth-token.ts` so local behaviour matches Vercel production.

Required env in `.env.local`:

| Name                          | Purpose                              |
|-------------------------------|--------------------------------------|
| `GSOFTWARE_STACK_URL`         | Gateway base URL                     |
| `GSOFTWARE_OSDK_CLIENT_ID`    | OAuth confidential client_id         |
| `GSOFTWARE_OSDK_CLIENT_SECRET`| OAuth confidential client_secret     |
| `GSOFTWARE_ONTOLOGY_RID`      | Ontology RID                         |
| `VITE_GSOFTWARE_WORKSPACE_ID` | Workspace ID (browser-visible)       |

## Building for Vercel

```bash
pnpm build
git add build/site
git commit -m "rebuild"
git push   # Vercel auto-deploys
```

The build output lives in `build/site/` and is **committed to git** — Vercel does not run its own build (no workspace:~ resolution needed on the edge). `.vercelignore` keeps source + tooling out of the deploy.

## Required Vercel environment variables

Set in **Settings → Environment Variables** for Production + Preview:

| Name                          | Example                                | Used by                |
|-------------------------------|----------------------------------------|------------------------|
| `GSOFTWARE_STACK_URL`         | `https://gatewayapi.a.pinggy.link`     | `api/auth-token.ts`    |
| `GSOFTWARE_OSDK_CLIENT_ID`    | `994f1fa9-fd90-481e-b1b3-82eeb21f0168` | `api/auth-token.ts`    |
| `GSOFTWARE_OSDK_CLIENT_SECRET`| (32-byte secret)                       | `api/auth-token.ts`    |
| `GSOFTWARE_OAUTH_SCOPES`      | `api:use-ontologies-read` (optional)   | `api/auth-token.ts`    |

The secret never reaches the browser — only the serverless function reads it from `process.env`.

## How the request flow works

```
Browser (Vercel domain or localhost:5176)
   │
   ├──> POST /api/auth-token  ────►  serverless function / Vite middleware
   │                                   │   (holds client_secret server-side)
   │                                   └──►  POST {gateway}/multipass/api/oauth2/token
   │                                          (grant=client_credentials)
   │
   └──> /api/automation/v1/*, /multipass/*, /graphql, /ontology-metadata/*, ...
                                  │
                                  └──► Vercel rewrite / Vite proxy ──►  {gateway}/<same path>
                                          (browser's Authorization header forwarded)
```

Token caching: `src/foundryClient.ts` caches the access token in memory and refreshes when it's within 30 s of expiry. The broker is only hit once per ~58 minutes per browser tab.

## OAuth client identity

The deployed app uses workspace `1055` via the existing OAuth confidential client (`994f1fa9-fd90-481e-b1b3-82eeb21f0168`). The client_credentials grant authenticates the application as a whole — there is no per-user identity. If you need real user login, switch to PKCE with `createPublicOauthClient` (requires the identity service to register redirect URIs and bind authenticated subjects, which is a future task).
