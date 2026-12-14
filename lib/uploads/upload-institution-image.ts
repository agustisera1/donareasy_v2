import { createInstitutionImageUrl } from "@/actions/storage/create-institution-image-url";
import { fail, type ServiceResult } from "@/lib/shared/result";
import { createClient } from "@/lib/supabase/client";
import type { UploadFileInput } from "@/lib/validations";

// Mismo flujo que `uploadAttachments`, sobre el bucket `institutions`.
export async function uploadInstitutionImage(file: File): Promise<ServiceResult<{ path: string }>> {
  // El tipo lo valida el server con zod; acá solo se transporta.
  const signed = await createInstitutionImageUrl({ type: file.type as UploadFileInput["type"], size: file.size });
  if (!signed.ok) return signed;

  const { path, token } = signed.data;
  const { error } = await createClient()
    .storage.from("institutions")
    .uploadToSignedUrl(path, token, file, { contentType: file.type });
  if (error) return fail("UNAVAILABLE", "No se pudo subir la imagen. Probá de nuevo");
  return { ok: true, data: { path } };
}
