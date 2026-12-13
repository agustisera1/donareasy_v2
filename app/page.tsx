import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { BrandLink } from "@/components/brand-link";
import { LandingDonationKinds } from "@/components/home/landing-donation-kinds";
import { LandingInstitutions } from "@/components/home/landing-institutions";
import { TrendingCampaignCard } from "@/components/home/trending-campaign-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getLanding } from "@/queries/public/get-landing";
import { hasSession } from "@/queries/user/has-session";

export const metadata: Metadata = { title: "Doná a instituciones" };

// Con sesión, el inicio sigue siendo el dashboard; sin sesión, el landing público.
export default function Home() {
  return (
    <Suspense fallback={<LandingSkeleton />}>
      <Landing />
    </Suspense>
  );
}

async function Landing() {
  if (await hasSession()) redirect("/dashboard");
  const landing = await getLanding();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <BrandLink />
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/auth/login">Iniciar sesión</Link>
          </Button>
          <Button asChild>
            <Link href="/auth/sign-up">Crear cuenta</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <section className="space-y-6 lg:order-2">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                Colaborá con quienes lo necesitan
              </h1>
              <p className="text-lg text-muted-foreground">
                Doná sin registrarte: te enviamos un enlace a tu correo para completar la donación.
              </p>
            </div>
            <LandingDonationKinds />
          </section>
          {landing.ok && landing.data.campaigns.length > 0 && (
            <section className="lg:order-1">
              <TrendingCampaignCard campaigns={landing.data.campaigns} variant="landing" />
            </section>
          )}
        </div>

        {!landing.ok ? (
          <p className="text-sm text-muted-foreground">
            No se pudieron cargar las instituciones. Recargá la página.
          </p>
        ) : (
          <>
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold tracking-tight">Instituciones</h2>
                <p className="text-muted-foreground">
                  Doná directo a una institución y ella decide a qué destinarlo.{" "}
                  <Link
                    href="/donate"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Donar sin elegir institución
                  </Link>
                </p>
              </div>
              <LandingInstitutions institutions={landing.data.institutions} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function LandingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-56 w-full max-w-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}
