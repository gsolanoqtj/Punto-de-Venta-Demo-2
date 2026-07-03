import type {
  MetodoPago,
  SaleStatus,
  TipoComprobante,
  TipoDocumento,
  TipoPago,
} from "./enums";

export interface Brand {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brandId: string;
  categoryId: string;
  price: number;
  stock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  direccion?: string;
  nombres?: string;
  apellidos?: string;
  razonSocial?: string;
  telefono?: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleLine {
  id: string;
  productId: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  quantity: number;
  unitPrice: number;
  overridePrice?: number;
  lineTotal: number;
}

export interface Payment {
  metodo: MetodoPago;
  monto: number;
}

export interface Abono {
  id: string;
  fecha: string;
  monto: number;
  metodo?: MetodoPago;
  nota?: string;
}

export interface SaleCredito {
  fechaVencimiento: string;
  abonos: Abono[];
  saldo: number;
}

export interface Sale {
  id: string;
  correlativo: string;
  fecha: string;
  tipoComprobante: TipoComprobante;
  clientId: string;
  lines: SaleLine[];
  subtotal: number;
  total: number;
  tipoPago: TipoPago;
  metodos?: Payment[];
  credito?: SaleCredito;
  status: SaleStatus;
  createdAt: string;
}

export interface AppSettings {
  apisNetPeToken?: string;
}
