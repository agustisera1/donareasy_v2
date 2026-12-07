import { Badge } from "@/components/ui/badge";
import { donationStatusTranslations } from "@/lib/constants";
import type { DonationStatus } from "@/lib/types";

const statusTones: Record<DonationStatus, string> = {
  accepted: "bg-success/15 text-success dark:bg-success/20",
  rejected: "bg-destructive/15 text-destructive dark:bg-destructive/20",
  pending: "bg-warning/15 text-warning dark:bg-warning/20",
  delivered: "bg-info/15 text-info dark:bg-info/20",
};

/** Color de la barra de `Progress` por estado, el mismo tono que el badge. */
export const statusBarTones: Record<DonationStatus, string> = {
  accepted: "**:data-[slot=progress-indicator]:bg-success",
  rejected: "**:data-[slot=progress-indicator]:bg-destructive",
  pending: "**:data-[slot=progress-indicator]:bg-warning",
  delivered: "**:data-[slot=progress-indicator]:bg-info",
};

export function StatusBadge({ status }: { status: DonationStatus }) {
  return <Badge className={statusTones[status]}>{donationStatusTranslations[status]}</Badge>;
}
