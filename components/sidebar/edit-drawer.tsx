"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Home, ImageIcon, Landmark, Lock, Phone, User } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { updateDonor, updateInstitution } from "@/actions/user/update";
import { ArPhoneInput } from "@/components/common/ar-phone-input";
import { DetailCard } from "@/components/common/detail-card";
import { DetailItem, DetailList } from "@/components/common/detail-list";
import { DrawerLayout } from "@/components/common/drawer-layout";
import { ImageInput } from "@/components/common/image-input";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DonorData, InstitutionData } from "@/app/api/user/route";
import {
  ATTACHMENT_ACCEPT,
  donorEditSchema,
  institutionEditFormSchema,
  type DonorEditFormSchema,
  type InstitutionEditFormSchema,
} from "@/lib/validations";
import { userKeys } from "@/hooks/user-keys";
import type { ServiceResult } from "@/lib/shared/result";
import { uploadInstitutionImage } from "@/lib/uploads/upload-institution-image";
import { formatDate } from "@/lib/utils";

interface EditDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: DonorData | InstitutionData | null;
}

export function EditDrawer({
  open,
  onOpenChange,
  user,
}: EditDrawerProps) {
  const isDonor = user?.role === "donor";
  const isInstitution = user?.role === "institution";
  const queryClient = useQueryClient();

  const donorForm = useForm<DonorEditFormSchema>({
    resolver: zodResolver(donorEditSchema),
    defaultValues: {
      phone: "",
      address: "",
      province: "",
      city: "",
    },
    values: isDonor
      ? {
          phone: user.phone,
          address: user.address,
          province: user.province,
          city: user.city,
        }
      : undefined,
  });

  const institutionForm = useForm<InstitutionEditFormSchema>({
    resolver: zodResolver(institutionEditFormSchema),
    defaultValues: {
      director: "",
      phone: "",
      address: "",
      province: "",
      city: "",
      bank: "",
      lore: "",
      image: null,
    },
    values: isInstitution
      ? {
          director: user.director,
          phone: user.phone,
          address: user.address,
          province: user.province,
          city: user.city,
          bank: user.bank || "",
          lore: user.lore || "",
          image: null,
        }
      : undefined,
  });

  const isSubmitting = donorForm.formState.isSubmitting || institutionForm.formState.isSubmitting;
  const donorErrors = donorForm.formState.errors;
  const institutionErrors = institutionForm.formState.errors;

  function close() {
    donorForm.reset();
    institutionForm.reset();
    onOpenChange(false);
  }

  async function finish(result: ServiceResult<null>) {
    if (!result.ok) return void toast.error(result.error);
    await queryClient.invalidateQueries({ queryKey: userKeys.all });
    toast.success("Perfil actualizado");
    close();
  }

  const submitDonor = donorForm.handleSubmit(async (data) => finish(await updateDonor(data)));
  const submitInstitution = institutionForm.handleSubmit(async ({ image, ...profile }) => {
    let imagePath;
    if (image) {
      const upload = await uploadInstitutionImage(image);
      if (!upload.ok) return void toast.error(upload.error);
      imagePath = upload.data.path;
    }
    await finish(await updateInstitution({ ...profile, imagePath }));
  });

  return (
    <DrawerLayout
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title="Editar perfil"
      description="Editar los datos del usuario"
      wide
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="edit-profile-form"
            disabled={isSubmitting || (!isDonor && !isInstitution)}
          >
            {isSubmitting ? "Guardando…" : "Guardar cambios"}
          </Button>
        </>
      }
    >
      {isDonor ? (
        <div className="grid gap-3">
          <form id="edit-profile-form" onSubmit={submitDonor} className="grid gap-3">
            <DetailCard title="Contacto" icon={<Phone />}>
              <Field data-invalid={!!donorErrors.phone}>
                <FieldLabel htmlFor="phone">Teléfono</FieldLabel>
                <Controller
                  control={donorForm.control}
                  name="phone"
                  render={({ field }) => (
                    <ArPhoneInput
                      id="phone"
                      autoComplete="tel"
                      aria-invalid={!!donorErrors.phone}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
                <FieldError errors={[donorErrors.phone]} />
              </Field>
            </DetailCard>

            <DetailCard title="Domicilio" icon={<Home />}>
              <div className="grid gap-4">
                <Field data-invalid={!!donorErrors.address}>
                  <FieldLabel htmlFor="address">Dirección</FieldLabel>
                  <Input
                    id="address"
                    aria-invalid={!!donorErrors.address}
                    {...donorForm.register("address")}
                    placeholder="Dirección"
                  />
                  <FieldError errors={[donorErrors.address]} />
                </Field>

                <Field data-invalid={!!donorErrors.city}>
                  <FieldLabel htmlFor="city">Localidad</FieldLabel>
                  <Input
                    id="city"
                    aria-invalid={!!donorErrors.city}
                    {...donorForm.register("city")}
                    placeholder="Ciudad"
                  />
                  <FieldError errors={[donorErrors.city]} />
                </Field>

                <Field data-invalid={!!donorErrors.province}>
                  <FieldLabel htmlFor="province">Provincia</FieldLabel>
                  <Input
                    id="province"
                    aria-invalid={!!donorErrors.province}
                    {...donorForm.register("province")}
                    placeholder="Provincia"
                  />
                  <FieldError errors={[donorErrors.province]} />
                </Field>
              </div>
            </DetailCard>
          </form>

          <ReadOnlyCard>
            <DetailItem label="Nombre">{user.name}</DetailItem>
            <DetailItem label="Apellido">{user.lastname}</DetailItem>
            <DetailItem label="DNI">{user.dni}</DetailItem>
            <DetailItem label="Correo">{user.email}</DetailItem>
          </ReadOnlyCard>
        </div>
      ) : isInstitution ? (
        <div className="grid gap-3">
          <form id="edit-profile-form" onSubmit={submitInstitution} className="grid gap-3">
            <DetailCard title="Foto de perfil" icon={<ImageIcon />}>
              <Controller
                control={institutionForm.control}
                name="image"
                render={({ field, fieldState }) => (
                  <ImageInput
                    id="institution-image"
                    label="Foto de perfil"
                    accept={ATTACHMENT_ACCEPT}
                    hint="PNG, JPG, WebP o HEIC de hasta 5 MB"
                    file={field.value}
                    currentUrl={user.image_url}
                    onChange={field.onChange}
                    invalid={!!fieldState.error}
                    layout={({ body, actions }) => (
                      <Field data-invalid={!!fieldState.error}>
                        <div className="flex items-center justify-between gap-2">
                          <FieldLabel htmlFor="institution-image">Imagen</FieldLabel>
                          {actions}
                        </div>
                        {body}
                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    )}
                  />
                )}
              />
            </DetailCard>

            <DetailCard title="Datos de la institución" icon={<User />}>
              <Field data-invalid={!!institutionErrors.director}>
                <FieldLabel htmlFor="director">Director a cargo</FieldLabel>
                <Input
                  id="director"
                  aria-invalid={!!institutionErrors.director}
                  {...institutionForm.register("director")}
                  placeholder="Director"
                />
                <FieldError errors={[institutionErrors.director]} />
              </Field>
            </DetailCard>

            <DetailCard title="Contacto" icon={<Phone />}>
              <Field data-invalid={!!institutionErrors.phone}>
                <FieldLabel htmlFor="institution-phone">Teléfono</FieldLabel>
                <Controller
                  control={institutionForm.control}
                  name="phone"
                  render={({ field }) => (
                    <ArPhoneInput
                      id="institution-phone"
                      autoComplete="tel"
                      aria-invalid={!!institutionErrors.phone}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
                <FieldError errors={[institutionErrors.phone]} />
              </Field>
            </DetailCard>

            <DetailCard title="Domicilio" icon={<Home />}>
              <div className="grid gap-4">
                <Field data-invalid={!!institutionErrors.address}>
                  <FieldLabel htmlFor="address">Dirección</FieldLabel>
                  <Input
                    id="address"
                    aria-invalid={!!institutionErrors.address}
                    {...institutionForm.register("address")}
                    placeholder="Dirección"
                  />
                  <FieldError errors={[institutionErrors.address]} />
                </Field>

                <Field data-invalid={!!institutionErrors.city}>
                  <FieldLabel htmlFor="city">Localidad</FieldLabel>
                  <Input
                    id="city"
                    aria-invalid={!!institutionErrors.city}
                    {...institutionForm.register("city")}
                    placeholder="Ciudad"
                  />
                  <FieldError errors={[institutionErrors.city]} />
                </Field>

                <Field data-invalid={!!institutionErrors.province}>
                  <FieldLabel htmlFor="province">Provincia</FieldLabel>
                  <Input
                    id="province"
                    aria-invalid={!!institutionErrors.province}
                    {...institutionForm.register("province")}
                    placeholder="Provincia"
                  />
                  <FieldError errors={[institutionErrors.province]} />
                </Field>
              </div>
            </DetailCard>

            <DetailCard title="Donaciones de dinero" icon={<Landmark />}>
              <Field data-invalid={!!institutionErrors.bank}>
                <FieldLabel htmlFor="bank">Alias | CBU</FieldLabel>
                <Input
                  id="bank"
                  aria-invalid={!!institutionErrors.bank}
                  {...institutionForm.register("bank")}
                  placeholder="CBU o Alias"
                />
                <FieldError errors={[institutionErrors.bank]} />
              </Field>
            </DetailCard>

            <DetailCard title="Acerca de la institución" icon={<BookOpen />}>
              <Field data-invalid={!!institutionErrors.lore}>
                <FieldLabel htmlFor="lore">Descripción</FieldLabel>
                <Textarea
                  id="lore"
                  aria-invalid={!!institutionErrors.lore}
                  {...institutionForm.register("lore")}
                  placeholder="Descripción de la institución..."
                  rows={4}
                />
                <FieldError errors={[institutionErrors.lore]} />
              </Field>
            </DetailCard>
          </form>

          <ReadOnlyCard>
            <DetailItem label="Nombre">{user.name}</DetailItem>
            <DetailItem label="Correo">{user.email}</DetailItem>
            <DetailItem label="Fundación">
              {user.foundation_date ? formatDate(user.foundation_date, "short") : "No especificada"}
            </DetailItem>
          </ReadOnlyCard>
        </div>
      ) : null}
    </DrawerLayout>
  );
}

function ReadOnlyCard({ children }: { children: ReactNode }) {
  return (
    <DetailCard title="Datos no modificables" icon={<Lock />}>
      <p className="mb-3 text-muted-foreground">Estos valores no son modificables.</p>
      <DetailList>{children}</DetailList>
    </DetailCard>
  );
}
