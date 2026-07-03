# Punto de Venta (Demo)

Sistema de punto de venta construido con Next.js (App Router), pnpm y Tailwind CSS. Corre 100% en el navegador: marcas, categorías, productos, clientes y ventas se guardan en `localStorage` mediante una capa de repositorios pensada para poder conectarse a una API real más adelante sin tocar la interfaz.

## Desarrollo local

```bash
pnpm install
pnpm dev
```

Abre http://localhost:3000.

Otros comandos:

```bash
pnpm lint    # ESLint
pnpm test    # Vitest
pnpm build   # build de producción (export estático)
```

## Búsqueda de clientes (DNI/RUC)

La ficha de clientes puede autocompletar nombres/razón social a partir del DNI o RUC usando [apis.net.pe](https://apis.net.pe). Para activarlo:

1. Regístrate gratis en apis.net.pe y obtén un token.
2. Ve a **Configuración** dentro de la app y pega el token — se guarda solo en tu navegador (localStorage), nunca en el código.

Como el sitio es estático (sin backend propio) y apis.net.pe no permite llamadas directas desde el navegador, las consultas se enrutan a través de un proxy CORS público con failover entre dos candidatos. Si ambos proxies fallan, la app lo indica y permite completar los datos manualmente.

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` construye el sitio (`output: 'export'`) y lo publica en GitHub Pages en cada push a `main`.

Paso único manual: en **Settings → Pages** del repositorio, configura **Source = GitHub Actions**.

El build de producción para GitHub Pages fija el `basePath` al nombre del repositorio (`/Punto-de-Venta-Demo-2`) mediante la variable de entorno `GITHUB_PAGES=true`, que solo se activa en CI — `pnpm dev` y un `pnpm build` local siguen funcionando en la raíz.
