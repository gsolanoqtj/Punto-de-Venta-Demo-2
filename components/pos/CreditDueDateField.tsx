"use client";

import { Input } from "@/components/ui/Input";

interface CreditDueDateFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function defaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
}

export function CreditDueDateField({ value, onChange }: CreditDueDateFieldProps) {
  return (
    <Input
      type="date"
      label="Fecha de vencimiento"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
