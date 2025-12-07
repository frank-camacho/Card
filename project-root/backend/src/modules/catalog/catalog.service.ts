// Catalog service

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

import {
	CatalogRepository,
	CreateLotInput,
	UpdateLotInput,
	CreateSeriesInput,
	UpdateSeriesInput,
	CreateTierInput,
	CreateCardDefinitionInput,
	UpdateCardDefinitionInput,
} from "./catalog.repository";

/**
 * Service interface for catalog domain.
 */
export interface CatalogService {
	// Lots
	createLot(input: CreateLotInput): Promise<Lot>;
	publishLot(lotId: string): Promise<Lot>;
	closeLot(lotId: string): Promise<Lot>;
	getLotById(lotId: string): Promise<Lot | null>;
	findLots(filters: LotFilters): Promise<Lot[]>;
	listActiveLots(): Promise<Lot[]>;

	// Series
	createSeries(input: CreateSeriesInput): Promise<Series>;
	updateSeries(seriesId: string, input: UpdateSeriesInput): Promise<Series>;
	listSeriesByLot(lotId: string): Promise<Series[]>;

	// Tiers
	createTier(input: CreateTierInput): Promise<Tier>;
	defineTiersForLot(lotId: string, tierConfigs: TierConfig[]): Promise<Tier[]>;
	listTiersByLot(lotId: string): Promise<Tier[]>;

	// Card definitions
	generateCardDefinitionsForLot(lotId: string): Promise<CardDefinition[]>;
	createCardDefinition(input: CreateCardDefinitionInput): Promise<CardDefinition>;
	updateCardDefinition(cardDefId: string, input: UpdateCardDefinitionInput): Promise<CardDefinition>;
	deleteCardDefinition(cardDefId: string): Promise<void>;
	listCardDefinitions(filters: CardDefinitionFilters): Promise<CardDefinition[]>;
	getCardDefinitionById(cardDefId: string): Promise<CardDefinition | null>;
}

/**
 * Default implementation of CatalogService.
 * Coordinates higher-level operations using a CatalogRepository instance.
 */
export class DefaultCatalogService implements CatalogService {
	constructor(private readonly repository: CatalogRepository) {}

	// --- Lots ---------------------------------------------------------------
	public async createLot(input: CreateLotInput): Promise<Lot> {
		if (typeof input.year !== "number" || input.year <= 0) throw new Error("Invalid year");
		if (typeof input.month !== "number" || input.month < 1 || input.month > 12) throw new Error("Invalid month");
		return this.repository.createLot(input);
	}

	public async publishLot(lotId: string): Promise<Lot> {
		const lot = await this.repository.findLotById(lotId);
		if (!lot) throw new Error("Lot not found");
		if (lot.status === LotStatus.CLOSED) throw new Error("Lot is already closed");
		if (lot.status === LotStatus.PUBLISHED) return lot;
		const updated = await this.repository.updateLot(lotId, { status: LotStatus.PUBLISHED });
		if (!updated) throw new Error("Lot not found");
		return updated;
	}

	public async closeLot(lotId: string): Promise<Lot> {
		const lot = await this.repository.findLotById(lotId);
		if (!lot) throw new Error("Lot not found");
		if (lot.status === LotStatus.CLOSED) return lot;
		const updated = await this.repository.updateLot(lotId, { status: LotStatus.CLOSED });
		if (!updated) throw new Error("Lot not found");
		return updated;
	}

	public async getLotById(lotId: string): Promise<Lot | null> {
		return this.repository.findLotById(lotId);
	}

	public async findLots(filters: LotFilters): Promise<Lot[]> {
		return this.repository.findLots(filters);
	}

	public async listActiveLots(): Promise<Lot[]> {
		return this.repository.findLots({ status: LotStatus.PUBLISHED });
	}

	// --- Series -------------------------------------------------------------
	public async createSeries(input: CreateSeriesInput): Promise<Series> {
		const lot = await this.repository.findLotById(input.lotId);
		if (!lot) throw new Error("Lot not found");
		// ensure index is unique within the lot
		const existing = await this.repository.listSeriesByLot(input.lotId);
		if (existing.some((s) => s.index === input.index)) throw new Error("Series index already in use in the lot");
		return this.repository.createSeries(input);
	}

	public async updateSeries(seriesId: string, input: UpdateSeriesInput): Promise<Series> {
		const updated = await this.repository.updateSeries(seriesId, input);
		if (!updated) throw new Error("Series not found");
		return updated;
	}

	public async listSeriesByLot(lotId: string): Promise<Series[]> {
		const list = await this.repository.listSeriesByLot(lotId);
		return list.sort((a, b) => a.index - b.index);
	}

	// --- Tiers --------------------------------------------------------------
	public async createTier(input: CreateTierInput): Promise<Tier> {
		if (typeof input.totalPerSeries !== "number" || input.totalPerSeries < 0) throw new Error("Invalid totalPerSeries");
		return this.repository.createTier(input);
	}

	public async defineTiersForLot(lotId: string, tierConfigs: TierConfig[]): Promise<Tier[]> {
		const lot = await this.repository.findLotById(lotId);
		if (!lot) throw new Error("Lot not found");
		// validate duplicates
		const orders = new Set<number>();
		const levels = new Set<TierLevel>();
		for (const c of tierConfigs) {
			if (orders.has(c.order)) throw new Error("Duplicate tier order in configuration");
			if (levels.has(c.level)) throw new Error("Duplicate tier level in configuration");
			orders.add(c.order);
			levels.add(c.level);
		}
		// create tiers in provided order
		const created: Tier[] = [];
		for (const cfg of tierConfigs) {
			const t = await this.createTier({
				lotId,
				level: cfg.level,
				displayName: cfg.level.toString(),
				order: cfg.order,
				totalPerSeries: cfg.totalPerSeries,
			});
			created.push(t);
		}
		return created.sort((a, b) => a.order - b.order);
	}

	public async listTiersByLot(lotId: string): Promise<Tier[]> {
		const list = await this.repository.listTiersByLot(lotId);
		return list.sort((a, b) => a.order - b.order);
	}

	// --- Card definitions --------------------------------------------------
	public async generateCardDefinitionsForLot(lotId: string): Promise<CardDefinition[]> {
		const lot = await this.repository.findLotById(lotId);
		if (!lot) throw new Error("Lot not found");

		const seriesList = await this.repository.listSeriesByLot(lotId);
		if (!seriesList || seriesList.length === 0) throw new Error("Cannot generate card definitions: lot has no series");
		if (seriesList.length !== 10) throw new Error("Cannot generate card definitions: lot must have exactly 10 series");

		const tiers = await this.listTiersByLot(lotId);
		if (!tiers || tiers.length === 0) throw new Error("Cannot generate card definitions: lot has no tiers");

		const totalPerSeriesSum = tiers.reduce((s, t) => s + t.totalPerSeries, 0);
		if (totalPerSeriesSum !== 100) throw new Error("Cannot generate card definitions: tiers totalPerSeries must sum to 100");

		// ensure series ordered by index
		const orderedSeries = seriesList.slice().sort((a, b) => a.index - b.index);
		const orderedTiers = tiers.slice().sort((a, b) => a.order - b.order);

		const inputs: CreateCardDefinitionInput[] = [];

		for (const s of orderedSeries) {
			let cardNumber = 1;
			for (const t of orderedTiers) {
				for (let i = 0; i < t.totalPerSeries; i++) {
					const sideA: CardFragmentRef = {
						artworkId: `annual-${lot.year}-${s.id}`,
						fragmentIndex: s.index * 100 + (cardNumber - 1),
					};
					const sideB: CardFragmentRef = {
						artworkId: `monthly-${lot.year}-${lot.month}-tier-${t.level}`,
						fragmentIndex: s.index,
					};
					inputs.push({
						lotId: lot.id,
						seriesId: s.id,
						tierId: t.id,
						year: lot.year,
						month: lot.month,
						seriesIndex: s.index,
						cardNumber,
						sideA,
						sideB,
					});
					cardNumber += 1;
				}
			}
			// sanity: cardNumber should have advanced to 101
			if (cardNumber !== 101) {
				// This should not happen because we validated sum === 100
				throw new Error("Internal error generating card numbers for series");
			}
		}

		const created = await this.repository.bulkCreateCardDefinitions(inputs);
		return created;
	}

	public async listCardDefinitions(filters: CardDefinitionFilters): Promise<CardDefinition[]> {
		return this.repository.listCardDefinitions(filters);
	}

	public async getCardDefinitionById(cardDefId: string): Promise<CardDefinition | null> {
		return this.repository.findCardDefinitionById(cardDefId);
	}

	public async createCardDefinition(input: CreateCardDefinitionInput): Promise<CardDefinition> {
		this.validateYearMonth(input.year, input.month);
		await this.ensureCatalogRefs(input.lotId, input.seriesId, input.tierId);
		return this.repository.createCardDefinition(input);
	}

	public async updateCardDefinition(cardDefId: string, input: UpdateCardDefinitionInput): Promise<CardDefinition> {
		const existing = await this.repository.findCardDefinitionById(cardDefId);
		if (!existing) throw new Error("Card definition not found");

		const year = input.year ?? existing.year;
		const month = input.month ?? existing.month;
		this.validateYearMonth(year, month);

		const lotId = input.lotId ?? existing.lotId;
		const seriesId = input.seriesId ?? existing.seriesId;
		const tierId = input.tierId ?? existing.tierId;
		await this.ensureCatalogRefs(lotId, seriesId, tierId);

		const updated = await this.repository.updateCardDefinition(cardDefId, input);
		if (!updated) throw new Error("Card definition not found");
		return updated;
	}

	public async deleteCardDefinition(cardDefId: string): Promise<void> {
		const deleted = await this.repository.deleteCardDefinition(cardDefId);
		if (!deleted) throw new Error("Card definition not found");
	}

	private async ensureCatalogRefs(lotId: string, seriesId: string, tierId: string) {
		const lot = await this.repository.findLotById(lotId);
		if (!lot) throw new Error("Lot not found");
		const series = await this.repository.findSeriesById(seriesId);
		if (!series) throw new Error("Series not found");
		if (series.lotId !== lotId) throw new Error("Series does not belong to lot");
		const tier = await this.repository.findTierById(tierId);
		if (!tier) throw new Error("Tier not found");
		if (tier.lotId !== lotId) throw new Error("Tier does not belong to lot");
	}

	private validateYearMonth(year: number, month: number) {
		if (!Number.isInteger(year) || year <= 0) throw new Error("Invalid year");
		if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error("Invalid month");
	}
}

 
