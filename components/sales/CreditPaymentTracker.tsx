"use client";

import { AlertTriangle, CalendarClock, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { NumberInput } from "@/components/ui/NumberInput";
import { useSales } from "@/lib/contexts/SalesContext";
import { useToast } from "@/lib/contexts/ToastContext";
import { formatMoney } from "@/lib/utils/money";
import type { Sale } from "@/types/domain";

interface CreditPaymentTrackerProps {
  sale: Sale;
  onUpdated: (sale: Sale) => void;
}

export function CreditPaymentTracker({ sale, onUpdated }: CreditPaymentTrackerProps) {
  const { addAbono } = useSales();
  const { showToast } = useToast();
  const credito = sale.credito;
  const [monto, setMonto] = useState(credito?.saldo ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!credito) return null;

  const overdue = credito.saldo > 0 && new Date(credito.fechaVencimiento) < new Date();

  async function handleAddAbono() {
    if (!credito) return;
    setError(null);
    if (monto <= 0) {
      setError("El monto debe ser mayor a 0");
      return;
    }
    if (monto > credito.saldo) {
      setError("El abono no puede exceder el saldo pendiente");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await addAbono(sale.id, { monto });
      showToast("Abono registrado");
      onUpdated(updated);
      setMonto(updated.credito?.saldo ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocurrió un error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-4 max-w-md rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
        <CalendarClock className="h-4 w-4 text-slate-500" />
        Crédito
      </h2>
      <p
        className={`mb-1 flex items-center gap-1.5 text-sm ${overdue ? "font-medium text-red-600" : "text-slate-600"}`}
      >
        {overdue && <AlertTriangle className="h-4 w-4 shrink-0" />}
        Vence: {credito.fechaVencimiento}
        {overdue && " (vencido)"}
      </p>
      <p className="mb-3 text-sm text-slate-600">
        Saldo pendiente: <strong>{formatMoney(credito.saldo)}</strong>
      </p>

      {credito.abonos.length > 0 && (
        <div className="mb-3">
          <p className="mb-1 text-xs font-medium text-slate-500">Historial de abonos</p>
          <ul className="flex flex-col gap-1 text-xs text-slate-600">
            {credito.abonos.map((abono) => (
              <li key={abono.id} className="flex justify-between">
                <span>{new Date(abono.fecha).toLocaleDateString("es-PE")}</span>
                <span>{formatMoney(abono.monto)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {credito.saldo > 0 ? (
        <div className="flex flex-col gap-2">
          <NumberInput
            label="Monto del abono"
            value={monto}
            min={0}
            step={0.1}
            onChange={setMonto}
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <Button onClick={handleAddAbono} disabled={submitting}>
            {submitting ? "Registrando..." : "Registrar abono"}
          </Button>
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Crédito pagado en su totalidad
        </p>
      )}
    </div>
  );
}
