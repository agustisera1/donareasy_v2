import * as z from "zod";
import {
  nameSchema,
  lastnameSchema,
  dniSchema,
  addressSchema,
  provinceSchema,
  citySchema,
  phoneSchema,
} from "./common";

// Schema completo para el formulario de onboarding de donor
export const donorSchema = z.object({
  name: nameSchema,
  lastname: lastnameSchema,
  dni: dniSchema,
  address: addressSchema,
  province: provinceSchema,
  city: citySchema,
  phone: phoneSchema,
});

// Nombre, apellido y DNI no se editan después del onboarding.
export const donorEditSchema = donorSchema.omit({ name: true, lastname: true, dni: true });

// Tipo inferido del schema
export type DonorFormSchema = z.infer<typeof donorSchema>;
export type DonorEditFormSchema = z.infer<typeof donorEditSchema>;

