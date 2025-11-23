# Collectible Art Backend

This backend powers a modular system for digital/physical collectible cards organized by:
- **Catalog** (definitions of lots, series, tiers, and card blueprints)
- **Inventory** (card instances owned by users)
- **Orders** (official store and tier-based purchases)
- **Unlocks** (monthly and annual artwork unlocks based on collection progress)

The backend is built with:
- Node.js + TypeScript
- Express
- In-memory repositories (replaceable with a real database later)

---

## ✅ Features

- REST API organized by modules
- Clean architecture:
  - Types
  - Repository (data access)
  - Service (business logic)
  - Controller (HTTP handlers)
  - Routes (Express integration)
- Fully typed with TypeScript
- Designed for easy future migration to a real database

---

## ✅ Requirements

- Node.js (LTS)
- npm or yarn
- A `.env` file (based on `.env.example`)

---

## ✅ Installation

Open a terminal and run:

```powershell
cd C:\Card\project-root
npm install
```

### Development

Start the server in development mode (hot reload):

```powershell
npm run dev
```

This runs `nodemon` + `ts-node` and restarts on changes under `src/`.

### Build & Run (production)

Compile TypeScript to `dist/` and run the compiled server:

```powershell
npm run build
npm run start
```

---

## Environment

Copy the example file and customize values:

```powershell
copy .env.example .env
```

Relevant variables:
- `PORT` — HTTP port (default: `3000`)
- `NODE_ENV` — `development` | `production`

Do not commit real secrets to source control.

---

## Project Layout (important files)

- `src/` — TypeScript source
  - `src/index.ts` — application entrypoint
  - `src/infra/http/server.ts` — HTTP composition root (repositories × services wiring)
  - `src/infra/http/routes.ts` — root router mounting feature routers
  - `src/modules/*` — feature modules (catalog, inventory, orders, unlocks)

- `package.json` — scripts & dependencies
- `tsconfig.json` — TypeScript configuration
- `.env.example` — example environment variables

---

## API overview (high level)

- `GET /api/health` — health check

Feature routes are mounted under `/api`:
- `/api/catalog` — catalog CRUD
- `/api/inventory` — user collection endpoints
- `/api/orders` — store orders and purchase flows
- `/api/unlocks` — check/list unlocks

See corresponding controllers and `*.routes.ts` files for full endpoints and payloads.

---

## Tests & Linting

- Type check: `npm run type-check`
- Formatting: `npm run format` (requires Prettier)
- Linting: `npm run lint` (requires ESLint setup)

---

## Extending to a real database

The codebase uses repository interfaces and in-memory implementations. To migrate to a real DB:

1. Implement repository interfaces using your chosen ORM/DB (e.g., Prisma, TypeORM, Sequelize).
2. Replace `InMemory*Repository` instantiation in `server.ts` with DB-backed repositories.
3. Run database migrations and update configuration (`DATABASE_URL`).

---

If you want, I can:
- Add unit tests for services (orders/unlocks)
- Wire authentication and user management
- Replace in-memory repos with a Prisma example and migrations

Happy to continue — what would you like next?
# Project Root

Estructura de proyecto generada automáticamente.
