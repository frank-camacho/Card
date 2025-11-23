import { Router } from "express";
import { createUnlocksController } from "./unlocks.controller";
import { UnlocksService } from "./unlocks.service";

/**
 * Create an Express router wired with unlocks controllers.
 * Router only composes handlers; it contains no business logic.
 */
export function createUnlocksRouter(service: UnlocksService) {
  const controller = createUnlocksController(service);
  const router = Router();

  // Monthly unlocks list
  router.get("/unlocks/users/:userId/monthly", controller.listMonthlyUnlocksForUser);

  // Annual unlocks list
  router.get("/unlocks/users/:userId/annual", controller.listAnnualUnlocksForUser);

  // User unlocks overview
  router.get("/unlocks/users/:userId/overview", controller.getUserUnlocksOverview);

  // Monthly unlock views
  router.get("/unlocks/users/:userId/monthly/views", controller.getUserMonthlyUnlockViews);

  // Annual unlock views
  router.get("/unlocks/users/:userId/annual/views", controller.getUserAnnualUnlockViews);

  // Trigger checks
  router.post("/unlocks/monthly/check", controller.checkAndUnlockMonthly);
  router.post("/unlocks/annual/check", controller.checkAndUnlockAnnual);

  return router;
}

export default createUnlocksRouter;
// Unlocks routes

export {};
