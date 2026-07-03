const API_BASE = "https://api.apis.net.pe/v1";

/**
 * apis.net.pe disables CORS and expects calls from a backend. This app has
 * no backend (static export on GitHub Pages), so requests are routed
 * through a public CORS proxy instead. Two candidates with automatic
 * failover, since public proxies can go down or rate-limit independently.
 */
const CORS_PROXIES: Array<(url: string) => string> = [
  (url) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
];

export class ApisNetPeError extends Error {
  code: "UNAUTHORIZED" | "NOT_FOUND" | "NETWORK";

  constructor(code: "UNAUTHORIZED" | "NOT_FOUND" | "NETWORK", message: string) {
    super(message);
    this.name = "ApisNetPeError";
    this.code = code;
  }
}

async function fetchWithProxyFailover(targetUrl: string, token: string): Promise<unknown> {
  let lastError: unknown;
  for (const buildProxyUrl of CORS_PROXIES) {
    try {
      const response = await fetch(buildProxyUrl(targetUrl), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401 || response.status === 403) {
        throw new ApisNetPeError("UNAUTHORIZED", "El token de apis.net.pe no es válido");
      }
      if (response.status === 404) {
        throw new ApisNetPeError("NOT_FOUND", "No se encontró el documento");
      }
      if (!response.ok) {
        throw new Error(`Respuesta inesperada del proxy (${response.status})`);
      }
      return await response.json();
    } catch (error) {
      if (error instanceof ApisNetPeError) throw error;
      lastError = error;
    }
  }
  throw new ApisNetPeError(
    "NETWORK",
    lastError instanceof Error
      ? `No se pudo contactar el servicio de búsqueda: ${lastError.message}`
      : "No se pudo contactar el servicio de búsqueda",
  );
}

export interface DniLookupResult {
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
}

export async function lookupDni(dni: string, token: string): Promise<DniLookupResult> {
  const data = (await fetchWithProxyFailover(`${API_BASE}/dni?numero=${dni}`, token)) as Record<
    string,
    unknown
  >;
  const nombres = String(data.nombres ?? "").trim();
  if (!nombres) {
    throw new ApisNetPeError("NOT_FOUND", "No se encontró el DNI");
  }
  const apellidoPaterno = String(data.apellidoPaterno ?? "").trim();
  const apellidoMaterno = String(data.apellidoMaterno ?? "").trim();
  return {
    numeroDocumento: dni,
    nombres,
    apellidos: [apellidoPaterno, apellidoMaterno].filter(Boolean).join(" "),
  };
}

export interface RucLookupResult {
  numeroDocumento: string;
  razonSocial: string;
  direccion?: string;
}

export async function lookupRuc(ruc: string, token: string): Promise<RucLookupResult> {
  const data = (await fetchWithProxyFailover(`${API_BASE}/ruc?numero=${ruc}`, token)) as Record<
    string,
    unknown
  >;
  const razonSocial = String(data.razonSocial ?? data.nombre ?? "").trim();
  if (!razonSocial) {
    throw new ApisNetPeError("NOT_FOUND", "No se encontró el RUC");
  }
  const direccion = data.direccion ? String(data.direccion).trim() : undefined;
  return { numeroDocumento: ruc, razonSocial, direccion: direccion || undefined };
}
