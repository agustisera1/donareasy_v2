import { Banknote, ChartLine, Package } from "lucide-react";

import {
  BreakdownList,
  toBreakdownItems,
} from "@/components/common/breakdown-list";
import { EmptyState } from "@/components/common/empty-state";
import { GoalProgress } from "@/components/common/goal-progress";
import { StatCard } from "@/components/common/stat-card";
import { statusBarTones } from "@/components/common/status-badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { donationStatusTranslations } from "@/lib/constants";
import type { DonationMetrics } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { CampaignGoalInfo } from "./campaign-goal-info";

interface CampaignMetricsProps {
  metrics: DonationMetrics;
  /** Donaciones aceptadas y entregadas, de `campaign_progress()`. */
  received: number;
  goal: number;
}

export function CampaignMetrics({
  metrics,
  received,
  goal,
}: CampaignMetricsProps) {
  const goalCard = (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-0.5">
          Avance de la meta <CampaignGoalInfo />
        </CardTitle>
        <CardAction className="text-sm tabular-nums text-muted-foreground">
          Meta: {goal} donaciones
        </CardAction>
      </CardHeader>
      <CardContent>
        <GoalProgress current={received} goal={goal} unit="donaciones" size="lg" />
      </CardContent>
    </Card>
  );
  if (metrics.total === 0)
    return (
      <div className="space-y-3">
        {goalCard}
        <EmptyState
          icon={<ChartLine />}
          title="Todavía no hay donaciones"
          description="Las métricas aparecen cuando la campaña reciba su primera donación."
        />
      </div>
    );
  return (
    <div className="space-y-3">
      {goalCard}
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label="Donaciones recibidas"
          value={metrics.total}
          icon={<Package className="text-tertiary" />}
          hint="Contempla todos los estados"
        />
        {metrics.raised === null ? (
          <StatCard
            label="Donaciones de dinero"
            value={metrics.moneyDonations}
            icon={<Banknote className="text-success" />}
          />
        ) : (
          <StatCard
            label="Recaudado"
            icon={<Banknote className="text-success" />}
            value={formatCurrency(metrics.raised)}
            hint={`${metrics.moneyDonations} donación(es) de dinero; suma aceptadas y entregadas`}
          />
        )}
      </div>
      <BreakdownList
        title="Por estado"
        items={toBreakdownItems(metrics.byStatus, donationStatusTranslations, statusBarTones)}
        total={metrics.total}
      />
    </div>
  );
}
