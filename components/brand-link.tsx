import Link from "next/link";

import { Logo } from "@/components/logo";

export function BrandLink() {
  return (
    <Link className="flex items-center gap-2" href="/">
      <Logo width={28} height={28} />
      <span className="font-heading text-base font-semibold tracking-tight">Donareasy</span>
    </Link>
  );
}
