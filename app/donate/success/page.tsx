import { Suspense } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getGuestContact } from "@/queries/guest/get-guest-contact";

export const metadata = {
  title: "Donación enviada | Donareasy",
};

type PageProps = { searchParams: Promise<{ from?: string }> };

export default function DonateSuccessPage({ searchParams }: PageProps) {
  return (
    <div className="w-full max-w-md text-center space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">¡Gracias por tu donación!</h1>
        <p className="text-muted-foreground">
          Tu donación fue registrada correctamente. La institución va a
          revisar los detalles y se va a poner en contacto con vos para
          coordinar.
        </p>
      </div>

      <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        ¿Querés hacer seguimiento de tus donaciones y acceder a más
        funcionalidades? Si te registrás con este mismo correo, vas a ver
        esta donación en tu cuenta.
      </div>

      <Suspense fallback={<SuccessActions />}>
        <PrefilledActions searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PrefilledActions({ searchParams }: PageProps) {
  const { from } = await searchParams;
  const contact = await getGuestContact(from);
  const email = contact.ok ? contact.data?.email : undefined;
  return <SuccessActions from={email ? from : undefined} email={email} />;
}

function SuccessActions({ from, email }: { from?: string; email?: string }) {
  return (
    <div className="flex flex-col gap-3">
      <Button asChild>
        <Link href={email ? `/auth/sign-up?${new URLSearchParams({ email })}` : "/auth/sign-up"}>
          Crear una cuenta
        </Link>
      </Button>
      <Button variant="outline" asChild>
        <Link href={from ? `/donate?${new URLSearchParams({ from })}` : "/donate"}>
          Realizar otra donación
        </Link>
      </Button>
    </div>
  );
}
