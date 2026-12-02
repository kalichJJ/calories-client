# Calories Client

Frontend-only pnpm/Turborepo monorepo for the Calorie Tracker. Backend remains a separate service; `openapi.json` is the integration contract.

## Development

```bash
corepack enable
pnpm install
pnpm dev
```

Host runs on `3000`, Diary on `3001`, Catalog on `3002`, and Profile on `3003`. Copy `.env.example` to `.env` to override API and remote URLs.

Useful commands: `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm contracts:generate`.

## Architecture

The host owns authentication, top-level routing, providers, navigation and remote boundaries. Each remote owns its domain read-only screen. Shared API types are generated from `openapi.json`; do not edit generated contracts by hand.
