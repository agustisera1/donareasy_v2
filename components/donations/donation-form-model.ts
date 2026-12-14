import type { Donation, DonationCategory } from "@/lib/types";
import {
  needsPickupAddress,
  type CreateDonationInput,
  type CreateGuestDonationInput,
  type DonationFormValues,
} from "@/lib/validations";

export type InstitutionOption = { id: string; name: string };

export const emptyDonationForm: DonationFormValues = {
  donationType: "goods",
  openDonation: false,
  institutionId: "",
  deliveryMethod: "pickup",
  category: "food",
  amount: "",
  name: "",
  description: "",
  attachment: null,
  address: "",
  province: "",
  city: "",
};

// Una campaña que pide dinero arranca como monetaria; si pide bienes, con su categoría.
export const campaignFormDefaults = (category: DonationCategory): Partial<DonationFormValues> =>
  category === "money"
    ? { donationType: "money", deliveryMethod: "transfer" }
    : { category };

export function formValuesFromDonation(donation: Donation): DonationFormValues {
  return {
    donationType: donation.amount === null ? "goods" : "money",
    openDonation: donation.institution_id === null,
    institutionId: donation.institution_id ?? "",
    deliveryMethod: donation.delivery_method,
    category: donation.category,
    amount: donation.amount?.toString() ?? "",
    name: donation.name ?? "",
    description: donation.description ?? "",
    attachment: null,
    address: "",
    province: "",
    city: "",
  };
}

// Un monetario no lleva nombre ni descripción; uno de bienes no lleva monto.
export function toContentInput(values: DonationFormValues) {
  const isMoney = values.donationType === "money";
  return {
    deliveryMethod: values.deliveryMethod,
    category: isMoney ? "money" : values.category,
    name: isMoney ? null : values.name || null,
    description: isMoney ? null : values.description || null,
    amount: isMoney ? Number(values.amount) : null,
  } satisfies Omit<CreateDonationInput, "institutionId" | "campaignId" | "attachment">;
}

export const toInstitutionId = (values: DonationFormValues) =>
  values.openDonation ? null : values.institutionId || null;

export const toPickupAddress = (values: DonationFormValues): CreateGuestDonationInput["pickupAddress"] =>
  needsPickupAddress(values)
    ? { address: values.address, province: values.province, city: values.city }
    : null;

export const donationTypeTabs = [
  { value: "all", label: "Todas" },
  { value: "money", label: "Monetarias" },
  { value: "goods", label: "Bienes" },
] as const;
export type DonationTypeTab = (typeof donationTypeTabs)[number]["value"];

export const parseDonationTypeTab = (raw: string | undefined): DonationTypeTab =>
  donationTypeTabs.find((tab) => tab.value === raw)?.value ?? "all";
