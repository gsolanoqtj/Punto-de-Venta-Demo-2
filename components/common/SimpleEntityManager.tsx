"use client";

import { CheckCircle2, Circle, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { useToast } from "@/lib/contexts/ToastContext";

interface SimpleEntity {
  id: string;
  name: string;
  description?: string;
  active: boolean;
}

interface SimpleEntityCreateInput {
  name: string;
  description?: string;
  active?: boolean;
}

interface UseEntityHook<T> {
  items: T[];
  loading: boolean;
  error: string | null;
  create: (data: SimpleEntityCreateInput) => Promise<T>;
  update: (id: string, data: Partial<SimpleEntityCreateInput>) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

interface SimpleEntityManagerProps<T extends SimpleEntity> {
  title: string;
  singularLabel: string;
  useEntity: () => UseEntityHook<T>;
}

interface FormValues {
  name: string;
  description: string;
  active: boolean;
}

const EMPTY_FORM: FormValues = { name: "", description: "", active: true };

export function SimpleEntityManager<T extends SimpleEntity>({
  title,
  singularLabel,
  useEntity,
}: SimpleEntityManagerProps<T>) {
  const { items, loading, error, create, update, remove } = useEntity();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: T) {
    setEditingId(item.id);
    setForm({ name: item.name, description: item.description ?? "", active: item.active });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      setFormError("El nombre es obligatorio");
      return;
    }
    const payload: SimpleEntityCreateInput = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      active: form.active,
    };
    try {
      if (editingId) {
        await update(editingId, payload);
        showToast(`${singularLabel} actualizada`);
      } else {
        await create(payload);
        showToast(`${singularLabel} creada`);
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
      showToast(`${singularLabel} eliminada`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Ocurrió un error", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">{title}</h1>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nueva {singularLabel.toLowerCase()}
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">
          No hay {title.toLowerCase()} registradas todavía.
        </p>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Nombre</TableHeaderCell>
              <TableHeaderCell>Descripción</TableHeaderCell>
              <TableHeaderCell>Estado</TableHeaderCell>
              <TableHeaderCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                <TableCell className="text-slate-500">{item.description || "—"}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.active ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Circle className="h-3 w-3" />
                    )}
                    {item.active ? "Activo" : "Inactivo"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      aria-label={`Editar ${item.name}`}
                      onClick={() => openEditModal(item)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      aria-label={`Eliminar ${item.name}`}
                      onClick={() => setDeleteTarget(item)}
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
        title={
          editingId
            ? `Editar ${singularLabel.toLowerCase()}`
            : `Nueva ${singularLabel.toLowerCase()}`
        }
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
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formError ?? undefined}
          />
          <Input
            label="Descripción (opcional)"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            Activo
          </label>
        </div>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={`Eliminar ${singularLabel.toLowerCase()}`}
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
    </div>
  );
}
