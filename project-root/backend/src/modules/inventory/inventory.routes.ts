import { Router } from "express";
import { createInventoryController } from "./inventory.controller";
import { InventoryService } from "./inventory.service";

/**
 * Create an Express router for the inventory module.
 * The caller provides the InventoryService instance (dependency injection).
 */
export function createInventoryRouter(service: InventoryService) {
  const controller = createInventoryController(service);
  const router = Router();

  // List cards owned by a user
  router.get("/inventory/users/:userId/cards", controller.listUserCards);

  // Collection summary
  router.get("/inventory/users/:userId/summary", controller.getUserCollectionSummary);

  // Progress overview
  router.get("/inventory/users/:userId/progress", controller.getUserProgressOverview);

  // Grant a single card
  router.post("/inventory/users/:userId/cards", controller.grantCardToUser);

  // Grant multiple cards
  router.post("/inventory/users/:userId/cards/bulk", controller.grantMultipleCardsToUser);

  // Transfer a card instance between users
  router.post("/inventory/transfer", controller.transferCardBetweenUsers);

  // Update card instance status
  router.put("/inventory/instances/:cardInstanceId/status", controller.updateCardInstanceStatus);

  return router;
}
// Inventory routes

export {};
