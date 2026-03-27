# GastroFlow

Aplicacion web para operacion de restaurante (POS ligero): menu e inventario, vista de meseros, KDS de cocina, panel de control y menus QR.

## Stack

- Frontend: React 19 + TypeScript + Vite
- UI: Tailwind CSS + Radix UI + Lucide Icons
- Routing: wouter
- Backend de despliegue: Express (servidor estatico para build)
- Gestor de paquetes: pnpm (version fijada por el proyecto)

## Requisitos

- Node.js 20 o superior (recomendado: Node 22)
- Corepack habilitado (viene con Node moderno)

## Instalacion de dependencias

Este proyecto esta configurado para pnpm. No se recomienda npm por conflictos de peer dependencies.

1. Habilitar Corepack (una vez):

```bash
corepack enable
```

2. Instalar dependencias usando pnpm via Corepack:

```bash
corepack pnpm install
```

Si en Windows aparece error de permisos con corepack enable (EPERM en Program Files), usa directamente:

```bash
corepack pnpm install
```

## Scripts principales

- Desarrollo:

```bash
corepack pnpm run dev
```

- Typecheck:

```bash
corepack pnpm run check
```

- Build de produccion (frontend + bundle de servidor):

```bash
corepack pnpm run build
```

- Ejecutar build en produccion:

```bash
corepack pnpm run start
```

- Vista previa de frontend:

```bash
corepack pnpm run preview
```

- Formateo:

```bash
corepack pnpm run format
```

## Flujo recomendado de desarrollo

1. Instalar dependencias: corepack pnpm install
2. Levantar entorno local: corepack pnpm run dev
3. Validar tipos antes de commitear: corepack pnpm run check
4. Probar build final: corepack pnpm run build

## Variables de entorno

La app referencia variables para analytics en client/index.html:

- VITE_ANALYTICS_ENDPOINT
- VITE_ANALYTICS_WEBSITE_ID

Si no se definen, el build muestra warnings (no bloquea la compilacion).

Ejemplo de archivo .env (opcional):

```env
VITE_ANALYTICS_ENDPOINT=https://tu-endpoint
VITE_ANALYTICS_WEBSITE_ID=tu-website-id
```

## Estructura del proyecto

```text
client/
  src/
    components/        # Vistas y componentes de UI
    contexts/          # Contextos (tema, etc.)
    data/              # Datos iniciales/mock
    hooks/             # Hooks reutilizables
    pages/             # Paginas principales
    types/             # Tipos compartidos
server/
  index.ts             # Servidor Express para servir build
shared/
  const.ts             # Constantes compartidas
patches/
  wouter@3.7.1.patch   # Patch aplicado por pnpm
```

## Build y despliegue

Al ejecutar build:

- Vite genera frontend en dist/public
- esbuild empaqueta server/index.ts en dist/index.js

Para correr en entorno productivo:

```bash
corepack pnpm run build
corepack pnpm run start
```

El servidor usa PORT si esta definida; por defecto 3000.

## Notas del dominio (restaurante)

Actualmente la app incluye:

- Catalogo maestro de platos y bebidas
- Gestion de carta y bebidas
- Publicacion QR con checks de visibilidad
- Vista de meseros para mesas y estados
- KDS de cocina para seguimiento de pedidos

## Problemas comunes

### 1) npm install falla con ERESOLVE

Causa: el proyecto usa pnpm y tiene combinaciones de dependencias que npm resuelve distinto.

Solucion:

```bash
corepack pnpm install
```

### 2) pnpm no reconocido

Usar pnpm a traves de Corepack:

```bash
corepack pnpm -v
corepack pnpm install
```

### 3) Warnings de analytics en build

Definir VITE_ANALYTICS_ENDPOINT y VITE_ANALYTICS_WEBSITE_ID en .env o ignorar si analytics no se usa.

## Licencia

MIT
