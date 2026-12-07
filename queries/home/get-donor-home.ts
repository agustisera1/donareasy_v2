import "server-only";

import { cacheLife } from "next/cache";
import { authorize } from "@/lib/auth/authorize";
import { activeByCategory, daysLeft, endsWithin, trendingCampaigns } from "@/lib/policies/campaign";
import { monthlyStreak } from "@/lib/policies/streak";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import { createClient } from "@/lib/supabase/server";
import type { DonorHome } from "@/lib/types";
import { todayISODate } from "@/lib/utils";
import { loadCampaigns } from "@/queries/campaigns/shared";

const HOME_ENDING_SOON_DAYS = 14;
const HOME_TRENDING_LIMIT = 5;

export async function getDonorHome(): Promise<ServiceResult<DonorHome>> {
  "use cache: private";
  cacheLife("minutes");

  const auth = await authorize("donations:own");
  if (!auth.ok) return auth;

  const supabase = await createClient();
  const [campaigns, donations] = await Promise.all([
    loadCampaigns(supabase),
    supabase
      .from("donations")
      .select("date_created, status, amount, institution_id")
      .eq("donor_id", auth.data.entityId)
      .neq("status", "rejected"),
  ]);
  if (!campaigns.ok) return campaigns;
  if (donations.error) return unexpected("[getDonorHome] donations", donations.error);

  const date = todayISODate();
  const received = donations.data.filter((d) => d.status === "accepted" || d.status === "delivered");
  const endingSoon = campaigns.data
    .filter((campaign) => endsWithin(campaign, date, HOME_ENDING_SOON_DAYS))
    .map((campaign) => ({ ...campaign, daysLeft: daysLeft(campaign, date) ?? 0 }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  return {
    ok: true,
    data: {
      streak: monthlyStreak(donations.data.map((d) => d.date_created), new Date()),
      impact: {
        donations: donations.data.length,
        donated: received.reduce((sum, d) => sum + Number(d.amount ?? 0), 0),
        institutions: new Set(received.map((d) => d.institution_id).filter(Boolean)).size,
      },
      trending: trendingCampaigns(campaigns.data, date, HOME_TRENDING_LIMIT),
      activeByCategory: activeByCategory(campaigns.data, date),
      endingSoon,
    },
  };
}
