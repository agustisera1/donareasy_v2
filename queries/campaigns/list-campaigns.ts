import "server-only";

import { cacheLife } from "next/cache";
import { authorize, type Actor } from "@/lib/auth/authorize";
import { createClient } from "@/lib/supabase/server";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import type { CampaignWithInstitution } from "@/lib/types";

const MAX_CAMPAIGNS = 100;

type ProgressRow = { campaign_id: string; received: number; recent: number };

export async function listCampaigns(): Promise<ServiceResult<{ campaigns: CampaignWithInstitution[]; actor: Actor }>> {
  "use cache: private";
  cacheLife("minutes");

  const auth = await authorize("campaigns:list");
  if (!auth.ok) return auth;

  const supabase = await createClient();
  const [campaigns, progress] = await Promise.all([
    supabase
      .from("campaigns")
      .select("*, institution:institutions(name)")
      .order("start_date", { ascending: false })
      .limit(MAX_CAMPAIGNS),
    supabase.rpc("campaign_progress"),
  ]);
  if (campaigns.error) return unexpected("[listCampaigns]", campaigns.error);
  if (progress.error) return unexpected("[listCampaigns] progress", progress.error);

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
  return { ok: true, data: { campaigns: data, actor: auth.data } };
}
