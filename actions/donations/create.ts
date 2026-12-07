"use server";

import { authorize } from "@/lib/auth/authorize";
import { donorAttachmentPrefix, isAttachmentOf } from "@/lib/policies/attachment";
import { isActive } from "@/lib/policies/campaign";
import { fail, unexpected, type ServiceResult } from "@/lib/shared/result";
import { revalidatePaths } from "@/lib/shared/revalidate";
import { createClient } from "@/lib/supabase/server";
import { todayISODate } from "@/lib/utils";
import { createDonationSchema, type CreateDonationInput } from "@/lib/validations";

export async function createDonation(
  input: CreateDonationInput,
): Promise<ServiceResult<{ id: number }>> {
  const auth = await authorize("donations:create");
  if (!auth.ok) return auth;

  const parsed = createDonationSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION", parsed.error.issues[0].message);

  const data = parsed.data;
  const donorId = auth.data.entityId;
  if (!isAttachmentOf(data.attachment.path, donorAttachmentPrefix(donorId)))
    return fail("VALIDATION", "La imagen no es válida");

  const supabase = await createClient();

  if (data.institutionId) {
    const { data: institution, error } = await supabase
      .from("institutions")
      .select("id")
      .eq("id", data.institutionId)
      .eq("approved", true)
      .maybeSingle();
    if (error) return unexpected("[createDonation] institution", error);
    if (!institution) return fail("NOT_FOUND", "Institución no encontrada");
  }

  if (data.campaignId) {
    const { data: campaign, error } = await supabase
      .from("campaigns")
      .select("institution_id, finished, termination_date")
      .eq("id", data.campaignId)
      .maybeSingle();
    if (error) return unexpected("[createDonation] campaign", error);
    if (!campaign || campaign.institution_id !== data.institutionId)
      return fail("NOT_FOUND", "Campaña no encontrada");
    if (!isActive(campaign, todayISODate())) return fail("CONFLICT", "La campaña ya finalizó");
  }

  const { data: file } = supabase.storage.from("donations").getPublicUrl(data.attachment.path);
  const { data: donation, error } = await supabase
    .from("donations")
    .insert({
      donor_id: donorId,
      institution_id: data.institutionId,
      campaign_id: data.campaignId ?? null,
      status: "pending",
      delivery_method: data.deliveryMethod,
      category: data.category,
      name: data.name || null,
      description: data.description || null,
      amount: data.amount,
      attachment_url: file.publicUrl,
      attachment_name: data.attachment.name || null,
    })
    .select("id")
    .single();
  if (error) return unexpected("[createDonation] insert", error);

  revalidatePaths([{ path: "/dashboard/donations" }]);
  return { ok: true, data: donation };
}
