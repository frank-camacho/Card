import {
  CardInstance,
  CardInstanceStatus,
  InventoryFilters,
  UserCardView,
  CollectionSummary,
  CollectionSummaryByTier,
  CollectionSummaryBySeries,
  MonthlySetProgress,
  AnnualSeriesProgress,
  UserProgressOverview,
} from "./inventory.types";

import {
  InventoryRepository,
  CreateCardInstanceInput,
} from "./inventory.repository";

import {
  CardDefinition,
  TierLevel,
  Lot,
  Series,
  Tier,
} from "../catalog/catalog.types";

import { CatalogRepository } from "../catalog/catalog.repository";

/**
 * Inventory service interface exposing high-level operations on a user's collection.
 */
export interface InventoryService {
  grantCardToUser(
    userId: string,
    cardDefinitionId: string
  ): Promise<CardInstance>;
  grantMultipleCardsToUser(
    userId: string,
    cardDefinitionIds: string[]
  ): Promise<CardInstance[]>;
  listUserCards(
    userId: string,
    filters?: InventoryFilters
  ): Promise<UserCardView[]>;
  getUserCardInstancesForDefinition(
    userId: string,
    cardDefinitionId: string
  ): Promise<CardInstance[]>;
  transferCardBetweenUsers(
    cardInstanceId: string,
    fromUserId: string,
    toUserId: string
  ): Promise<CardInstance>;
  updateCardInstanceStatus(
    cardInstanceId: string,
    status: CardInstanceStatus
  ): Promise<CardInstance>;
  getUserCollectionSummary(userId: string): Promise<CollectionSummary>;
  getUserProgressOverview(userId: string): Promise<UserProgressOverview>;
}

/**
 * Default implementation of InventoryService.
 * Coordinates inventory repository and catalog repository to build views and summaries.
 */
export class DefaultInventoryService implements InventoryService {
  constructor(
    private readonly inventoryRepo: InventoryRepository,
    private readonly catalogRepo: CatalogRepository
  ) {}

  // --- Basic operations --------------------------------------------------
  public async grantCardToUser(
    userId: string,
    cardDefinitionId: string
  ): Promise<CardInstance> {
    const input: CreateCardInstanceInput = { userId, cardDefinitionId };
    return this.inventoryRepo.createCardInstance(input);
  }

  public async grantMultipleCardsToUser(
    userId: string,
    cardDefinitionIds: string[]
  ): Promise<CardInstance[]> {
    const inputs: CreateCardInstanceInput[] = cardDefinitionIds.map(
      (cdId) => ({ userId, cardDefinitionId: cdId })
    );
    return this.inventoryRepo.bulkCreateCardInstances(inputs);
  }

  public async getUserCardInstancesForDefinition(
    userId: string,
    cardDefinitionId: string
  ): Promise<CardInstance[]> {
    return this.inventoryRepo.listCardInstancesByUserAndDefinition(
      userId,
      cardDefinitionId
    );
  }

  public async transferCardBetweenUsers(
    cardInstanceId: string,
    fromUserId: string,
    toUserId: string
  ): Promise<CardInstance> {
    const result = await this.inventoryRepo.transferCardInstance(
      cardInstanceId,
      fromUserId,
      toUserId
    );
    if (!result) throw new Error("Transfer not allowed");
    return result;
  }

  public async updateCardInstanceStatus(
    cardInstanceId: string,
    status: CardInstanceStatus
  ): Promise<CardInstance> {
    const result = await this.inventoryRepo.updateCardInstanceStatus(
      cardInstanceId,
      { status }
    );
    if (!result) throw new Error("Card instance not found");
    return result;
  }

  // --- Listing / Views --------------------------------------------------
  public async listUserCards(
    userId: string,
    filters?: InventoryFilters
  ): Promise<UserCardView[]> {
    // First, get instances (repo may filter by status)
    const instances = await this.inventoryRepo.listCardInstancesByUser(
      userId,
      filters
    );

    // Collect distinct cardDefinitionIds
    const defIds = Array.from(
      new Set(instances.map((i) => i.cardDefinitionId))
    );

    // Fetch card definitions
    const defsMap = new Map<string, CardDefinition>();
    await Promise.all(
      defIds.map(async (id) => {
        const d = await this.catalogRepo.findCardDefinitionById(id);
        if (!d) throw new Error(`CardDefinition not found: ${id}`);
        defsMap.set(id, d);
      })
    );

    // Cache related catalog entities to minimize repo calls
    const seriesCache = new Map<string, Series>();
    const tierCache = new Map<string, Tier>();
    const lotCache = new Map<string, Lot>();

    const views: UserCardView[] = [];

    for (const inst of instances) {
      const def = defsMap.get(inst.cardDefinitionId)!;

      // fetch series
      let series = seriesCache.get(def.seriesId);
      if (!series) {
        const found = await this.catalogRepo.findSeriesById(def.seriesId);
        if (!found) {
          throw new Error(`Series not found: ${def.seriesId}`);
        }
        series = found;
        seriesCache.set(def.seriesId, series);
      }

      // fetch tier
      let tier = tierCache.get(def.tierId);
      if (!tier) {
        const found = await this.catalogRepo.findTierById(def.tierId);
        if (!found) {
          throw new Error(`Tier not found: ${def.tierId}`);
        }
        tier = found;
        tierCache.set(def.tierId, tier);
      }

      // fetch lot
      let lot = lotCache.get(def.lotId);
      if (!lot) {
        const found = await this.catalogRepo.findLotById(def.lotId);
        if (!found) {
          throw new Error(`Lot not found: ${def.lotId}`);
        }
        lot = found;
        lotCache.set(def.lotId, lot);
      }

      const view: UserCardView = {
        instanceId: inst.id,
        userId: inst.userId,
        cardDefinitionId: inst.cardDefinitionId,

        lotId: def.lotId,
        lotCode: lot.code,
        year: def.year,
        month: def.month,

        seriesId: def.seriesId,
        seriesIndex: def.seriesIndex,
        seriesCode: series.code,
        seriesName: series.name,

        tierId: def.tierId,
        tierLevel: tier.level as TierLevel,
        tierDisplayName: tier.displayName,

        cardNumber: def.cardNumber,
        status: inst.status,
        obtainedAt: inst.obtainedAt,
      };

      views.push(view);
    }

    // Apply additional filters at service level (lotId, seriesId, tierId, year, month, tierLevel)
    let filtered = views;
    if (filters) {
      if (filters.lotId) filtered = filtered.filter((v) => v.lotId === filters.lotId);
      if (filters.seriesId) filtered = filtered.filter((v) => v.seriesId === filters.seriesId);
      if (filters.tierId) filtered = filtered.filter((v) => v.tierId === filters.tierId);
      if (filters.year !== undefined) filtered = filtered.filter((v) => v.year === filters.year);
      if (filters.month !== undefined) filtered = filtered.filter((v) => v.month === filters.month);
      if (filters.tierLevel !== undefined) {
        filtered = filtered.filter((v) => v.tierLevel === filters.tierLevel);
      }
    }

    return filtered;
  }

  // --- Collection summary -----------------------------------------------
  public async getUserCollectionSummary(
    userId: string
  ): Promise<CollectionSummary> {
    const views = await this.listUserCards(userId);
    const totalCardInstances = views.length;
    const uniqueDefs = new Set(
      views.map((v) => v.cardDefinitionId)
    ).size;

    // byTier
    const byTierMap = new Map<
      TierLevel,
      { totalOwned: number; defs: Set<string> }
    >();
    for (const v of views) {
      const entry =
        byTierMap.get(v.tierLevel) ?? {
          totalOwned: 0,
          defs: new Set<string>(),
        };
      entry.totalOwned += 1;
      entry.defs.add(v.cardDefinitionId);
      byTierMap.set(v.tierLevel, entry);
    }

    const byTier: CollectionSummaryByTier[] = Array.from(
      byTierMap.entries()
    ).map(([tierLevel, data]) => ({
      tierLevel,
      totalOwned: data.totalOwned,
      uniqueDefinitionsOwned: data.defs.size,
    }));

    // bySeries
    const bySeriesMap = new Map<
      string,
      {
        seriesIndex: number;
        seriesCode: string;
        seriesName: string;
        defs: Set<string>;
      }
    >();
    for (const v of views) {
      const existing =
        bySeriesMap.get(v.seriesId) ??
        {
          seriesIndex: v.seriesIndex,
          seriesCode: v.seriesCode,
          seriesName: v.seriesName,
          defs: new Set<string>(),
        };
      existing.defs.add(v.cardDefinitionId);
      bySeriesMap.set(v.seriesId, existing);
    }

    const bySeries: CollectionSummaryBySeries[] = await Promise.all(
      Array.from(bySeriesMap.entries()).map(async ([seriesId, data]) => {
        const totalDefs = await this.catalogRepo.listCardDefinitions({ seriesId });
        return {
          seriesId,
          seriesIndex: data.seriesIndex,
          seriesCode: data.seriesCode,
          seriesName: data.seriesName,
          totalDefinitionsInSeries: totalDefs.length,
          ownedDefinitionsInSeries: data.defs.size,
        };
      })
    );

    const summary: CollectionSummary = {
      userId,
      totalCardInstances,
      totalUniqueCardDefinitions: uniqueDefs,
      byTier,
      bySeries,
    };
    return summary;
  }

  // --- Progress overview ------------------------------------------------
  public async getUserProgressOverview(
    userId: string
  ): Promise<UserProgressOverview> {
    const views = await this.listUserCards(userId);

    // Monthly progress grouping by (year, month, tierLevel)
    const monthlyMap = new Map<
      string,
      { year: number; month: number; tierLevel: TierLevel; seriesSet: Set<string> }
    >();
    for (const v of views) {
      const key = `${v.year}-${v.month}-${v.tierLevel}`;
      const entry =
        monthlyMap.get(key) ??
        {
          year: v.year,
          month: v.month,
          tierLevel: v.tierLevel,
          seriesSet: new Set<string>(),
        };
      entry.seriesSet.add(v.seriesId);
      monthlyMap.set(key, entry);
    }

    const monthlyProgress: MonthlySetProgress[] = Array.from(
      monthlyMap.values()
    ).map((e) => ({
      year: e.year,
      month: e.month,
      lotId: this.getLotForMonthlyProgress(views, e.year, e.month, e.tierLevel),
      tierLevel: e.tierLevel,
      requiredFragments: 10,
      ownedFragments: e.seriesSet.size,
      isComplete: e.seriesSet.size >= 10,
    }));

    // Annual progress grouping by (year, seriesId)
    const annualMap = new Map<
      string,
      {
        year: number;
        seriesId: string;
        seriesIndex: number;
        seriesCode: string;
        seriesName: string;
        defs: Set<string>;
      }
    >();
    for (const v of views) {
      const key = `${v.year}-${v.seriesId}`;
      const entry =
        annualMap.get(key) ??
        {
          year: v.year,
          seriesId: v.seriesId,
          seriesIndex: v.seriesIndex,
          seriesCode: v.seriesCode,
          seriesName: v.seriesName,
          defs: new Set<string>(),
        };
      entry.defs.add(v.cardDefinitionId);
      annualMap.set(key, entry);
    }

    const annualProgress: AnnualSeriesProgress[] = Array.from(
      annualMap.values()
    ).map((e) => ({
      year: e.year,
      seriesId: e.seriesId,
      seriesIndex: e.seriesIndex,
      seriesCode: e.seriesCode,
      seriesName: e.seriesName,
      requiredFragments: 1200,
      ownedFragments: e.defs.size,
      isComplete: e.defs.size >= 1200,
    }));

    const collectionSummary = await this.getUserCollectionSummary(userId);

    const overview: UserProgressOverview = {
      userId,
      collectionSummary,
      monthlyProgress,
      annualProgress,
    };

    return overview;
  }

  // Convenience helper: get progress limited to a specific year.
  public async getUserProgressForYear(
    userId: string,
    year: number
  ): Promise<UserProgressOverview> {
    const overview = await this.getUserProgressOverview(userId);
    return {
      ...overview,
      monthlyProgress: overview.monthlyProgress.filter((m) => m.year === year),
      annualProgress: overview.annualProgress.filter((a) => a.year === year),
    };
  }

  private getLotForMonthlyProgress(
    views: UserCardView[],
    year: number,
    month: number,
    tierLevel: TierLevel
  ): string {
    const match = views.find(
      (v) => v.year === year && v.month === month && v.tierLevel === tierLevel
    );
    return match?.lotId ?? "";
  }
}
