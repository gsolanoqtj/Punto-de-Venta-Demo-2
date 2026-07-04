"use client";

import { Boxes, CheckCircle2, Circle, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { useBrands } from "@/lib/contexts/BrandsContext";
import { useCategories } from "@/lib/contexts/CategoriesContext";
import { useProducts } from "@/lib/contexts/ProductsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import { productsRepository } from "@/lib/repositories";
import { getCategoryColor } from "@/lib/utils/categoryColor";
import { formatMoney } from "@/lib/utils/money";
import type { Product } from "@/types/domain";

interface FormValues {
  sku: string;
  name: string;
  brandId: string;
  categoryId: string;
  price: number;
  stock: number;
  active: boolean;
}

const EMPTY_FORM: FormValues = {
  sku: "",
  name: "",
  brandId: "",
  categoryId: "",
  price: 0,
  stock: 0,
  active: true,
};

export function ProductsManager() {
  const { items: products, loading, error, create, update, remove, refresh } = useProducts();
  const { items: brands } = useBrands();
  const { items: categories } = useCategories();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [stockTarget, setStockTarget] = useState<Product | null>(null);
  const [stockDelta, setStockDelta] = useState(0);
  const [stockError, setStockError] = useState<string | null>(null);

  const brandName = (id: string) => brands.find((b) => b.id === id)?.name ?? "—";
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  function openCreateModal() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, brandId: brands[0]?.id ?? "", categoryId: categories[0]?.id ?? "" });
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      name: product.name,
      brandId: product.brandId,
      categoryId: product.categoryId,
      price: product.price,
      stock: product.stock,
      active: product.active,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit() {
    if (!form.sku.trim() || !form.name.trim()) {
      setFormError("SKU y nombre son obligatorios");
      return;
    }
    if (!form.brandId || !form.categoryId) {
      setFormError("Selecciona marca y categoría");
      return;
    }
    if (form.price < 0 || form.stock < 0) {
      setFormError("Precio y stock no pueden ser negativos");
      return;
    }
    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      brandId: form.brandId,
      categoryId: form.categoryId,
      price: form.price,
      stock: form.stock,
      active: form.active,
    };
    try {
      if (editingId) {
        await update(editingId, payload);
        showToast("Producto actualizado");
      } else {
        await create(payload);
        showToast("Producto creado");
      }
      setModalOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Ocurrió un error");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await remove(deleteTarget.id);
      showToast("Producto eliminado");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Ocurrió un error", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  function openStockModal(product: Product) {
    setStockTarget(product);
    setStockDelta(0);
    setStockError(null);
  }

  async function handleStockAdjust() {
    if (!stockTarget || stockDelta === 0) {
      setStockError("Ingresa una cantidad distinta de 0");
      return;
    }
    try {
      await productsRepository.adjustStock(stockTarget.id, stockDelta);
      await refresh();
      showToast(`Stock de "${stockTarget.name}" actualizado`);
      setStockTarget(null);
    } catch (e) {
      setStockError(e instanceof Error ? e.message : "Ocurrió un error");
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Productos</h1>
        <Button onClick={openCreateModal} disabled={brands.length === 0 || categories.length === 0}>
          <Plus className="h-4 w-4" />
          Nuevo producto
        </Button>
      </div>

      {(brands.length === 0 || categories.length === 0) && (
        <p className="mb-4 text-sm text-amber-600">
          Registra al menos una marca y una categoría antes de crear productos.
        </p>
      )}

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-slate-500">No hay productos registrados todavía.</p>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>SKU</TableHeaderCell>
              <TableHeaderCell>Nombre</TableHeaderCell>
              <TableHeaderCell>Marca</TableHeaderCell>
              <TableHeaderCell>Categoría</TableHeaderCell>
              <TableHeaderCell>Precio</TableHeaderCell>
              <TableHeaderCell>Stock</TableHeaderCell>
              <TableHeaderCell>Estado</TableHeaderCell>
              <TableHeaderCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="text-slate-500">{product.sku}</TableCell>
                <TableCell className="font-medium text-slate-800">{product.name}</TableCell>
                <TableCell className="text-slate-500">{brandName(product.brandId)}</TableCell>
                <TableCell className="text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${getCategoryColor(product.categoryId).dot}`}
                      aria-hidden="true"
                    />
                    {categoryName(product.categoryId)}
                  </span>
                </TableCell>
                <TableCell>{formatMoney(product.price)}</TableCell>
                <TableCell
                  className={product.stock === 0 ? "font-medium text-red-600" : "text-slate-700"}
                >
                  {product.stock}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                      product.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {product.active ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Circle className="h-3 w-3" />
                    )}
                    {product.active ? "Activo" : "Inactivo"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      aria-label={`Ajustar stock de ${product.name}`}
                      onClick={() => openStockModal(product)}
                    >
                      <Boxes className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      aria-label={`Editar ${product.name}`}
                      onClick={() => openEditModal(product)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      aria-label={`Eliminar ${product.name}`}
                      onClick={() => setDeleteTarget(product)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Editar producto" : "Nuevo producto"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>Guardar</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label="SKU"
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
          />
          <Input
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Select
            label="Marca"
            value={form.brandId}
            onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}
            options={brands.map((b) => ({ value: b.id, label: b.name }))}
            placeholder="Selecciona una marca"
          />
          <Select
            label="Categoría"
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            placeholder="Selecciona una categoría"
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Precio (S/)"
              value={form.price}
              min={0}
              step={0.1}
              onChange={(value) => setForm((f) => ({ ...f, price: value }))}
            />
            <NumberInput
              label="Stock inicial"
              value={form.stock}
              min={0}
              step={1}
              disabled={!!editingId}
              onChange={(value) => setForm((f) => ({ ...f, stock: value }))}
            />
          </div>
          {editingId && (
            <p className="text-xs text-slate-500">
              Para ajustar el stock de un producto existente usa el botón &quot;Stock&quot; de la
              tabla.
            </p>
          )}
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            Activo
          </label>
          {formError && <p className="text-xs text-red-600">{formError}</p>}
        </div>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar producto"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          ¿Seguro que deseas eliminar <strong>{deleteTarget?.name}</strong>? Esta acción no se
          puede deshacer.
        </p>
      </Modal>

      <Modal
        open={!!stockTarget}
        onClose={() => setStockTarget(null)}
        title={`Ajustar stock — ${stockTarget?.name ?? ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setStockTarget(null)}>
              Cancelar
            </Button>
            <Button onClick={handleStockAdjust}>Aplicar</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-600">
            Stock actual: <strong>{stockTarget?.stock}</strong>
          </p>
          <NumberInput
            label="Cantidad a agregar (usa negativo para descontar)"
            value={stockDelta}
            step={1}
            onChange={setStockDelta}
          />
          {stockError && <p className="text-xs text-red-600">{stockError}</p>}
        </div>
      </Modal>
    </div>
  );
}
