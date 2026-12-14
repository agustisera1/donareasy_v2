import type { ReactNode } from "react";
import { Layers } from "lucide-react";

import { CategoryBadge, categoryBadgeLg, categoryTones } from "@/components/common/category-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DonationCategory } from "@/lib/types";
import { calculatePercentage, cn } from "@/lib/utils";

const TOP_COUNT = 3;

interface TopCategoriesProps {
  byCategory: Record<DonationCategory, number>;
  total: number;
}

export function TopCategories({ byCategory, total }: TopCategoriesProps) {
  const ranked = (Object.entries(byCategory) as [DonationCategory, number][]).sort(([, a], [, b]) => b - a);
  const top = ranked.slice(0, TOP_COUNT).filter(([, count]) => count > 0);
  // Las que quedan fuera del top se agrupan: así las tarjetas suman el 100%.
  const rest = ranked.slice(top.length);
  const restCount = rest.reduce((sum, [, count]) => sum + count, 0);

  return (
    <Card className="gap-3 py-3 [--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardTitle>Categorías frecuentes</CardTitle>
        <CardDescription>
          Las {TOP_COUNT} con más donaciones y el resto, sobre {total} recibida(s) en total
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {top.map(([category, count]) => (
            <CategoryShare
              key={category}
              badge={<CategoryBadge category={category} size="lg" />}
              count={count}
              total={total}
              className={categoryTones[category]}
            />
          ))}
          {restCount > 0 && (
            <CategoryShare
              badge={
                <Badge variant="outline" className={categoryBadgeLg}>
                  <Layers data-icon="inline-start" aria-hidden />
                  Otras {rest.length} categorías
                </Badge>
              }
              count={restCount}
              total={total}
              className="bg-muted text-muted-foreground"
            />
          )}
        </ul>
      </CardContent>
    </Card>
  );
}

interface CategoryShareProps {
  badge: ReactNode;
  count: number;
  total: number;
  className: string;
}

function CategoryShare({ badge, count, total, className }: CategoryShareProps) {
  return (
    <li className={cn("flex items-center justify-between gap-3 rounded-lg p-4", className)}>
      <div className="space-y-2">
        {badge}
        <p className="text-sm text-muted-foreground tabular-nums">{count} donación(es)</p>
      </div>
      <span className="text-3xl font-semibold tabular-nums">{calculatePercentage(count, total, 0)}%</span>
    </li>
  );
}
