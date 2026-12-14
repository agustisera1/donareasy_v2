"use client";

import Image from "next/image";
import Link from "next/link";
import { Building2, MapPin } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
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
} from "@/components/ui/carousel";
import type { LandingInstitution } from "@/queries/public/get-landing";

export function LandingInstitutions({ institutions }: { institutions: LandingInstitution[] }) {
  if (institutions.length === 0)
    return (
      <section className="space-y-6">
        <InstitutionsHeading />
        <Card>
          <EmptyState
            icon={<Building2 />}
            title="Todavía no hay instituciones"
            description="Cuando se sume una institución, la vas a ver acá."
          />
        </Card>
      </section>
    );

  return (
    <Carousel opts={{ align: "start" }} className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <InstitutionsHeading />
        {institutions.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <CarouselPrevious className="static" aria-label="Institución anterior" />
            <CarouselNext className="static" aria-label="Siguiente institución" />
          </div>
        )}
      </div>
      <CarouselContent>
        {institutions.map((institution) => (
          <CarouselItem key={institution.id} className="flex sm:basis-1/2 lg:basis-1/3">
            <InstitutionCard institution={institution} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}

function InstitutionsHeading() {
  return (
    <div className="space-y-2">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Instituciones</h2>
      <p className="text-lg text-muted-foreground">
        Doná directo a una institución y ella decide a qué destinarlo. O bien,{" "}
        <Link href="/donate" className="font-medium text-primary underline-offset-4 hover:underline">
          doná sin preferencia
        </Link>
        .
      </p>
    </div>
  );
}

function InstitutionCard({ institution }: { institution: LandingInstitution }) {
  return (
    <Card className="flex-1 overflow-hidden pt-0">
      <div className="relative flex aspect-video items-center justify-center bg-muted text-muted-foreground">
        {institution.image_url ? (
          <Image
            src={institution.image_url}
            alt={institution.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <Building2 className="size-10" aria-hidden />
        )}
      </div>
      <CardHeader>
        <CardTitle className="text-lg">{institution.name}</CardTitle>
        <CardDescription className="flex items-center gap-1.5">
          <MapPin className="size-4" />
          {institution.city}, {institution.province}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {institution.lore && (
          <p className="line-clamp-3 text-sm text-muted-foreground">{institution.lore}</p>
        )}
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          {institution.activeCampaigns > 0
            ? `${institution.activeCampaigns} campaña(s) activa(s)`
            : "Sin campañas activas"}
        </span>
        <Button asChild variant="outline">
          <Link href={`/donate?${new URLSearchParams({ institution: institution.id })}`}>
            <Building2 className="text-primary" />
            Donar a la institución
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
