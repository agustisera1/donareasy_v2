import type { DonationCategory } from "./donation-types";

/**
 * Tipo para la entidad Campaign
 * Basado en la tabla public.campaigns
 */
export type Campaign = {
  id: string; // uuid
  start_date: string; // date (YYYY-MM-DD)
  termination_date: string | null; // date (YYYY-MM-DD, nullable)
  type: string; // text
  description: string; // text
  quantity: string | null; // text (nullable)
  institution_id: string; // uuid
  finished: boolean; // boolean NOT NULL DEFAULT false
  category: DonationCategory; // donation_category NOT NULL
  goal: number; // integer NOT NULL, donaciones aceptadas buscadas
};

/** Conteos de `campaign_progress()`: aceptadas/entregadas y no rechazadas de los últimos 14 días. */
export type CampaignProgress = { received: number; recent: number };

export type CampaignWithInstitution = Campaign & {
  institution: { name: string } | null;
  progress: CampaignProgress;
};

