import Link from "next/link";
import { Building2, HandCoins, MapPin } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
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
              <CardTitle>{institution.name}</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <MapPin className="size-4" />
                {institution.city}, {institution.province}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              {institution.lore && <p className="line-clamp-3 text-sm">{institution.lore}</p>}
              {institution.activeCampaigns > 0 && (
                <Badge variant="secondary">
                  {institution.activeCampaigns} campaña(s) activa(s)
                </Badge>
              )}
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/donate?${new URLSearchParams({ institution: institution.id })}`}>
                  <HandCoins />
                  Donar
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </li>
      ))}
    </ul>
  );
}
