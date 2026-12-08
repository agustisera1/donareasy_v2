import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Isotipo de Donareasy (corazón sobre caja abierta), vectorial y sin fondo.
 * Toma el color del texto (currentColor): se adapta al tema sin archivos aparte.
 */
export function Logo({ className, width = 28, height = 28 }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="80 -16 740 976"
      width={width}
      height={height}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={10}
      strokeLinejoin="round"
      role="img"
      aria-label="Donareasy Logo"
      className={cn("shrink-0", className)}
    >
      <path d="M450 425C400 385 190 262 190 137C190 55 252 0 327 0C387 0 427 30 450 60C473 30 513 0 573 0C648 0 710 55 710 137C710 262 500 385 450 425Z" />
      <polygon points="208,492 450,442 692,492 450,552" />
      <polygon points="155,507 428,578 386,686 100,609" />
      <polygon points="745,507 472,578 514,686 800,609" />
      <polygon points="162,657 392,717 437,630 437,940 162,843" />
      <polygon points="738,657 508,717 463,630 463,940 738,843" />
    </svg>
  );
}
