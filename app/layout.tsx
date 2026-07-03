import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { NavBar } from "@/components/layout/NavBar";

export const metadata: Metadata = {
  title: "Punto de Venta",
  description: "Sistema de punto de venta",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <NavBar />
        {/* min-w-0 stops this flex item's default min-width:auto from letting
            wide descendants (tables) push body/html wider than the viewport —
            their own overflow-x-auto wrappers can't clip until this is set. */}
        <div className="min-w-0 flex-1">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
