# Urban Barber Studio

Plantilla comercial responsive para barberías. La demo dark premium presenta catálogo de servicios, productos, perfiles demostrativos, galería, solicitudes por WhatsApp, un panel de administración local y un flujo navegable de membresía ficticia. No incluye backend, cuentas reales, pagos ni confirmación de citas.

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

**Solo demostración:** perfiles y nombre del negocio, precios referenciales, ubicación, fotografías, tarjeta de fidelización y referidos. La tarjeta pública tiene una animación separada y no modifica saldos personales. Las rutas `/club/registro`, `/club/acceso` y `/club` permiten crear perfiles ficticios, elegir un perfil y consultar la tarjeta. Los perfiles, sellos, referidos y canjes se guardan en `localStorage` del navegador y se sincronizan entre pestañas del mismo origen; no sincronizan entre dispositivos y no tienen validez real. No se deben introducir datos personales auténticos.

Para personalizar el Club, edita `loyaltyDemo` en `src/config/business.ts`: cantidad de sellos y recompensa. La tarjeta promocional y animación están en `src/components/loyalty/urban-loyalty-club.tsx`; operaciones de administración y estado compartido están en `src/lib/admin/operations.ts` y `src/lib/admin/demo-store.ts`. El esquema V3 conserva estado V2 y agrega perfiles ficticios. En una implementación real se requeriría autenticar y validar visitas y canjes en un backend seguro.

Metadatos de demo llevan `noindex`; no hay reseñas estructuradas ni datos de local real. No se almacenan credenciales ni hay API/backend.

## Estado V1.1

La evolución interactiva del programa de fidelización está descrita en `RELEASE_VALIDATION_V1_2.md`; la base anterior permanece en `RELEASE_VALIDATION_V1_1.md`.

## Panel administrativo V1.3.1

Abre `/admin` para recorrer el panel demostrativo: resumen, citas, servicios, productos, clientes, barberos, fidelización administrada, validación de referidos, estadísticas e ingresos. El estado de ejemplo se comparte entre el panel y la tarjeta pública usando almacenamiento local versionado; los registros y cambios son ficticios y pueden reiniciarse desde el panel.

La ruta `/admin/analytics` calcula ingresos exclusivamente desde operaciones marcadas como pagadas y con importe positivo. Servicios, productos y canjes gratuitos se distinguen; los periodos de 7, 30 y 90 días se aplican a las operaciones. El administrador demo puede registrar un servicio completado y su pago, acreditar un sello una sola vez, vincular el primer servicio elegible a un referido, aprobarlo o rechazarlo, y confirmar canjes. La tarjeta personal refleja los cambios sin permitir acreditar sellos ni canjear recompensas desde el área del cliente.

**Limitación obligatoria:** los cambios se comparten únicamente dentro del mismo origen y perfil del navegador. No existe sincronización real entre dispositivos o usuarios. El almacenamiento local no es una barrera de seguridad ni sustituye autenticación; no almacenes información personal real. No hay backend, pagos, agenda productiva ni ingresos reales. Fidelización, referidos, datos financieros y perfiles siguen siendo demostraciones.

La UI vive en `src/components/admin/`, las rutas en `src/app/admin/`, los tipos en `src/types/admin/`, el estado y las reglas en `src/lib/admin/` y los registros ilustrativos en `src/data/admin/`. Para reutilizarla, personaliza configuración, catálogos, imágenes autorizadas y semilla de demo; no dupliques componentes ni datos de ejemplo como si fueran de un negocio real. Consulta `ADMIN_LOYALTY_FINANCE_V1_3_1.md` para reglas y escenarios.

### Experiencia pública Urban Loyalty Club V1.4

La sección pública conserva su tarjeta animada automática y no muestra códigos personales. La invitación explica los tres pasos del referido. “Unirme al Club” y “Quiero unirme” abren `/club/registro`; “Ver mi tarjeta” abre `/club` para un perfil activo o `/club/acceso` si no lo hay. El área de cliente muestra alias, progreso, historial, recompensas y código ficticio. Los referidos quedan pendientes hasta que administración asocie el primer servicio completo y pagado y lo apruebe. Sin contraseñas, autenticación, comunicaciones automáticas ni persistencia de servidor. El esquema valida estado y recupera JSON corrupto; si el almacenamiento está bloqueado, el formulario ofrece perfiles ficticios precargados en memoria. La migración V2 → V3 preserva datos administrativos locales. Revisa `URBAN_CLUB_DEMO_ACCOUNTS_V1_4.md`.
