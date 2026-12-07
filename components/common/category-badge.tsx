import type { LucideIcon } from "lucide-react";
import { Apple, BookOpen, HeartPulse, Package, Shirt, Sofa, SprayCan, ToyBrick } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { categoryTranslations } from "@/lib/constants";
import type { DonationCategory } from "@/lib/types";

const categoryTones: Record<DonationCategory, string> = {
  food: "bg-category-food/15 text-category-food dark:bg-category-food/20",
  clothing: "bg-category-clothing/15 text-category-clothing dark:bg-category-clothing/20",
  hygiene: "bg-category-hygiene/15 text-category-hygiene dark:bg-category-hygiene/20",
  school: "bg-category-school/15 text-category-school dark:bg-category-school/20",
  health: "bg-category-health/15 text-category-health dark:bg-category-health/20",
  household: "bg-category-household/15 text-category-household dark:bg-category-household/20",
  toys: "bg-category-toys/15 text-category-toys dark:bg-category-toys/20",
  other: "bg-category-other/15 text-category-other dark:bg-category-other/20",
};

const categoryIcons: Record<DonationCategory, LucideIcon> = {
  food: Apple,
  clothing: Shirt,
  hygiene: SprayCan,
  school: BookOpen,
  health: HeartPulse,
  household: Sofa,
  toys: ToyBrick,
  other: Package,
};

export function CategoryBadge({ category }: { category: DonationCategory }) {
  const Icon = categoryIcons[category];
  return (
    <Badge className={categoryTones[category]}>
      <Icon data-icon="inline-start" aria-hidden />
      {categoryTranslations[category].label}
    </Badge>
  );
}
