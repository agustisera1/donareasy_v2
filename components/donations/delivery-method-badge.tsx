import { Badge } from "@/components/ui/badge";
import { deliveryMethodTranslations } from "@/lib/constants";
import type { DeliveryMethod } from "@/lib/types";

const deliveryMethodTones: Record<DeliveryMethod, string> = {
  pickup: "bg-delivery-pickup/15 text-delivery-pickup dark:bg-delivery-pickup/20",
  shipment: "bg-delivery-shipment/15 text-delivery-shipment dark:bg-delivery-shipment/20",
  transfer: "bg-delivery-transfer/15 text-delivery-transfer dark:bg-delivery-transfer/20",
};

export function DeliveryMethodBadge({ deliveryMethod }: { deliveryMethod: DeliveryMethod }) {
  return (
    <Badge className={deliveryMethodTones[deliveryMethod]}>
      {deliveryMethod === "transfer" ? "Transferencia" : deliveryMethodTranslations[deliveryMethod].label}
    </Badge>
  );
}
