import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  /** Ícono decorativo con su color (`<Flame className="text-tertiary" />`). */
  icon?: ReactNode;
  /** `sm` para datos de texto (nombres, fechas); `default` para KPIs numéricos. */
  size?: "default" | "sm";
}

export function StatCard({ label, value, hint, icon, size = "default" }: StatCardProps) {
  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        {icon && (
          <CardAction
            aria-hidden
            className="flex size-9 items-center justify-center rounded-md bg-muted [&_svg:not([class*='size-'])]:size-5"
          >
            {icon}
          </CardAction>
        )}
        <CardTitle className={cn("tabular-nums", size === "sm" ? "text-base" : "text-2xl")}>{value}</CardTitle>
      </CardHeader>
      {hint && <CardContent className="mt-auto text-xs text-muted-foreground">{hint}</CardContent>}
    </Card>
  );
}
