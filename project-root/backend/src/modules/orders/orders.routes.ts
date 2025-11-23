import { Router } from "express";
import { createOrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";

/**
 * Create an Express Router wired with orders controllers.
 *
 * The router is thin and only composes controller handlers; it does not
 * implement business logic or instantiate services.
 */
export function createOrdersRouter(service: OrdersService) {
  const controller = createOrdersController(service);
  const router = Router();

  // List available tiers for a lot
  router.get("/orders/lots/:lotId/tiers", controller.listAvailableTiersForLot);

  // Get tier status
  router.get("/orders/lots/:lotId/tiers/:tierId/status", controller.getTierStatus);

  // Create an order
  router.post("/orders", controller.createOrder);

  // Confirm order payment
  router.post("/orders/:orderId/confirm", controller.confirmOrderPayment);

  // Cancel an order
  router.post("/orders/:orderId/cancel", controller.cancelOrder);

  // Convenience purchase flow
  router.post("/orders/purchase", controller.purchaseRandomCards);

  return router;
}

export default createOrdersRouter;
// Orders routes

export {};
