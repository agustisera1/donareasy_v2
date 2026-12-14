import "server-only";

import { cacheLife } from "next/cache";
import { authorize, type Actor } from "@/lib/auth/authorize";
import { createClient } from "@/lib/supabase/server";
import { unexpected, type ServiceResult } from "@/lib/shared/result";
import type { DonationWithRelations } from "@/lib/types";

const MAX_DONATIONS = 100;

// El donante ve las que hizo; la institución, las dirigidas a ella y las abiertas (mismo recorte que la RLS).
export async function listDonations(): Promise<ServiceResult<{ donations: DonationWithRelations[]; actor: Actor }>> {
  "use cache: private";
  cacheLife("minutes");

  const auth = await authorize("donations:list");
  if (!auth.ok) return auth;

  const supabase = await createClient();
  const { entityId, role } = auth.data;
  const query = supabase
    .from("donations")
    .select(
      "*, campaign:campaigns(type), institution:institutions(name), donor:donors(name, lastname, phone, email, is_guest, address, city, province)",
    );
  const { data, error } = await (role === "donor"
    ? query.eq("donor_id", entityId)
    : query.or(`institution_id.eq.${entityId},institution_id.is.null`)
  )
    .order("date_created", { ascending: false })
    .limit(MAX_DONATIONS);
  if (error) return unexpected("[listDonations]", error);
  return { ok: true, data: { donations: data, actor: auth.data } };
}
