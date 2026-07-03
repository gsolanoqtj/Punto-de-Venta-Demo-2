"use client";

import { TIPO_COMPROBANTE_LABELS } from "@/lib/domain/labels";
import { TipoComprobante } from "@/types/enums";

interface ComprobanteSelectorProps {
  value: TipoComprobante;
  onChange: (value: TipoComprobante) => void;
}

export function ComprobanteSelector({ value, onChange }: ComprobanteSelectorProps) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">Comprobante</span>
      <div className="flex gap-2">
        {Object.values(TipoComprobante).map((tipo) => (
          <button
            key={tipo}
            type="button"
            onClick={() => onChange(tipo)}
            className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
              value === tipo
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {TIPO_COMPROBANTE_LABELS[tipo]}
          </button>
        ))}
      </div>
    </div>
  );
}
