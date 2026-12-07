"use client";

import type { ComponentProps } from "react";

import { MaskInput } from "@/components/ui/mask-input";

type MoneyInputProps = Omit<
  ComponentProps<typeof MaskInput>,
  "mask" | "currency" | "locale" | "value" | "onValueChange"
> & {
  /** Monto en pesos enteros sin máscara (`"1234"`), listo para `Number()`. */
  value: string;
  onValueChange: (value: string) => void;
};

// Monto en ARS con la máscara `currency` de Dice UI Mask Input (Intl, es-AR).
// La app no maneja centavos: se descarta la parte decimal y la máscara re-formatea el entero.
export function MoneyInput({ value, onValueChange, ...props }: MoneyInputProps) {
  return (
    <MaskInput
      mask="currency"
      currency="ARS"
      locale="es-AR"
      value={value}
      onValueChange={(_masked, unmasked) => onValueChange(unmasked.split(".")[0])}
      {...props}
    />
  );
}
