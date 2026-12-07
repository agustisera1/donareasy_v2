/**
 * Tipos reutilizables relacionados con donaciones
 */

export type DeliveryMethod = "pickup" | "shipment" | "agreement" | "transfer";

export const DONATION_CATEGORIES = [
  "food",
  "clothing",
  "hygiene",
  "school",
  "health",
  "household",
  "toys",
  "other",
] as const;

export type DonationCategory = (typeof DONATION_CATEGORIES)[number];

export const emptyCategoryCounts = () =>
  Object.fromEntries(DONATION_CATEGORIES.map((category) => [category, 0])) as Record<DonationCategory, number>;

export type DonationStatus = "accepted" | "rejected" | "pending" | "delivered";
