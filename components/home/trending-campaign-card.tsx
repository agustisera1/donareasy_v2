"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { HandCoins, TrendingUp } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { GoalProgress } from "@/components/common/goal-progress";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { categoryLabels } from "@/lib/constants";
import { donateHref, guestDonateHref } from "@/lib/policies/campaign";
import type { CampaignWithInstitution } from "@/lib/types";

const AUTOPLAY_DELAY_MS = 5000;

interface TrendingCampaignCardProps {
  campaigns: CampaignWithInstitution[];
  /** `landing`: sin sesión; la institución encabeza la tarjeta y se dona como invitado. */
  variant?: "donor" | "landing";
}

export function TrendingCampaignCard({ campaigns, variant = "donor" }: TrendingCampaignCardProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [plugins] = useState(() =>
    variant === "landing"
      ? [
          Autoplay({
            delay: AUTOPLAY_DELAY_MS,
            stopOnInteraction: true,
            stopOnMouseEnter: true,
            breakpoints: { "(prefers-reduced-motion: reduce)": { active: false } },
          }),
        ]
      : [],
  );
  const index = useSyncExternalStore(
    (onChange) => {
      api?.on("select", onChange);
      return () => api?.off("select", onChange);
    },
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  );

  if (campaigns.length === 0)
    return (
      <Card className="justify-center">
        <EmptyState
          icon={<TrendingUp />}
          title="Ninguna campaña en tendencia"
          description="Cuando una campaña activa reciba donaciones en los últimos 14 días, la vas a ver acá."
          action={
            <Button asChild variant="outline">
              <Link href="/dashboard/campaigns">Ver campañas</Link>
            </Button>
          }
        />
      </Card>
    );

  return (
    <Card className="gap-3 border-tertiary/40 py-3 [--card-spacing:--spacing(3)]">
      <Carousel opts={{ loop: true }} plugins={plugins} setApi={setApi} className="flex flex-1 flex-col gap-3 *:data-[slot=carousel-content]:flex-1"
      >
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5 font-medium text-tertiary">
            <TrendingUp className="size-4" />
            {variant === "landing" ? "Campañas activas" : "En tendencia"}
          </CardDescription>
          {campaigns.length > 1 && (
            <CardAction className="flex items-center gap-2">
              <CarouselPrevious className="static" aria-label="Campaña anterior" />
              <span aria-live="polite" className="text-xs text-muted-foreground tabular-nums">
                {index + 1} / {campaigns.length}
              </span>
              <CarouselNext className="static" aria-label="Siguiente campaña" />
            </CardAction>
          )}
        </CardHeader>
        <CarouselContent className="h-full">
          {campaigns.map((campaign) => (
            <CarouselItem key={campaign.id} className="flex flex-col gap-3">
              <TrendingCampaignSlide
                campaign={campaign}
                variant={variant}
                href={variant === "landing" ? guestDonateHref(campaign) : donateHref(campaign)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Card>
  );
}

interface TrendingCampaignSlideProps {
  campaign: CampaignWithInstitution;
  variant: NonNullable<TrendingCampaignCardProps["variant"]>;
  href: string;
}

function TrendingCampaignSlide({ campaign, variant, href }: TrendingCampaignSlideProps) {
  const institution = campaign.institution?.name ?? "Institución";
  const asks = `Pide ${categoryLabels[campaign.category].toLowerCase()}`;
  return (
    <>
      <CardHeader>
        {variant === "landing" ? (
          <>
            <CardTitle className="text-3xl font-bold tracking-tight">{institution}</CardTitle>
            <CardDescription className="text-lg">
              <span className="font-medium text-foreground">{campaign.type}</span> · {asks}
            </CardDescription>
          </>
        ) : (
          <>
            <CardTitle className="text-lg">{campaign.type}</CardTitle>
            <CardDescription>
              {institution} · {asks}
            </CardDescription>
          </>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-sm">{campaign.description}</p>
        <GoalProgress current={campaign.progress.received} goal={campaign.goal} unit="donaciones" />
        {variant === "donor" && <RecentDonations count={campaign.progress.recent} />}
      </CardContent>
      <CardFooter className={variant === "landing" ? "mt-auto justify-between gap-3" : "mt-auto"}>
        {variant === "landing" && <RecentDonations count={campaign.progress.recent} />}
        <Button asChild size="lg" className="bg-tertiary text-tertiary-foreground hover:bg-tertiary/90">
          <Link href={href}>
            <HandCoins />
            {variant === "landing" ? "Donar a esta campaña" : "Donar"}
          </Link>
        </Button>
      </CardFooter>
    </>
  );
}

function RecentDonations({ count }: { count: number }) {
  return <p className="text-xs text-muted-foreground">{count} donación(es) en los últimos 14 días</p>;
}
