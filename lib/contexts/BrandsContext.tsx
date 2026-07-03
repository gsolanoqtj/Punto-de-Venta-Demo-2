"use client";

import { brandsRepository } from "@/lib/repositories";
import { createEntityContext } from "./createEntityContext";

const { Provider: BrandsProvider, useEntity: useBrands } = createEntityContext(
  brandsRepository,
  "marcas",
);

export { BrandsProvider, useBrands };
