import "server-only";

import { format } from "date-fns";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import type { createClient } from "@/lib/supabase/server";
import type { CampaignWithInstitution } from "@/lib/types";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type ProgressRow = { campaign_id: string; received: number; recent: number };

const MAX_CAMPAIGNS = 100;

export async function loadCampaigns(supabase: Supabase): Promise<ServiceResult<CampaignWithInstitution[]>> {
  const [campaigns, progress] = await Promise.all([
    supabase
      .from("campaigns")
      .select("*, institution:institutions(name)")
      .order("start_date", { ascending: false })
      .limit(MAX_CAMPAIGNS),
    supabase.rpc("campaign_progress"),
  ]);
  if (campaigns.error) return unexpected("[loadCampaigns]", campaigns.error);
  if (progress.error) return unexpected("[loadCampaigns] progress", progress.error);

  const byCampaign = new Map(
    (progress.data as ProgressRow[]).map((row) => [
      row.campaign_id,
      { received: Number(row.received), recent: Number(row.recent) },
    ]),
  );
  const data = campaigns.data.map((campaign) => ({
    ...campaign,
    progress: byCampaign.get(campaign.id) ?? { received: 0, recent: 0 },
  }));
  return { ok: true, data };
}

// Fecha del server (yyyy-MM-dd) contra la que se comparan las de fin de campaña.
export const today = () => format(new Date(), "yyyy-MM-dd");
