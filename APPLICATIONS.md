# Application guide

Each application keeps its own dependency manifest and configuration. Mobile and shared packages inside an application belong to that application.

| Directory | Application |
| --- | --- |
| `apps/version-01` | Spatial intelligence website |
| `apps/version-02` | Interactive React website, version 10 |
| `apps/version-03` | Website revision dated 2026-12-14 |
| `apps/version-04` | Interactive React website, version 9 |

## Local setup

1. Enter the application directory.
2. Review `package.json` and install dependencies using its lockfile.
3. Copy `.env.example` to an untracked local environment file when provided, then configure your own services.
4. Run the listed development command, then validate a production build.

No production database, account session, or credentials are included. A browser build does not verify a live backend.
