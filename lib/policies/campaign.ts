import { differenceInCalendarDays, parseISO } from "date-fns";
import type { CampaignWithInstitution, DonationCategory } from "@/lib/types";

type CampaignState = Pick<CampaignWithInstitution, "finished" | "termination_date">;

export const ENDING_SOON_DAYS = 7;

export const isActive = (campaign: CampaignState, today: string) =>
  !campaign.finished && (campaign.termination_date === null || campaign.termination_date >= today);

export const daysLeft = (campaign: CampaignState, today: string) =>
  campaign.termination_date === null
    ? null
    : differenceInCalendarDays(parseISO(campaign.termination_date), parseISO(today));

export function endsWithin(campaign: CampaignState, today: string, days: number) {
  const left = daysLeft(campaign, today);
  return isActive(campaign, today) && left !== null && left <= days;
}

// Activas primero y, dentro de cada grupo, más donaciones recientes primero; la en tendencia queda arriba.
export function byRecentActivity<T extends CampaignWithInstitution>(campaigns: T[], today: string): T[] {
  return campaigns.toSorted(
    (a, b) =>
      Number(isActive(b, today)) - Number(isActive(a, today)) || b.progress.recent - a.progress.recent,
  );
}

// La activa con más donaciones no rechazadas en los últimos 14 días; ninguna si nadie donó.
export function trendingCampaign<T extends CampaignWithInstitution>(campaigns: T[], today: string): T | null {
  let top: T | null = null;
  for (const campaign of campaigns) {
    if (!isActive(campaign, today) || campaign.progress.recent === 0) continue;
    if (!top || campaign.progress.recent > top.progress.recent) top = campaign;
  }
  return top;
}

// Donaciones que faltan para cubrir las metas de las campañas activas, por categoría.
export function missingByCategory(campaigns: CampaignWithInstitution[], today: string) {
  const missing: Record<DonationCategory, number> = { supplies: 0, clothing: 0, food: 0, other: 0 };
  for (const campaign of campaigns) {
    if (!isActive(campaign, today)) continue;
    missing[campaign.category] += Math.max(campaign.goal - campaign.progress.received, 0);
  }
  return missing;
}

export const donateHref = (campaign: Pick<CampaignWithInstitution, "id" | "institution_id" | "category">) =>
  `/dashboard/donations?${new URLSearchParams({
    campaign_id: campaign.id,
    institution_id: campaign.institution_id,
    category: campaign.category,
  })}`;
