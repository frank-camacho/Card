import {
  UnlockType,
  MonthlyArtUnlock,
  AnnualArtUnlock,
  MonthlyUnlockFilters,
  AnnualUnlockFilters,
  UserMonthlyUnlockView,
  UserAnnualUnlockView,
  UserUnlocksOverview,
} from "./unlocks.types";

import {
  UnlocksRepository,
  CreateMonthlyArtUnlockInput,
  CreateAnnualArtUnlockInput,
} from "./unlocks.repository";

import { InventoryService } from "../inventory/inventory.service";
import { MonthlySetProgress, AnnualSeriesProgress, UserProgressOverview } from "../inventory/inventory.types";

import { CatalogRepository } from "../catalog/catalog.repository";
import { Series } from "../catalog/catalog.types";

/**
 * UnlocksService exposes high-level operations for detecting and creating
 * unlock records when users complete monthly or annual sets.
 */
export interface UnlocksService {
  checkAndUnlockMonthly(userId: string, year: number, month: number, tierLevel: import("../catalog/catalog.types").TierLevel, lotId: string): Promise<MonthlyArtUnlock | null>;
  checkAndUnlockAnnual(userId: string, year: number, seriesId: string): Promise<AnnualArtUnlock | null>;

  listMonthlyUnlocksForUser(userId: string, filters?: MonthlyUnlockFilters): Promise<MonthlyArtUnlock[]>;
  listAnnualUnlocksForUser(userId: string, filters?: AnnualUnlockFilters): Promise<AnnualArtUnlock[]>;
  getUserUnlocksOverview(userId: string): Promise<UserUnlocksOverview>;

  getUserMonthlyUnlockViews(userId: string): Promise<UserMonthlyUnlockView[]>;
  getUserAnnualUnlockViews(userId: string): Promise<UserAnnualUnlockView[]>;

  autoCheckAllUnlocksForUser?(userId: string): Promise<void>;
}

/**
 * Default implementation of UnlocksService.
 */
export class DefaultUnlocksService implements UnlocksService {
  constructor(
    private readonly unlocksRepository: UnlocksRepository,
    private readonly inventoryService: InventoryService,
    private readonly catalogRepository: CatalogRepository,
  ) {}

  /**
   * Check user's monthly progress and create a monthly unlock if completed.
   */
  public async checkAndUnlockMonthly(
    userId: string,
    year: number,
    month: number,
    tierLevel: import("../catalog/catalog.types").TierLevel,
    lotId: string,
  ): Promise<MonthlyArtUnlock | null> {
    // Load progress overview
    const overview = await this.inventoryService.getUserProgressOverview(userId);
    const monthly = this.findMonthlyProgress(overview, year, month, tierLevel);
    if (!monthly || !monthly.isComplete) return null;

    // Prevent duplicates
    const existing = await this.unlocksRepository.findMonthlyUnlock(userId, year, month, tierLevel);
    if (existing) return existing;

    // Build artworkId placeholder
    const artworkId = this.buildMonthlyArtworkId(year, month, tierLevel, lotId);

    const input: CreateMonthlyArtUnlockInput = {
      userId,
      year,
      month,
      lotId,
      tierLevel,
      artworkId,
    };

    const created = await this.unlocksRepository.createMonthlyUnlock(input);
    return created;
  }

  /**
   * Check user's annual progress and create an annual unlock if completed.
   */
  public async checkAndUnlockAnnual(userId: string, year: number, seriesId: string): Promise<AnnualArtUnlock | null> {
    const overview = await this.inventoryService.getUserProgressOverview(userId);
    const annual = this.findAnnualProgress(overview, year, seriesId);
    if (!annual || !annual.isComplete) return null;

    const existing = await this.unlocksRepository.findAnnualUnlock(userId, year, seriesId);
    if (existing) return existing;

    // Fetch series metadata
    const series = await this.catalogRepository.findSeriesById(seriesId);
    const artworkId = this.buildAnnualArtworkId(year, seriesId);

    const input: CreateAnnualArtUnlockInput = {
      userId,
      year,
      seriesId,
      seriesIndex: series?.index ?? 0,
      seriesCode: series?.code ?? seriesId,
      seriesName: series?.name ?? seriesId,
      artworkId,
    };

    const created = await this.unlocksRepository.createAnnualUnlock(input);
    return created;
  }

  public async listMonthlyUnlocksForUser(userId: string, filters?: MonthlyUnlockFilters): Promise<MonthlyArtUnlock[]> {
    return this.unlocksRepository.listMonthlyUnlocksForUser(userId, filters);
  }

  public async listAnnualUnlocksForUser(userId: string, filters?: AnnualUnlockFilters): Promise<AnnualArtUnlock[]> {
    return this.unlocksRepository.listAnnualUnlocksForUser(userId, filters);
  }

  public async getUserUnlocksOverview(userId: string): Promise<UserUnlocksOverview> {
    return this.unlocksRepository.getUserUnlocksOverview(userId);
  }

  public async getUserMonthlyUnlockViews(userId: string): Promise<UserMonthlyUnlockView[]> {
    const unlocks = await this.unlocksRepository.listMonthlyUnlocksForUser(userId);
    const progressOverview = await this.inventoryService.getUserProgressOverview(userId);
    const views: UserMonthlyUnlockView[] = unlocks.map((u) => ({ unlock: u, progressAtUnlock: this.matchMonthlyProgress(progressOverview, u) }));
    return views;
  }

  public async getUserAnnualUnlockViews(userId: string): Promise<UserAnnualUnlockView[]> {
    const unlocks = await this.unlocksRepository.listAnnualUnlocksForUser(userId);
    const progressOverview = await this.inventoryService.getUserProgressOverview(userId);
    const views: UserAnnualUnlockView[] = unlocks.map((u) => ({ unlock: u, progressAtUnlock: this.matchAnnualProgress(progressOverview, u) }));
    return views;
  }

  /**
   * Optional helper that scans a user's progress and attempts to create any
   * missing unlock records. Implemented here for convenience; can be called
   * by scheduled jobs.
   */
  public async autoCheckAllUnlocksForUser(userId: string): Promise<void> {
    const overview = await this.inventoryService.getUserProgressOverview(userId);

    // Monthly
    for (const m of overview.monthlyProgress) {
      if (!m.isComplete) continue;
      const lotId =
        m.lotId ||
        (await this.deriveLotIdFromCatalog(userId, m.year, m.month, m.tierLevel));
      if (!lotId) continue;
      // ignore result
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      await this.checkAndUnlockMonthly(userId, m.year, m.month, m.tierLevel, lotId);
    }

    // Annual
    for (const a of overview.annualProgress) {
      if (!a.isComplete) continue;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      await this.checkAndUnlockAnnual(userId, a.year, a.seriesId);
    }
  }

  // -------------------- Private helpers -------------------------------

  private findMonthlyProgress(overview: UserProgressOverview, year: number, month: number, tierLevel: import("../catalog/catalog.types").TierLevel): MonthlySetProgress | undefined {
    return overview.monthlyProgress.find((m) => m.year === year && m.month === month && m.tierLevel === tierLevel);
  }

  private findAnnualProgress(overview: UserProgressOverview, year: number, seriesId: string): AnnualSeriesProgress | undefined {
    return overview.annualProgress.find((a) => a.year === year && a.seriesId === seriesId);
  }

  private matchMonthlyProgress(overview: UserProgressOverview, unlock: MonthlyArtUnlock): MonthlySetProgress {
    const p = overview.monthlyProgress.find((m) => m.year === unlock.year && m.month === unlock.month && m.tierLevel === unlock.tierLevel);
    // If not found, return an empty progress snapshot
    return p ?? { year: unlock.year, month: unlock.month, lotId: unlock.lotId, tierLevel: unlock.tierLevel, requiredFragments: 10, ownedFragments: 0, isComplete: false };
  }

  private matchAnnualProgress(overview: UserProgressOverview, unlock: AnnualArtUnlock): AnnualSeriesProgress {
    const p = overview.annualProgress.find((a) => a.year === unlock.year && a.seriesId === unlock.seriesId);
    return p ?? { year: unlock.year, seriesId: unlock.seriesId, seriesIndex: unlock.seriesIndex, seriesCode: unlock.seriesCode, seriesName: unlock.seriesName, requiredFragments: 1200, ownedFragments: 0, isComplete: false };
  }

  private buildMonthlyArtworkId(
    year: number,
    month: number,
    tierLevel: import("../catalog/catalog.types").TierLevel,
    lotId: string
  ): string {
    return `monthly_${year}_${String(month).padStart(2, "0")}_${tierLevel}_${lotId}`;
  }

  private buildAnnualArtworkId(year: number, seriesId: string): string {
    return `annual_${year}_${seriesId}`;
  }

  private async deriveLotIdFromCatalog(
    userId: string,
    year: number,
    month: number,
    tierLevel: import("../catalog/catalog.types").TierLevel
  ): Promise<string | null> {
    const cards = await this.inventoryService.listUserCards(userId, {
      year,
      month,
      tierLevel,
    });
    if (cards.length === 0) return null;
    return cards[0].lotId;
  }
}

