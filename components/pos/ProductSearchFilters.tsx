"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { useBrands } from "@/lib/contexts/BrandsContext";
import { useCategories } from "@/lib/contexts/CategoriesContext";
import { EMPTY_PRODUCT_FILTERS, type ProductFilters } from "@/lib/domain/productFilters";
import { getCategoryColor } from "@/lib/utils/categoryColor";

interface ProductSearchFiltersProps {
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
}

export function ProductSearchFilters({ filters, onChange }: ProductSearchFiltersProps) {
  const { items: categories } = useCategories();
  const { items: brands } = useBrands();

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <Input
            label="Buscar"
            placeholder="Nombre o SKU..."
            icon={<Search className="h-4 w-4" />}
            value={filters.text}
            onChange={(e) => onChange({ ...filters, text: e.target.value })}
          />
        </div>
        <div className="w-40">
          <Select
            label="Marca"
            value={filters.brandId ?? ""}
            onChange={(e) => onChange({ ...filters, brandId: e.target.value || null })}
            options={brands.map((b) => ({ value: b.id, label: b.name }))}
            placeholder="Todas"
          />
        </div>
        <div className="w-28">
          <NumberInput
            label="Precio mín."
            value={filters.minPrice ?? 0}
            min={0}
            step={0.1}
            onChange={(value) => onChange({ ...filters, minPrice: value || null })}
          />
        </div>
        <div className="w-28">
          <NumberInput
            label="Precio máx."
            value={filters.maxPrice ?? 0}
            min={0}
            step={0.1}
            onChange={(value) => onChange({ ...filters, maxPrice: value || null })}
          />
        </div>
        <Button variant="ghost" onClick={() => onChange(EMPTY_PRODUCT_FILTERS)}>
          <X className="h-4 w-4" />
          Limpiar filtros
        </Button>
      </div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              selected={filters.categoryId === category.id}
              dotClassName={getCategoryColor(category.id).dot}
              onClick={() =>
                onChange({
                  ...filters,
                  categoryId: filters.categoryId === category.id ? null : category.id,
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
