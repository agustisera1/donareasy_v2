import { Suspense } from "react";

import { SignUpForm } from "@/components/sign-up-form";

type PageProps = { searchParams: Promise<{ email?: string }> };

export default function Page({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<SignUpForm />}>
      <PrefilledSignUpForm searchParams={searchParams} />
    </Suspense>
  );
}

// Desde /donate/success llega el email del invitado: con el mismo, se le vinculan sus donaciones.
async function PrefilledSignUpForm({ searchParams }: PageProps) {
  const { email } = await searchParams;
  return <SignUpForm defaultEmail={typeof email === "string" ? email : ""} />;
}
