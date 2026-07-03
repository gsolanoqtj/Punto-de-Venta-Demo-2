import type { Client } from "@/types/domain";
import { TipoComprobante, TipoDocumento } from "@/types/enums";

/**
 * Boleta requires a client identified with DNI/CE/Pasaporte (or the seeded
 * "Cliente Varios", which itself carries DNI). Factura requires a RUC
 * client with a razón social. This is the confirmed business rule, not a
 * SUNAT-exhaustive check.
 */
export function validateComprobanteClient(
  tipoComprobante: TipoComprobante,
  client: Client | null,
): string | null {
  if (!client) return "Selecciona un cliente";

  if (tipoComprobante === TipoComprobante.FACTURA) {
    if (client.tipoDocumento !== TipoDocumento.RUC || !client.razonSocial) {
      return "Factura requiere un cliente con RUC y razón social";
    }
  } else if (client.tipoDocumento === TipoDocumento.RUC) {
    return "Boleta requiere un cliente con DNI (o Cliente Varios), no RUC";
  }

  return null;
}
