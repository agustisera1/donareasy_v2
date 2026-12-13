import { Suspense } from "react";
import type { Metadata } from "next";

import { GuestAccessForm } from "@/components/guest/guest-access-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getGuestContact } from "@/queries/guest/get-guest-contact";
import { getDonationTarget } from "@/queries/public/get-donation-target";

export const metadata: Metadata = { title: "Donar sin registrarse | Donareasy" };

type SearchParams = { expired?: string; institution?: string; campaign?: string; from?: string };
type PageProps = { searchParams: Promise<SearchParams> };

export default function DonatePage({ searchParams }: PageProps) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold">Quiero donar</h1>
        <p className="text-muted-foreground">
          Completá tus datos y te enviamos un enlace a tu correo para que puedas hacer tu donación. El
          enlace vence en 30 minutos.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <DonateContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function DonateContent({ searchParams }: PageProps) {
  const { expired, institution, campaign, from } = await searchParams;
  const [target, contact] = await Promise.all([
    getDonationTarget({ institution, campaign }),
    getGuestContact(from),
  ]);
  const chosen = target.ok ? target.data : null;

  return (
    <>
      {expired === "1" && (
        <p role="status" className="mb-6 rounded-lg border bg-muted/40 p-4 text-sm">
          Tu enlace venció. Pedí uno nuevo con el formulario.
        </p>
      )}
      {chosen && (
        <p role="status" className="mb-6 rounded-lg border bg-muted/40 p-4 text-sm">
          Vas a donar a <strong>{chosen.institutionName}</strong>
          {chosen.campaign && (
            <>
              {" "}
              para la campaña <strong>{chosen.campaign.type}</strong>
            </>
          )}
          .
        </p>
      )}
      <GuestAccessForm
        contact={contact.ok ? contact.data : null}
        target={{
          institutionId: chosen?.institutionId,
          campaignId: chosen?.campaign?.id,
        }}
      />
    </>
  );
}
