# TalkTime

Mobile shop operations, billing and notifications. Check the assigned issue and the current implementation with your mentor before changing behavior.

**First contribution** · [Onboarding](docs/intern-onboarding.md) · [Setup](docs/getting-started.md) · [Architecture](docs/architecture.md) · [Testing](docs/testing.md)

**Working agreements** · [Contributing](CONTRIBUTING.md) · [Code](CODING-STANDARD.md) · [Git](GIT-STANDARD.md) · [Agents](AGENTS.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Rights](docs/rights.md)

## Local development

The Expo client calls the API through shared service modules. The Bun TypeScript API validates requests, authorizes access and uses Prisma with PostgreSQL. Workers handle notifications, exports and messaging outside request processing. Keep retries idempotent, preserve correlation IDs and avoid direct screen-to-network calls.

Install Node.js 24 and npm plus Bun 1.3.6. Start with [environment setup](docs/getting-started.md) before running the app. From the repository root:

```sh
npm ci
bun install --cwd backend --frozen-lockfile
npm ci --prefix frontend
bun run --cwd backend prisma:generate
# Separate terminals
bun run --cwd backend dev
npm --prefix frontend run start
```

Use `npm run check:push` for fast checks and `npm run verify` for the [full suite](docs/testing.md). Reviewers should read the [maintainer guide](docs/maintainer-guide.md).
