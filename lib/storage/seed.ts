import { VARIOS_CLIENT_ID } from "@/lib/domain/constants";
import { generateId } from "@/lib/services/id";
import { TipoDocumento } from "@/types/enums";
import type { Brand, Category, Client, Product } from "@/types/domain";
import { CURRENT_SCHEMA_VERSION, getMeta, setMeta } from "./migrate";
import { storageClient } from "./storageClient";
import { STORAGE_KEYS } from "./storageKeys";

export function seedIfNeeded(): void {
  const meta = getMeta();
  if (meta.seededAt) return;

  const now = new Date().toISOString();

  const brands: Brand[] = [
    { id: generateId(), name: "Genérico", active: true, createdAt: now, updatedAt: now },
    { id: generateId(), name: "Samsung", active: true, createdAt: now, updatedAt: now },
    { id: generateId(), name: "LG", active: true, createdAt: now, updatedAt: now },
  ];

  const categories: Category[] = [
    { id: generateId(), name: "Abarrotes", active: true, createdAt: now, updatedAt: now },
    { id: generateId(), name: "Electrodomésticos", active: true, createdAt: now, updatedAt: now },
    { id: generateId(), name: "Bebidas", active: true, createdAt: now, updatedAt: now },
  ];

  const products: Product[] = [
    {
      id: generateId(),
      sku: "ABR-001",
      name: "Arroz 1kg",
      brandId: brands[0].id,
      categoryId: categories[0].id,
      price: 4.5,
      stock: 50,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      sku: "BEB-001",
      name: "Gaseosa 500ml",
      brandId: brands[0].id,
      categoryId: categories[2].id,
      price: 3.0,
      stock: 80,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      sku: "ELE-001",
      name: 'Televisor 32"',
      brandId: brands[1].id,
      categoryId: categories[1].id,
      price: 899,
      stock: 5,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const clienteVarios: Client = {
    id: VARIOS_CLIENT_ID,
    tipoDocumento: TipoDocumento.DNI,
    numeroDocumento: "00000000",
    nombres: "Cliente",
    apellidos: "Varios",
    createdAt: now,
    updatedAt: now,
  };

  storageClient.setJSON(STORAGE_KEYS.brands, brands);
  storageClient.setJSON(STORAGE_KEYS.categories, categories);
  storageClient.setJSON(STORAGE_KEYS.products, products);
  storageClient.setJSON(STORAGE_KEYS.clients, [clienteVarios]);

  setMeta({ schemaVersion: CURRENT_SCHEMA_VERSION, seededAt: now });
}
