# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A private markets API for Titanbay Investments built with Express, TypeScript, Drizzle ORM, and PostgreSQL. This API manages funds, investors, and investments for private market operations.

**Key Technologies:**
- Express.js with `express-zod-api` for type-safe routing and validation
- Drizzle ORM for database operations
- PostgreSQL for data persistence
- Vitest for testing
- Docker & Docker Compose for containerized development

## TypeScript Configuration

The project uses strict TypeScript settings with:
- **Module system**: NodeNext (ESM modules)
- **Target**: ESNext
- **Root/Output**: `src/` → `dist/`
- **Strict mode enabled** with additional strictness:
  - `noUncheckedIndexedAccess`: true (array access returns `T | undefined`)
  - `exactOptionalPropertyTypes`: true (optional properties cannot be explicitly set to `undefined`)
  - `noImplicitReturns`: true
  - `noImplicitOverride`: true
  - `noUnusedLocals`: true
  - `noUnusedParameters`: true
- **Module detection**: Forced (all files treated as modules)
- **Source maps and declarations** enabled

### Important TypeScript Behaviors

When writing code, remember:
1. Array/object index access always returns `T | undefined` - always check for undefined
2. Optional properties with `?:` cannot be set to `undefined` explicitly
3. All files are treated as modules - use `export {}` if needed to avoid global scope
4. Use `verbatimModuleSyntax` - import/export types must use `import type`/`export type`
5. All imports must include `.js` extension (even for `.ts` files) due to NodeNext module resolution

## Development Commands

```bash
# Development
npm run dev              # Start dev server with hot-reload (tsx watch)
npm run build           # Compile TypeScript to dist/
npm start               # Run compiled production build

# Testing
npm test                # Run tests in watch mode
npm run test:run        # Run migrations and tests once

# Database
npm run migrate         # Run migrations
npm run migrate:generate # Generate migration files

# Docker
npm run docker:up            # Start PostgreSQL only
docker-compose --profile local up  # Start PostgreSQL + API in Docker
npm run docker:down          # Stop containers
npm run docker:build         # Rebuild containers
npm run docker:logs          # View logs
```

## Project Structure

```
src/
├── config.ts              # Environment config (port, nodeEnv, DATABASE_URL)
├── index.ts               # Entry point - creates express-zod-api server
├── routing.ts             # API route definitions
├── result-handler.ts      # Custom result handler for express-zod-api
├── db/
│   ├── index.ts          # Database connection and client
│   └── schema.ts         # Drizzle schema definitions + Zod schemas
├── endpoints/
│   ├── funds.ts          # Fund endpoints (list, create, update, get by id)
│   ├── investors.ts      # Investor endpoints (list, create)
│   └── investments.ts    # Investment endpoints (list by fund, create)
└── tests/
    ├── setup.ts          # Test setup and database initialization
    ├── helpers/
    │   ├── fixtures.ts   # Test data fixtures
    │   └── test-client.ts # Supertest-based API client for tests
    ├── funds.test.ts
    ├── investors.test.ts
    └── investments.test.ts
```

## Architecture

### express-zod-api Framework

This project uses `express-zod-api` which provides:
- Type-safe endpoint definitions with Zod schemas
- Automatic request/response validation
- Built-in error handling
- OpenAPI/Swagger generation capabilities

Endpoints are defined in `src/endpoints/` and registered in `src/routing.ts`.

**API Documentation:**
- Interactive Swagger UI is available at `/docs`
- OpenAPI 3.1 specification is served at `/openapi.json`
- Documentation is automatically generated from endpoint definitions using the `Documentation` class
- The documentation is configured in `src/index.ts` using the `beforeRouting` option

### Database Schema

**Tables:**
- `funds` - Investment funds (name, vintage_year, target_size_usd, status)
- `investors` - Investors (name, investor_type, email)
- `investments` - Investment commitments (investor_id, fund_id, amount_usd, investment_date)

All tables use UUID primary keys and include `created_at` timestamps. Foreign keys cascade on delete.

**Enums:**
- `fund_status`: "Fundraising" | "Investing" | "Closed"
- `investor_type`: "Individual" | "Institution" | "Family Office"

Zod schemas are auto-generated from Drizzle schema using `drizzle-zod`.

### Testing

- Uses Vitest with single shared database
- Tests run sequentially (`fileParallelism: false`) to avoid race conditions
- Test setup clears and reinitializes database before each test suite
- Test client (`test-client.ts`) provides typed API methods
- Test files are excluded from production builds (see `tsconfig.json` exclude)

## Environment Variables

Required in `.env`:
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/titanbay_investments

# For Docker Compose
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=titanbay_investments
```

**Docker Note**: When running in Docker, the docker-compose.yml overrides `DATABASE_URL` to use `postgres` as the hostname instead of `localhost` for container-to-container communication.

## Common Patterns

### Adding a New Endpoint

1. Define endpoint in `src/endpoints/[resource].ts` using `createEndpoint()`
2. Add route in `src/routing.ts`
3. Use Drizzle schema Zod types from `src/db/schema.ts`
4. Write tests in `src/tests/[resource].test.ts`

### Database Queries

Use Drizzle ORM methods:
```typescript
import { db } from './db/index.js';
import { funds } from './db/schema.js';

// Select
const allFunds = await db.select().from(funds);

// Insert
const [newFund] = await db.insert(funds).values(data).returning();

// Update
const [updated] = await db.update(funds).set(data).where(eq(funds.id, id)).returning();
```

### Type Safety

- Database types are inferred from Drizzle schema
- API validation uses Zod schemas from `drizzle-zod`
- express-zod-api ensures type safety from request to response
