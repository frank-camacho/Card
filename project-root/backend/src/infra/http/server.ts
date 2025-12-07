import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";

import { createRootRouter, RootRouterDependencies } from "./routes";

// Catalog
import { InMemoryCatalogRepository } from "../../modules/catalog/catalog.repository";
import { DefaultCatalogService } from "../../modules/catalog/catalog.service";

// Inventory
import { InMemoryInventoryRepository } from "../../modules/inventory/inventory.repository";
import { DefaultInventoryService } from "../../modules/inventory/inventory.service";

// Orders
import { InMemoryOrdersRepository } from "../../modules/orders/orders.repository";
import { DefaultOrdersService } from "../../modules/orders/orders.service";

// Unlocks
import { InMemoryUnlocksRepository } from "../../modules/unlocks/unlocks.repository";
import { DefaultUnlocksService } from "../../modules/unlocks/unlocks.service";

/**
 * Create and configure the Express application with in-memory repositories
 * and services. Returns a ready-to-use `Application` instance. Does NOT
 * call `listen` — the caller should start the server.
 */
export function createServer(): Application {
  // --- Repositories ---------------------------------------------------
  const catalogRepository = new InMemoryCatalogRepository();
  const inventoryRepository = new InMemoryInventoryRepository();
  const ordersRepository = new InMemoryOrdersRepository();
  const unlocksRepository = new InMemoryUnlocksRepository();

  // --- Services -------------------------------------------------------
  const catalogService = new DefaultCatalogService(catalogRepository);
  const inventoryService = new DefaultInventoryService(inventoryRepository, catalogRepository);
  const ordersService = new DefaultOrdersService(ordersRepository, catalogRepository, inventoryRepository);
  const unlocksService = new DefaultUnlocksService(unlocksRepository, inventoryService, catalogRepository);

  const deps: RootRouterDependencies = {
    catalogService,
    inventoryService,
    ordersService,
    unlocksService,
  };

  // --- Express app ---------------------------------------------------
  const app = express();

  // Middlewares
  app.use(express.json());
  app.use(cors());

  // Simple request logger
  app.use((req, _res, next) => {
    // lightweight logging for development
    // eslint-disable-next-line no-console
    console.log(`${req.method} ${req.originalUrl}`);
    next();
  });

  // Mount API router
  const rootRouter = createRootRouter(deps);
  app.use("/api", rootRouter);

  // Root info
  app.get("/", (_req: Request, res: Response) =>
    res.json({ status: "ok", message: "Collectible Art API (local)", docs: "/api/health" })
  );

  // Health-check at root
  app.get("/health", (_req: Request, res: Response) => res.json({ status: "ok" }));

  // Global error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // eslint-disable-next-line no-console
    console.error("Unhandled error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ success: false, error: message });
  });

  return app;
}

export default createServer;
// Arranca la API

export {};
