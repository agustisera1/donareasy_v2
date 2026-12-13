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
          <Card className="flex-1">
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
              <Button asChild variant="outline" className="border-primary/60">
                <Link href={`/donate?${new URLSearchParams({ institution: institution.id })}`}>
                  <Building2 />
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
