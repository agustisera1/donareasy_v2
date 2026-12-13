import { differenceInCalendarDays, parseISO } from "date-fns";
import { emptyCategoryCounts, type CampaignWithInstitution } from "@/lib/types";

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

// Activas con donaciones no rechazadas en los últimos 14 días, de más a menos recientes.
export function trendingCampaigns<T extends CampaignWithInstitution>(campaigns: T[], today: string, limit: number): T[] {
  return campaigns
    .filter((campaign) => isActive(campaign, today) && campaign.progress.recent > 0)
    .sort((a, b) => b.progress.recent - a.progress.recent)
    .slice(0, limit);
}

export const trendingCampaign = <T extends CampaignWithInstitution>(campaigns: T[], today: string): T | null =>
  trendingCampaigns(campaigns, today, 1)[0] ?? null;

// Campañas activas por categoría, incluidas las que ya llegaron a su meta.
export function activeByCategory(campaigns: CampaignWithInstitution[], today: string) {
  const active = emptyCategoryCounts();
  for (const campaign of campaigns) {
    if (isActive(campaign, today)) active[campaign.category] += 1;
  }
  return active;
}

export const donateHref = (campaign: Pick<CampaignWithInstitution, "id" | "institution_id" | "category">) =>
  `/dashboard/donations?${new URLSearchParams({
    campaign_id: campaign.id,
    institution_id: campaign.institution_id,
    category: campaign.category,
  })}`;

// Sin sesión se dona como invitado: la campaña viaja en el link que se pide por correo.
export const guestDonateHref = (campaign: Pick<CampaignWithInstitution, "id" | "institution_id">) =>
  `/donate?${new URLSearchParams({ campaign: campaign.id, institution: campaign.institution_id })}`;
