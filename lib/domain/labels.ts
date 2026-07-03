import { MetodoPago, TipoComprobante, TipoDocumento, TipoPago } from "@/types/enums";

export const TIPO_DOCUMENTO_LABELS: Record<TipoDocumento, string> = {
  [TipoDocumento.DNI]: "DNI",
  [TipoDocumento.CE]: "Carné de Extranjería",
  [TipoDocumento.RUC]: "RUC",
  [TipoDocumento.PASAPORTE]: "Pasaporte",
};

export const TIPO_COMPROBANTE_LABELS: Record<TipoComprobante, string> = {
  [TipoComprobante.BOLETA]: "Boleta",
  [TipoComprobante.FACTURA]: "Factura",
};

export const TIPO_PAGO_LABELS: Record<TipoPago, string> = {
  [TipoPago.CONTADO]: "Contado",
  [TipoPago.CREDITO]: "Crédito",
};

export const METODO_PAGO_LABELS: Record<MetodoPago, string> = {
  [MetodoPago.EFECTIVO]: "Efectivo",
  [MetodoPago.TRANSFERENCIA]: "Transferencia",
  [MetodoPago.YAPE]: "Yape",
  [MetodoPago.PLIN]: "Plin",
  [MetodoPago.OTRO]: "Otro",
};
