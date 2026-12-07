import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DonorHome } from "@/components/home/donor-home";
import { Skeleton } from "@/components/ui/skeleton";
import { getDonorHome } from "@/queries/home/get-donor-home";

export const metadata: Metadata = { title: "Inicio" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <HomeSection />
    </Suspense>
  );
}

async function HomeSection() {
  const result = await getDonorHome();
  if (!result.ok && result.code === "FORBIDDEN") redirect("/dashboard/metrics");
  return <DonorHome home={result.ok ? result.data : null} />;
}
