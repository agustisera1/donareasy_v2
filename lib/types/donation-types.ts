/**
 * Tipos reutilizables relacionados con donaciones
 */

export type DeliveryMethod = "pickup" | "shipment" | "transfer";

export const DONATION_CATEGORIES = [
  "food",
  "clothing",
  "hygiene",
  "school",
  "health",
  "household",
  "toys",
  "money",
] as const;

export type DonationCategory = (typeof DONATION_CATEGORIES)[number];

export const GOODS_CATEGORIES = DONATION_CATEGORIES.filter(
  (category): category is Exclude<DonationCategory, "money"> => category !== "money",
);

export const emptyCategoryCounts = () =>
  Object.fromEntries(DONATION_CATEGORIES.map((category) => [category, 0])) as Record<DonationCategory, number>;

export type DonationStatus = "accepted" | "rejected" | "pending" | "delivered";
