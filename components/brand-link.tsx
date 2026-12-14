import Link from "next/link";

import { Logo } from "@/components/logo";

export function BrandLink() {
  return (
    <Link className="flex items-center gap-2.5" href="/">
      <Logo width={40} height={40} />
      <span className="font-heading text-xl font-semibold tracking-tight">Donareasy</span>
    </Link>
  );
}
