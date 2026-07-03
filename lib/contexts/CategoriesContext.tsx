"use client";

import { categoriesRepository } from "@/lib/repositories";
import { createEntityContext } from "./createEntityContext";

const { Provider: CategoriesProvider, useEntity: useCategories } = createEntityContext(
  categoriesRepository,
  "categorías",
);

export { CategoriesProvider, useCategories };
