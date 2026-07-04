"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { ClientFormFields } from "./ClientFormFields";
import { useClients } from "@/lib/contexts/ClientsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import {
  clientFormToPayload,
  clientToFormValues,
  EMPTY_CLIENT_FORM,
  validateClientForm,
  type ClientFormValues,
} from "@/lib/domain/clientForm";
import { TIPO_DOCUMENTO_LABELS } from "@/lib/domain/labels";
import { getClientDisplayName } from "@/lib/utils/client";
import { VARIOS_CLIENT_ID } from "@/lib/domain/constants";
import type { Client } from "@/types/domain";

export function ClientsManager() {
  const { items: clients, loading, error, create, update, remove } = useClients();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClientFormValues>(EMPTY_CLIENT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_CLIENT_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(client: Client) {
    setEditingId(client.id);
    setForm(clientToFormValues(client));
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit() {
    const validationError = validateClientForm(form);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    const payload = clientFormToPayload(form);
    try {
      if (editingId) {
        await update(editingId, payload);
        showToast("Cliente actualizado");
      } else {
        await create(payload);
        showToast("Cliente creado");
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
      showToast("Cliente eliminado");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Ocurrió un error", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Clientes</h1>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nuevo cliente
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : clients.length === 0 ? (
        <p className="text-sm text-slate-500">No hay clientes registrados todavía.</p>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Documento</TableHeaderCell>
              <TableHeaderCell>Número</TableHeaderCell>
              <TableHeaderCell>Nombre / Razón social</TableHeaderCell>
              <TableHeaderCell>Dirección</TableHeaderCell>
              <TableHeaderCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="text-slate-500">
                  {TIPO_DOCUMENTO_LABELS[client.tipoDocumento]}
                </TableCell>
                <TableCell>{client.numeroDocumento}</TableCell>
                <TableCell className="font-medium text-slate-800">
                  {getClientDisplayName(client)}
                </TableCell>
                <TableCell className="text-slate-500">{client.direccion || "—"}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      aria-label={`Editar ${getClientDisplayName(client)}`}
                      onClick={() => openEditModal(client)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      aria-label={`Eliminar ${getClientDisplayName(client)}`}
                      disabled={client.id === VARIOS_CLIENT_ID}
                      onClick={() => setDeleteTarget(client)}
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
        title={editingId ? "Editar cliente" : "Nuevo cliente"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>Guardar</Button>
          </>
        }
      >
        <ClientFormFields values={form} onChange={setForm} />
        {formError && <p className="mt-3 text-xs text-red-600">{formError}</p>}
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar cliente"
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
          ¿Seguro que deseas eliminar{" "}
          <strong>{deleteTarget && getClientDisplayName(deleteTarget)}</strong>? Esta acción no se
          puede deshacer.
        </p>
      </Modal>
    </div>
  );
}
