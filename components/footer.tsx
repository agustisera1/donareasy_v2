"use client";

import { Icon, Mail, type IconNode } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const ICON_SIZE = 16;
// lucide-react 1.x removed brand icons; same glyph as the former `Instagram` icon
const instagramIconNode: IconNode = [
  ["rect", { width: "20", height: "20", x: "2", y: "2", rx: "5", ry: "5", key: "frame" }],
  ["path", { d: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z", key: "lens" }],
  ["line", { x1: "17.5", x2: "17.51", y1: "6.5", y2: "6.5", key: "flash" }],
];

export function Footer() {
  return (
    <footer className="w-full flex items-center justify-start border-t mx-auto text-center text-xs gap-8 py-4 px-6 sticky bottom-0 bg-background">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          asChild
          aria-label="Contactar por email"
          title="Contactar por email"
        >
          <Link href="mailto:donareasy@gmail.com">
            <Mail size={ICON_SIZE} className="text-muted-foreground" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          asChild
          aria-label="Seguir en Instagram"
          title="Seguir en Instagram"
        >
          <Link
            href="https://instagram.com/donareasy"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon
              iconNode={instagramIconNode}
              size={ICON_SIZE}
              className="text-muted-foreground"
            />
          </Link>
        </Button>
      </div>
    </footer>
  );
}
