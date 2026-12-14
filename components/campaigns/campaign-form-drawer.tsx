"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Megaphone, Target } from "lucide-react";
import { toast } from "sonner";

import { DatePicker, isPastDay } from "@/components/common/date-picker";
import { DetailCard } from "@/components/common/detail-card";
import { DrawerLayout } from "@/components/common/drawer-layout";
import { InfoTooltip, InfoTooltipList } from "@/components/common/info-tooltip";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { categoryTranslations } from "@/lib/constants";
import type { ServiceResult } from "@/lib/shared/result";
import { DONATION_CATEGORIES } from "@/lib/types";
import {
  createCampaignSchema,
  type CreateCampaignInput,
} from "@/lib/validations";

interface CampaignFormDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  successMessage: string;
  defaultValues: CreateCampaignInput;
  onSubmit: (data: CreateCampaignInput) => Promise<ServiceResult<unknown>>;
}

export function CampaignFormDrawer({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  pendingLabel,
  successMessage,
  defaultValues,
  onSubmit,
}: CampaignFormDrawerProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCampaignInput>({
    resolver: zodResolver(createCampaignSchema),
    defaultValues,
  });

  function close() {
    reset(defaultValues);
    onOpenChange(false);
  }

  async function submit(data: CreateCampaignInput) {
    const result = await onSubmit(data);
    if (!result.ok) return void toast.error(result.error);
    toast.success(successMessage);
    reset(data);
    onOpenChange(false);
  }

  return (
    <DrawerLayout
      open={open}
      onOpenChange={(next) => !next && close()}
      title={title}
      description={description}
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
          <Button type="submit" form="campaign-form" disabled={isSubmitting}>
            {isSubmitting ? pendingLabel : submitLabel}
          </Button>
        </>
      }
    >
      <form id="campaign-form" onSubmit={handleSubmit(submit)}>
        <fieldset disabled={isSubmitting} className="grid gap-3">
          <DetailCard title="Campaña" icon={<Megaphone />}>
            <div className="grid gap-4">
              <Field data-invalid={!!errors.type}>
                <FieldLabel htmlFor="type">Nombre</FieldLabel>
                <Input
                  id="type"
                  aria-invalid={!!errors.type}
                  {...register("type")}
                  placeholder="Ej: Donación de alimentos, Ropa, Medicamentos…"
                />
                <FieldError errors={[errors.type]} />
              </Field>

              <Field data-invalid={!!errors.description}>
                <FieldLabel htmlFor="description">Descripción</FieldLabel>
                <FieldDescription>
                  Contá qué se necesita, cómo se puede colaborar y en qué condiciones
                  tienen que llegar las donaciones.
                </FieldDescription>
                <Textarea
                  id="description"
                  aria-invalid={!!errors.description}
                  {...register("description")}
                  rows={5}
                />
                <FieldError errors={[errors.description]} />
              </Field>
            </div>
          </DetailCard>

          <DetailCard title="Qué se pide" icon={<Target />}>
            <div className="grid grid-cols-2 items-start gap-4">
              <Field data-invalid={!!errors.category}>
                <div className="flex h-6 items-center gap-0.5">
                  <FieldLabel htmlFor="category">Categoría</FieldLabel>
                  <InfoTooltip label="Qué incluye cada categoría" className="sm:max-w-2xl">
                    <InfoTooltipList
                      columns={2}
                      items={DONATION_CATEGORIES.map((value) => categoryTranslations[value])}
                    />
                  </InfoTooltip>
                </div>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="category"
                        className="w-full"
                        aria-invalid={!!errors.category}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DONATION_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {categoryTranslations[category].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.category]} />
              </Field>

              <Field data-invalid={!!errors.goal}>
                <div className="flex h-6 items-center">
                  <FieldLabel htmlFor="goal">Meta de donaciones</FieldLabel>
                </div>
                <Input
                  id="goal"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  aria-invalid={!!errors.goal}
                  {...register("goal", { valueAsNumber: true })}
                />
                <FieldError errors={[errors.goal]} />
              </Field>

              <FieldDescription className="col-span-2">
                La meta es la cantidad de donaciones aceptadas que buscás reunir. Sirve para
                estimar el avance de la campaña; no hace falta alcanzarla para completarla.
              </FieldDescription>
            </div>
          </DetailCard>

          <DetailCard title="Vigencia" icon={<CalendarDays />}>
            <Field data-invalid={!!errors.termination_date}>
              <FieldLabel htmlFor="termination_date">
                Fecha de finalización (opcional)
              </FieldLabel>
              <Controller
                control={control}
                name="termination_date"
                render={({ field }) => (
                  <DatePicker
                    id="termination_date"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    disabledDays={isPastDay}
                    aria-invalid={!!errors.termination_date}
                  />
                )}
              />
              <FieldError errors={[errors.termination_date]} />
            </Field>
          </DetailCard>
        </fieldset>
      </form>
    </DrawerLayout>
  );
}
