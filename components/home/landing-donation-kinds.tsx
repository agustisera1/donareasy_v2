import Link from "next/link";
import { Building2, HandHeart, Megaphone } from "lucide-react";

import { Button } from "@/components/ui/button";

const KINDS = [
  {
    icon: <Megaphone className="size-5 text-tertiary" />,
    title: "A una campaña",
    description: "Sumás a un pedido puntual con meta, como útiles o ropa de abrigo.",
  },
  {
    icon: <Building2 className="size-5 text-primary" />,
    title: "A una institución",
    description: "La institución decide en qué necesidad usar tu donación.",
  },
  {
    icon: <HandHeart className="size-5 text-muted-foreground" />,
    title: "Sin preferencia",
    description: "Cualquier institución que la necesite puede tomarla.",
  },
];

export function LandingDonationKinds() {
  return (
    <div className="space-y-5">
      <dl className="grid gap-4">
        {KINDS.map((kind) => (
          <div key={kind.title} className="flex gap-3">
            <span className="mt-0.5 shrink-0">{kind.icon}</span>
            <div>
              <dt className="font-medium">{kind.title}</dt>
              <dd className="text-sm text-muted-foreground">{kind.description}</dd>
            </div>
          </div>
        ))}
      </dl>
      <Button asChild variant="outline">
        <Link href="/donate">
          <HandHeart />
          Donar sin elegir institución
        </Link>
      </Button>
    </div>
  );
}
