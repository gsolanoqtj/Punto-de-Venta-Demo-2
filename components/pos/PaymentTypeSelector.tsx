"use client";

import { TIPO_PAGO_LABELS } from "@/lib/domain/labels";
import { TipoPago } from "@/types/enums";

interface PaymentTypeSelectorProps {
  value: TipoPago;
  onChange: (value: TipoPago) => void;
}

export function PaymentTypeSelector({ value, onChange }: PaymentTypeSelectorProps) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">Tipo de pago</span>
      <div className="flex gap-2">
        {Object.values(TipoPago).map((tipo) => (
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
            {TIPO_PAGO_LABELS[tipo]}
          </button>
        ))}
      </div>
    </div>
  );
}
