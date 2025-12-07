import {
  MonthlyArtUnlock,
  AnnualArtUnlock,
  UnlockType,
  MonthlyUnlockFilters,
  AnnualUnlockFilters,
  UserUnlocksOverview,
} from "./unlocks.types";

import { TierLevel } from "../catalog/catalog.types";

/**
 * Input for creating a monthly unlock record.
 */
export interface CreateMonthlyArtUnlockInput {
  userId: string;
  year: number;
  month: number;
  lotId: string;
  tierLevel: TierLevel;
  artworkId: string;
}

/**
 * Input for creating an annual unlock record.
 */
export interface CreateAnnualArtUnlockInput {
  userId: string;
  year: number;
  seriesId: string;
  seriesIndex: number;
  seriesCode: string;
  seriesName: string;
  artworkId: string;
}

/**
 * Repository interface for managing unlock records.
 */
export interface UnlocksRepository {
  // Monthly unlocks
  createMonthlyUnlock(
    input: CreateMonthlyArtUnlockInput
  ): Promise<MonthlyArtUnlock>;
  listMonthlyUnlocksForUser(
    userId: string,
    filters?: MonthlyUnlockFilters
  ): Promise<MonthlyArtUnlock[]>;
  findMonthlyUnlock(
    userId: string,
    year: number,
    month: number,
    tierLevel: TierLevel
  ): Promise<MonthlyArtUnlock | null>;

  // Annual unlocks
  createAnnualUnlock(
    input: CreateAnnualArtUnlockInput
  ): Promise<AnnualArtUnlock>;
  listAnnualUnlocksForUser(
    userId: string,
    filters?: AnnualUnlockFilters
  ): Promise<AnnualArtUnlock[]>;
  findAnnualUnlock(
    userId: string,
    year: number,
    seriesId: string
  ): Promise<AnnualArtUnlock | null>;

  // Combined overview
  getUserUnlocksOverview(userId: string): Promise<UserUnlocksOverview>;
}

/**
 * In-memory implementation of UnlocksRepository.
 * Not intended for production; useful for tests and early development.
 */
export class InMemoryUnlocksRepository implements UnlocksRepository {
  private readonly monthlyUnlocks: Map<string, MonthlyArtUnlock> = new Map();
  private readonly annualUnlocks: Map<string, AnnualArtUnlock> = new Map();
  private readonly idCounters: Map<string, number> = new Map();

  private generateId(prefix: string): string {
    const current = this.idCounters.get(prefix) ?? 0;
    const next = current + 1;
    this.idCounters.set(prefix, next);
    return `${prefix}_${next}`;
  }

  public async createMonthlyUnlock(
    input: CreateMonthlyArtUnlockInput
  ): Promise<MonthlyArtUnlock> {
    const id = this.generateId("mu");
    const now = new Date();
    const rec: MonthlyArtUnlock = {
      id,
      userId: input.userId,
      type: UnlockType.MONTHLY,
      year: input.year,
      month: input.month,
      tierLevel: input.tierLevel,
      lotId: input.lotId,
      artworkId: input.artworkId,
      unlockedAt: now,
    };
    this.monthlyUnlocks.set(id, rec);
    return rec;
  }

  public async listMonthlyUnlocksForUser(
    userId: string,
    filters?: MonthlyUnlockFilters
  ): Promise<MonthlyArtUnlock[]> {
    let items = Array.from(this.monthlyUnlocks.values()).filter(
      (u) => u.userId === userId
    );
    if (filters?.year !== undefined) {
      items = items.filter((u) => u.year === filters.year);
    }
    if (filters?.month !== undefined) {
      items = items.filter((u) => u.month === filters.month);
    }
    if (filters?.tierLevel !== undefined) {
      items = items.filter((u) => u.tierLevel === filters.tierLevel);
    }
    return items;
  }

  public async findMonthlyUnlock(
    userId: string,
    year: number,
    month: number,
    tierLevel: TierLevel
  ): Promise<MonthlyArtUnlock | null> {
    const found = Array.from(this.monthlyUnlocks.values()).find(
      (u) =>
        u.userId === userId &&
        u.year === year &&
        u.month === month &&
        u.tierLevel === tierLevel
    );
    return found ?? null;
  }

  public async createAnnualUnlock(
    input: CreateAnnualArtUnlockInput
  ): Promise<AnnualArtUnlock> {
    const id = this.generateId("au");
    const now = new Date();
    const rec: AnnualArtUnlock = {
      id,
      userId: input.userId,
      type: UnlockType.ANNUAL,
      year: input.year,
      seriesId: input.seriesId,
      seriesIndex: input.seriesIndex,
      seriesCode: input.seriesCode,
      seriesName: input.seriesName,
      artworkId: input.artworkId,
      unlockedAt: now,
    };
    this.annualUnlocks.set(id, rec);
    return rec;
  }

  public async listAnnualUnlocksForUser(
    userId: string,
    filters?: AnnualUnlockFilters
  ): Promise<AnnualArtUnlock[]> {
    let items = Array.from(this.annualUnlocks.values()).filter(
      (u) => u.userId === userId
    );
    if (filters?.year !== undefined) {
      items = items.filter((u) => u.year === filters.year);
    }
    if (filters?.seriesId !== undefined) {
      items = items.filter((u) => u.seriesId === filters.seriesId);
    }
    return items;
  }

  public async findAnnualUnlock(
    userId: string,
    year: number,
    seriesId: string
  ): Promise<AnnualArtUnlock | null> {
    const found = Array.from(this.annualUnlocks.values()).find(
      (u) => u.userId === userId && u.year === year && u.seriesId === seriesId
    );
    return found ?? null;
  }

  public async getUserUnlocksOverview(
    userId: string
  ): Promise<UserUnlocksOverview> {
    const monthly = Array.from(this.monthlyUnlocks.values()).filter(
      (u) => u.userId === userId
    );
    const annual = Array.from(this.annualUnlocks.values()).filter(
      (u) => u.userId === userId
    );
    return {
      userId,
      monthlyUnlocks: monthly,
      annualUnlocks: annual,
    } as UserUnlocksOverview;
  }
}
