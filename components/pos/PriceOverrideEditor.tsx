"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { NumberInput } from "@/components/ui/NumberInput";
import { useCart } from "@/lib/contexts/CartContext";
import { getLineUnitPrice, type CartLine } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";

interface PriceOverrideEditorProps {
  line: CartLine;
  onClose: () => void;
}

export function PriceOverrideEditor({ line, onClose }: PriceOverrideEditorProps) {
  const { dispatch } = useCart();
  const [price, setPrice] = useState(getLineUnitPrice(line));
  const [error, setError] = useState<string | null>(null);

  function handleApply() {
    if (price < 0) {
      setError("El precio no puede ser negativo");
      return;
    }
    dispatch({ type: "SET_OVERRIDE_PRICE", productId: line.productId, price });
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Editar precio — ${line.productName}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleApply}>Aplicar</Button>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm text-slate-600">
          Precio original: <span className="line-through">{formatMoney(line.unitPrice)}</span>
        </p>
        <NumberInput
          label="Nuevo precio (S/)"
          value={price}
          min={0}
          step={0.1}
          onChange={setPrice}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </Modal>
  );
}
