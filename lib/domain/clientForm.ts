import type { ClientCreateInput } from "@/lib/repositories";
import { TipoDocumento } from "@/types/enums";
import type { Client } from "@/types/domain";
import { isValidDocumentNumber } from "./documentValidation";

export interface ClientFormValues {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  direccion: string;
  nombres: string;
  apellidos: string;
  razonSocial: string;
  telefono: string;
  email: string;
}

export const EMPTY_CLIENT_FORM: ClientFormValues = {
  tipoDocumento: TipoDocumento.DNI,
  numeroDocumento: "",
  direccion: "",
  nombres: "",
  apellidos: "",
  razonSocial: "",
  telefono: "",
  email: "",
};

export function clientToFormValues(client: Client): ClientFormValues {
  return {
    tipoDocumento: client.tipoDocumento,
    numeroDocumento: client.numeroDocumento,
    direccion: client.direccion ?? "",
    nombres: client.nombres ?? "",
    apellidos: client.apellidos ?? "",
    razonSocial: client.razonSocial ?? "",
    telefono: client.telefono ?? "",
    email: client.email ?? "",
  };
}

export function validateClientForm(values: ClientFormValues): string | null {
  if (!isValidDocumentNumber(values.tipoDocumento, values.numeroDocumento)) {
    return values.tipoDocumento === TipoDocumento.DNI
      ? "El DNI debe tener 8 dígitos"
      : values.tipoDocumento === TipoDocumento.RUC
        ? "El RUC debe tener 11 dígitos"
        : "El número de documento es obligatorio";
  }
  if (values.tipoDocumento === TipoDocumento.RUC) {
    if (!values.razonSocial.trim()) return "La razón social es obligatoria";
  } else if (!values.nombres.trim()) {
    return "El nombre es obligatorio";
  }
  return null;
}

export function clientFormToPayload(values: ClientFormValues): ClientCreateInput {
  const isRuc = values.tipoDocumento === TipoDocumento.RUC;
  return {
    tipoDocumento: values.tipoDocumento,
    numeroDocumento: values.numeroDocumento.trim(),
    direccion: values.direccion.trim() || undefined,
    nombres: isRuc ? undefined : values.nombres.trim() || undefined,
    apellidos: isRuc ? undefined : values.apellidos.trim() || undefined,
    razonSocial: isRuc ? values.razonSocial.trim() : undefined,
    telefono: values.telefono.trim() || undefined,
    email: values.email.trim() || undefined,
  };
}
