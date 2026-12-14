import type { LucideIcon } from "lucide-react";
import { Apple, Banknote, BookOpen, HeartPulse, Shirt, Sofa, SprayCan, ToyBrick } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { categoryTranslations } from "@/lib/constants";
import type { DonationCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const categoryTones: Record<DonationCategory, string> = {
  food: "bg-category-food/15 text-category-food dark:bg-category-food/20",
  clothing: "bg-category-clothing/15 text-category-clothing dark:bg-category-clothing/20",
  hygiene: "bg-category-hygiene/15 text-category-hygiene dark:bg-category-hygiene/20",
  school: "bg-category-school/15 text-category-school dark:bg-category-school/20",
  health: "bg-category-health/15 text-category-health dark:bg-category-health/20",
  household: "bg-category-household/15 text-category-household dark:bg-category-household/20",
  toys: "bg-category-toys/15 text-category-toys dark:bg-category-toys/20",
  money: "bg-category-money/15 text-category-money dark:bg-category-money/20",
};

// Tamaño destacado del badge: lo reusa la tarjeta "Otras categorías" del ranking.
export const categoryBadgeLg = "h-7 px-3 text-sm has-data-[icon=inline-start]:pl-2.5 [&>svg]:size-4!";

const categoryIcons: Record<DonationCategory, LucideIcon> = {
  food: Apple,
  clothing: Shirt,
  hygiene: SprayCan,
  school: BookOpen,
  health: HeartPulse,
  household: Sofa,
  toys: ToyBrick,
  money: Banknote,
};

interface CategoryBadgeProps {
  category: DonationCategory;
  /** `lg` para destacar la categoría (ranking de categorías frecuentes). */
  size?: "default" | "lg";
}

export function CategoryBadge({ category, size = "default" }: CategoryBadgeProps) {
  const Icon = categoryIcons[category];
  return (
    <Badge
      className={cn(
        categoryTones[category],
        size === "lg" && categoryBadgeLg,
      )}
    >
      <Icon data-icon="inline-start" aria-hidden />
      {categoryTranslations[category].label}
    </Badge>
  );
}
