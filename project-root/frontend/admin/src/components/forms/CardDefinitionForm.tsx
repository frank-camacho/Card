import { CardDefinitionPayload } from "../../api/cards";

/**
 * Minimal shape to capture a card definition form. Can be extended with UI state
 * when se conecte a un framework de UI.
 */
export type CardDefinitionFormData = CardDefinitionPayload;

/**
 * Helper para construir el payload con valores por defecto seguros.
 */
export function buildCardDefinitionPayload(data: Partial<CardDefinitionFormData>): CardDefinitionPayload {
  if (!data.lotId || !data.seriesId || !data.tierId) {
    throw new Error("lotId, seriesId y tierId son obligatorios");
  }
  if (data.year === undefined || data.month === undefined) {
    throw new Error("year y month son obligatorios");
  }
  if (data.seriesIndex === undefined || data.cardNumber === undefined) {
    throw new Error("seriesIndex y cardNumber son obligatorios");
  }

  return {
    lotId: data.lotId,
    seriesId: data.seriesId,
    tierId: data.tierId,
    year: data.year,
    month: data.month,
    seriesIndex: data.seriesIndex,
    cardNumber: data.cardNumber,
    sideA: data.sideA ?? {},
    sideB: data.sideB ?? {},
  };
}
