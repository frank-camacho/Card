/**
 * Inventory repository (in-memory)
 *
 * Implements persistence for CardInstance entities in memory. All methods are
 * asynchronous to allow easy migration to a real database implementation.
 */

import {
  CardInstance,
  CardInstanceStatus,
  InventoryFilters,
} from "./inventory.types";

/** Input for creating a CardInstance. */
export interface CreateCardInstanceInput {
  userId: string;
  cardDefinitionId: string;
  status?: CardInstanceStatus; // defaults to ACTIVE
  obtainedAt?: Date; // defaults to now
}

/** Input for updating a CardInstance's status. */
export interface UpdateCardInstanceStatusInput {
  status: CardInstanceStatus;
}

/**
 * Repository interface for inventory card instances.
 */
export interface InventoryRepository {
  createCardInstance(input: CreateCardInstanceInput): Promise<CardInstance>;
  bulkCreateCardInstances(inputs: CreateCardInstanceInput[]): Promise<CardInstance[]>;
  findCardInstanceById(cardInstanceId: string): Promise<CardInstance | null>;
  listCardInstancesByUser(userId: string, filters?: InventoryFilters): Promise<CardInstance[]>;
  listCardInstancesByUserAndDefinition(userId: string, cardDefinitionId: string): Promise<CardInstance[]>;
  updateCardInstanceStatus(cardInstanceId: string, input: UpdateCardInstanceStatusInput): Promise<CardInstance | null>;
  transferCardInstance(cardInstanceId: string, fromUserId: string, toUserId: string): Promise<CardInstance | null>;
  countUserCardInstances(userId: string): Promise<number>;
}

/**
 * Simple in-memory implementation of InventoryRepository for development and tests.
 */
export class InMemoryInventoryRepository implements InventoryRepository {
  private readonly cardInstances: Map<string, CardInstance> = new Map();
  private readonly idCounters: Map<string, number> = new Map();

  private generateId(prefix: string): string {
    const current = this.idCounters.get(prefix) ?? 0;
    const next = current + 1;
    this.idCounters.set(prefix, next);
    return `${prefix}_${next}`;
  }

  public async createCardInstance(input: CreateCardInstanceInput): Promise<CardInstance> {
    const id = this.generateId("ci");
    const now = new Date();
    const status = input.status ?? CardInstanceStatus.ACTIVE;
    const obtainedAt = input.obtainedAt ?? now;
    const inst: CardInstance = {
      id,
      userId: input.userId,
      cardDefinitionId: input.cardDefinitionId,
      status,
      obtainedAt,
      createdAt: now,
      updatedAt: now,
    };
    this.cardInstances.set(id, inst);
    return inst;
  }

  public async bulkCreateCardInstances(inputs: CreateCardInstanceInput[]): Promise<CardInstance[]> {
    const created: CardInstance[] = [];
    for (const i of inputs) {
      const ci = await this.createCardInstance(i);
      created.push(ci);
    }
    return created;
  }

  public async findCardInstanceById(cardInstanceId: string): Promise<CardInstance | null> {
    return this.cardInstances.get(cardInstanceId) ?? null;
  }

  public async listCardInstancesByUser(userId: string, filters?: InventoryFilters): Promise<CardInstance[]> {
    let items = Array.from(this.cardInstances.values()).filter((c) => c.userId === userId);
    // Filter by status if provided
    if (filters?.status !== undefined) {
      items = items.filter((c) => c.status === filters.status);
    }
    // TODO: Filters such as lotId, seriesId, tierId, year, month, tierLevel
    // require joining with catalog data (CardDefinition). That responsibility
    // belongs to the service layer which can combine repositories. Implement
    // cross-repository filtering in the service.
    return items;
  }

  public async listCardInstancesByUserAndDefinition(userId: string, cardDefinitionId: string): Promise<CardInstance[]> {
    return Array.from(this.cardInstances.values()).filter(
      (c) => c.userId === userId && c.cardDefinitionId === cardDefinitionId,
    );
  }

  public async updateCardInstanceStatus(cardInstanceId: string, input: UpdateCardInstanceStatusInput): Promise<CardInstance | null> {
    const existing = this.cardInstances.get(cardInstanceId);
    if (!existing) return null;
    const updated: CardInstance = {
      ...existing,
      status: input.status,
      updatedAt: new Date(),
    };
    this.cardInstances.set(cardInstanceId, updated);
    return updated;
  }

  public async transferCardInstance(cardInstanceId: string, fromUserId: string, toUserId: string): Promise<CardInstance | null> {
    const existing = this.cardInstances.get(cardInstanceId);
    if (!existing) return null;
    if (existing.userId !== fromUserId) return null;
    const updated: CardInstance = {
      ...existing,
      userId: toUserId,
      updatedAt: new Date(),
    };
    this.cardInstances.set(cardInstanceId, updated);
    return updated;
  }

  public async countUserCardInstances(userId: string): Promise<number> {
    return Array.from(this.cardInstances.values()).filter((c) => c.userId === userId).length;
  }
}

export { CreateCardInstanceInput, UpdateCardInstanceStatusInput, InventoryRepository, InMemoryInventoryRepository };
// Inventory repository

export {};
