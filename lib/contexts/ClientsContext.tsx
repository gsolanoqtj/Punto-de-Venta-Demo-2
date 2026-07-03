"use client";

import { clientsRepository } from "@/lib/repositories";
import { createEntityContext } from "./createEntityContext";

const { Provider: ClientsProvider, useEntity: useClients } = createEntityContext(
  clientsRepository,
  "clientes",
);

export { ClientsProvider, useClients };
