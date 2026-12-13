import "server-only";

import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Sin authorize: el landing solo necesita saber si hay sesión para mandar al dashboard.
export async function hasSession(): Promise<boolean> {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user !== null;
}
