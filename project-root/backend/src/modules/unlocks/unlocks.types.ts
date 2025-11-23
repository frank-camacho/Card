import { TierLevel } from "../catalog/catalog.types";
import { MonthlySetProgress, AnnualSeriesProgress } from "../inventory/inventory.types";

/**
 * Type of unlocks supported by the system.
 */
export enum UnlockType {
  MONTHLY = "MONTHLY",
  ANNUAL = "ANNUAL",
}

/**
 * Base fields shared by all unlock records.
 */
export interface BaseUnlock {
  /** Unique id for the unlock record */
  readonly id: string;

  /** Owner user id */
  readonly userId: string;

  /** Unlock type */
  readonly type: UnlockType;

  /** When the unlock occurred */
  readonly unlockedAt: Date;
}

/**
 * Record representing a monthly artwork unlock.
 * There is one monthly artwork per (year, month, tierLevel).
 */
export interface MonthlyArtUnlock extends BaseUnlock {
  readonly type: UnlockType.MONTHLY;

  year: number;
  month: number;
  tierLevel: TierLevel;
  lotId: string;

  /** Identifier of the underlying monthly artwork entity */
  artworkId: string;
}

/**
 * Record representing an annual artwork unlock for a specific series.
 */
export interface AnnualArtUnlock extends BaseUnlock {
  readonly type: UnlockType.ANNUAL;

  year: number;
  seriesId: string;
  seriesIndex: number;
  seriesCode: string;
  seriesName: string;

  /** Identifier of the underlying annual artwork entity */
  artworkId: string;
}

/**
 * Union type for any user unlock record.
 */
export type UserUnlockRecord = MonthlyArtUnlock | AnnualArtUnlock;

/**
 * Filters used to query monthly unlocks for a user.
 */
export interface MonthlyUnlockFilters {
  year?: number;
  month?: number;
  tierLevel?: TierLevel;
}

/**
 * Filters used to query annual unlocks for a user.
 */
export interface AnnualUnlockFilters {
  year?: number;
  seriesId?: string;
}

/**
 * View model combining a monthly unlock with the user's progress at the
 * moment of unlock. Useful for API responses.
 */
export interface UserMonthlyUnlockView {
  unlock: MonthlyArtUnlock;
  progressAtUnlock: MonthlySetProgress;
}

/**
 * View model combining an annual unlock with the user's progress at the
 * moment of unlock. Useful for API responses.
 */
export interface UserAnnualUnlockView {
  unlock: AnnualArtUnlock;
  progressAtUnlock: AnnualSeriesProgress;
}

/**
 * High-level summary of all unlocks for a user.
 */
export interface UserUnlocksOverview {
  userId: string;
  monthlyUnlocks: MonthlyArtUnlock[];
  annualUnlocks: AnnualArtUnlock[];
}

export {};
// Unlocks types

export {};
