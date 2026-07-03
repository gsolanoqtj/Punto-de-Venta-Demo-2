"use client";

import { SimpleEntityManager } from "@/components/common/SimpleEntityManager";
import { useCategories } from "@/lib/contexts/CategoriesContext";

export default function CategoriasPage() {
  return (
    <SimpleEntityManager title="Categorías" singularLabel="Categoría" useEntity={useCategories} />
  );
}
