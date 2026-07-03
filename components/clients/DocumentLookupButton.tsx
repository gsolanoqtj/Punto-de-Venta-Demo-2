"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useSettings } from "@/lib/contexts/SettingsContext";
import { isValidDocumentNumber } from "@/lib/domain/documentValidation";
import { ApisNetPeError, lookupDni, lookupRuc } from "@/lib/services/apisNetPe";
import { TipoDocumento } from "@/types/enums";

export interface DocumentLookupResult {
  nombres?: string;
  apellidos?: string;
  razonSocial?: string;
  direccion?: string;
}

interface DocumentLookupButtonProps {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  onFound: (result: DocumentLookupResult) => void;
}

export function DocumentLookupButton({
  tipoDocumento,
  numeroDocumento,
  onFound,
}: DocumentLookupButtonProps) {
  const { settings } = useSettings();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorKind, setErrorKind] = useState<"no-token" | "message" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (tipoDocumento !== TipoDocumento.DNI && tipoDocumento !== TipoDocumento.RUC) {
    return null;
  }

  const isValid = isValidDocumentNumber(tipoDocumento, numeroDocumento);

  async function handleLookup() {
    const token = settings.apisNetPeToken;
    if (!token) {
      setStatus("error");
      setErrorKind("no-token");
      return;
    }
    setStatus("loading");
    setErrorKind(null);
    setMessage(null);
    try {
      if (tipoDocumento === TipoDocumento.DNI) {
        const result = await lookupDni(numeroDocumento.trim(), token);
        onFound({ nombres: result.nombres, apellidos: result.apellidos });
      } else {
        const result = await lookupRuc(numeroDocumento.trim(), token);
        onFound({ razonSocial: result.razonSocial, direccion: result.direccion });
      }
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setErrorKind("message");
      if (error instanceof ApisNetPeError) {
        setMessage(
          error.code === "UNAUTHORIZED"
            ? "Token inválido. Revisa la configuración."
            : error.code === "NOT_FOUND"
              ? "No se encontró el documento."
              : "No se pudo consultar (red o proxy caído). Ingresa los datos manualmente.",
        );
      } else {
        setMessage("No se pudo consultar. Ingresa los datos manualmente.");
      }
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variant="secondary"
        disabled={!isValid || status === "loading"}
        onClick={handleLookup}
      >
        {status === "loading" ? "Buscando..." : "Buscar"}
      </Button>
      {status === "error" && errorKind === "no-token" && (
        <span className="text-xs whitespace-nowrap text-amber-600">
          Configura tu token en{" "}
          <Link href="/configuracion" className="underline">
            Configuración
          </Link>
        </span>
      )}
      {status === "error" && errorKind === "message" && message && (
        <span className="text-xs whitespace-nowrap text-red-600">{message}</span>
      )}
    </div>
  );
}
