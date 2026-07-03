import { productsRepository, salesRepository } from "@/lib/repositories";
import type { Client, Payment, Sale } from "@/types/domain";
import { TipoComprobante, TipoPago } from "@/types/enums";
import { getCartSubtotal, getLineTotal, type CartLine } from "./cart";
import { validateComprobanteClient } from "./comprobanteValidation";
import { validatePaymentsMatchTotal } from "./paymentValidation";

export interface CompleteSaleInput {
  lines: CartLine[];
  tipoComprobante: TipoComprobante;
  client: Client | null;
  tipoPago: TipoPago;
  metodos: Payment[];
  fechaVencimiento: string;
}

export function validateSaleDraft(input: CompleteSaleInput): string | null {
  if (input.lines.length === 0) {
    return "Agrega al menos un producto al carrito";
  }
  const clientError = validateComprobanteClient(input.tipoComprobante, input.client);
  if (clientError) return clientError;

  if (input.tipoPago === TipoPago.CONTADO) {
    const total = getCartSubtotal(input.lines);
    const paymentError = validatePaymentsMatchTotal(input.metodos, total);
    if (paymentError) return paymentError;
  } else if (!input.fechaVencimiento) {
    return "Selecciona una fecha de vencimiento";
  }
  return null;
}

/**
 * Decrements stock for every line, then records the sale. If a later line
 * fails validation (e.g. concurrent stock change) the earlier lines stay
 * decremented — acceptable for a single-user local demo, not meant to be
 * transactional.
 */
export async function completeSale(input: CompleteSaleInput): Promise<Sale> {
  const validationError = validateSaleDraft(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const total = getCartSubtotal(input.lines);

  for (const line of input.lines) {
    await productsRepository.adjustStock(line.productId, -line.quantity);
  }

  return salesRepository.create({
    tipoComprobante: input.tipoComprobante,
    clientId: input.client!.id,
    lines: input.lines.map((line) => ({
      productId: line.productId,
      productNameSnapshot: line.productName,
      skuSnapshot: line.sku,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      overridePrice: line.overridePrice,
      lineTotal: getLineTotal(line),
    })),
    subtotal: total,
    total,
    tipoPago: input.tipoPago,
    metodos: input.tipoPago === TipoPago.CONTADO ? input.metodos : undefined,
    fechaVencimiento: input.tipoPago === TipoPago.CREDITO ? input.fechaVencimiento : undefined,
  });
}
