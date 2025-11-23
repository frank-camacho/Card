import { Request, Response, NextFunction } from "express";
import { InventoryService } from "./inventory.service";
import { InventoryFilters, CardInstanceStatus } from "./inventory.types";

/**
 * Factory that creates inventory controller handlers bound to an InventoryService.
 */
export function createInventoryController(service: InventoryService) {
  /**
   * GET /inventory/users/:userId/cards
   * Optional query filters: lotId, seriesId, tierId, year, month, tierLevel, status
   */
  async function listUserCards(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { lotId, seriesId, tierId, year, month, tierLevel, status } = req.query;

      const filters: InventoryFilters = {};
      if (lotId) filters.lotId = String(lotId);
      if (seriesId) filters.seriesId = String(seriesId);
      if (tierId) filters.tierId = String(tierId);
      if (year !== undefined) {
        const y = Number(year);
        if (Number.isFinite(y)) filters.year = y;
      }
      if (month !== undefined) {
        const m = Number(month);
        if (Number.isFinite(m)) filters.month = m;
      }
      if (tierLevel) filters.tierLevel = (tierLevel as any) as any;
      if (status) {
        // Cast to enum; controller trusts caller to pass valid values
        filters.status = String(status) as CardInstanceStatus;
      }

      const result = await service.listUserCards(userId, Object.keys(filters).length ? filters : undefined);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /inventory/users/:userId/summary
   */
  async function getUserCollectionSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const data = await service.getUserCollectionSummary(userId);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /inventory/users/:userId/progress
   */
  async function getUserProgressOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const data = await service.getUserProgressOverview(userId);
      return res.json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /inventory/users/:userId/cards
   * Body: { cardDefinitionId }
   */
  async function grantCardToUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { cardDefinitionId } = req.body;
      if (!cardDefinitionId) throw new Error("Missing required field: cardDefinitionId");
      const inst = await service.grantCardToUser(userId, String(cardDefinitionId));
      return res.status(201).json({ success: true, data: inst });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /inventory/users/:userId/cards/bulk
   * Body: { cardDefinitionIds: string[] }
   */
  async function grantMultipleCardsToUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { cardDefinitionIds } = req.body;
      if (!Array.isArray(cardDefinitionIds) || cardDefinitionIds.length === 0) throw new Error("Missing required field: cardDefinitionIds");
      const created = await service.grantMultipleCardsToUser(userId, cardDefinitionIds.map(String));
      return res.status(201).json({ success: true, data: created });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /inventory/transfer
   * Body: { cardInstanceId, fromUserId, toUserId }
   */
  async function transferCardBetweenUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const { cardInstanceId, fromUserId, toUserId } = req.body;
      if (!cardInstanceId) throw new Error("Missing required field: cardInstanceId");
      if (!fromUserId) throw new Error("Missing required field: fromUserId");
      if (!toUserId) throw new Error("Missing required field: toUserId");
      const result = await service.transferCardBetweenUsers(String(cardInstanceId), String(fromUserId), String(toUserId));
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * PUT /inventory/instances/:cardInstanceId/status
   * Body: { status: CardInstanceStatus }
   */
  async function updateCardInstanceStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { cardInstanceId } = req.params;
      const { status } = req.body;
      if (!status) throw new Error("Missing required field: status");
      const updated = await service.updateCardInstanceStatus(cardInstanceId, status as CardInstanceStatus);
      return res.json({ success: true, data: updated });
    } catch (err) {
      return next(err);
    }
  }

  return {
    listUserCards,
    getUserCollectionSummary,
    getUserProgressOverview,
    grantCardToUser,
    grantMultipleCardsToUser,
    transferCardBetweenUsers,
    updateCardInstanceStatus,
  };
}
// Inventory controller

export {};
