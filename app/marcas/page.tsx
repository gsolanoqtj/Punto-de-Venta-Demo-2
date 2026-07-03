"use client";

import { SimpleEntityManager } from "@/components/common/SimpleEntityManager";
import { useBrands } from "@/lib/contexts/BrandsContext";

export default function MarcasPage() {
  return <SimpleEntityManager title="Marcas" singularLabel="Marca" useEntity={useBrands} />;
}
