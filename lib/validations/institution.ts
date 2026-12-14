import * as z from "zod";
import {
  institutionNameSchema,
  directorSchema,
  addressSchema,
  provinceSchema,
  citySchema,
  phoneSchema,
  foundationDateSchema,
  bankSchema,
  loreSchema,
} from "./common";
import { attachmentFileSchema } from "./upload";

// Schema completo para el formulario de onboarding de institution
export const institutionSchema = z.object({
  name: institutionNameSchema,
  director: directorSchema,
  address: addressSchema,
  province: provinceSchema,
  city: citySchema,
  phone: phoneSchema,
  foundation_date: foundationDateSchema,
  bank: bankSchema,
  lore: loreSchema,
});

// Schema para el formulario de edición de institution (sin el campo "name" que no es editable)
export const institutionEditSchema = z.object({
  director: directorSchema,
  address: addressSchema,
  province: provinceSchema,
  city: citySchema,
  phone: phoneSchema,
  bank: bankSchema,
  lore: loreSchema,
});

// El form lleva el archivo; la action recibe el path ya subido a Storage.
export const institutionEditFormSchema = institutionEditSchema.extend({
  image: attachmentFileSchema.nullable(),
});

export const updateInstitutionSchema = institutionEditSchema.extend({
  imagePath: z.string().optional(),
});

export const institutionOnboardingFormSchema = institutionSchema.extend({
  image: attachmentFileSchema.nullable(),
});

export const completeInstitutionOnboardingSchema = institutionSchema.extend({
  imagePath: z.string().optional(),
});

// Tipo inferido del schema
export type InstitutionFormSchema = z.infer<typeof institutionSchema>;
export type InstitutionOnboardingFormSchema = z.infer<typeof institutionOnboardingFormSchema>;
export type CompleteInstitutionOnboardingInput = z.infer<typeof completeInstitutionOnboardingSchema>;
export type InstitutionEditFormSchema = z.infer<typeof institutionEditFormSchema>;
export type UpdateInstitutionInput = z.infer<typeof updateInstitutionSchema>;
