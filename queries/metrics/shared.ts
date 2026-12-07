import "server-only";

import { unexpected, type ServiceResult } from "@/lib/shared/result";
import type { createClient } from "@/lib/supabase/server";
import {
  emptyCategoryCounts,
  type DeliveryMethod,
  type DonationCategory,
  type DonationMetrics,
  type DonationStatus,
  type InstitutionKpis,
  type InstitutionMetrics,
  type MetricsScope,
} from "@/lib/types";

type Supabase = Awaited<ReturnType<typeof createClient>>;

type MetricsRow = {
  status: DonationStatus;
  category: DonationCategory;
  delivery_method: DeliveryMethod;
  is_money: boolean;
  donations: number;
  amount: number | null;
};

export async function loadDonationMetrics(
  supabase: Supabase,
  scope: MetricsScope,
  institutionId: string,
  campaignId: string | null = null,
): Promise<ServiceResult<DonationMetrics>> {
  const { data, error } = await supabase.rpc("donation_metrics", {
    p_institution_id: institutionId,
    p_campaign_id: campaignId,
  });
  if (error) return unexpected("[loadDonationMetrics]", error);
  return { ok: true, data: summarize(data as MetricsRow[], scope) };
}

function summarize(rows: MetricsRow[], scope: MetricsScope): DonationMetrics {
  const metrics: DonationMetrics = {
    scope,
    total: 0,
    byStatus: { pending: 0, accepted: 0, delivered: 0, rejected: 0 },
    byCategory: emptyCategoryCounts(),
    byDeliveryMethod: { pickup: 0, shipment: 0, agreement: 0, transfer: 0 },
    moneyDonations: 0,
    raised: scope === "full" ? 0 : null,
  };

  for (const row of rows) {
    const count = Number(row.donations);
    metrics.total += count;
    metrics.byStatus[row.status] += count;
    metrics.byCategory[row.category] += count;
    metrics.byDeliveryMethod[row.delivery_method] += count;
    if (!row.is_money) continue;
    metrics.moneyDonations += count;
    if (metrics.raised !== null && (row.status === "accepted" || row.status === "delivered"))
      metrics.raised += Number(row.amount ?? 0);
  }

  return metrics;
}

type KpisRow = {
  response_hours: number | null;
  delivery_hours: number | null;
  stale_pending: number;
  donors: number;
  recurring_donors: number;
  monthly: InstitutionKpis["monthly"];
  top_campaigns: InstitutionKpis["topCampaigns"];
};

export async function loadInstitutionMetrics(
  supabase: Supabase,
  scope: MetricsScope,
  institutionId: string,
): Promise<ServiceResult<InstitutionMetrics>> {
  const [metrics, kpis] = await Promise.all([
    loadDonationMetrics(supabase, scope, institutionId),
    supabase.rpc("institution_kpis", { p_institution_id: institutionId }),
  ]);
  if (!metrics.ok) return metrics;
  if (kpis.error) return unexpected("[loadInstitutionMetrics] kpis", kpis.error);

  const row = kpis.data as KpisRow;
  return {
    ok: true,
    data: {
      ...metrics.data,
      kpis: {
        responseHours: row.response_hours,
        deliveryHours: row.delivery_hours,
        stalePending: row.stale_pending,
        donors: row.donors,
        recurringDonors: row.recurring_donors,
        monthly: row.monthly,
        topCampaigns: row.top_campaigns,
      },
    },
  };
}
