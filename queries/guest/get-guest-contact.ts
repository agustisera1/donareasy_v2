import "server-only";

import * as z from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { unexpected, type ServiceResult } from "@/lib/shared/result";

export type GuestContact = { name: string; lastname: string; email: string; phone: string };

// Excepción pública de `authorize`: el token (aunque ya esté usado) precarga los datos del invitado.
export async function getGuestContact(token: string | undefined): Promise<ServiceResult<GuestContact | null>> {
  const parsed = z.uuid().safeParse(token);
  if (!parsed.success) return { ok: true, data: null };

  const { data, error } = await createAdminClient()
    .from("guest_tokens")
    .select("name, lastname, email, phone")
    .eq("token", parsed.data)
    .maybeSingle();
  if (error) return unexpected("[getGuestContact]", error);
  return { ok: true, data };
}
