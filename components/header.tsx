"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Building2 } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/hooks/use-user";

function getHeaderContent(pathname: string) {
  switch (pathname) {
    case "/dashboard":
      return [
        "Inicio",
        "Tu racha, el impacto de lo que donaste y las campañas en tendencia.",
      ];
    case "/dashboard/donations":
      return [
        "Donaciones",
        "Las donaciones son aportes de dinero o bienes que hacés a una institución, directamente o a través de una campaña. Podés ver en qué estado está cada una (pendiente, aceptada o rechazada) y su detalle.",
      ];
    case "/dashboard/campaigns":
      return [
        "Campañas",
        "Las campañas son anuncios abiertos que hacen las instituciones para recibir donaciones particulares, por ejemplo campañas alimenticias o colectas de dinero hospitalarias. Podés ver el estado actual de cada campaña en su detalle y sus métricas.",
      ];
    case "/dashboard/institutions":
      return [
        "Instituciones",
        "Las instituciones son las organizaciones que reciben donaciones, como comedores, hogares u hospitales. Podés ver el perfil de cada una y sus datos de contacto.",
      ];
    default:
      return ["", ""];
  }
}

export default function Header() {
  const pathname = usePathname();
  const [header, subheader] = getHeaderContent(pathname);

  return (
    <nav className="w-full flex justify-center border-b border-b-foreground/10 border-l border-l-foreground/10 sticky top-0 z-10 bg-background py-4">
      <div className="w-full max-w-6xl px-6">
        {pathname === "/dashboard/metrics" ? (
          <InstitutionHeading />
        ) : (
          <>
            <h1 className="text-3xl font-bold">{header}</h1>
            <p className="max-w-3/4 text-muted-foreground">{subheader}</p>
          </>
        )}
      </div>
    </nav>
  );
}

// Inicio de la institución: su foto y su nombre, de la misma query que usa el sidebar.
function InstitutionHeading() {
  const { user, loading } = useUser();
  const institution = user?.role === "institution" ? user : null;

  if (loading)
    return (
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-lg" />
        <Skeleton className="h-9 w-64" />
      </div>
    );

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
        {institution?.image_url ? (
          <Image src={institution.image_url} alt="" fill className="object-cover" sizes="56px" />
        ) : (
          <Building2 className="size-6" aria-hidden />
        )}
      </div>
      <h1 className="text-3xl font-bold">{institution?.name ?? "Inicio"}</h1>
    </div>
  );
}
