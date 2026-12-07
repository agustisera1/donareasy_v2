import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { calculatePercentage, cn } from "@/lib/utils";

export type BreakdownItem = { key: string; label: string; count: number };

interface BreakdownListProps {
  title: string;
  description?: string;
  items: BreakdownItem[];
  total: number;
  columns?: 1 | 2;
}

export function BreakdownList({ title, description, items, total, columns = 1 }: BreakdownListProps) {
  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ul className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2 sm:gap-x-6")}>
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
                <Progress value={percentage} aria-label={`${item.label}: ${percentage}%`} />
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

export function toBreakdownItems<K extends string>(
  counts: Record<K, number>,
  labels: Record<K, string>,
): BreakdownItem[] {
  return (Object.keys(labels) as K[]).map((key) => ({ key, label: labels[key], count: counts[key] }));
}
