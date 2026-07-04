"use client";

import { AlertCircle, Banknote, CheckCircle2, Landmark, QrCode, Smartphone, Wallet } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";
import { METODO_PAGO_LABELS } from "@/lib/domain/labels";
import { sumPayments } from "@/lib/domain/paymentValidation";
import { formatMoney } from "@/lib/utils/money";
import type { Payment } from "@/types/domain";
import { MetodoPago } from "@/types/enums";

const METODO_ICONS: Record<MetodoPago, typeof Banknote> = {
  [MetodoPago.EFECTIVO]: Banknote,
  [MetodoPago.TRANSFERENCIA]: Landmark,
  [MetodoPago.YAPE]: Smartphone,
  [MetodoPago.PLIN]: QrCode,
  [MetodoPago.OTRO]: Wallet,
};

interface PaymentMethodsSplitEditorProps {
  total: number;
  payments: Payment[];
  onChange: (payments: Payment[]) => void;
}

export function PaymentMethodsSplitEditor({
  total,
  payments,
  onChange,
}: PaymentMethodsSplitEditorProps) {
  const sum = sumPayments(payments);
  const diff = Math.round((total - sum) * 100) / 100;

  function toggleMethod(metodo: MetodoPago) {
    const existing = payments.find((p) => p.metodo === metodo);
    if (existing) {
      onChange(payments.filter((p) => p.metodo !== metodo));
      return;
    }
    // Prefill with whatever's left to cover — the common case is a
    // single method for the full total, so this saves re-typing it.
    const remaining = Math.max(Math.round((total - sum) * 100) / 100, 0);
    onChange([...payments, { metodo, monto: remaining }]);
  }

  function setAmount(metodo: MetodoPago, monto: number) {
    onChange(payments.map((p) => (p.metodo === metodo ? { ...p, monto } : p)));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-700">Formas de pago</span>
      <div className="grid grid-cols-2 gap-2">
        {Object.values(MetodoPago).map((metodo) => {
          const payment = payments.find((p) => p.metodo === metodo);
          const checked = !!payment;
          const Icon = METODO_ICONS[metodo];
          return (
            <div
              key={metodo}
              className={`flex flex-col gap-1.5 rounded-lg border-2 p-2.5 transition-colors ${
                checked ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleMethod(metodo)}
                className="flex w-full items-center gap-1.5 text-left text-xs font-medium text-slate-700"
              >
                <Icon className={`h-4 w-4 shrink-0 ${checked ? "text-indigo-600" : "text-slate-400"}`} />
                {METODO_PAGO_LABELS[metodo]}
              </button>
              {checked && (
                <NumberInput
                  value={payment.monto}
                  min={0}
                  step={0.1}
                  onChange={(value) => setAmount(metodo, value)}
                />
              )}
            </div>
          );
        })}
      </div>
      <div
        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium ${
          diff === 0 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
        }`}
      >
        {diff === 0 ? (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0" />
        )}
        {diff === 0
          ? `Total cubierto: ${formatMoney(sum)}`
          : diff > 0
            ? `Falta ${formatMoney(diff)} por cubrir`
            : `Excede el total por ${formatMoney(Math.abs(diff))}`}
      </div>
    </div>
  );
}
