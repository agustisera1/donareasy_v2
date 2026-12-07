export { cn } from "cn";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export const hasEnvVars =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Formatea una fecha en formato de string ISO a formato legible en español (Argentina)
 * @param dateString - String de fecha en formato ISO (ej: "2024-01-15T00:00:00.000Z")
 * @param style - "long" (ej: "15 de enero de 2024") o "short" (ej: "15/01/2024")
 */
export function formatDate(dateString: string | null, style: "long" | "short" = "long"): string {
  const pattern = style === "short" ? "dd/MM/yyyy" : "d 'de' MMMM 'de' yyyy";
  if (!dateString) {
    console.warn("[formatDate]: dateString is null");
    return "";
  }
  // Si es formato YYYY-MM-DD (sin hora)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split("-").map(Number);
    // month - 1 porque JavaScript usa índices 0-11 para los meses
    const date = new Date(year, month - 1, day);
    return format(date, pattern, { locale: es });
  }

  // Para fechas ISO con hora
  return format(parseISO(dateString), pattern, { locale: es });
}

/** Fecha local de hoy en formato `yyyy-MM-dd`, la misma forma que las columnas `date`. */
export const todayISODate = () => format(new Date(), "yyyy-MM-dd");

/** Duración legible: "5 h" hasta 48 h, después en días ("3,5 días"). */
export function formatHours(hours: number): string {
  if (hours < 1) return "< 1 h";
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${(hours / 24).toLocaleString("es-AR", { maximumFractionDigits: 1 })} días`;
}

/** Mes `yyyy-MM` como "dic 2026". */
export const formatMonth = (month: string) => format(parseISO(`${month}-01`), "MMM yyyy", { locale: es });

/**
 * Calcula el porcentaje de un valor respecto a un total
 * @param count - Valor a calcular el porcentaje
 * @param total - Valor total de referencia
 * @param decimals - Número de decimales a redondear (default: 2)
 * @returns Porcentaje redondeado a los decimales especificados
 */
export function calculatePercentage(
  count: number,
  total: number,
  decimals: number = 2
): number {
  if (total === 0) return 0;
  const multiplier = Math.pow(10, decimals);
  return Math.round((count / total) * 100 * multiplier) / multiplier;
}

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
  roundingMode: "trunc",
});
const scaled = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

// ARS sin centavos; desde 10.000 abrevia: "$9.999", "$15,5k", "$1,3M".
// Sufijo a mano: `notation: "compact"` en es-AR usa "mil" en vez de "k".
export function formatCurrency(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) return `$${scaled.format(amount / 1_000_000)}M`;
  if (Math.abs(amount) >= 10_000) return `$${scaled.format(amount / 1_000)}k`;
  return pesos.format(amount);
}
