import { generateId } from "@/lib/services/id";
import { storageClient } from "@/lib/storage/storageClient";
import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { Abono, Payment, Sale, SaleLine } from "@/types/domain";
import { SaleStatus, TipoComprobante, TipoPago } from "@/types/enums";

export interface SaleCreateInput {
  tipoComprobante: TipoComprobante;
  clientId: string;
  lines: Array<Omit<SaleLine, "id">>;
  subtotal: number;
  total: number;
  tipoPago: TipoPago;
  metodos?: Payment[];
  fechaVencimiento?: string;
}

export interface AbonoInput {
  monto: number;
  metodo?: Payment["metodo"];
  nota?: string;
}

function readAll(): Sale[] {
  return storageClient.getJSON<Sale[]>(STORAGE_KEYS.sales, []);
}

function writeAll(sales: Sale[]): void {
  storageClient.setJSON(STORAGE_KEYS.sales, sales);
}

function buildCorrelativo(tipo: TipoComprobante, existing: Sale[]): string {
  const prefix = tipo === TipoComprobante.BOLETA ? "B001" : "F001";
  const countForType = existing.filter((sale) => sale.tipoComprobante === tipo).length;
  return `${prefix}-${String(countForType + 1).padStart(6, "0")}`;
}

async function list(): Promise<Sale[]> {
  return readAll();
}

async function get(id: string): Promise<Sale | null> {
  return readAll().find((sale) => sale.id === id) ?? null;
}

async function create(data: SaleCreateInput): Promise<Sale> {
  const now = new Date().toISOString();
  const existing = readAll();

  const sale: Sale = {
    id: generateId(),
    correlativo: buildCorrelativo(data.tipoComprobante, existing),
    fecha: now,
    tipoComprobante: data.tipoComprobante,
    clientId: data.clientId,
    lines: data.lines.map((line) => ({ ...line, id: generateId() })),
    subtotal: data.subtotal,
    total: data.total,
    tipoPago: data.tipoPago,
    metodos: data.metodos,
    credito:
      data.tipoPago === TipoPago.CREDITO && data.fechaVencimiento
        ? { fechaVencimiento: data.fechaVencimiento, abonos: [], saldo: data.total }
        : undefined,
    status: data.tipoPago === TipoPago.CREDITO ? SaleStatus.PENDIENTE : SaleStatus.COMPLETADA,
    createdAt: now,
  };

  existing.push(sale);
  writeAll(existing);
  return sale;
}

async function addAbono(saleId: string, input: AbonoInput): Promise<Sale> {
  const sales = readAll();
  const index = sales.findIndex((sale) => sale.id === saleId);
  if (index === -1) {
    throw new Error(`Venta ${saleId} no encontrada`);
  }
  const sale = sales[index];
  if (!sale.credito) {
    throw new Error("La venta no es a crédito");
  }
  if (input.monto <= 0) {
    throw new Error("El monto del abono debe ser mayor a 0");
  }
  if (input.monto > sale.credito.saldo) {
    throw new Error("El abono no puede exceder el saldo pendiente");
  }

  const abono: Abono = {
    id: generateId(),
    fecha: new Date().toISOString(),
    monto: input.monto,
    metodo: input.metodo,
    nota: input.nota,
  };
  const nuevoSaldo = Math.round((sale.credito.saldo - input.monto) * 100) / 100;

  const updated: Sale = {
    ...sale,
    credito: {
      ...sale.credito,
      abonos: [...sale.credito.abonos, abono],
      saldo: nuevoSaldo,
    },
    status: nuevoSaldo <= 0 ? SaleStatus.PAGADA : SaleStatus.PENDIENTE,
  };
  sales[index] = updated;
  writeAll(sales);
  return updated;
}

export const salesRepository = { list, get, create, addAbono };
