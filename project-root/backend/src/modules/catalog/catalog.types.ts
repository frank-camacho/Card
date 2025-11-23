/**
 * Catalog domain types and enums
 *
 * This file contains only TypeScript types, interfaces and enums used by the
 * catalog module (lots, series, tiers, card definitions). No business logic here.
 */

/** Generic ID alias used across catalog entities */
export type ID = string;

/**
 * Lot lifecycle status.
 */
export enum LotStatus {
	DRAFT = "DRAFT",
	PUBLISHED = "PUBLISHED",
	CLOSED = "CLOSED",
}

/**
 * Scarcity levels for tiers, ordered from more common to more rare.
 */
export enum TierLevel {
	COMMON = "COMMON",
	RARE = "RARE",
	EPIC = "EPIC",
	MYTHIC = "MYTHIC",
}

/**
 * Which side of the card the fragment belongs to.
 */
export enum CardSide {
	ANNUAL = "ANNUAL",
	MONTHLY = "MONTHLY",
}

/**
 * Represents a monthly lot (year + month) containing multiple series.
 */
export interface Lot {
	readonly id: ID;
	year: number; // e.g. 2026
	month: number; // 1-12
	code: string; // e.g. "2026-03"
	status: LotStatus;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

/**
 * A Series inside a Lot (there are 10 series per lot).
 */
export interface Series {
	readonly id: ID;
	lotId: ID; // FK to Lot
	index: number; // 0..9 within the lot
	code: string; // e.g. "S1"
	name: string;
	description?: string;
	theme?: string; // artistic theme or concept
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

/**
 * A Tier within a Lot, representing a scarcity level and distribution.
 */
export interface Tier {
	readonly id: ID;
	lotId: ID;
	level: TierLevel;
	displayName: string;
	order: number; // unlock/enforcement order (COMMON = 0, RARE = 1, ...)
	totalPerSeries: number; // how many cards per series for this tier in this lot
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

/**
 * Helper type used when configuring tier distribution for a lot.
 */
export interface TierConfig {
	level: TierLevel;
	totalPerSeries: number;
	order: number;
}

/**
 * Reference to a fragment of an artwork (either annual or monthly).
 */
export interface CardFragmentRef {
	artworkId: ID; // id of the conceptual artwork (annual or monthly)
	fragmentIndex: number; // index of the fragment within the artwork (0..n)
}

/**
 * Abstract definition of a card in the catalog.
 */
export interface CardDefinition {
	readonly id: ID;
	lotId: ID;
	seriesId: ID;
	tierId: ID;
	year: number; // duplicate of lot.year for convenience
	month: number; // duplicate of lot.month for convenience
	seriesIndex: number; // 0..9 within the lot
	cardNumber: number; // 1..100: position within the series + tier distribution
	sideA: CardFragmentRef; // annual artwork fragment
	sideB: CardFragmentRef; // monthly artwork fragment
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

/**
 * Filters used when searching/listing lots.
 */
export interface LotFilters {
	year?: number;
	month?: number;
	status?: LotStatus;
}

/**
 * Filters used by the repository to query card definitions.
 */
export interface CardDefinitionFilters {
	lotId?: ID;
	seriesId?: ID;
	tierId?: ID;
	year?: number;
	month?: number;
}

