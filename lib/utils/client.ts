import type { Client } from "@/types/domain";

export function getClientDisplayName(client: Client): string {
  if (client.razonSocial) return client.razonSocial;
  const nombreCompleto = [client.nombres, client.apellidos].filter(Boolean).join(" ").trim();
  return nombreCompleto || client.numeroDocumento;
}
