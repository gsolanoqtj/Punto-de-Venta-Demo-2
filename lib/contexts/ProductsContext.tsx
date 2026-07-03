"use client";

import { productsRepository } from "@/lib/repositories";
import { createEntityContext } from "./createEntityContext";

const { Provider: ProductsProvider, useEntity: useProducts } = createEntityContext(
  productsRepository,
  "productos",
);

export { ProductsProvider, useProducts };
