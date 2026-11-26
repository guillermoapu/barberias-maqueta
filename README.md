# Urban Barber Studio

Plantilla comercial responsive de una sola página para barberías. La demo dark premium presenta catálogo de servicios, productos, perfiles demostrativos, galería, solicitudes por WhatsApp y conceptos visuales de fidelización y referidos. No incluye backend, cuentas, pagos ni confirmación de citas.

**Ubicación oficial:** `C:\Users\Guillermo Apumayta\Desktop\Barberias`.

## Stack y requisitos

- Next.js 16.4.6 (App Router y Turbopack), React/React DOM 19.3.1.
- TypeScript estricto 5.9.3, Tailwind no utilizado: estilos mobile-first en CSS global existente.
- Lucide React 0.468.0, ESLint 9.39.5, eslint-config-next 16.4.6, Vitest 5.1.2 y Vite 8.4.0.
- Node.js 22.20+ recomendado (Next 16 requiere Node 20.9 o posterior); npm 10+.
- Fuentes Barlow Condensed y DM Sans bajo SIL Open Font License. Se sirven desde Google Fonts en la hoja CSS.

## Instalación y comandos

```bash
npm ci
npm run dev
```

Abre `http://localhost:3000` (si está ocupado, Next selecciona el siguiente puerto). Validaciones:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
npm audit
npm audit --omit=dev
```

## Estructura

```text
public/images/{hero,services,products,barbers,gallery}/
src/app/                 # App Router, metadata y estilos
src/components/site.tsx  # Secciones y controles interactivos
src/config/business.ts   # Marca, contacto, tema, moneda y horarios
src/data/catalog.ts      # Servicios, productos, perfiles y galería
src/lib/whatsapp.ts      # Formatos, enlaces y validación
src/lib/whatsapp.test.ts # Pruebas de comercio y reservas
eslint.config.mjs
vitest.config.mts
RELEASE_VALIDATION_V1_1.md
```

## Personalización

1. Actualiza `src/config/business.ts`: nombre, tagline, descripción, locale, moneda ISO, timezone, WhatsApp en formato internacional sin `+`, dirección, Maps, tema, horario, redes y contenido demo de club/referidos.
2. Edita navegación y titulares de marca actualmente colocados en `src/components/site.tsx`; datos de servicios, precios, duraciones, barberos, productos y galería viven en `src/data/catalog.ts`.
3. Los importes se presentan con `Intl.NumberFormat(locale, { style: "currency", currency })`; configura precios en moneda del cliente, sin conversión automática.
4. Coloca imágenes WebP autorizadas en `public/images/` y usa rutas `/images/...` en el catálogo. Conserva alt text descriptivo, dimensiones y recorte apropiado. No agregues logos/marcas sin licencia.
5. Ajusta variables de color al inicio de `src/app/globals.css` y `theme` en `business.ts` para mantener el tema centralizado.
6. La demo Urban mantiene `noindex`; al hacer una implementación real, verifica que la identidad comercial esté personalizada antes de publicarla. Despliegue estándar: importar el repositorio en Vercel, usar preset Next.js, instalar con `npm ci`, build `npm run build` y configurar dominio.

Una nueva barbería se crea personalizando configuración, catálogo e imágenes; los componentes de presentación y la utilidad WhatsApp se mantienen sin duplicar lógica. Este repositorio no implementa multi-tenant ni panel administrativo.

## Imágenes y licencias

La portada y algunas fotografías editoriales son assets de Unsplash descargados a `public/images`; la licencia base de Unsplash permite uso comercial con restricciones, pero no garantiza releases de imagen, marcas o espacios visibles ni autoriza revender el archivo fotográfico por separado. Revise siempre la licencia vigente y releases para cada uso y sustitúyalas por recursos propios/autorizados antes de entregar a un cliente. Las fotografías no representan trabajos de una barbería real. Los productos son composiciones visuales originales generadas para esta demo, sin marca comercial real. Detalle de fuentes y archivos en `IMAGE_ATTRIBUTIONS.md`.

## Funcionalidades y límites

**Navegador:** navegación anclada, menú móvil, filtros de productos, cantidad de consulta, copiar código y generación de enlaces WhatsApp. El formulario comprueba requeridos, fecha, día cerrado y horario y abre una solicitud editable para confirmar manualmente.

**Solo demostración:** perfiles y nombre de negocio, precios referenciales, ubicación, fotografías, tarjeta de fidelización, código y flujo de referidos. El Urban Loyalty Club permite simular 10 visitas, desbloquear y marcar como canjeado un corte gratis, y reiniciar la tarjeta. Guarda el estado solo en `localStorage` de ese navegador para mostrar continuidad al recargar; no sincroniza entre dispositivos ni valida visitas y el premio no es válido. El código `URBAN-DEMO01` tampoco obtiene beneficios. La fecha local usa calendario del dispositivo.

Para personalizar el Club, edita `loyaltyDemo` en `src/config/business.ts`: nombre demostrativo, cantidad de sellos y recompensa. Las reglas sin dependencias están en `src/lib/loyalty.ts`; el componente y animaciones están en `src/components/loyalty/urban-loyalty-club.tsx` y al final de `src/app/globals.css`. `localStorage` usa versión y una clave separada por nombre comercial; el control **Nueva tarjeta** reinicia solo el navegador actual. En una implementación real se requeriría validar visitas y canjes en un backend seguro.

Metadatos de demo llevan `noindex`; no hay reseñas estructuradas ni datos de local real. No se almacenan credenciales ni hay API/backend.

## Estado V1.1

La evolución interactiva del programa de fidelización está descrita en `RELEASE_VALIDATION_V1_2.md`; la base anterior permanece en `RELEASE_VALIDATION_V1_1.md`.
