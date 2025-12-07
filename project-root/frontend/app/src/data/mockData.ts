export const mockUser = {
  id: "user-123",
  name: "Alex Collector",
};

export const mockInventory = {
  totalCards: 65,
  uniqueDefinitions: 54,
  lastOrderId: "ORD-1021",
  lastOrderStatus: "Confirmado",
  nextUnlock: {
    missingFragments: 3,
    tier: "Rare",
    lot: "2025-12",
  },
};

export const mockTiers = [
  { label: "Common", owned: 48, remaining: 52 },
  { label: "Rare", owned: 12, remaining: 18 },
  { label: "Epic", owned: 4, remaining: 6 },
  { label: "Mythic", owned: 1, remaining: 4 },
];

export const mockUnlocks = [
  { title: "Monthly Puzzle (Tier Rare)", status: "in-progress", detail: "7/10 fragments" },
  { title: "Annual Series S3", status: "locked", detail: "23/120 fragments" },
  { title: "Monthly Puzzle (Tier Epic)", status: "unlocked", detail: "Claimed artwork" },
];

export const mockGallery = [
  {
    id: "art-1",
    title: "Aurora Fragment",
    imageUrl: "https://picsum.photos/seed/aurora/320/200",
  },
  {
    id: "art-2",
    title: "Neon Dream",
    imageUrl: "https://picsum.photos/seed/neon/320/200",
  },
];
