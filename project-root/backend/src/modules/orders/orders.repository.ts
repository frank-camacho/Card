/**
 * Orders repository (in-memory)
 *
 * Implements persistence for Order and TierStockInfo entities in memory.
 */

import {
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  TierStockInfo,
  TierAvailabilityStatus,
  CreateOrderInput,
  CreateOrderItemInput,
  PurchaseResult,
} from "./orders.types";

import { TierLevel } from "../catalog/catalog.types";

/**
 * Input used to create a stored Order record.
 */
export interface CreateOrderRecordInput {
  userId: string;
  currency: string;
  items: {
    lotId: string;
    tierId: string;
    tierLevel: TierLevel;
    quantity: number;
    unitPrice: number;
  }[];
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

/**
 * Input for updating order status/paymentStatus.
 */
export interface UpdateOrderStatusInput {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

/**
 * Input to modify tier stock sold count.
 */
export interface UpdateTierStockInput {
  lotId: string;
  tierId: string;
  soldDelta: number; // positive or negative
}

/**
 * Repository interface for orders and tier stock.
 */
export interface OrdersRepository {
  // Orders
  createOrder(input: CreateOrderRecordInput): Promise<Order>;
  updateOrder(orderId: string, input: UpdateOrderStatusInput): Promise<Order | null>;
  findOrderById(orderId: string): Promise<Order | null>;
  listOrdersByUser(userId: string): Promise<Order[]>;

  // Tier stock
  upsertTierStockInfo(info: TierStockInfo): Promise<TierStockInfo>;
  getTierStockInfo(lotId: string, tierId: string): Promise<TierStockInfo | null>;
  listTierStockByLot(lotId: string): Promise<TierStockInfo[]>;
  updateTierStock(input: UpdateTierStockInput): Promise<TierStockInfo | null>;
}

/**
 * Simple in-memory implementation of OrdersRepository.
 */
export class InMemoryOrdersRepository implements OrdersRepository {
  private readonly orders: Map<string, Order> = new Map();
  private readonly tierStock: Map<string, TierStockInfo> = new Map();
  private readonly idCounters: Map<string, number> = new Map();

  private generateId(prefix: string): string {
    const current = this.idCounters.get(prefix) ?? 0;
    const next = current + 1;
    this.idCounters.set(prefix, next);
    return `${prefix}_${next}`;
  }

  private tierKey(lotId: string, tierId: string): string {
    return `${lotId}:${tierId}`;
  }

  // --- Orders ------------------------------------------------------------
  public async createOrder(input: CreateOrderRecordInput): Promise<Order> {
    const id = this.generateId("order");
    const now = new Date();

    const items: OrderItem[] = input.items.map((it) => {
      const itemId = this.generateId("oi");
      const totalPrice = it.unitPrice * it.quantity;
      const oi: OrderItem = {
        id: itemId,
        lotId: it.lotId,
        tierId: it.tierId,
        tierLevel: it.tierLevel,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        totalPrice,
      };
      return oi;
    });

    const totalAmount = items.reduce((s, it) => s + it.totalPrice, 0);

    const order: Order = {
      id,
      userId: input.userId,
      status: input.status ?? OrderStatus.PENDING,
      paymentStatus: input.paymentStatus ?? PaymentStatus.PENDING,
      currency: input.currency,
      items,
      totalAmount,
      createdAt: now,
      updatedAt: now,
    };

    this.orders.set(id, order);
    return order;
  }

  public async updateOrder(orderId: string, input: UpdateOrderStatusInput): Promise<Order | null> {
    const existing = this.orders.get(orderId);
    if (!existing) return null;
    const updated: Order = {
      ...existing,
      status: input.status ?? existing.status,
      paymentStatus: input.paymentStatus ?? existing.paymentStatus,
      updatedAt: new Date(),
    };
    this.orders.set(orderId, updated);
    return updated;
  }

  public async findOrderById(orderId: string): Promise<Order | null> {
    return this.orders.get(orderId) ?? null;
  }

  public async listOrdersByUser(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter((o) => o.userId === userId);
  }

  // --- Tier stock -------------------------------------------------------
  public async upsertTierStockInfo(info: TierStockInfo): Promise<TierStockInfo> {
    const key = this.tierKey(info.lotId, info.tierId);
    // ensure remainingCards is consistent
    const normalized: TierStockInfo = {
      ...info,
      remainingCards: Math.max(0, info.totalCards - info.soldCards),
    };
    this.tierStock.set(key, normalized);
    return normalized;
  }

  public async getTierStockInfo(lotId: string, tierId: string): Promise<TierStockInfo | null> {
    const key = this.tierKey(lotId, tierId);
    return this.tierStock.get(key) ?? null;
  }

  public async listTierStockByLot(lotId: string): Promise<TierStockInfo[]> {
    const prefix = `${lotId}:`;
    return Array.from(this.tierStock.entries())
      .filter(([k]) => k.startsWith(prefix))
      .map(([, v]) => v);
  }

  public async updateTierStock(input: UpdateTierStockInput): Promise<TierStockInfo | null> {
    const key = this.tierKey(input.lotId, input.tierId);
    const existing = this.tierStock.get(key);
    if (!existing) return null;
    const soldCards = Math.max(0, existing.soldCards + input.soldDelta);
    const remainingCards = Math.max(0, existing.totalCards - soldCards);
    const updated: TierStockInfo = {
      ...existing,
      soldCards,
      remainingCards,
    };
    this.tierStock.set(key, updated);
    return updated;
  }
}

export { CreateOrderRecordInput, UpdateOrderStatusInput, UpdateTierStockInput, OrdersRepository, InMemoryOrdersRepository };
// Orders repository

export {};
