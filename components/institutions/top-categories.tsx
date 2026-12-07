import { CategoryBadge, categoryTones } from "@/components/common/category-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DonationCategory } from "@/lib/types";
import { calculatePercentage, cn } from "@/lib/utils";

interface TopCategoriesProps {
  byCategory: Record<DonationCategory, number>;
  total: number;
}

export function TopCategories({ byCategory, total }: TopCategoriesProps) {
  const top = (Object.entries(byCategory) as [DonationCategory, number][])
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle>Categorías frecuentes</CardTitle>
        <CardDescription>Las 3 con más donaciones, sobre {total} recibida(s) en total</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {top.map(([category, count]) => (
            <li
              key={category}
              className={cn("flex items-center justify-between gap-3 rounded-lg p-4", categoryTones[category])}
            >
              <div className="space-y-2">
                <CategoryBadge category={category} size="lg" />
                <p className="text-sm text-muted-foreground tabular-nums">{count} donación(es)</p>
              </div>
              <span className="text-3xl font-semibold tabular-nums">{calculatePercentage(count, total, 0)}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
