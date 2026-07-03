import type { Payment } from "@/types/domain";

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function sumPayments(payments: Payment[]): number {
  const cents = payments.reduce((sum, p) => sum + toCents(p.monto), 0);
  return cents / 100;
}

export function validatePaymentsMatchTotal(payments: Payment[], total: number): string | null {
  if (payments.length === 0) {
    return "Selecciona al menos una forma de pago";
  }
  if (payments.some((p) => p.monto <= 0)) {
    return "Todos los montos deben ser mayores a 0";
  }
  const sumCents = toCents(sumPayments(payments));
  const totalCents = toCents(total);
  if (sumCents !== totalCents) {
    return sumCents < totalCents
      ? "Los montos ingresados no cubren el total"
      : "Los montos ingresados exceden el total";
  }
  return null;
}
