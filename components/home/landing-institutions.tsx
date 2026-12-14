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
import type { LandingInstitution } from "@/queries/public/get-landing";

export function LandingInstitutions({ institutions }: { institutions: LandingInstitution[] }) {
  if (institutions.length === 0)
    return (
      <Card>
        <EmptyState
          icon={<Building2 />}
          title="Todavía no hay instituciones"
          description="Cuando se sume una institución, la vas a ver acá."
        />
      </Card>
    );

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {institutions.map((institution) => (
        <li key={institution.id} className="flex">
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
        </li>
      ))}
    </ul>
  );
}
