"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useClients } from "@/lib/contexts/ClientsContext";
import { METODO_PAGO_LABELS, TIPO_COMPROBANTE_LABELS, TIPO_PAGO_LABELS } from "@/lib/domain/labels";
import { getClientDisplayName } from "@/lib/utils/client";
import { formatMoney } from "@/lib/utils/money";
import type { Sale } from "@/types/domain";
import { TipoPago } from "@/types/enums";

interface TicketPrintViewProps {
  sale: Sale;
}

export function TicketPrintView({ sale }: TicketPrintViewProps) {
  const { items: clients } = useClients();
  const client = clients.find((c) => c.id === sale.clientId);

  return (
    <div className="mx-auto max-w-md p-6">
      <div className="no-print mb-4 flex justify-end">
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Imprimir
        </Button>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6 font-mono text-sm">
        <div className="mb-4 text-center">
          <p className="text-base font-semibold">Punto de Venta</p>
          <p className="text-xs text-slate-500">Sistema de ventas — Demo</p>
        </div>

        <div className="mb-3 border-y border-dashed border-slate-300 py-2">
          <p>
            <strong>{TIPO_COMPROBANTE_LABELS[sale.tipoComprobante]}</strong> {sale.correlativo}
          </p>
          <p>Fecha: {new Date(sale.fecha).toLocaleString("es-PE")}</p>
        </div>

        <div className="mb-3">
          <p>Cliente: {client ? getClientDisplayName(client) : "—"}</p>
          <p>Documento: {client?.numeroDocumento ?? "—"}</p>
          {client?.direccion && <p>Dirección: {client.direccion}</p>}
        </div>

        <table className="mb-3 w-full">
          <thead>
            <tr className="border-b border-slate-300 text-left">
              <th className="py-1">Producto</th>
              <th className="py-1 text-right">Cant.</th>
              <th className="py-1 text-right">P.U.</th>
              <th className="py-1 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.lines.map((line) => (
              <tr key={line.id}>
                <td className="py-1">{line.productNameSnapshot}</td>
                <td className="py-1 text-right">{line.quantity}</td>
                <td className="py-1 text-right">
                  {formatMoney(line.overridePrice ?? line.unitPrice)}
                </td>
                <td className="py-1 text-right">{formatMoney(line.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mb-3 flex justify-between border-t border-dashed border-slate-300 pt-2 text-base font-semibold">
          <span>Total</span>
          <span>{formatMoney(sale.total)}</span>
        </div>

        <div>
          <p>Forma de pago: {TIPO_PAGO_LABELS[sale.tipoPago]}</p>
          {sale.tipoPago === TipoPago.CONTADO && sale.metodos && (
            <ul>
              {sale.metodos.map((m) => (
                <li key={m.metodo}>
                  {METODO_PAGO_LABELS[m.metodo]}: {formatMoney(m.monto)}
                </li>
              ))}
            </ul>
          )}
          {sale.tipoPago === TipoPago.CREDITO && sale.credito && (
            <div>
              <p>Vence: {sale.credito.fechaVencimiento}</p>
              <p>Saldo pendiente: {formatMoney(sale.credito.saldo)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
