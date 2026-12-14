"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createGuestDonation } from "@/actions/donations/create-guest";
import { uploadAttachments } from "@/lib/uploads/upload-attachments";
import { guestDonationFormSchema, type DonationFormValues } from "@/lib/validations";
import type { DonationCampaign } from "./create-donation-drawer";
import { DonationFormFields } from "./donation-form-fields";
import {
  campaignFormDefaults,
  emptyDonationForm,
  toContentInput,
  toInstitutionId,
  toPickupAddress,
  type InstitutionOption,
} from "./donation-form-model";

interface GuestDonationFormProps {
  token: string;
  institutions: InstitutionOption[];
  /** Llega desde el landing con la institución (y quizás la campaña) ya elegida. */
  institutionId?: string;
  campaign?: (DonationCampaign & { name: string }) | null;
}

export function GuestDonationForm({
  token,
  institutions,
  institutionId,
  campaign = null,
}: GuestDonationFormProps) {
  const router = useRouter();
  const form = useForm<DonationFormValues>({
    resolver: zodResolver(guestDonationFormSchema),
    defaultValues: {
      ...emptyDonationForm,
      institutionId: campaign?.institutionId ?? institutionId ?? "",
      ...(campaign?.category && campaignFormDefaults(campaign.category)),
    },
  });
  const { handleSubmit, formState: { isSubmitting } } = form;

  async function submit(values: DonationFormValues) {
    const upload = await uploadAttachments([values.attachment!], token);
    if (!upload.ok) return void toast.error(upload.error);

    const result = await createGuestDonation({
      ...toContentInput(values),
      token,
      institutionId: toInstitutionId(values),
      campaignId: campaign?.campaignId,
      attachment: upload.data[0],
      pickupAddress: toPickupAddress(values),
    });
    if (!result.ok) return void toast.error(result.error);

    router.replace(
      result.data.status === "expired"
        ? "/donate?expired=1"
        : `/donate/success?${new URLSearchParams({ from: token })}`,
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-6">
      <fieldset disabled={isSubmitting}>
        <DonationFormFields
          form={form}
          mode="create"
          institutions={institutions}
          lockInstitution={!!campaign}
          campaignName={campaign?.name}
          askPickupAddress
        />
      </fieldset>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Enviando donación…" : "Enviar donación"}
      </Button>
    </form>
  );
}
