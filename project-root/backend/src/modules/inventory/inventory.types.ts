/**
 * Inventory domain types
 *
 * Types describing card instances owned by users, denormalized views and
 * collection progress summaries. No business logic here.
 */

import { CardDefinition, TierLevel } from "../catalog/catalog.types";

/** Lifecycle status of a card instance in a user's inventory. */
export enum CardInstanceStatus {
  ACTIVE = "ACTIVE",
  LOCKED = "LOCKED",
  BURNED = "BURNED",
}

/** Represents a specific card owned by a user. */
export interface CardInstance {
  readonly id: string;
  readonly userId: string;
  readonly cardDefinitionId: string;
  status: CardInstanceStatus;
  obtainedAt: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Filters used to query a user's inventory. */
export interface InventoryFilters {
  lotId?: string;
  seriesId?: string;
  tierId?: string;
  year?: number;
  month?: number;
  tierLevel?: TierLevel;
  status?: CardInstanceStatus;
}

/**
 * Denormalized view combining a CardInstance with catalog information,
 * intended for API responses.
 */
export interface UserCardView {
  readonly instanceId: string;
  readonly userId: string;
  readonly cardDefinitionId: string;

  lotId: string;
  lotCode: string;
  year: number;
  month: number;

  seriesId: string;
  seriesIndex: number;
  seriesCode: string;
  seriesName: string;

  tierId: string;
  tierLevel: TierLevel;
  tierDisplayName: string;

  cardNumber: number;
  status: CardInstanceStatus;
  obtainedAt: Date;
}

/** Aggregated stats per tier for a user's collection. */
export interface CollectionSummaryByTier {
  tierLevel: TierLevel;
  totalOwned: number;
  uniqueDefinitionsOwned: number;
}

/** Aggregated progress per series. */
export interface CollectionSummaryBySeries {
  seriesId: string;
  seriesIndex: number;
  seriesCode: string;
  seriesName: string;
  totalDefinitionsInSeries: number;
  ownedDefinitionsInSeries: number;
}

/** Progress for a monthly set (micro-puzzle) for a given tier in a lot. */
export interface MonthlySetProgress {
  year: number;
  month: number;
  lotId: string;
  tierLevel: TierLevel;
  requiredFragments: number; // typically 10
  ownedFragments: number;
  isComplete: boolean;
}

/** Progress for an annual series (macro-puzzle). */
export interface AnnualSeriesProgress {
  year: number;
  seriesId: string;
  seriesIndex: number;
  seriesCode: string;
  seriesName: string;
  requiredFragments: number; // typically 1200
  ownedFragments: number;
  isComplete: boolean;
}

/** High-level collection summary combining several aggregations. */
export interface CollectionSummary {
  userId: string;
  totalCardInstances: number;
  totalUniqueCardDefinitions: number;
  byTier: CollectionSummaryByTier[];
  bySeries: CollectionSummaryBySeries[];
}

/** User progress overview combining collection summary and puzzle progress. */
export interface UserProgressOverview {
  userId: string;
  collectionSummary: CollectionSummary;
  monthlyProgress: MonthlySetProgress[];
  annualProgress: AnnualSeriesProgress[];
}
// Inventory types

export {};
