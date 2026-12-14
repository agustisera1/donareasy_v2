import {
  Banknote,
  ChartLine,
  ClockAlert,
  HeartHandshake,
  Package,
  Timer,
  Truck,
} from "lucide-react";

import {
  BreakdownList,
  toBreakdownItems,
} from "@/components/common/breakdown-list";
import { EmptyState } from "@/components/common/empty-state";
import { PageSection } from "@/components/common/page-section";
import { StatCard } from "@/components/common/stat-card";
import { statusBarTones } from "@/components/common/status-badge";
import { donationStatusTranslations } from "@/lib/constants";
import type { InstitutionMetrics as Metrics } from "@/lib/types";
import { calculatePercentage, formatCurrency, formatHours } from "@/lib/utils";
import { TopCategories } from "./top-categories";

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

  return (
    <div className="@container space-y-10">
      <PageSection
        title="Donaciones recibidas"
        description="Echale un vistazo rápido a lo que recibió tu institución"
      >
        <div className="grid gap-3 sm:grid-cols-3">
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
          <StatCard
            label="Donantes recurrentes"
            icon={
              <HeartHandshake className="fill-destructive/20 text-destructive" />
            }
            value={`${calculatePercentage(kpis.recurringDonors, kpis.donors, 0)}%`}
            hint={`${kpis.recurringDonors} de ${kpis.donors} donante(s) donaron 2 veces o más`}
          />
        </div>
      </PageSection>
      <PageSection
        title="Gestión"
        description="Cuánto tardás en responder y entregar, y qué quedó pendiente"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Tiempo de respuesta"
            icon={<Timer className="text-primary" />}
            value={
              kpis.responseHours === null ? "—" : formatHours(kpis.responseHours)
            }
            hint="Mediana desde que llega hasta que se acepta o rechaza"
          />
          <StatCard
            label="Tiempo de entrega"
            icon={<Truck className="text-info" />}
            value={
              kpis.deliveryHours === null ? "—" : formatHours(kpis.deliveryHours)
            }
            hint="Mediana desde que se acepta hasta que se entrega"
          />
          <StatCard
            label="Pendientes de más de 7 días"
            icon={<ClockAlert className="text-warning" />}
            value={kpis.stalePending}
            hint={`${metrics.byStatus.pending} pendiente(s) en total`}
          />
        </div>
      </PageSection>
      <PageSection
        title="Distribución"
        description="Cómo se reparten tus donaciones por estado y categoría"
      >
        <div className="grid gap-3 @3xl:grid-cols-2">
          <BreakdownList
            title="Por estado"
            items={toBreakdownItems(metrics.byStatus, donationStatusTranslations, statusBarTones)}
            total={metrics.total}
          />
          <TopCategories byCategory={metrics.byCategory} total={metrics.total} />
        </div>
      </PageSection>
    </div>
  );
}
