"use server";

import { authorize } from "@/lib/auth/authorize";
import { institutionImagePrefix, isAttachmentOf } from "@/lib/policies/attachment";
import { fail, unexpected, type ServiceResult } from "@/lib/shared/result";
import { revalidatePaths } from "@/lib/shared/revalidate";
import { createClient } from "@/lib/supabase/server";
import {
  donorEditSchema,
  updateInstitutionSchema,
  type DonorEditFormSchema,
  type UpdateInstitutionInput,
} from "@/lib/validations";

export async function updateDonor(input: DonorEditFormSchema): Promise<ServiceResult<null>> {
  const auth = await authorize("profile:donor");
  if (!auth.ok) return auth;

  const parsed = donorEditSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION", parsed.error.issues[0].message);

  const supabase = await createClient();
  const { error } = await supabase
    .from("donors")
    .update({ ...parsed.data, dni: parseInt(parsed.data.dni, 10) })
    .eq("id", auth.data.entityId);
  if (error) return unexpected("[updateDonor]", error);

  revalidatePaths([{ path: "/dashboard", type: "layout" }]);
  return { ok: true, data: null };
}

export async function updateInstitution(input: UpdateInstitutionInput): Promise<ServiceResult<null>> {
  const auth = await authorize("profile:institution");
  if (!auth.ok) return auth;

  const parsed = updateInstitutionSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION", parsed.error.issues[0].message);

  const { imagePath, ...profile } = parsed.data;
  if (imagePath && !isAttachmentOf(imagePath, institutionImagePrefix(auth.data.userId)))
    return fail("VALIDATION", "La imagen no es válida");

  const supabase = await createClient();
  const image_url = imagePath
    ? supabase.storage.from("institutions").getPublicUrl(imagePath).data.publicUrl
    : undefined;
  const { error } = await supabase
    .from("institutions")
    .update({ ...profile, lore: profile.lore || null, image_url })
    .eq("id", auth.data.entityId);
  if (error) return unexpected("[updateInstitution]", error);

  revalidatePaths([{ path: "/dashboard", type: "layout" }]);
  return { ok: true, data: null };
}
