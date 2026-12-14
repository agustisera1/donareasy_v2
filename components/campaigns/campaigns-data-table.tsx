"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { CalendarClock, ChartLine, Check, Edit, Eye, HandCoins, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { IconHint } from "@/components/common/icon-hint";
import { CategoryBadge } from "@/components/common/category-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable } from "@/components/common/data-table";
import { DataTableColumnHeader } from "@/components/common/data-table-column-header";
import { DataTableRowAction } from "@/components/common/data-table-row-action";
import { DataTableTabs, parseTab } from "@/components/common/data-table-tabs";
import { GoalProgress } from "@/components/common/goal-progress";
import { finishCampaign } from "@/actions/campaign/finish";
import { categoryLabels } from "@/lib/constants";
import { donateHref, endsWithin, ENDING_SOON_DAYS, isActive, trendingCampaign } from "@/lib/policies/campaign";
import type { CampaignWithInstitution as Campaign, RoleName } from "@/lib/types";
import { calculatePercentage, formatDate } from "@/lib/utils";
import { CampaignMetricsDrawer } from "./campaign-metrics-drawer";
import { CampaignStatusBadge } from "./campaign-status-badge";
import { CreateCampaignDrawer } from "./create-campaign-drawer";
import { EditCampaignDrawer } from "./edit-campaign-drawer";
import { ViewCampaignDrawer } from "./view-campaign-drawer";

const viewOptions = [
  { value: "mine", label: "Mis campañas" },
  { value: "all", label: "Todas" },
] as const;

const statusOptions = [
  { value: "active", label: "Activa" },
  { value: "finished", label: "Finalizada" },
];

const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }));

type CampaignsActor = { role: RoleName; entityId: string };
type Panel = "create" | "view" | "metrics" | "edit" | "finish" | null;

interface CampaignsDataTableProps {
  rows: Campaign[] | null;
  actor: CampaignsActor | null;
  /** Fecha del server (yyyy-MM-dd) para "en tendencia" y "finaliza pronto". */
  today: string;
}

export function CampaignsDataTable({ rows, actor, today }: CampaignsDataTableProps) {
  const view = parseTab(useSearchParams().get("view"), viewOptions);
  const [panel, setPanel] = useState<Panel>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = rows?.find((campaign) => campaign.id === selectedId) ?? null;
  const trendingId = rows ? trendingCampaign(rows, today)?.id : undefined;
  const isInstitution = actor?.role === "institution";
  const showMine = view === "mine" && isInstitution;
  const visibleRows = showMine
    ? rows?.filter((campaign) => campaign.institution_id === actor.entityId)
    : rows;

  function open(next: Exclude<Panel, null>, campaign?: Campaign) {
    if (campaign) setSelectedId(campaign.id);
    setPanel(next);
  }

  function close(open: boolean) {
    if (!open) setPanel(null);
  }

  async function handleFinish() {
    if (!selected) return;
    const result = await finishCampaign({ campaignId: selected.id });
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    toast.success("Campaña finalizada");
  }

  const columns: ColumnDef<Campaign>[] = [
    {
      accessorKey: "type",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nombre" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <span className="font-medium">{row.original.type}</span>
          {row.original.id === trendingId && (
            <IconHint label="En tendencia" icon={<TrendingUp />} className="text-tertiary" />
          )}
        </div>
      ),
    },
    {
      id: "institution",
      accessorFn: (campaign) => campaign.institution?.name ?? "",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Institución" />,
    },
    {
      id: "category",
      accessorFn: (campaign) => campaign.category,
      enableSorting: false,
      filterFn: "arrIncludesSome",
      header: "Pide",
      cell: ({ row }) => <CategoryBadge category={row.original.category} />,
    },
    {
      id: "progress",
      accessorFn: (campaign) => calculatePercentage(campaign.progress.received, campaign.goal, 0),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Avance" />,
      cell: ({ row }) => (
        <GoalProgress current={row.original.progress.received} goal={row.original.goal} unit="donaciones" />
      ),
    },
    {
      accessorKey: "termination_date",
      header: "Fecha de finalización",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.termination_date ? (
          endsWithin(row.original, today, ENDING_SOON_DAYS) ? (
            <span className="flex items-center gap-1.5 font-medium text-warning">
              {formatDate(row.original.termination_date, "short")}
              <IconHint label={`Finaliza en los próximos ${ENDING_SOON_DAYS} días`} icon={<CalendarClock />} />
            </span>
          ) : (
            formatDate(row.original.termination_date, "short")
          )
        ) : (
          "Sin especificar"
        ),
    },
    {
      id: "status",
      accessorFn: (campaign) => (isActive(campaign, today) ? "active" : "finished"),
      enableSorting: false,
      filterFn: "arrIncludesSome",
      header: "Estado",
      cell: ({ row }) => <CampaignStatusBadge finished={!isActive(row.original, today)} />,
    },
    {
      id: "actions",
      header: "Acciones",
      cell: ({ row }) => {
        const campaign = row.original;
        const canDonate = isActive(campaign, today) && actor?.role === "donor";
        const canManage = isInstitution && campaign.institution_id === actor?.entityId;
        return (
          <div className="flex gap-1">
            <DataTableRowAction label="Ver detalle" icon={<Eye />} onClick={() => open("view", campaign)} />
            <DataTableRowAction
              label="Ver métricas"
              icon={<ChartLine />}
              onClick={() => open("metrics", campaign)}
            />
            {canDonate && <DataTableRowAction label="Donar" icon={<HandCoins />} href={donateHref(campaign)} />}
            {canManage && (
              <>
                <DataTableRowAction
                  label="Editar"
                  icon={<Edit />}
                  onClick={() => open("edit", campaign)}
                  disabled={campaign.finished}
                />
                <DataTableRowAction
                  label="Finalizar"
                  icon={<Check />}
                  onClick={() => open("finish", campaign)}
                  disabled={campaign.finished}
                />
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={visibleRows ?? []}
        errorMessage={rows ? null : "No se pudieron cargar las campañas. Recargá la página."}
        emptyMessage={showMine ? "Todavía no creaste campañas" : "No hay campañas disponibles"}
        countLabel={(count) => `${count} campaña(s)`}
        toolbar={isInstitution && <DataTableTabs param="view" options={viewOptions} value={view} />}
        actions={
          isInstitution && (
            <Button size="lg" onClick={() => open("create")}>
              Nueva campaña
            </Button>
          )
        }
        facetedFilters={[
          { columnId: "status", title: "Estado", options: statusOptions },
          { columnId: "category", title: "Categoría", options: categoryOptions },
        ]}
        search={{ placeholder: "Buscar por nombre o institución…", columnIds: ["type", "institution"] }}
      />
      {isInstitution && <CreateCampaignDrawer open={panel === "create"} onOpenChange={close} />}
      {selected && (
        <>
          <ViewCampaignDrawer campaign={selected} today={today} open={panel === "view"} onOpenChange={close} />
          <CampaignMetricsDrawer campaign={selected} open={panel === "metrics"} onOpenChange={close} />
          <EditCampaignDrawer
            key={selected.id}
            campaign={selected}
            open={panel === "edit"}
            onOpenChange={close}
          />
          <ConfirmDialog
            open={panel === "finish"}
            onOpenChange={close}
            title="¿Finalizar la campaña?"
            description="La campaña deja de recibir donaciones. No se puede deshacer."
            confirmLabel="Sí, finalizar"
            pendingLabel="Finalizando…"
            onConfirm={handleFinish}
          />
        </>
      )}
    </>
  );
}
