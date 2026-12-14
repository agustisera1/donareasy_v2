import Link from "next/link";
import { CalendarClock, HandCoins } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { GoalProgress } from "@/components/common/goal-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { donateHref, ENDING_SOON_DAYS } from "@/lib/policies/campaign";
import type { DonorHome } from "@/lib/types";
import { cn } from "@/lib/utils";

const daysLeftLabel = (days: number) =>
  days === 0 ? "Finaliza hoy" : days === 1 ? "Finaliza mañana" : `Finaliza en ${days} días`;

export function EndingSoonList({ campaigns }: { campaigns: DonorHome["endingSoon"] }) {
  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle>Finalizan pronto</CardTitle>
        <CardDescription>Todavía estás a tiempo de donar a estas campañas antes de que cierren</CardDescription>
      </CardHeader>
      <CardContent>
        {campaigns.length === 0 ? (
          <EmptyState icon={<CalendarClock />} title="No hay campañas por finalizar" />
        ) : (
          <ul className="divide-y">
            {campaigns.map((campaign) => (
              <li key={campaign.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0">
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{campaign.type}</p>
                  <p className="text-sm text-muted-foreground">{campaign.institution?.name ?? "Institución"}</p>
                </div>
                <p
                  className={cn(
                    "text-sm tabular-nums",
                    campaign.daysLeft <= ENDING_SOON_DAYS ? "font-medium text-warning" : "text-muted-foreground",
                  )}
                >
                  {daysLeftLabel(campaign.daysLeft)}
                </p>
                <GoalProgress current={campaign.progress.received} goal={campaign.goal} unit="donaciones" />
                <Button asChild variant="outline">
                  <Link href={donateHref(campaign)}>
                    <HandCoins />
                    Donar
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
