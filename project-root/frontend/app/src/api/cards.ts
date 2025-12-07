import { http } from "./http";

// Backend mounts catalog router under /api/catalog and internally prefixes /catalog/*,
// so the effective base becomes /api/catalog/catalog.
const BASE = "/catalog/catalog/cards";

export interface CardDefinitionPayload {
  lotId: string;
  seriesId: string;
  tierId: string;
  year: number;
  month: number;
  seriesIndex: number;
  cardNumber: number;
  sideA: unknown;
  sideB: unknown;
}

export interface CardDefinition extends CardDefinitionPayload {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * List card definitions with optional filters supported by the backend.
 */
export async function listCardDefinitions(params?: Partial<CardDefinitionPayload>) {
  const { data } = await http.get<CardDefinition[]>(BASE, { params });
  return data;
}

/**
 * Generate card definitions for a lot (backend bulk generator).
 */
export async function generateCardsForLot(lotId: string) {
  const { data } = await http.post<{ created: number }>(`/catalog/lots/${lotId}/cards/generate`);
  return data;
}

/**
 * Create a single card definition.
 * Note: requires backend support for POST /catalog/cards.
 */
export async function createCardDefinition(payload: CardDefinitionPayload) {
  const { data } = await http.post<CardDefinition>(BASE, payload);
  return data;
}

/**
 * Update an existing card definition.
 * Note: requires backend support for PUT /catalog/cards/:cardId.
 */
export async function updateCardDefinition(cardId: string, payload: Partial<CardDefinitionPayload>) {
  const { data } = await http.put<CardDefinition>(`${BASE}/${cardId}`, payload);
  return data;
}

/**
 * Delete a card definition.
 * Note: requires backend support for DELETE /catalog/cards/:cardId.
 */
export async function deleteCardDefinition(cardId: string) {
  await http.delete(`${BASE}/${cardId}`);
}
