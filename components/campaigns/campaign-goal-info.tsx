import { InfoTooltip } from "@/components/common/info-tooltip";

export function CampaignGoalInfo() {
  return (
    <InfoTooltip label="Qué es la meta" className="max-w-xs">
      <p className="text-xs">
        Cantidad de donaciones aceptadas que la campaña busca reunir. Sirve para estimar el avance: la campaña puede
        seguir recibiendo donaciones aunque la alcance.
      </p>
    </InfoTooltip>
  );
}
