import { ChartLine } from "lucide-react";

import { BreakdownList, toBreakdownItems } from "@/components/common/breakdown-list";
import { EmptyState } from "@/components/common/empty-state";
import { StatCard } from "@/components/common/stat-card";
import { categoryLabels, donationStatusTranslations } from "@/lib/constants";
import type { InstitutionMetrics as Metrics } from "@/lib/types";
import { calculatePercentage, formatCurrency, formatHours, formatMonth } from "@/lib/utils";

export function InstitutionMetrics({ metrics }: { metrics: Metrics }) {
  if (metrics.total === 0)
    return (
      <EmptyState
        icon={<ChartLine />}
        title="Todavía no hay donaciones"
        description="Las métricas aparecen cuando la institución reciba su primera donación."
      />
    );

  const { kpis } = metrics;
  const monthlyTotal = kpis.monthly.reduce((sum, month) => sum + month.donations, 0);
  const monthlyItems = kpis.monthly.map((month) => ({
    key: month.month,
    label: month.amount ? `${formatMonth(month.month)} · ${formatCurrency(month.amount)}` : formatMonth(month.month),
    count: month.donations,
  }));
  const campaignItems = kpis.topCampaigns.map((campaign) => ({
    key: campaign.id,
    label: `${campaign.name} · ${campaign.received} / ${campaign.goal} aceptadas`,
    count: campaign.donations,
  }));

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Tiempo de respuesta"
          value={kpis.responseHours === null ? "—" : formatHours(kpis.responseHours)}
          hint="Mediana desde que llega hasta que se acepta o rechaza"
        />
        <StatCard
          label="Tiempo de entrega"
          value={kpis.deliveryHours === null ? "—" : formatHours(kpis.deliveryHours)}
          hint="Mediana desde que se acepta hasta que se entrega"
        />
        <StatCard
          label="Pendientes de más de 7 días"
          value={kpis.stalePending}
          hint={`${metrics.byStatus.pending} pendiente(s) en total`}
        />
        <StatCard
          label="Donantes recurrentes"
          value={`${calculatePercentage(kpis.recurringDonors, kpis.donors, 0)}%`}
          hint={`${kpis.recurringDonors} de ${kpis.donors} donante(s) donaron 2 veces o más`}
        />
        <StatCard label="Donaciones recibidas" value={metrics.total} />
        {metrics.raised === null ? (
          <StatCard label="Donaciones de dinero" value={metrics.moneyDonations} />
        ) : (
          <StatCard
            label="Recaudado"
            value={formatCurrency(metrics.raised)}
            hint={`${metrics.moneyDonations} donación(es) de dinero; suma aceptadas y entregadas`}
          />
        )}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <BreakdownList
          title="Últimos 6 meses"
          description={metrics.raised === null ? "Donaciones por mes" : "Donaciones por mes y dinero recaudado"}
          items={monthlyItems}
          total={monthlyTotal}
        />
        {campaignItems.length > 0 && (
          <BreakdownList
            title="Campañas que más convocan"
            description="Donaciones no rechazadas por campaña"
            items={campaignItems}
            total={metrics.total - metrics.byStatus.rejected}
          />
        )}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <BreakdownList
          title="Por estado"
          items={toBreakdownItems(metrics.byStatus, donationStatusTranslations)}
          total={metrics.total}
        />
        <BreakdownList
          title="Por categoría"
          items={toBreakdownItems(metrics.byCategory, categoryLabels)}
          total={metrics.total}
        />
      </div>
    </div>
  );
}
