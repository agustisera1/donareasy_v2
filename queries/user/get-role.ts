import "server-only";

import { connection } from "next/server";
import { authorize } from "@/lib/auth/authorize";
import type { ServiceResult } from "@/lib/shared/result";
import type { RoleName } from "@/lib/types";

export async function getRole(): Promise<ServiceResult<RoleName>> {
  await connection();
  const auth = await authorize("dashboard:view");
  if (!auth.ok) return auth;
  return { ok: true, data: auth.data.role };
}
