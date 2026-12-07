import type { CSSProperties, ReactNode } from "react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { calculatePercentage, cn } from "@/lib/utils";

/** `tone`: clases que colorean la barra (p. ej. `statusBarTones` de `status-badge.tsx`). */
export type BreakdownItem = { key: string; label: string; count: number; tone?: string };

interface BreakdownListProps {
  title: string;
  description?: string;
  info?: ReactNode;
  footer?: ReactNode;
  items: BreakdownItem[];
  total: number;
  columns?: 1 | 2;
}

export function BreakdownList({ title, description, info, footer, items, total, columns = 1 }: BreakdownListProps) {
  // En 2 columnas el orden corre por columna: la izquierda se lee primero de arriba a abajo.
  const rows = { "--rows": Math.ceil(items.length / 2) } as CSSProperties;
  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-1">
          {title}
          {info}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ul
          style={columns === 2 ? rows : undefined}
          className={cn(
            "grid gap-3",
            columns === 2 && "sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(var(--rows),auto)] sm:gap-x-6",
          )}
        >
          {items.map((item) => {
            const percentage = calculatePercentage(item.count, total, 0);
            return (
              <li key={item.key} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {item.count} · <span className="font-semibold text-tertiary">{percentage}%</span>
                  </span>
                </div>
                <Progress
                  value={percentage}
                  aria-label={`${item.label}: ${percentage}%`}
                  className={cn("h-2", item.tone)}
                />
              </li>
            );
          })}
        </ul>
      </CardContent>
      {footer && <CardFooter className="mt-auto justify-end">{footer}</CardFooter>}
    </Card>
  );
}

export function toBreakdownItems<K extends string>(
  counts: Record<K, number>,
  labels: Record<K, string>,
  tones?: Record<K, string>,
): BreakdownItem[] {
  return (Object.keys(labels) as K[]).map((key) => ({
    key,
    label: labels[key],
    count: counts[key],
    tone: tones?.[key],
  }));
}
