"use client";

import { FileText, Receipt } from "lucide-react";
import { TIPO_COMPROBANTE_LABELS } from "@/lib/domain/labels";
import { TipoComprobante } from "@/types/enums";

const ICONS: Record<TipoComprobante, typeof Receipt> = {
  [TipoComprobante.BOLETA]: Receipt,
  [TipoComprobante.FACTURA]: FileText,
};

interface ComprobanteSelectorProps {
  value: TipoComprobante;
  onChange: (value: TipoComprobante) => void;
}

export function ComprobanteSelector({ value, onChange }: ComprobanteSelectorProps) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">Comprobante</span>
      <div className="flex gap-2">
        {Object.values(TipoComprobante).map((tipo) => {
          const Icon = ICONS[tipo];
          return (
            <button
              key={tipo}
              type="button"
              onClick={() => onChange(tipo)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                value === tipo
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {TIPO_COMPROBANTE_LABELS[tipo]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
