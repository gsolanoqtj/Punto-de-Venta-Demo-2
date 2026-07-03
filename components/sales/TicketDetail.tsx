"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { salesRepository } from "@/lib/repositories";
import type { Sale } from "@/types/domain";
import { CreditPaymentTracker } from "./CreditPaymentTracker";
import { TicketPrintView } from "./TicketPrintView";

export function TicketDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    salesRepository.get(id).then((result) => {
      if (cancelled) return;
      setSale(result);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id || (!loading && !sale)) {
    return <p className="p-6 text-sm text-red-600">Venta no encontrada.</p>;
  }
  if (loading) {
    return <p className="p-6 text-sm text-slate-500">Cargando...</p>;
  }

  return (
    <div>
      <TicketPrintView sale={sale!} />
      {sale!.credito && <CreditPaymentTracker sale={sale!} onUpdated={setSale} />}
    </div>
  );
}
