"use client";

import type { ComponentProps, ReactNode } from "react";
import { Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface InfoTooltipProps {
  label: string;
  children: ReactNode;
  side?: ComponentProps<typeof TooltipContent>["side"];
  className?: string;
}

export function InfoTooltip({ label, children, side, className }: InfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-xs">
          <Info className="size-4 text-tertiary" />
          <span className="sr-only">{label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        collisionPadding={8}
        className={cn("max-w-sm", className)}
      >
        {/* El scroll va adentro: en el Content, la flecha de Radix desborda y muestra una barra al abrir. */}
        <div className="max-h-[calc(var(--radix-tooltip-content-available-height)-1.5rem)] overflow-y-auto">
          {children}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

interface InfoTooltipListProps {
  items: { label: string; description: string }[];
  columns?: 1 | 2;
}

export function InfoTooltipList({ items, columns = 1 }: InfoTooltipListProps) {
  return (
    <div className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2 sm:gap-x-6")}>
      {items.map((item) => (
        <div key={item.label}>
          <p className="text-sm font-semibold">{item.label}</p>
          <p className="text-xs text-tooltip-foreground/70">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
