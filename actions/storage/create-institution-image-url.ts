"use server";

import { institutionImagePrefix } from "@/lib/policies/attachment";
import { fail, unexpected, type ServiceResult } from "@/lib/shared/result";
import { createClient } from "@/lib/supabase/server";
import {
  ATTACHMENT_EXTENSIONS,
  uploadFileSchema,
  type SignedUpload,
  type UploadFileInput,
} from "@/lib/validations";

// Sin authorize: en el onboarding el usuario todavía no tiene rol, solo se exige sesión.
export async function createInstitutionImageUrl(input: UploadFileInput): Promise<ServiceResult<SignedUpload>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("UNAUTHORIZED", "Iniciá sesión para continuar");

  const parsed = uploadFileSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION", parsed.error.issues[0].message);

  const path = `${institutionImagePrefix(user.id)}${crypto.randomUUID()}.${ATTACHMENT_EXTENSIONS[parsed.data.type]}`;
  const { data, error } = await supabase.storage.from("institutions").createSignedUploadUrl(path);
  if (error) return unexpected("[createInstitutionImageUrl]", error);
  return { ok: true, data: { path: data.path, token: data.token } };
}
