export const mockAdminMetrics = [
  { label: "Lotes activos", value: 2, helper: "PUBLISHED" },
  { label: "Series totales", value: 20, helper: "10 por lote" },
  { label: "Definiciones de cartas", value: "2,000", helper: "100 por serie" },
  { label: "Pedidos pendientes", value: 14, helper: "Checkout pendiente" },
];

export const mockPendingLots = [
  { id: "2025-12", name: "Lote Dic 2025", status: "Borrador", updatedAt: "2025-12-01" },
  { id: "2026-01", name: "Lote Ene 2026", status: "Borrador", updatedAt: "2025-12-03" },
];

export const mockOpenOrders = [
  { id: "ORD-1042", name: "Usuario 123", status: "Pago pendiente", updatedAt: "2025-12-07" },
  { id: "ORD-1041", name: "Usuario 221", status: "Pago pendiente", updatedAt: "2025-12-07" },
];

export const mockPreviewCards = [
  {
    id: "card-1",
    name: "S3-42 Mythic",
    imageUrl: "https://picsum.photos/seed/card1/200/120",
  },
  {
    id: "card-2",
    name: "S7-18 Rare",
    imageUrl: "https://picsum.photos/seed/card2/200/120",
  },
  {
    id: "card-3",
    name: "S1-05 Epic",
    imageUrl: "https://picsum.photos/seed/card3/200/120",
  },
];
