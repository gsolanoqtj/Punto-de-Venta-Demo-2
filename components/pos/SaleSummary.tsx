"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/lib/contexts/CartContext";
import { useClients } from "@/lib/contexts/ClientsContext";
import { completeSale, validateSaleDraft } from "@/lib/domain/completeSale";
import { getCartSubtotal } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";
import type { Payment, Sale } from "@/types/domain";
import { MetodoPago, TipoComprobante, TipoPago } from "@/types/enums";
import { ClientPicker } from "./ClientPicker";
import { ComprobanteSelector } from "./ComprobanteSelector";
import { CreditDueDateField, defaultDueDate } from "./CreditDueDateField";
import { PaymentMethodsSplitEditor } from "./PaymentMethodsSplitEditor";
import { PaymentTypeSelector } from "./PaymentTypeSelector";

interface SaleSummaryProps {
  onCompleted: (sale: Sale) => void;
}

export function SaleSummary({ onCompleted }: SaleSummaryProps) {
  const { lines, dispatch } = useCart();
  const { items: clients } = useClients();

  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>(TipoComprobante.BOLETA);
  const [clientId, setClientId] = useState<string | null>(null);
  const [tipoPago, setTipoPago] = useState<TipoPago>(TipoPago.CONTADO);
  const [metodos, setMetodos] = useState<Payment[]>([]);
  const [fechaVencimiento, setFechaVencimiento] = useState(defaultDueDate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = getCartSubtotal(lines);
  const client = clients.find((c) => c.id === clientId) ?? null;

  const draft = {
    lines,
    tipoComprobante,
    client,
    tipoPago,
    metodos,
    fechaVencimiento,
  };
  const validationError = validateSaleDraft(draft);

  function handleTipoComprobanteChange(value: TipoComprobante) {
    setTipoComprobante(value);
    setClientId(null);
  }

  function handleTipoPagoChange(value: TipoPago) {
    setTipoPago(value);
    if (value === TipoPago.CONTADO) {
      setMetodos([{ metodo: MetodoPago.EFECTIVO, monto: total }]);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const sale = await completeSale(draft);
      dispatch({ type: "RESET" });
      setTipoComprobante(TipoComprobante.BOLETA);
      setClientId(null);
      setTipoPago(TipoPago.CONTADO);
      setMetodos([]);
      setFechaVencimiento(defaultDueDate());
      onCompleted(sale);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocurrió un error al completar la venta");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-4">
        <h2 className="text-sm font-semibold text-slate-800">Datos de la venta</h2>

        <ComprobanteSelector value={tipoComprobante} onChange={handleTipoComprobanteChange} />
        <ClientPicker tipoComprobante={tipoComprobante} clientId={clientId} onChange={setClientId} />
        <PaymentTypeSelector value={tipoPago} onChange={handleTipoPagoChange} />

        {tipoPago === TipoPago.CONTADO ? (
          <PaymentMethodsSplitEditor total={total} payments={metodos} onChange={setMetodos} />
        ) : (
          <CreditDueDateField value={fechaVencimiento} onChange={setFechaVencimiento} />
        )}

        {error && (
          <p className="flex items-center gap-1.5 text-xs text-red-600">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-slate-200 bg-white p-4">
        {!error && validationError && (
          <p className="flex items-center gap-1.5 text-xs text-amber-600">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {validationError}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Total a cobrar</span>
          <span className="text-xl font-bold text-slate-900">{formatMoney(total)}</span>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!!validationError || submitting}
          className="justify-center"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Procesando..." : "Completar venta"}
        </Button>
      </div>
    </div>
  );
}
