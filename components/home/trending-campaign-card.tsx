import Link from "next/link";
import { HandCoins, TrendingUp } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { GoalProgress } from "@/components/common/goal-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { categoryLabels } from "@/lib/constants";
import { donateHref } from "@/lib/policies/campaign";
import type { CampaignWithInstitution } from "@/lib/types";

export function TrendingCampaignCard({ campaign }: { campaign: CampaignWithInstitution | null }) {
  if (!campaign)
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
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5 font-medium text-tertiary">
          <TrendingUp className="size-4" />
          En tendencia
        </CardDescription>
        <CardTitle className="text-lg">{campaign.type}</CardTitle>
        <CardDescription>
          {campaign.institution?.name ?? "Institución"} · Pide {categoryLabels[campaign.category].toLowerCase()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-sm">{campaign.description}</p>
        <GoalProgress current={campaign.progress.received} goal={campaign.goal} unit="donaciones" />
        <p className="text-xs text-muted-foreground">
          {campaign.progress.recent} donación(es) en los últimos 14 días
        </p>
      </CardContent>
      <CardFooter className="mt-auto">
        <Button asChild size="lg" className="bg-tertiary text-tertiary-foreground hover:bg-tertiary/90">
          <Link href={donateHref(campaign)}>
            <HandCoins />
            Donar
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
