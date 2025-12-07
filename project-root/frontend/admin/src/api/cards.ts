const API_BASE_URL =
  // Prefer env override; fall back to local dev server
  (import.meta as any).env?.VITE_API_BASE_URL ?? "http://localhost:3000/api";

// Backend mounts catalog router under /api/catalog and then prefixes /catalog/*
const CARD_BASE = `${API_BASE_URL}/catalog/catalog/cards`;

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

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with ${res.status}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

export function listCardDefinitions(params?: Partial<CardDefinitionPayload>) {
  const url = new URL(CARD_BASE);
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  return request<CardDefinition[]>(url.toString());
}

export function generateCardsForLot(lotId: string) {
  return request<{ success: boolean; data: { created: number } }>(
    `${API_BASE_URL}/catalog/lots/${lotId}/cards/generate`,
    { method: "POST" }
  );
}

export function createCardDefinition(payload: CardDefinitionPayload) {
  return request<{ success: boolean; data: CardDefinition }>(CARD_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCardDefinition(
  cardId: string,
  payload: Partial<CardDefinitionPayload>
) {
  return request<{ success: boolean; data: CardDefinition }>(
    `${CARD_BASE}/${cardId}`,
    { method: "PUT", body: JSON.stringify(payload) }
  );
}

export function deleteCardDefinition(cardId: string) {
  return request<void>(`${CARD_BASE}/${cardId}`, { method: "DELETE" });
}
