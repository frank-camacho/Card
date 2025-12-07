import {
  listCardDefinitions,
  createCardDefinition,
  updateCardDefinition,
  deleteCardDefinition,
  CardDefinitionPayload,
} from "../api/cards";
import { buildCardDefinitionPayload } from "../components/forms/CardDefinitionForm";

/**
 * Funciones de conveniencia para operar CRUD de definiciones de cartas
 * desde el panel admin (pendiente de UI).
 */
export async function fetchCardDefinitions(filters?: Partial<CardDefinitionPayload>) {
  return listCardDefinitions(filters);
}

export async function createCard(payload: Partial<CardDefinitionPayload>) {
  const body = buildCardDefinitionPayload(payload);
  const res = await createCardDefinition(body);
  return res.data;
}

export async function updateCard(cardId: string, payload: Partial<CardDefinitionPayload>) {
  const res = await updateCardDefinition(cardId, payload);
  return res.data;
}

export async function removeCard(cardId: string) {
  await deleteCardDefinition(cardId);
}
