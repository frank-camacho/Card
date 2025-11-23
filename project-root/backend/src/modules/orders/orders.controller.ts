import { Request, Response, NextFunction } from "express";
import { OrdersService } from "./orders.service";

/**
 * Create Orders controller handlers.
 * All handlers are thin: extract inputs, call service, return JSON, forward errors.
 */
export function createOrdersController(service: OrdersService) {
  /**
   * GET /orders/lots/:lotId/tiers
   */
  async function listAvailableTiersForLot(req: Request, res: Response, next: NextFunction) {
    try {
      const { lotId } = req.params;
      if (!lotId) throw new Error("Missing required field: lotId");
      const result = await service.listAvailableTiersForLot(lotId);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /orders/lots/:lotId/tiers/:tierId/status
   */
  async function getTierStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { lotId, tierId } = req.params;
      if (!lotId) throw new Error("Missing required field: lotId");
      if (!tierId) throw new Error("Missing required field: tierId");
      const result = await service.getTierStatus(lotId, tierId);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /orders
   * Body: { userId, currency, items: [ { lotId, tierId, quantity } ] }
   */
  async function createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, currency, items } = req.body ?? {};
      if (!userId) throw new Error("Missing required field: userId");
      if (!currency) throw new Error("Missing required field: currency");
      if (!Array.isArray(items) || items.length === 0) throw new Error("Missing required field: items");

      // Basic item shape validation
      for (const [i, it] of items.entries()) {
        if (!it.lotId) throw new Error(`Missing required field: items[${i}].lotId`);
        if (!it.tierId) throw new Error(`Missing required field: items[${i}].tierId`);
        if (typeof it.quantity !== "number") throw new Error(`Missing required field: items[${i}].quantity`);
      }

      const order = await service.createOrder({ userId, currency, items });
      return res.json({ success: true, data: order });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /orders/:orderId/confirm
   * Body: { paymentReference, paidAmount, currency }
   */
  async function confirmOrderPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { orderId } = req.params;
      if (!orderId) throw new Error("Missing required field: orderId");
      const { paymentReference, paidAmount, currency } = req.body ?? {};
      if (!paymentReference) throw new Error("Missing required field: paymentReference");
      if (typeof paidAmount !== "number") throw new Error("Missing required field: paidAmount");
      if (!currency) throw new Error("Missing required field: currency");

      const results = await service.confirmOrderPayment(orderId, { paymentReference, paidAmount, currency });
      return res.json({ success: true, data: results });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /orders/:orderId/cancel
   */
  async function cancelOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { orderId } = req.params;
      if (!orderId) throw new Error("Missing required field: orderId");
      const updated = await service.cancelOrder(orderId);
      return res.json({ success: true, data: updated });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /orders/purchase
   * Body: { userId, lotId, tierId, quantity, currency }
   */
  async function purchaseRandomCards(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, lotId, tierId, quantity, currency } = req.body ?? {};
      if (!userId) throw new Error("Missing required field: userId");
      if (!lotId) throw new Error("Missing required field: lotId");
      if (!tierId) throw new Error("Missing required field: tierId");
      if (typeof quantity !== "number") throw new Error("Missing required field: quantity");
      if (!currency) throw new Error("Missing required field: currency");

      const result = await service.purchaseRandomCards(userId, lotId, tierId, quantity, currency);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  return {
    listAvailableTiersForLot,
    getTierStatus,
    createOrder,
    confirmOrderPayment,
    cancelOrder,
    purchaseRandomCards,
  };
}

export default createOrdersController;
// Orders controller

export {};
