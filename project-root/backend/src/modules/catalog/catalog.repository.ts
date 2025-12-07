// Catalog repository

import {
	Lot,
	Series,
	Tier,
	TierConfig,
	CardDefinition,
	LotStatus,
	TierLevel,
	CardDefinitionFilters,
	LotFilters,
	CardFragmentRef,
} from "./catalog.types";

/**
 * Input types for repository create/update operations
 */
export interface CreateLotInput {
	year: number;
	month: number;
	status?: LotStatus;
}

export interface UpdateLotInput {
	status?: LotStatus;
}

export interface CreateSeriesInput {
	lotId: string;
	index: number;
	code: string;
	name: string;
	description?: string;
	theme?: string;
}

export interface UpdateSeriesInput {
	name?: string;
	description?: string;
	theme?: string;
}

export interface CreateTierInput {
	lotId: string;
	level: TierLevel;
	displayName: string;
	order: number;
	totalPerSeries: number;
}

export interface CreateCardDefinitionInput {
	lotId: string;
	seriesId: string;
	tierId: string;
	year: number;
	month: number;
	seriesIndex: number;
	cardNumber: number;
	sideA: CardFragmentRef;
	sideB: CardFragmentRef;
}

export interface UpdateCardDefinitionInput {
	lotId?: string;
	seriesId?: string;
	tierId?: string;
	year?: number;
	month?: number;
	seriesIndex?: number;
	cardNumber?: number;
	sideA?: CardFragmentRef;
	sideB?: CardFragmentRef;
}

/**
 * Repository interface for the catalog domain.
 * All methods are asynchronous to allow easy replacement with a real database.
 */
export interface CatalogRepository {
	// Lots
	createLot(input: CreateLotInput): Promise<Lot>;
	updateLot(lotId: string, input: UpdateLotInput): Promise<Lot | null>;
	findLotById(lotId: string): Promise<Lot | null>;
	findLots(filters: LotFilters): Promise<Lot[]>;

	// Series
	createSeries(input: CreateSeriesInput): Promise<Series>;
	updateSeries(seriesId: string, input: UpdateSeriesInput): Promise<Series | null>;
	findSeriesById(seriesId: string): Promise<Series | null>;
	listSeriesByLot(lotId: string): Promise<Series[]>;

	// Tiers
	createTier(input: CreateTierInput): Promise<Tier>;
	findTierById(tierId: string): Promise<Tier | null>;
	listTiersByLot(lotId: string): Promise<Tier[]>;
	listTiersBySeries(seriesId: string): Promise<Tier[]>;

	// Card definitions
	createCardDefinition(input: CreateCardDefinitionInput): Promise<CardDefinition>;
	bulkCreateCardDefinitions(inputs: CreateCardDefinitionInput[]): Promise<CardDefinition[]>;
	findCardDefinitionById(cardDefId: string): Promise<CardDefinition | null>;
	updateCardDefinition(cardDefId: string, input: UpdateCardDefinitionInput): Promise<CardDefinition | null>;
	deleteCardDefinition(cardDefId: string): Promise<boolean>;
	listCardDefinitions(filters: CardDefinitionFilters): Promise<CardDefinition[]>;
}

/**
 * Simple in-memory implementation of `CatalogRepository` for development and tests.
 * Uses Maps to store entities and returns Promises from all methods.
 */
export class InMemoryCatalogRepository implements CatalogRepository {
	private lots: Map<string, Lot> = new Map();
	private series: Map<string, Series> = new Map();
	private tiers: Map<string, Tier> = new Map();
	private cardDefinitions: Map<string, CardDefinition> = new Map();
	private idCounters: Map<string, number> = new Map();

	private generateId(prefix: string): string {
		const current = this.idCounters.get(prefix) ?? 0;
		const next = current + 1;
		this.idCounters.set(prefix, next);
		return `${prefix}_${next}`;
	}

	// Lots
	public async createLot(input: CreateLotInput): Promise<Lot> {
		const id = this.generateId("lot");
		const createdAt = new Date();
		const status = input.status ?? LotStatus.DRAFT;
		const code = `${input.year}-${String(input.month).padStart(2, "0")}`;
		const lot: Lot = {
			id,
			year: input.year,
			month: input.month,
			code,
			status,
			createdAt,
			updatedAt: createdAt,
		};
		this.lots.set(id, lot);
		return lot;
	}

	public async updateLot(lotId: string, input: UpdateLotInput): Promise<Lot | null> {
		const existing = this.lots.get(lotId);
		if (!existing) return null;
		const updated: Lot = {
			...existing,
			status: input.status ?? existing.status,
			updatedAt: new Date(),
		};
		this.lots.set(lotId, updated);
		return updated;
	}

	public async findLotById(lotId: string): Promise<Lot | null> {
		return this.lots.get(lotId) ?? null;
	}

	public async findLots(filters: LotFilters): Promise<Lot[]> {
		const items = Array.from(this.lots.values());
		return items.filter((l) => {
			if (filters.year !== undefined && l.year !== filters.year) return false;
			if (filters.month !== undefined && l.month !== filters.month) return false;
			if (filters.status !== undefined && l.status !== filters.status) return false;
			return true;
		});
	}

	// Series
	public async createSeries(input: CreateSeriesInput): Promise<Series> {
		const id = this.generateId("series");
		const now = new Date();
		const s: Series = {
			id,
			lotId: input.lotId,
			index: input.index,
			code: input.code,
			name: input.name,
			description: input.description,
			theme: input.theme,
			createdAt: now,
			updatedAt: now,
		};
		this.series.set(id, s);
		return s;
	}

	public async updateSeries(seriesId: string, input: UpdateSeriesInput): Promise<Series | null> {
		const existing = this.series.get(seriesId);
		if (!existing) return null;
		const updated: Series = {
			...existing,
			name: input.name ?? existing.name,
			description: input.description ?? existing.description,
			theme: input.theme ?? existing.theme,
			updatedAt: new Date(),
		};
		this.series.set(seriesId, updated);
		return updated;
	}

	public async findSeriesById(seriesId: string): Promise<Series | null> {
		return this.series.get(seriesId) ?? null;
	}

	public async listSeriesByLot(lotId: string): Promise<Series[]> {
		return Array.from(this.series.values()).filter((s) => s.lotId === lotId);
	}

	// Tiers
	public async createTier(input: CreateTierInput): Promise<Tier> {
		const id = this.generateId("tier");
		const now = new Date();
		const t: Tier = {
			id,
			lotId: input.lotId,
			level: input.level,
			displayName: input.displayName,
			order: input.order,
			totalPerSeries: input.totalPerSeries,
			createdAt: now,
			updatedAt: now,
		};
		this.tiers.set(id, t);
		return t;
	}

	public async findTierById(tierId: string): Promise<Tier | null> {
		return this.tiers.get(tierId) ?? null;
	}

	public async listTiersByLot(lotId: string): Promise<Tier[]> {
		return Array.from(this.tiers.values()).filter((t) => t.lotId === lotId);
	}

	public async listTiersBySeries(seriesId: string): Promise<Tier[]> {
		const series = this.series.get(seriesId);
		if (!series) return [];
		return this.listTiersByLot(series.lotId);
	}

	// Card definitions
	public async createCardDefinition(input: CreateCardDefinitionInput): Promise<CardDefinition> {
		const id = this.generateId("carddef");
		const now = new Date();
		const cd: CardDefinition = {
			id,
			lotId: input.lotId,
			seriesId: input.seriesId,
			tierId: input.tierId,
			year: input.year,
			month: input.month,
			seriesIndex: input.seriesIndex,
			cardNumber: input.cardNumber,
			sideA: input.sideA,
			sideB: input.sideB,
			createdAt: now,
			updatedAt: now,
		};
		this.cardDefinitions.set(id, cd);
		return cd;
	}

	public async bulkCreateCardDefinitions(inputs: CreateCardDefinitionInput[]): Promise<CardDefinition[]> {
		const created: CardDefinition[] = [];
		for (const i of inputs) {
			const cd = await this.createCardDefinition(i);
			created.push(cd);
		}
		return created;
	}

	public async findCardDefinitionById(cardDefId: string): Promise<CardDefinition | null> {
		return this.cardDefinitions.get(cardDefId) ?? null;
	}

	public async updateCardDefinition(cardDefId: string, input: UpdateCardDefinitionInput): Promise<CardDefinition | null> {
		const existing = this.cardDefinitions.get(cardDefId);
		if (!existing) return null;
		const updated: CardDefinition = {
			...existing,
			lotId: input.lotId ?? existing.lotId,
			seriesId: input.seriesId ?? existing.seriesId,
			tierId: input.tierId ?? existing.tierId,
			year: input.year ?? existing.year,
			month: input.month ?? existing.month,
			seriesIndex: input.seriesIndex ?? existing.seriesIndex,
			cardNumber: input.cardNumber ?? existing.cardNumber,
			sideA: input.sideA ?? existing.sideA,
			sideB: input.sideB ?? existing.sideB,
			updatedAt: new Date(),
		};
		this.cardDefinitions.set(cardDefId, updated);
		return updated;
	}

	public async deleteCardDefinition(cardDefId: string): Promise<boolean> {
		return this.cardDefinitions.delete(cardDefId);
	}

	public async listCardDefinitions(filters: CardDefinitionFilters): Promise<CardDefinition[]> {
		const items = Array.from(this.cardDefinitions.values());
		return items.filter((c) => {
			if (filters.lotId !== undefined && c.lotId !== filters.lotId) return false;
			if (filters.seriesId !== undefined && c.seriesId !== filters.seriesId) return false;
			if (filters.tierId !== undefined && c.tierId !== filters.tierId) return false;
			if (filters.year !== undefined && c.year !== filters.year) return false;
			if (filters.month !== undefined && c.month !== filters.month) return false;
			return true;
		});
	}
}
