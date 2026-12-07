import type { DeliveryMethod, DonationCategory, DonationStatus } from "./donation-types";

export type MetricsScope = "full" | "public";

export type DonationMetrics = {
  scope: MetricsScope;
  total: number;
  byStatus: Record<DonationStatus, number>;
  byCategory: Record<DonationCategory, number>;
  byDeliveryMethod: Record<DeliveryMethod, number>;
  moneyDonations: number;
  /** Solo en "full": monto de las donaciones de dinero aceptadas y entregadas. */
  raised: number | null;
};

/** Mes `yyyy-MM`; `amount` solo en "full" (dinero aceptado y entregado). */
export type MonthlyDonations = { month: string; donations: number; amount: number | null };

/** Campaña con más donaciones no rechazadas; `received` cuenta aceptadas y entregadas. */
export type TopCampaign = { id: string; name: string; goal: number; donations: number; received: number };

/** Salida de `institution_kpis()`. Las medianas son null si no hay donaciones resueltas o entregadas. */
export type InstitutionKpis = {
  responseHours: number | null;
  deliveryHours: number | null;
  stalePending: number;
  donors: number;
  recurringDonors: number;
  monthly: MonthlyDonations[];
  topCampaigns: TopCampaign[];
};

export type InstitutionMetrics = DonationMetrics & { kpis: InstitutionKpis };
