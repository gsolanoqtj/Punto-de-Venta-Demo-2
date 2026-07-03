import { TipoDocumento } from "@/types/enums";

export function isValidDocumentNumber(tipo: TipoDocumento, numero: string): boolean {
  const trimmed = numero.trim();
  switch (tipo) {
    case TipoDocumento.DNI:
      return /^\d{8}$/.test(trimmed);
    case TipoDocumento.RUC:
      return /^\d{11}$/.test(trimmed);
    case TipoDocumento.CE:
    case TipoDocumento.PASAPORTE:
      return trimmed.length > 0;
    default:
      return false;
  }
}
