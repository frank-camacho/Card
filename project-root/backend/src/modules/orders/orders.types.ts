/**
 * Orders domain types
 *
 * Types describing orders placed in the official store, tier stock and
 * purchase results. No business logic here.
 */

import { TierLevel } from "../catalog/catalog.types";

/** Lifecycle state of an order. */
export enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
}

/** Payment processing status for an order. */
export enum PaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  FAILED = "FAILED",
}

/** Represents one line item in an order. */
export interface OrderItem {
  readonly id: string;
  lotId: string;
  tierId: string;
  tierLevel: TierLevel;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

/** Represents a store order. */
export interface Order {
  readonly id: string;
  readonly userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  currency: string;
  items: OrderItem[];
  totalAmount: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Availability state of a tier inside a lot. */
export enum TierAvailabilityStatus {
  LOCKED = "LOCKED",
  OPEN = "OPEN",
  SOLD_OUT = "SOLD_OUT",
}

/** Stock information for a tier in a lot. */
export interface TierStockInfo {
  lotId: string;
  tierId: string;
  tierLevel: TierLevel;
  displayName: string;
  order: number;
  totalCards: number;
  soldCards: number;
  remainingCards: number;
  availability: TierAvailabilityStatus;
}

/** Result of a successful purchase assigning card definitions to a user. */
export interface PurchaseResult {
  orderId: string;
  userId: string;
  lotId: string;
  tierId: string;
  quantity: number;
  cardDefinitionIds: string[];
}

/** High-level view of a tier for the storefront UI. */
export interface TierStatus {
  lotId: string;
  tierId: string;
  tierLevel: TierLevel;
  displayName: string;
  order: number;
  availability: TierAvailabilityStatus;
  remainingCards: number;
}

/** Input for creating an order item. */
export interface CreateOrderItemInput {
  lotId: string;
  tierId: string;
  quantity: number;
}

/** Input for creating an order. */
export interface CreateOrderInput {
  userId: string;
  currency: string;
  items: CreateOrderItemInput[];
}

/** Input used to confirm payment for an order. */
export interface PaymentConfirmationInput {
  paymentReference: string;
  paidAmount: number;
  currency: string;
}
// Orders types

export {};
