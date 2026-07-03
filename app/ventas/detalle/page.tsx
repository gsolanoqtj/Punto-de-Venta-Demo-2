import { Suspense } from "react";
import { TicketDetail } from "@/components/sales/TicketDetail";

export default function VentaDetallePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">Cargando...</p>}>
      <TicketDetail />
    </Suspense>
  );
}
