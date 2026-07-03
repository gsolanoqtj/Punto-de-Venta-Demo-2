"use client";

import { NumberInput } from "@/components/ui/NumberInput";
import { METODO_PAGO_LABELS } from "@/lib/domain/labels";
import { sumPayments } from "@/lib/domain/paymentValidation";
import { formatMoney } from "@/lib/utils/money";
import type { Payment } from "@/types/domain";
import { MetodoPago } from "@/types/enums";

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

  function toggleMethod(metodo: MetodoPago, checked: boolean) {
    if (checked) {
      // Prefill with whatever's left to cover — the common case is a
      // single method for the full total, so this saves re-typing it.
      const remaining = Math.max(Math.round((total - sum) * 100) / 100, 0);
      onChange([...payments, { metodo, monto: remaining }]);
    } else {
      onChange(payments.filter((p) => p.metodo !== metodo));
    }
  }

  function setAmount(metodo: MetodoPago, monto: number) {
    onChange(payments.map((p) => (p.metodo === metodo ? { ...p, monto } : p)));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-700">Formas de pago</span>
      {Object.values(MetodoPago).map((metodo) => {
        const payment = payments.find((p) => p.metodo === metodo);
        const checked = !!payment;
        return (
          <div key={metodo} className="flex items-center gap-2">
            <label className="flex w-40 items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => toggleMethod(metodo, e.target.checked)}
              />
              {METODO_PAGO_LABELS[metodo]}
            </label>
            {checked && (
              <div className="w-32">
                <NumberInput
                  value={payment.monto}
                  min={0}
                  step={0.1}
                  onChange={(value) => setAmount(metodo, value)}
                />
              </div>
            )}
          </div>
        );
      })}
      <div
        className={`text-sm font-medium ${diff === 0 ? "text-emerald-600" : "text-red-600"}`}
      >
        {diff === 0
          ? `Total cubierto: ${formatMoney(sum)}`
          : diff > 0
            ? `Falta ${formatMoney(diff)} por cubrir`
            : `Excede el total por ${formatMoney(Math.abs(diff))}`}
      </div>
    </div>
  );
}
