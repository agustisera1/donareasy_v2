import type { DeliveryMethod, DonationCategory, DonationStatus } from "@/lib/types";

export const donationStatusTranslations: Record<DonationStatus, string> = {
  pending: "Pendiente",
  accepted: "Aceptada",
  delivered: "Entregada",
  rejected: "Rechazada",
};

// Traducciones y descripciones para las formas de entrega
export const deliveryMethodTranslations: Record<
  DeliveryMethod,
  { label: string; description: string }
> = {
  pickup: {
    label: "Retiro en domicilio",
    description:
      "La institución se encarga de retirar la donación por el domicilio que se tiene registrado del donante",
  },
  shipment: {
    label: "Envío a institución",
    description:
      "El donante lleva la donación a la institución por su propios medios",
  },
  agreement: {
    label: "Acuerdo con institución",
    description:
      "El donante y la institución acuerdan una forma de entrega especial (cargas grandes, otro)",
  },
  transfer: {
    label: "Transferencia bancaria",
    description:
      "La donación se realiza mediante transferencia bancaria. El comprobante adjunto sirve como constancia.",
  },
};

// Traducciones y descripciones para las categorías
export const categoryTranslations: Record<
  DonationCategory,
  { label: string; description: string }
> = {
  food: {
    label: "Alimentos",
    description:
      "Ejemplos: alimentos no perecederos (arroz, fideos, legumbres), enlatados (atún, tomate, choclo), leche en polvo, aceite, yerba, azúcar, etc.",
  },
  clothing: {
    label: "Ropa y calzado",
    description:
      "Ejemplos: ropa de abrigo (camperas, bufandas, guantes), calzado (zapatillas, botas), ropa de cama (sábanas, frazadas), ropa de todas las edades y talles, etc.",
  },
  hygiene: {
    label: "Higiene y limpieza",
    description:
      "Ejemplos: jabón, shampoo, pasta dental, pañales, toallitas, productos de gestión menstrual, detergente, lavandina, trapos, etc.",
  },
  school: {
    label: "Útiles escolares y libros",
    description:
      "Ejemplos: cuadernos, lápices, mochilas, cartucheras, libros de texto y de lectura, materiales de librería, etc.",
  },
  health: {
    label: "Salud",
    description:
      "Ejemplos: botiquines, gasas, alcohol, termómetros, sillas de ruedas, muletas, anteojos, medicamentos de venta libre sin vencer, etc.",
  },
  household: {
    label: "Muebles y electrodomésticos",
    description:
      "Ejemplos: camas, colchones, mesas, sillas, heladeras, cocinas, estufas, ventiladores, vajilla, etc.",
  },
  toys: {
    label: "Juguetes y recreación",
    description:
      "Ejemplos: juguetes, juegos de mesa, pelotas, artículos deportivos, materiales de arte y manualidades, etc.",
  },
  other: {
    label: "Otros",
    description: "Para donaciones que no encajan en las categorías anteriores.",
  },
};

export const deliveryMethodLabels = Object.fromEntries(
  Object.entries(deliveryMethodTranslations).map(([key, { label }]) => [key, label]),
) as Record<DeliveryMethod, string>;

export const categoryLabels = Object.fromEntries(
  Object.entries(categoryTranslations).map(([key, { label }]) => [key, label]),
) as Record<DonationCategory, string>;
