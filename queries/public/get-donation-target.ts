import "server-only";

import * as z from "zod";
import { connection } from "next/server";
import { isActive } from "@/lib/policies/campaign";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DonationCategory } from "@/lib/types";
import { todayISODate } from "@/lib/utils";

export type DonationTarget = {
  institutionId: string;
  institutionName: string;
  campaign: { id: string; type: string; category: DonationCategory } | null;
};

const idSchema = z.uuid();

// Excepción pública de `authorize`: resuelve el destino que el landing pone en el link.
// Una campaña inactiva o una institución sin aprobar se ignoran: el form queda sin preselección.
export async function getDonationTarget(params: {
  institution?: string;
  campaign?: string;
}): Promise<ServiceResult<DonationTarget | null>> {
  await connection();
  const supabase = createAdminClient();
  const campaignId = idSchema.safeParse(params.campaign);
  const institutionId = idSchema.safeParse(params.institution);

  if (campaignId.success) {
    const { data, error } = await supabase
      .from("campaigns")
      .select("id, type, category, finished, termination_date, institution:institutions(id, name, approved)")
      .eq("id", campaignId.data)
      .maybeSingle();
    if (error) return unexpected("[getDonationTarget] campaign", error);
    const institution = data?.institution as { id: string; name: string; approved: boolean } | null | undefined;
    if (data && institution?.approved && isActive(data, todayISODate()))
      return {
        ok: true,
        data: {
          institutionId: institution.id,
          institutionName: institution.name,
          campaign: { id: data.id, type: data.type, category: data.category },
        },
      };
  }

  if (!institutionId.success) return { ok: true, data: null };
  const { data, error } = await supabase
    .from("institutions")
    .select("id, name")
    .eq("id", institutionId.data)
    .eq("approved", true)
    .maybeSingle();
  if (error) return unexpected("[getDonationTarget] institution", error);
  return {
    ok: true,
    data: data ? { institutionId: data.id, institutionName: data.name, campaign: null } : null,
  };
}
