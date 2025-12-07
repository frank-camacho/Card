import { Router } from "express";
import { createCatalogRouter } from "../../modules/catalog/catalog.routes";
import { createInventoryRouter } from "../../modules/inventory/inventory.routes";
import { createOrdersRouter } from "../../modules/orders/orders.routes";
import { createUnlocksRouter } from "../../modules/unlocks/unlocks.routes";

import { CatalogService } from "../../modules/catalog/catalog.service";
import { InventoryService } from "../../modules/inventory/inventory.service";
import { OrdersService } from "../../modules/orders/orders.service";
import { UnlocksService } from "../../modules/unlocks/unlocks.service";

/**
 * Dependencies required to build the root router.
 */
export interface RootRouterDependencies {
  catalogService: CatalogService;
  inventoryService: InventoryService;
  ordersService: OrdersService;
  unlocksService: UnlocksService;
}

/**
 * Create the root API router and mount feature routers.
 * Services must be created by the application composition root and passed here.
 */
export function createRootRouter(deps: RootRouterDependencies) {
  const router = Router();

  const catalogRouter = createCatalogRouter(deps.catalogService);
  const inventoryRouter = createInventoryRouter(deps.inventoryService);
  const ordersRouter = createOrdersRouter(deps.ordersService);
  const unlocksRouter = createUnlocksRouter(deps.unlocksService);

  // Root of /api
  router.get("/", (_req, res) => res.json({ status: "ok", message: "API root", health: "/api/health" }));

  router.use("/catalog", catalogRouter);
  router.use("/inventory", inventoryRouter);
  router.use("/orders", ordersRouter);
  router.use("/unlocks", unlocksRouter);

  // simple health check
  router.get("/health", (_req, res) => res.json({ status: "ok" }));

  return router;
}

export default createRootRouter;
// Agrupa rutas de módulos

export {};
