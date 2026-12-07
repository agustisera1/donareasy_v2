import type { ServiceResult } from "@/lib/shared/result";

// TanStack Query trata como error lo que el queryFn rechaza: el `ServiceResult` fallido se convierte en throw.
export async function fetchMetrics<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const result: ServiceResult<T> = await response.json();
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
