import "server-only";

import { cacheLife } from "next/cache";
import { authorize, type Actor } from "@/lib/auth/authorize";
import { byRecentActivity } from "@/lib/policies/campaign";
import { createClient } from "@/lib/supabase/server";
import type { ServiceResult } from "@/lib/shared/result";
import type { CampaignWithInstitution } from "@/lib/types";
import { todayISODate } from "@/lib/utils";
import { loadCampaigns } from "./shared";

type CampaignList = { campaigns: CampaignWithInstitution[]; actor: Actor; today: string };

export async function listCampaigns(): Promise<ServiceResult<CampaignList>> {
  "use cache: private";
  cacheLife("minutes");

  const auth = await authorize("campaigns:list");
  if (!auth.ok) return auth;

  const result = await loadCampaigns(await createClient());
  if (!result.ok) return result;
  const today = todayISODate();
  return { ok: true, data: { campaigns: byRecentActivity(result.data, today), actor: auth.data, today } };
}
