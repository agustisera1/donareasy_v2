import Link from "next/link";
import { Banknote, Flame, Heart, Megaphone, Package, PackageSearch } from "lucide-react";

import {
  BreakdownList,
  toBreakdownItems,
} from "@/components/common/breakdown-list";
import { EmptyState } from "@/components/common/empty-state";
import { InfoTooltip } from "@/components/common/info-tooltip";
import { PageSection } from "@/components/common/page-section";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoryLabels } from "@/lib/constants";
import type { DonorHome as DonorHomeData } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { EndingSoonList } from "./ending-soon-list";
import { TrendingCampaignCard } from "./trending-campaign-card";

export function DonorHome({ home }: { home: DonorHomeData | null }) {
  if (!home)
    return (
      <p className="text-sm text-muted-foreground">
        No se pudo cargar tu inicio. Recargá la página.
      </p>
    );

  const needed = toBreakdownItems(home.activeByCategory, categoryLabels)
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
  const neededTotal = needed.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-10">
      <PageSection
        title="Mi actividad"
        description="Echale un vistazo rápido a tu actividad"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Racha"
            icon={<Flame className="text-tertiary" />}
            value={`${home.streak} ${home.streak === 1 ? "mes" : "meses"}`}
            hint={
              home.streak === 0
                ? "Doná este mes para empezar una racha"
                : "Meses seguidos en los que donaste"
            }
          />
          <StatCard
            label="Donaciones hechas"
            value={home.impact.donations}
            hint="Sin contar las rechazadas"
            icon={<Package className="text-info" />}
          />
          <StatCard
            label="Dinero donado"
            value={formatCurrency(home.impact.donated)}
            hint="Aceptado por instituciones"
            icon={<Banknote className="text-success" />}
          />
          <StatCard
            label="Instituciones ayudadas"
            icon={<Heart className="fill-destructive/20 text-destructive" />}
            value={home.impact.institutions}
            hint="Aceptaron al menos una donación tuya"
          />
        </div>
      </PageSection>
      <PageSection
        title="Necesidades"
        description="Echale un vistazo a las necesidades recientes que publicaron las instituciones"
      >
        <div className="grid gap-3 lg:grid-cols-2">
          <TrendingCampaignCard campaigns={home.trending} />
          {neededTotal === 0 ? (
            <Card className="justify-center">
              <EmptyState
                icon={<PackageSearch />}
                title="No hay campañas activas"
                description="Cuando una institución publique una campaña, vas a ver qué se pide."
              />
            </Card>
          ) : (
            <BreakdownList
              title="Demanda total por categoría"
              columns={2}
              description="Qué piden las campañas activas, según cuántas hay de cada categoría"
              info={
                <InfoTooltip
                  label="Qué muestra la demanda por categoría"
                  className="max-w-xs"
                >
                  <p className="text-xs">
                    Porcentaje de las campañas activas de la plataforma que
                    piden cada categoría. La más alta es la que más se necesita.
                  </p>
                </InfoTooltip>
              }
              footer={
                <Button
                  asChild
                  size="lg"
                  className="bg-tertiary text-tertiary-foreground hover:bg-tertiary/90"
                >
                  <Link href="/dashboard/campaigns">
                    <Megaphone />
                    Ver todas las campañas
                  </Link>
                </Button>
              }
              items={needed}
              total={neededTotal}
            />
          )}
        </div>
        <EndingSoonList campaigns={home.endingSoon} />
      </PageSection>
    </div>
  );
}
