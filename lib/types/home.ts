import type { CampaignWithInstitution } from "./campaign";
import type { DonationCategory } from "./donation-types";

export type DonorImpact = { donations: number; donated: number; institutions: number };

export type DonorHome = {
  /** Meses calendario seguidos con al menos una donación no rechazada. */
  streak: number;
  impact: DonorImpact;
  trending: CampaignWithInstitution | null;
  missingByCategory: Record<DonationCategory, number>;
  endingSoon: (CampaignWithInstitution & { daysLeft: number })[];
};
