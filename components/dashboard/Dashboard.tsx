"use client";

import { AlertTriangle, Banknote, Clock, PackageX, Receipt } from "lucide-react";
import Link from "next/link";
import { useMemo, type ComponentType } from "react";
import { LOW_STOCK_THRESHOLD } from "@/lib/domain/constants";
import { useProducts } from "@/lib/contexts/ProductsContext";
import { useSales } from "@/lib/contexts/SalesContext";
import { formatMoney } from "@/lib/utils/money";
import { SaleStatus } from "@/types/enums";

function isToday(isoDate: string): boolean {
  const date = new Date(isoDate);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  accent: string;
}

function StatCard({ label, value, icon: Icon, accent }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-50 ${accent}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { sales, loading: salesLoading } = useSales();
  const { items: products, loading: productsLoading } = useProducts();

  const todaySales = useMemo(() => sales.filter((s) => isToday(s.fecha)), [sales]);
  const todayTotal = useMemo(
    () => todaySales.reduce((sum, s) => sum + s.total, 0),
    [todaySales],
  );
  const pendingCredits = useMemo(
    () => sales.filter((s) => s.status === SaleStatus.PENDIENTE),
    [sales],
  );
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.active && p.stock <= LOW_STOCK_THRESHOLD),
    [products],
  );

  const loading = salesLoading || productsLoading;

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">Panel</h1>

      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Ventas de hoy"
              value={String(todaySales.length)}
              icon={Receipt}
              accent="text-indigo-600"
            />
            <StatCard
              label="Total vendido hoy"
              value={formatMoney(todayTotal)}
              icon={Banknote}
              accent="text-emerald-600"
            />
            <StatCard
              label="Créditos pendientes"
              value={String(pendingCredits.length)}
              icon={Clock}
              accent="text-amber-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <PackageX className="h-4 w-4 text-red-500" />
                Stock bajo
              </h2>
              {lowStockProducts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Todos los productos tienen stock suficiente.
                </p>
              ) : (
                <ul className="flex flex-col gap-1 text-sm">
                  {lowStockProducts.map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <span>{p.name}</span>
                      <span className="font-medium text-red-600">{p.stock}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/productos"
                className="mt-3 inline-block text-xs text-indigo-600 underline"
              >
                Ver productos
              </Link>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Créditos pendientes
              </h2>
              {pendingCredits.length === 0 ? (
                <p className="text-sm text-slate-500">No hay créditos pendientes.</p>
              ) : (
                <ul className="flex flex-col gap-1 text-sm">
                  {pendingCredits.map((s) => (
                    <li key={s.id} className="flex justify-between">
                      <span>{s.correlativo}</span>
                      <span className="font-medium text-amber-600">
                        {formatMoney(s.credito?.saldo ?? 0)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/ventas" className="mt-3 inline-block text-xs text-indigo-600 underline">
                Ver ventas
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
