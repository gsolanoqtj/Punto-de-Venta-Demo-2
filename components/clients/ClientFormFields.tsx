"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { ClientFormValues } from "@/lib/domain/clientForm";
import { TIPO_DOCUMENTO_LABELS } from "@/lib/domain/labels";
import { TipoDocumento } from "@/types/enums";
import { DocumentLookupButton } from "./DocumentLookupButton";

interface ClientFormFieldsProps {
  values: ClientFormValues;
  onChange: (values: ClientFormValues) => void;
  enableLookup?: boolean;
}

export function ClientFormFields({
  values,
  onChange,
  enableLookup = true,
}: ClientFormFieldsProps) {
  const isRuc = values.tipoDocumento === TipoDocumento.RUC;

  function set<K extends keyof ClientFormValues>(key: K, value: ClientFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="flex flex-col gap-3">
      <Select
        label="Tipo de documento"
        value={values.tipoDocumento}
        onChange={(e) => set("tipoDocumento", e.target.value as TipoDocumento)}
        options={Object.entries(TIPO_DOCUMENTO_LABELS).map(([value, label]) => ({
          value,
          label,
        }))}
      />
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Input
            label="Número de documento"
            value={values.numeroDocumento}
            onChange={(e) => set("numeroDocumento", e.target.value)}
          />
        </div>
        {enableLookup && (
          <DocumentLookupButton
            tipoDocumento={values.tipoDocumento}
            numeroDocumento={values.numeroDocumento}
            onFound={(result) =>
              onChange({
                ...values,
                nombres: result.nombres ?? values.nombres,
                apellidos: result.apellidos ?? values.apellidos,
                razonSocial: result.razonSocial ?? values.razonSocial,
                direccion: result.direccion ?? values.direccion,
              })
            }
          />
        )}
      </div>
      {isRuc ? (
        <Input
          label="Razón social"
          value={values.razonSocial}
          onChange={(e) => set("razonSocial", e.target.value)}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nombres"
            value={values.nombres}
            onChange={(e) => set("nombres", e.target.value)}
          />
          <Input
            label="Apellidos"
            value={values.apellidos}
            onChange={(e) => set("apellidos", e.target.value)}
          />
        </div>
      )}
      <Input
        label="Dirección (opcional)"
        value={values.direccion}
        onChange={(e) => set("direccion", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Teléfono (opcional)"
          value={values.telefono}
          onChange={(e) => set("telefono", e.target.value)}
        />
        <Input
          label="Email (opcional)"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
        />
      </div>
    </div>
  );
}
