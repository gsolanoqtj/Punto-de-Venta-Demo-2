import { describe, expect, it } from "vitest";
import { MetodoPago } from "@/types/enums";
import { sumPayments, validatePaymentsMatchTotal } from "./paymentValidation";

describe("validatePaymentsMatchTotal", () => {
  it("requires at least one payment method", () => {
    expect(validatePaymentsMatchTotal([], 10)).toBeTruthy();
  });

  it("rejects a zero amount", () => {
    expect(validatePaymentsMatchTotal([{ metodo: MetodoPago.EFECTIVO, monto: 0 }], 10)).toBeTruthy();
  });

  it("passes when amounts sum exactly to the total", () => {
    expect(
      validatePaymentsMatchTotal(
        [
          { metodo: MetodoPago.EFECTIVO, monto: 4 },
          { metodo: MetodoPago.YAPE, monto: 6 },
        ],
        10,
      ),
    ).toBeNull();
  });

  it("handles float rounding correctly (0.1 + 0.2 style cases)", () => {
    expect(
      validatePaymentsMatchTotal(
        [
          { metodo: MetodoPago.EFECTIVO, monto: 0.1 },
          { metodo: MetodoPago.YAPE, monto: 0.2 },
        ],
        0.3,
      ),
    ).toBeNull();
  });

  it("flags an amount that doesn't cover the total", () => {
    expect(validatePaymentsMatchTotal([{ metodo: MetodoPago.EFECTIVO, monto: 5 }], 10)).toMatch(
      /no cubren/,
    );
  });

  it("flags an amount that exceeds the total", () => {
    expect(validatePaymentsMatchTotal([{ metodo: MetodoPago.EFECTIVO, monto: 15 }], 10)).toMatch(
      /exceden/,
    );
  });
});

describe("sumPayments", () => {
  it("sums in cents to avoid float drift", () => {
    expect(
      sumPayments([
        { metodo: MetodoPago.EFECTIVO, monto: 0.1 },
        { metodo: MetodoPago.YAPE, monto: 0.2 },
      ]),
    ).toBe(0.3);
  });
});
