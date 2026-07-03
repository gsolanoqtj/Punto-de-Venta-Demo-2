"use client";

import { useMemo, useState } from "react";
import { ClientFormFields } from "@/components/clients/ClientFormFields";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useClients } from "@/lib/contexts/ClientsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import {
  clientFormToPayload,
  EMPTY_CLIENT_FORM,
  validateClientForm,
  type ClientFormValues,
} from "@/lib/domain/clientForm";
import { getClientDisplayName } from "@/lib/utils/client";
import { TipoComprobante, TipoDocumento } from "@/types/enums";

interface ClientPickerProps {
  tipoComprobante: TipoComprobante;
  clientId: string | null;
  onChange: (clientId: string) => void;
}

function defaultDocTypeFor(tipoComprobante: TipoComprobante): TipoDocumento {
  return tipoComprobante === TipoComprobante.FACTURA ? TipoDocumento.RUC : TipoDocumento.DNI;
}

export function ClientPicker({ tipoComprobante, clientId, onChange }: ClientPickerProps) {
  const { items: clients, create } = useClients();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ClientFormValues>({
    ...EMPTY_CLIENT_FORM,
    tipoDocumento: defaultDocTypeFor(tipoComprobante),
  });
  const [formError, setFormError] = useState<string | null>(null);

  const compatibleClients = useMemo(
    () =>
      clients.filter((client) =>
        tipoComprobante === TipoComprobante.FACTURA
          ? client.tipoDocumento === TipoDocumento.RUC
          : client.tipoDocumento !== TipoDocumento.RUC,
      ),
    [clients, tipoComprobante],
  );

  function openCreateModal() {
    setForm({ ...EMPTY_CLIENT_FORM, tipoDocumento: defaultDocTypeFor(tipoComprobante) });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleCreate() {
    const validationError = validateClientForm(form);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    try {
      const client = await create(clientFormToPayload(form));
      onChange(client.id);
      showToast("Cliente creado");
      setModalOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Ocurrió un error");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Select
            label="Cliente"
            value={clientId ?? ""}
            onChange={(e) => onChange(e.target.value)}
            options={compatibleClients.map((c) => ({
              value: c.id,
              label: `${getClientDisplayName(c)} — ${c.numeroDocumento}`,
            }))}
            placeholder="Selecciona un cliente"
          />
        </div>
        <Button type="button" variant="secondary" onClick={openCreateModal}>
          + Nuevo
        </Button>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo cliente"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>Guardar</Button>
          </>
        }
      >
        <ClientFormFields values={form} onChange={setForm} />
        {formError && <p className="mt-3 text-xs text-red-600">{formError}</p>}
      </Modal>
    </div>
  );
}
