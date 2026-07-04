"use client";

import { BadgeCheck, CheckCircle2, Clock, Eye, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ComponentType } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { useClients } from "@/lib/contexts/ClientsContext";
import { useSales } from "@/lib/contexts/SalesContext";
import { TIPO_COMPROBANTE_LABELS, TIPO_PAGO_LABELS } from "@/lib/domain/labels";
import { getClientDisplayName } from "@/lib/utils/client";
import { formatMoney } from "@/lib/utils/money";
import { SaleStatus } from "@/types/enums";

const STATUS_LABELS: Record<SaleStatus, string> = {
  [SaleStatus.COMPLETADA]: "Completada",
  [SaleStatus.PENDIENTE]: "Pendiente",
  [SaleStatus.PAGADA]: "Pagada",
};

const STATUS_STYLES: Record<SaleStatus, string> = {
  [SaleStatus.COMPLETADA]: "bg-emerald-100 text-emerald-700",
  [SaleStatus.PENDIENTE]: "bg-amber-100 text-amber-700",
  [SaleStatus.PAGADA]: "bg-slate-100 text-slate-600",
};

const STATUS_ICONS: Record<SaleStatus, ComponentType<{ className?: string }>> = {
  [SaleStatus.COMPLETADA]: CheckCircle2,
  [SaleStatus.PENDIENTE]: Clock,
  [SaleStatus.PAGADA]: BadgeCheck,
};

export function SalesList() {
  const { sales, loading } = useSales();
  const { items: clients } = useClients();
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");

  function clientName(clientId: string): string {
    const client = clients.find((c) => c.id === clientId);
    return client ? getClientDisplayName(client) : "—";
  }

  const filtered = useMemo(() => {
    const query = text.trim().toLowerCase();
    return sales
      .filter((sale) => (status ? sale.status === status : true))
      .filter((sale) =>
        query
          ? sale.correlativo.toLowerCase().includes(query) ||
            clientName(sale.clientId).toLowerCase().includes(query)
          : true,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sales, text, status, clients]);

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">Ventas</h1>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <Input
            label="Buscar"
            placeholder="Correlativo o cliente..."
            icon={<Search className="h-4 w-4" />}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Select
            label="Estado"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            placeholder="Todos"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500">No hay ventas que coincidan.</p>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Correlativo</TableHeaderCell>
              <TableHeaderCell>Fecha</TableHeaderCell>
              <TableHeaderCell>Comprobante</TableHeaderCell>
              <TableHeaderCell>Cliente</TableHeaderCell>
              <TableHeaderCell>Pago</TableHeaderCell>
              <TableHeaderCell>Total</TableHeaderCell>
              <TableHeaderCell>Estado</TableHeaderCell>
              <TableHeaderCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell className="font-medium text-slate-800">{sale.correlativo}</TableCell>
                <TableCell className="text-slate-500">
                  {new Date(sale.fecha).toLocaleString("es-PE")}
                </TableCell>
                <TableCell className="text-slate-500">
                  {TIPO_COMPROBANTE_LABELS[sale.tipoComprobante]}
                </TableCell>
                <TableCell className="text-slate-500">{clientName(sale.clientId)}</TableCell>
                <TableCell className="text-slate-500">{TIPO_PAGO_LABELS[sale.tipoPago]}</TableCell>
                <TableCell>{formatMoney(sale.total)}</TableCell>
                <TableCell>
                  {(() => {
                    const StatusIcon = STATUS_ICONS[sale.status];
                    return (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[sale.status]}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {STATUS_LABELS[sale.status]}
                      </span>
                    );
                  })()}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/ventas/detalle?id=${sale.id}`}
                    className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline"
                  >
                    <Eye className="h-4 w-4" />
                    Ver
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
