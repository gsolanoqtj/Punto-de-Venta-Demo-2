import { afterEach, describe, expect, it, vi } from "vitest";
import { lookupDni, lookupRuc } from "./apisNetPe";

describe("apisNetPe", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses a successful DNI lookup", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ nombres: "Juan", apellidoPaterno: "Pérez", apellidoMaterno: "Gómez" }),
      }),
    );
    const result = await lookupDni("12345678", "token");
    expect(result).toEqual({ numeroDocumento: "12345678", nombres: "Juan", apellidos: "Pérez Gómez" });
  });

  it("throws NOT_FOUND when the DNI response has no nombres", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) }),
    );
    await expect(lookupDni("12345678", "token")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("throws UNAUTHORIZED on a 401 without retrying further proxies", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    vi.stubGlobal("fetch", fetchMock);
    await expect(lookupDni("12345678", "bad-token")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("fails over to the second proxy when the first is unreachable", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ razonSocial: "ACME SAC", direccion: "Av. Siempre Viva 123" }),
      });
    vi.stubGlobal("fetch", fetchMock);
    const result = await lookupRuc("20123456789", "token");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.razonSocial).toBe("ACME SAC");
  });

  it("throws NETWORK when both proxies fail", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("down"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(lookupRuc("20123456789", "token")).rejects.toMatchObject({ code: "NETWORK" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
