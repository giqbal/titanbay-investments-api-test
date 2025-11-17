# Titanbay Investments API

A private markets API built with Express, TypeScript, Drizzle ORM, and PostgreSQL. This API manages funds, investors, and investments for private market operations.

## Features

- **TypeScript** with strict type checking
- **express-zod-api** for type-safe routing and validation
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** database
- **Docker & Docker Compose** for containerized deployment
- **Vitest** for unit and integration testing
- **ESM modules** for modern JavaScript
- **Interactive API Documentation** with Swagger UI

## Prerequisites

- Node.js 20+
- Docker and Docker Compose
- npm or yarn

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

Copy the example environment file:

```bash
cp .env.example .env
```

### 3. Start with Docker Compose

Start PostgreSQL for local development:

```bash
npm run docker:up
```

This will start PostgreSQL on port 5432.

Or, to run both PostgreSQL and the API in Docker:

```bash
docker-compose --profile local up
```

### 4. Run Migrations

Generate and run database migrations:

```bash
npm run migrate
```

Or separately:

```bash
npm run migrate:generate  # Generate migration files
npm run migrate           # Run migrations
```

### 5. Access the API

The API will be available at `http://localhost:3000`

### 6. Explore API Documentation

Interactive Swagger UI documentation is available at `http://localhost:3000/docs`

The raw OpenAPI specification can be accessed at `http://localhost:3000/openapi.json`

## API Endpoints

### Funds

- `GET /funds` - List all funds
- `POST /funds` - Create a new fund
- `PUT /funds` - Update an existing fund (requires `id` in body)
- `GET /funds/:id` - Get a specific fund by ID

### Investors

- `GET /investors` - List all investors
- `POST /investors` - Create a new investor

### Investments

- `GET /funds/:fund_id/investments` - List all investments for a fund
- `POST /funds/:fund_id/investments` - Create a new investment for a fund

### Documentation

- `GET /docs` - Interactive Swagger UI documentation
- `GET /openapi.json` - OpenAPI 3.1 specification (JSON format)

## Development

### Running Locally (without Docker)

1. Start PostgreSQL locally or via Docker:

```bash
docker run -d \
  -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=titanbay_investments \
  postgres:16-alpine
```

2. Update `.env` with your database connection:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/titanbay_investments
```

3. Run migrations:

```bash
npm run migrate
```

4. Start the development server:

```bash
npm run dev
```

### Building for Production

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist` folder.

### Running in Production

```bash
npm start
```

## Testing

### Run Tests in Watch Mode

```bash
npm test
```

### Run Tests Once

```bash
npm run test:run
```

This will push migrations to the database and run all tests once.

### Test Database

Tests use the same PostgreSQL database as development. The database is automatically cleared and reinitialized before each test suite runs to ensure test isolation.

## Docker Commands

```bash
npm run docker:up                    # Start PostgreSQL only
docker-compose --profile local up    # Start PostgreSQL + API in Docker
docker-compose --profile local up -d # Start in detached mode
npm run docker:down                  # Stop all containers
npm run docker:build                 # Rebuild containers
npm run docker:logs                  # View container logs
```

### Docker Profiles

The docker-compose.yml uses profiles to control which services start:

- **No profile** (default): Only PostgreSQL starts - ideal for local development where you run the API with `npm run dev`
- **`local` profile**: Both PostgreSQL and API start in Docker - ideal for testing the full containerized setup

## Project Structure

```
.
├── src/
│   ├── config.ts           # Environment configuration
│   ├── index.ts            # Entry point - express-zod-api server
│   ├── routing.ts          # API route definitions
│   ├── result-handler.ts   # Custom result handler
│   ├── db/
│   │   ├── schema.ts       # Drizzle schema + Zod schemas
│   │   └── index.ts        # Database connection
│   ├── endpoints/
│   │   ├── funds.ts        # Funds endpoints
│   │   ├── investors.ts    # Investors endpoints
│   │   └── investments.ts  # Investments endpoints
│   └── tests/
│       ├── setup.ts        # Test setup and database initialization
│       ├── helpers/
│       │   ├── fixtures.ts # Test data fixtures
│       │   └── test-client.ts # Typed API test client
│       ├── funds.test.ts
│       ├── investors.test.ts
│       └── investments.test.ts
├── drizzle/                # Generated migrations
├── docker-compose.yml      # Docker Compose configuration
├── Dockerfile              # Docker image
└── drizzle.config.ts       # Drizzle configuration
```

## Data Models

### Fund

- `id` (UUID) - Primary key
- `name` (string) - Fund name
- `vintage_year` (integer) - Vintage year
- `target_size_usd` (decimal) - Target fund size in USD
- `status` (enum) - Fundraising | Investing | Closed
- `created_at` (timestamp)

### Investor

- `id` (UUID) - Primary key
- `name` (string) - Investor name
- `investor_type` (enum) - Individual | Institution | Family Office
- `email` (string, unique) - Email address
- `created_at` (timestamp)

### Investment

- `id` (UUID) - Primary key
- `investor_id` (UUID) - Foreign key to investors (cascade on delete)
- `fund_id` (UUID) - Foreign key to funds (cascade on delete)
- `amount_usd` (decimal) - Investment amount in USD
- `investment_date` (date) - Date of investment
- `created_at` (timestamp)

## Environment Variables

Required in `.env`:

```bash
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/titanbay_investments
```

For Docker Compose, these are also used:

```bash
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=titanbay_investments
```

**Note**: When running the API in Docker (with `--profile local`), the `DATABASE_URL` is automatically overridden to use `postgres` as the hostname instead of `localhost` for container-to-container communication.

## TypeScript Configuration

The project uses strict TypeScript settings:
- `noUncheckedIndexedAccess` - Array access returns `T | undefined`
- `exactOptionalPropertyTypes` - Optional properties cannot be explicitly `undefined`
- `verbatimModuleSyntax` - Use `import type` for type imports
- `strict` - All strict mode options enabled
- Module system: NodeNext (ESM with `.js` extensions required)

## License

ISC
