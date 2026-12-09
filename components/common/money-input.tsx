"use client";

import type { ComponentProps } from "react";

import { MaskInput, type MaskPattern } from "@/components/ui/mask-input";

type MoneyInputProps = Omit<
  ComponentProps<typeof MaskInput>,
  "mask" | "currency" | "locale" | "value" | "onValueChange"
> & {
  /** Monto sin máscara (`"1234"`), listo para `Number()`. Si se tipeó coma, trae decimales (`"12.5"`) y la validación lo rechaza. */
  value: string;
  onValueChange: (value: string) => void;
};

// Pesos enteros en es-AR: el punto es siempre separador de miles y se ignora; la coma es el
// separador decimal. La app no admite centavos, pero la coma no se descarta en silencio: queda a la
// vista ("$ 12,5") y la validación del formulario marca "El monto no admite centavos".
// Se devuelve con coma decimal porque `applyCurrencyMask` borra los puntos (miles en es-AR).
// La máscara `currency` de Dice UI tomaba ".5000" como decimales: 150000 tipeado quedaba en 1.500.
function toPesos(value: string): string {
  const [integerRaw = "", ...rest] = value.split(",");
  const integer = integerRaw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  if (rest.length === 0) return integer;
  return `${integer},${rest.join("").replace(/\D/g, "").slice(0, 2)}`;
}

const PESOS_MASK: MaskPattern = {
  // El "$" hace que Mask Input formatee con Intl (moneda y locale) en lugar de seguir el patrón.
  pattern: "$###.###.###",
  transform: (value) => toPesos(value),
  validate: (value) => /^\d+$/.test(value),
};

export function MoneyInput({ value, onValueChange, ...props }: MoneyInputProps) {
  return (
    <MaskInput
      mask={PESOS_MASK}
      currency="ARS"
      locale="es-AR"
      value={value.replace(".", ",")}
      onValueChange={(_masked, unmasked) => onValueChange(unmasked.replace(",", "."))}
      {...props}
    />
  );
}
