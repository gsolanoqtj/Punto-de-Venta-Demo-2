import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { Client } from "@/types/domain";
import type { TipoDocumento } from "@/types/enums";
import { createLocalStorageCrudRepository } from "./localStorageCrud";

export interface ClientCreateInput {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  direccion?: string;
  nombres?: string;
  apellidos?: string;
  razonSocial?: string;
  telefono?: string;
  email?: string;
}

export type ClientUpdateInput = Partial<ClientCreateInput>;

const base = createLocalStorageCrudRepository<Client, ClientCreateInput, ClientUpdateInput>(
  STORAGE_KEYS.clients,
  (id, data, now) => ({
    id,
    tipoDocumento: data.tipoDocumento,
    numeroDocumento: data.numeroDocumento,
    direccion: data.direccion,
    nombres: data.nombres,
    apellidos: data.apellidos,
    razonSocial: data.razonSocial,
    telefono: data.telefono,
    email: data.email,
    createdAt: now,
    updatedAt: now,
  }),
  (entity, data, now) => ({
    ...entity,
    ...data,
    updatedAt: now,
  }),
);

async function findByDocumento(
  tipoDocumento: TipoDocumento,
  numeroDocumento: string,
): Promise<Client | null> {
  const items = await base.list();
  return (
    items.find(
      (client) =>
        client.tipoDocumento === tipoDocumento && client.numeroDocumento === numeroDocumento,
    ) ?? null
  );
}

export const clientsRepository = { ...base, findByDocumento };
