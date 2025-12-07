import {
  Order,
  OrderStatus,
  PaymentStatus,
  TierStockInfo,
  TierAvailabilityStatus,
  TierStatus,
  PurchaseResult,
  CreateOrderInput,
  CreateOrderItemInput,
  PaymentConfirmationInput,
} from "./orders.types";

import {
  OrdersRepository,
  CreateOrderRecordInput,
  UpdateOrderStatusInput,
  UpdateTierStockInput,
} from "./orders.repository";

import {
  Lot,
  Tier,
  TierLevel,
  CardDefinition,
  CardDefinitionFilters,
} from "../catalog/catalog.types";
import { CatalogRepository } from "../catalog/catalog.repository";

import { InventoryRepository } from "../inventory/inventory.repository";
import { CardInstance } from "../inventory/inventory.types";

/**
 * OrdersService exposes high-level operations around orders, tier availability
 * and the flow that assigns card definitions to users when purchases are
 * confirmed.
 */
export interface OrdersService {
  canOpenTier(lotId: string, tier: Tier): Promise<boolean>;
  getTierStatus(lotId: string, tierId: string): Promise<TierStatus | null>;
  listAvailableTiersForLot(lotId: string): Promise<TierStatus[]>;

  createOrder(input: CreateOrderInput): Promise<Order>;
  confirmOrderPayment(
    orderId: string,
    payment: PaymentConfirmationInput
  ): Promise<PurchaseResult[]>;
  cancelOrder(orderId: string): Promise<Order>;

  purchaseRandomCards(
    userId: string,
    lotId: string,
    tierId: string,
    quantity: number,
    currency: string
  ): Promise<PurchaseResult>;
}

/**
 * DefaultOrdersService: default in-process implementation of OrdersService.
 *
 * Constructor receives repository dependencies (no DB access here).
 */
export class DefaultOrdersService implements OrdersService {
  private readonly pricePerCard: number;

  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly catalogRepository: CatalogRepository,
    private readonly inventoryRepository: InventoryRepository
  ) {
    this.pricePerCard = this.resolvePricePerCard();
  }

  private resolvePricePerCard(): number {
    const raw = process.env.PRICE_PER_CARD;
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return 3; // default
  }

  /**
   * A tier can be opened when all lower-order tiers in the same lot are SOLD_OUT,
   * or when the tier is already OPEN.
   */
  public async canOpenTier(lotId: string, tier: Tier): Promise<boolean> {
    // If the tier already has stock info and availability OPEN, allow opening
    const current = await this.ordersRepository.getTierStockInfo(lotId, tier.id);
    if (current && current.availability === TierAvailabilityStatus.OPEN)
      return true;

    // Fetch all tiers for the lot to find lower-order tiers
    const allTiers = await this.catalogRepository.listTiersByLot(lotId);
    const lower = allTiers.filter((t) => t.order < tier.order);

    // If there are no lower tiers, it can be opened
    if (lower.length === 0) return true;

    // All lower tiers must be SOLD_OUT
    for (const lt of lower) {
      const info = await this.ordersRepository.getTierStockInfo(lotId, lt.id);
      if (!info) return false; // no info => not sold out
      if (info.availability !== TierAvailabilityStatus.SOLD_OUT) return false;
    }

    return true;
  }

  /**
   * Combine catalog tier information with tier stock info to build a TierStatus.
   */
  public async getTierStatus(
    lotId: string,
    tierId: string
  ): Promise<TierStatus | null> {
    const tier = await this.catalogRepository.findTierById(tierId);
    if (!tier) return null;

    let stock = await this.ordersRepository.getTierStockInfo(lotId, tierId);
    if (!stock) {
      // initialize assumed stock using number of series
      const series = await this.catalogRepository.listSeriesByLot(lotId);
      const totalCards = tier.totalPerSeries * Math.max(0, series.length);
      const availability = (await this.canOpenTier(lotId, tier))
        ? TierAvailabilityStatus.OPEN
        : TierAvailabilityStatus.LOCKED;
      stock = {
        lotId,
        tierId: tier.id,
        tierLevel: tier.level,
        displayName: tier.displayName,
        order: tier.order,
        totalCards,
        soldCards: 0,
        remainingCards: totalCards,
        availability,
      } as TierStockInfo;
    }

    const status: TierStatus = {
      lotId: stock.lotId,
      tierId: stock.tierId,
      tierLevel: stock.tierLevel,
      displayName: stock.displayName,
      order: stock.order,
      availability: stock.availability,
      remainingCards: stock.remainingCards,
    };

    return status;
  }

  /**
   * List tier statuses for a lot, sorted by tier.order ascending.
   */
  public async listAvailableTiersForLot(
    lotId: string
  ): Promise<TierStatus[]> {
    const tiers = await this.catalogRepository.listTiersByLot(lotId);
    const statuses: TierStatus[] = [];
    for (const t of tiers.sort((a, b) => a.order - b.order)) {
      const s = await this.getTierStatus(lotId, t.id);
      if (s) statuses.push(s);
    }
    return statuses.sort((a, b) => a.order - b.order);
  }

  /**
   * Create an order in PENDING state. Does not touch inventory or stock.
   */
  public async createOrder(input: CreateOrderInput): Promise<Order> {
    // Validate items
    const itemsForRepo: CreateOrderRecordInput["items"] = [];

    for (const it of input.items) {
      const tier = await this.catalogRepository.findTierById(it.tierId);
      if (!tier) throw new Error("Tier not found");
      // Ensure lot matches
      if (tier.lotId !== it.lotId) throw new Error("Tier does not belong to lot");

      // Derive stock (may be missing)
      let stock = await this.ordersRepository.getTierStockInfo(
        it.lotId,
        it.tierId
      );
      if (!stock) {
        const series = await this.catalogRepository.listSeriesByLot(it.lotId);
        const totalCards = tier.totalPerSeries * Math.max(0, series.length);
        stock = {
          lotId: it.lotId,
          tierId: it.tierId,
          tierLevel: tier.level,
          displayName: tier.displayName,
          order: tier.order,
          totalCards,
          soldCards: 0,
          remainingCards: totalCards,
          availability: (await this.canOpenTier(it.lotId, tier))
            ? TierAvailabilityStatus.OPEN
            : TierAvailabilityStatus.LOCKED,
        } as TierStockInfo;
      }

      if (stock.availability !== TierAvailabilityStatus.OPEN)
        throw new Error("Tier is locked");
      if (stock.remainingCards < it.quantity)
        throw new Error("Not enough stock for tier");

      const unitPrice = this.pricePerCard;
      itemsForRepo.push({
        lotId: it.lotId,
        tierId: it.tierId,
        tierLevel: tier.level,
        quantity: it.quantity,
        unitPrice,
      });
    }

    const createInput: CreateOrderRecordInput = {
      userId: input.userId,
      currency: input.currency,
      items: itemsForRepo,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
    } as CreateOrderRecordInput;

    const order = await this.ordersRepository.createOrder(createInput);
    return order;
  }

  /**
   * Confirm payment and assign card definitions + create card instances.
   */
  public async confirmOrderPayment(
    orderId: string,
    payment: PaymentConfirmationInput
  ): Promise<PurchaseResult[]> {
    const order = await this.ordersRepository.findOrderById(orderId);
    if (!order) throw new Error("Order not found");
    if (order.status === OrderStatus.CONFIRMED)
      throw new Error("Order is already confirmed");
    if (order.status === OrderStatus.CANCELLED)
      throw new Error("Order is already cancelled");

    // Basic validation
    if (payment.currency !== order.currency)
      throw new Error("Currency mismatch");
    if (payment.paidAmount !== order.totalAmount)
      throw new Error("Paid amount mismatch");

    const results: PurchaseResult[] = [];

    for (const item of order.items) {
      // Get available card definitions
      const defs = await this.catalogRepository.listCardDefinitions({
        lotId: item.lotId,
        tierId: item.tierId,
      } as CardDefinitionFilters);
      if (!defs || defs.length === 0) {
        // No definitions created yet
        throw new Error("No card definitions available for tier");
      }

      // Pick cardDefinitionIds (unique if possible)
      const picked = this.pickRandomCardDefinitions(defs, item.quantity);

      // Create card instances for the user
      const createInputs = picked.map((cdId) => ({
        userId: order.userId,
        cardDefinitionId: cdId,
      }));
      const createdInstances =
        await this.inventoryRepository.bulkCreateCardInstances(createInputs);

      // Update tier stock (increase soldCards by quantity)
      // Ensure tier stock exists first
      let stock = await this.ordersRepository.getTierStockInfo(
        item.lotId,
        item.tierId
      );
      if (!stock) {
        const tier = await this.catalogRepository.findTierById(item.tierId);
        if (!tier) {
          throw new Error(`Tier not found: ${item.tierId}`);
        }

        const series = await this.catalogRepository.listSeriesByLot(item.lotId);
        const totalCards = tier.totalPerSeries * Math.max(0, series.length);
        const availability = (await this.canOpenTier(item.lotId, tier))
          ? TierAvailabilityStatus.OPEN
          : TierAvailabilityStatus.LOCKED;

        stock = {
          lotId: item.lotId,
          tierId: item.tierId,
          tierLevel: tier.level,
          displayName: tier.displayName,
          order: tier.order,
          totalCards,
          soldCards: 0,
          remainingCards: totalCards,
          availability,
        } as TierStockInfo;

        await this.ordersRepository.upsertTierStockInfo(stock);
      }
      const updatedStock = await this.ordersRepository.updateTierStock({
        lotId: item.lotId,
        tierId: item.tierId,
        soldDelta: item.quantity,
      } as UpdateTierStockInput);
      if (!updatedStock) throw new Error("Failed to update tier stock");

      // If sold out, mark availability
      if (
        updatedStock.remainingCards === 0 &&
        updatedStock.availability !== TierAvailabilityStatus.SOLD_OUT
      ) {
        updatedStock.availability = TierAvailabilityStatus.SOLD_OUT;
        await this.ordersRepository.upsertTierStockInfo(updatedStock);
      }

      const pr: PurchaseResult = {
        orderId: order.id,
        userId: order.userId,
        lotId: item.lotId,
        tierId: item.tierId,
        quantity: item.quantity,
        cardDefinitionIds: createdInstances.map(
          (ci: CardInstance) => ci.cardDefinitionId
        ),
      };

      results.push(pr);
    }

    // Update order status to CONFIRMED and payment to PAID
    await this.ordersRepository.updateOrder(order.id, {
      status: OrderStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
    } as UpdateOrderStatusInput);

    return results;
  }

  /**
   * Cancel a pending order.
   */
  public async cancelOrder(orderId: string): Promise<Order> {
    const order = await this.ordersRepository.findOrderById(orderId);
    if (!order) throw new Error("Order not found");
    if (order.status === OrderStatus.CONFIRMED)
      throw new Error("Cannot cancel a confirmed order");
    if (order.status === OrderStatus.CANCELLED) return order;

    const updated = await this.ordersRepository.updateOrder(orderId, {
      status: OrderStatus.CANCELLED,
    } as UpdateOrderStatusInput);
    if (!updated) throw new Error("Failed to cancel order");
    return updated;
  }

  /**
   * Convenience helper: create + confirm an order in one step, returning the purchase
   * result for the single item.
   */
  public async purchaseRandomCards(
    userId: string,
    lotId: string,
    tierId: string,
    quantity: number,
    currency: string
  ): Promise<PurchaseResult> {
    const createInput: CreateOrderInput = {
      userId,
      currency,
      items: [{ lotId, tierId, quantity } as CreateOrderItemInput],
    } as CreateOrderInput;

    const order = await this.createOrder(createInput);

    const payment: PaymentConfirmationInput = {
      paymentReference: `sim_${Date.now()}`,
      paidAmount: order.totalAmount,
      currency: order.currency,
    } as PaymentConfirmationInput;

    const res = await this.confirmOrderPayment(order.id, payment);
    return res[0];
  }

  // ---------------------- Private helpers -------------------------------

  /**
   * Pick up to `quantity` random card definition ids from available definitions.
   * Enforces unique picks; throws if not enough unique definitions.
   */
  private pickRandomCardDefinitions(
    defs: CardDefinition[],
    quantity: number
  ): string[] {
    if (defs.length < quantity) {
      throw new Error("Not enough unique card definitions to fulfill order");
    }

    const pool = defs.map((d) => d.id);
    const shuffled = pool.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, quantity);
  }
}
