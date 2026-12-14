import * as z from "zod";

import { DONATION_CATEGORIES } from "@/lib/types/donation-types";

import { addressSchema, citySchema, provinceSchema } from "./common";
import { attachmentFileSchema } from "./upload";

export const donationTypeSchema = z.enum(["money", "goods"]);
export const deliveryMethodSchema = z.enum(["pickup", "shipment", "transfer"]);
export const categorySchema = z.enum(DONATION_CATEGORIES);

// ---------- Form (crear, editar e invitado) ----------

const donationFormFields = z.object({
  donationType: donationTypeSchema,
  openDonation: z.boolean(),
  institutionId: z.string(),
  deliveryMethod: deliveryMethodSchema,
  category: categorySchema,
  amount: z.string().trim(),
  name: z.string().trim().max(200, "El nombre no puede exceder 200 caracteres"),
  description: z.string().trim().max(200, "La descripción no puede exceder 200 caracteres"),
  attachment: attachmentFileSchema.nullable(),
  address: z.string().trim(),
  province: z.string().trim(),
  city: z.string().trim(),
});

type ContentFields = Pick<
  z.infer<typeof donationFormFields>,
  "donationType" | "amount" | "description" | "category"
>;

function refineContent(data: ContentFields, ctx: z.RefinementCtx) {
  if (data.donationType === "money" && !(Number(data.amount) > 0))
    ctx.addIssue({ code: "custom", path: ["amount"], message: "El monto debe ser un número mayor a 0" });
  else if (data.donationType === "money" && !Number.isInteger(Number(data.amount)))
    ctx.addIssue({ code: "custom", path: ["amount"], message: "El monto no admite centavos" });
  if (data.donationType === "goods" && !data.description)
    ctx.addIssue({ code: "custom", path: ["description"], message: "La descripción es obligatoria" });
  if (data.donationType === "goods" && data.category === "money")
    ctx.addIssue({ code: "custom", path: ["category"], message: "Elegí una categoría" });
}

type FormFields = z.infer<typeof donationFormFields>;

function refineCreate(data: FormFields, ctx: z.RefinementCtx) {
  refineContent(data, ctx);
  if (!data.openDonation && !data.institutionId)
    ctx.addIssue({ code: "custom", path: ["institutionId"], message: "La institución es obligatoria" });
  if (!data.attachment)
    ctx.addIssue({ code: "custom", path: ["attachment"], message: "La imagen es obligatoria" });
}

export const donationFormSchema = donationFormFields.superRefine(refineCreate);
export type DonationFormValues = z.infer<typeof donationFormSchema>;

export const needsPickupAddress = (data: Pick<FormFields, "donationType" | "deliveryMethod">) =>
  data.donationType === "goods" && data.deliveryMethod === "pickup";

const pickupAddressFields = { address: addressSchema, province: provinceSchema, city: citySchema };

// El invitado no tiene perfil: con retiro en domicilio la dirección se pide en el form.
export const guestDonationFormSchema = donationFormFields.superRefine((data, ctx) => {
  refineCreate(data, ctx);
  if (!needsPickupAddress(data)) return;
  for (const [field, schema] of Object.entries(pickupAddressFields)) {
    const result = schema.safeParse(data[field as keyof typeof pickupAddressFields]);
    if (!result.success)
      ctx.addIssue({ code: "custom", path: [field], message: result.error.issues[0].message });
  }
});

// En edición el tipo y la institución no cambian, y la imagen solo se reemplaza si se elige otra.
export const editDonationFormSchema = donationFormFields.superRefine(refineContent);

// ---------- Input de las actions ----------

const donationContentInput = z.object({
  deliveryMethod: deliveryMethodSchema,
  category: categorySchema,
  name: z.string().trim().max(200).nullable(),
  description: z.string().trim().max(200).nullable(),
  amount: z.number().int("El monto no admite centavos").positive("El monto debe ser mayor a 0").nullable(),
});

// Igual que el CHECK donations_money_category: la categoría monetaria es la de las donaciones con monto.
const hasMoneyCategory = (data: { category: string; amount: number | null }) =>
  (data.category === "money") === (data.amount !== null);
const moneyCategoryError = { message: "La categoría monetaria es solo para donaciones de dinero", path: ["category"] };

const attachmentInput = z.object({
  path: z.string().min(1, "La imagen es obligatoria").max(300),
  name: z.string().trim().max(200),
});

export const createDonationSchema = donationContentInput
  .extend({
    institutionId: z.uuid("Institución inválida").nullable(),
    campaignId: z.uuid("Campaña inválida").optional(),
    attachment: attachmentInput,
  })
  .refine(hasMoneyCategory, moneyCategoryError)
  .refine((data) => !data.campaignId || data.institutionId, {
    message: "Una donación a una campaña va dirigida a su institución",
    path: ["institutionId"],
  });
export type CreateDonationInput = z.infer<typeof createDonationSchema>;

export const updateDonationSchema = donationContentInput.extend({
  donationId: z.int().positive("Donación inválida"),
  attachment: attachmentInput.optional(),
}).refine(hasMoneyCategory, moneyCategoryError);
export type UpdateDonationInput = z.infer<typeof updateDonationSchema>;

export const donationIdSchema = z.object({ donationId: z.int().positive("Donación inválida") });
export type DonationIdInput = z.infer<typeof donationIdSchema>;

export const rejectDonationSchema = donationIdSchema.extend({
  reason: z
    .string()
    .trim()
    .min(10, "El motivo debe tener al menos 10 caracteres")
    .max(200, "El motivo no puede exceder 200 caracteres"),
});
export type RejectDonationInput = z.infer<typeof rejectDonationSchema>;

export const createGuestDonationSchema = donationContentInput
  .extend({
    token: z.uuid("Enlace inválido"),
    institutionId: z.uuid("Institución inválida").nullable(),
    campaignId: z.uuid("Campaña inválida").optional(),
    attachment: attachmentInput,
    pickupAddress: z.object(pickupAddressFields).nullable(),
  })
  .refine(hasMoneyCategory, moneyCategoryError)
  .refine((data) => !data.campaignId || data.institutionId, {
    message: "Una donación a una campaña va dirigida a su institución",
    path: ["institutionId"],
  })
  .refine((data) => (data.deliveryMethod === "pickup") === (data.pickupAddress !== null), {
    message: "La dirección de retiro es obligatoria",
    path: ["pickupAddress"],
  });
export type CreateGuestDonationInput = z.infer<typeof createGuestDonationSchema>;
