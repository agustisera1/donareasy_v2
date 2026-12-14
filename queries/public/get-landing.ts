import "server-only";

import { connection } from "next/server";
import { byRecentActivity, isActive } from "@/lib/policies/campaign";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CampaignWithInstitution, Institution } from "@/lib/types";
import { todayISODate } from "@/lib/utils";
import { loadCampaigns } from "@/queries/campaigns/shared";

const MAX_INSTITUTIONS = 100;
const MAX_CAMPAIGNS = 10;

export type LandingInstitution = Pick<Institution, "id" | "name" | "city" | "province" | "lore" | "image_url"> & {
  activeCampaigns: number;
};

export type Landing = { campaigns: CampaignWithInstitution[]; institutions: LandingInstitution[] };

// Excepción pública de `authorize`: el landing lo ve cualquiera, solo con datos públicos.
export async function getLanding(): Promise<ServiceResult<Landing>> {
  await connection();
  const supabase = createAdminClient();
  const [campaigns, institutions] = await Promise.all([
    loadCampaigns(supabase),
    supabase
      .from("institutions")
      .select("id, name, city, province, lore, image_url")
      .eq("approved", true)
      .order("name")
      .limit(MAX_INSTITUTIONS),
  ]);
  if (!campaigns.ok) return campaigns;
  if (institutions.error) return unexpected("[getLanding] institutions", institutions.error);

  const today = todayISODate();
  const approved = new Set(institutions.data.map((institution) => institution.id));
  const active = campaigns.data.filter(
    (campaign) => approved.has(campaign.institution_id) && isActive(campaign, today),
  );
  const activeCount = new Map<string, number>();
  for (const campaign of active)
    activeCount.set(campaign.institution_id, (activeCount.get(campaign.institution_id) ?? 0) + 1);

  return {
    ok: true,
    data: {
      campaigns: byRecentActivity(active, today).slice(0, MAX_CAMPAIGNS),
      institutions: institutions.data.map((institution) => ({
        ...institution,
        activeCampaigns: activeCount.get(institution.id) ?? 0,
      })),
    },
  };
}
