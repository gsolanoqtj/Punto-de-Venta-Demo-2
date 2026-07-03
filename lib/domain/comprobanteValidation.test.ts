import { describe, expect, it } from "vitest";
import type { Client } from "@/types/domain";
import { TipoComprobante, TipoDocumento } from "@/types/enums";
import { validateComprobanteClient } from "./comprobanteValidation";

function makeClient(overrides: Partial<Client>): Client {
  return {
    id: "c1",
    tipoDocumento: TipoDocumento.DNI,
    numeroDocumento: "12345678",
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

describe("validateComprobanteClient", () => {
  it("requires a client to be selected", () => {
    expect(validateComprobanteClient(TipoComprobante.BOLETA, null)).toBeTruthy();
  });

  it("allows Boleta with a DNI client", () => {
    expect(validateComprobanteClient(TipoComprobante.BOLETA, makeClient({}))).toBeNull();
  });

  it("rejects Boleta with a RUC client", () => {
    const client = makeClient({
      tipoDocumento: TipoDocumento.RUC,
      numeroDocumento: "20123456789",
      razonSocial: "ACME SAC",
    });
    expect(validateComprobanteClient(TipoComprobante.BOLETA, client)).toBeTruthy();
  });

  it("rejects Factura with a DNI client", () => {
    expect(validateComprobanteClient(TipoComprobante.FACTURA, makeClient({}))).toBeTruthy();
  });

  it("rejects Factura with a RUC client missing razón social", () => {
    const client = makeClient({ tipoDocumento: TipoDocumento.RUC, numeroDocumento: "20123456789" });
    expect(validateComprobanteClient(TipoComprobante.FACTURA, client)).toBeTruthy();
  });

  it("allows Factura with a RUC client with razón social", () => {
    const client = makeClient({
      tipoDocumento: TipoDocumento.RUC,
      numeroDocumento: "20123456789",
      razonSocial: "ACME SAC",
    });
    expect(validateComprobanteClient(TipoComprobante.FACTURA, client)).toBeNull();
  });
});
