"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useSettings } from "@/lib/contexts/SettingsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import { resetDemoData } from "@/lib/storage";

export function SettingsManager() {
  const { settings, loading, updateSettings } = useSettings();
  const { showToast } = useToast();
  const tokenInputRef = useRef<HTMLInputElement>(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  async function handleSaveToken() {
    const value = tokenInputRef.current?.value.trim() ?? "";
    await updateSettings({ apisNetPeToken: value || undefined });
    showToast("Token guardado");
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">Configuración</h1>

      <section className="mb-8 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-1 text-sm font-semibold text-slate-800">Token de apis.net.pe</h2>
        <p className="mb-3 text-xs text-slate-500">
          Usado para buscar clientes por DNI o RUC desde la ficha de clientes. Obtén un token
          gratuito registrándote en apis.net.pe y pégalo aquí; se guarda solo en este navegador
          (localStorage), nunca en el código del sitio. Las consultas se envían a través de un
          proxy CORS público, ya que este sitio no tiene servidor propio.
        </p>
        {loading ? (
          <p className="text-sm text-slate-500">Cargando...</p>
        ) : (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Token"
                type="password"
                ref={tokenInputRef}
                defaultValue={settings.apisNetPeToken ?? ""}
                placeholder="Pega aquí tu token de apis.net.pe"
              />
            </div>
            <Button onClick={handleSaveToken}>Guardar</Button>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-1 text-sm font-semibold text-slate-800">Datos de demostración</h2>
        <p className="mb-3 text-xs text-slate-500">
          Borra todos los datos guardados en este navegador (marcas, categorías, productos,
          clientes, ventas y configuración) y vuelve a generar los datos de ejemplo.
        </p>
        {resetConfirm ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-700">¿Confirmas el reinicio?</span>
            <Button variant="danger" onClick={resetDemoData}>
              Sí, borrar todo
            </Button>
            <Button variant="secondary" onClick={() => setResetConfirm(false)}>
              Cancelar
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setResetConfirm(true)}>
            Restablecer datos de demostración
          </Button>
        )}
      </section>
    </div>
  );
}
