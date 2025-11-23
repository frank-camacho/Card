import { Request, Response, NextFunction } from "express";
import { UnlocksService } from "./unlocks.service";

/**
 * Create Unlocks controller handlers.
 * Handlers are thin: validate inputs, call service, return JSON, forward errors.
 */
export function createUnlocksController(service: UnlocksService) {
  /**
   * GET /unlocks/users/:userId/monthly
   * Optional query: year, month, tierLevel
   */
  async function listMonthlyUnlocksForUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) throw new Error("Missing required field: userId");

      const q = req.query ?? {};
      const filters: any = {};
      if (q.year !== undefined) filters.year = Number(q.year);
      if (q.month !== undefined) filters.month = Number(q.month);
      if (q.tierLevel !== undefined) filters.tierLevel = String(q.tierLevel);

      const data = await service.listMonthlyUnlocksForUser(userId, Object.keys(filters).length ? filters : undefined);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /unlocks/users/:userId/annual
   * Optional query: year, seriesId
   */
  async function listAnnualUnlocksForUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) throw new Error("Missing required field: userId");

      const q = req.query ?? {};
      const filters: any = {};
      if (q.year !== undefined) filters.year = Number(q.year);
      if (q.seriesId !== undefined) filters.seriesId = String(q.seriesId);

      const data = await service.listAnnualUnlocksForUser(userId, Object.keys(filters).length ? filters : undefined);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /unlocks/users/:userId/overview
   */
  async function getUserUnlocksOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) throw new Error("Missing required field: userId");
      const data = await service.getUserUnlocksOverview(userId);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /unlocks/users/:userId/monthly/views
   */
  async function getUserMonthlyUnlockViews(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) throw new Error("Missing required field: userId");
      const data = await service.getUserMonthlyUnlockViews(userId);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /unlocks/users/:userId/annual/views
   */
  async function getUserAnnualUnlockViews(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) throw new Error("Missing required field: userId");
      const data = await service.getUserAnnualUnlockViews(userId);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /unlocks/monthly/check
   * Body: { userId, year, month, tierLevel, lotId }
   */
  async function checkAndUnlockMonthly(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, year, month, tierLevel, lotId } = req.body ?? {};
      if (!userId) throw new Error("Missing required field: userId");
      if (typeof year !== "number") throw new Error("Missing required field: year");
      if (typeof month !== "number") throw new Error("Missing required field: month");
      if (tierLevel === undefined) throw new Error("Missing required field: tierLevel");
      if (!lotId) throw new Error("Missing required field: lotId");

      const result = await service.checkAndUnlockMonthly(userId, year, month, tierLevel as any, lotId);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /unlocks/annual/check
   * Body: { userId, year, seriesId }
   */
  async function checkAndUnlockAnnual(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, year, seriesId } = req.body ?? {};
      if (!userId) throw new Error("Missing required field: userId");
      if (typeof year !== "number") throw new Error("Missing required field: year");
      if (!seriesId) throw new Error("Missing required field: seriesId");

      const result = await service.checkAndUnlockAnnual(userId, year, seriesId);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  return {
    listMonthlyUnlocksForUser,
    listAnnualUnlocksForUser,
    getUserUnlocksOverview,
    getUserMonthlyUnlockViews,
    getUserAnnualUnlockViews,
    checkAndUnlockMonthly,
    checkAndUnlockAnnual,
  };
}

export default createUnlocksController;
// Unlocks controller

export {};
