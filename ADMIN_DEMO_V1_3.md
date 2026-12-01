# Urban Barber Studio · Panel V1.3

## Alcance

Panel de administración visual e interactivo para presentar una posible experiencia comercial. Incluye rutas de resumen, citas, servicios, productos, clientes, barberos, fidelización, referidos, estadísticas y configuración. Conserva el diseño de la web pública y su Urban Loyalty Club V1.2 sin conectarlos a estas pantallas.

**El panel V1.3 es exclusivamente demostrativo. No debe utilizarse para administrar negocios reales ni almacenar información sensible.** No incorpora autenticación, backend, persistencia, pagos, sincronización de WhatsApp, agenda real, canjes válidos ni estadísticas de ingresos.

## Arquitectura

- `src/app/admin/`: App Router, metadata `noindex` y páginas por módulo.
- `src/components/admin/`: shell responsivo, dashboard, elementos UI, gráficos y vistas de gestión.
- `src/data/admin/seed.ts`: semilla ficticia para el panel; el catálogo inicial reutiliza los datos públicos tipados.
- `src/types/admin/`: modelos tipados.
- `src/lib/admin/utils.ts`: filtros, métricas ilustrativas, validaciones y transiciones locales.
- `src/components/admin/demo-provider.tsx`: estado en memoria limitado a la sesión de la página.

## Interacciones

Las tablas permiten filtrar; los formularios agregan y editan elementos ficticios; las citas y referidos admiten cambios de estado; fidelización permite simular sellos y canjes; la configuración ofrece una previsualización aislada. Ninguna acción escribe en configuración/catálogo público. Actualizar el navegador reinicia el estado; el botón del banner también repone la semilla.

No hay login ni roles, persistencia ni respaldo. El teléfono del panel es un texto de identificación de datos ficticios, no un contacto operativo. Las métricas analíticas usan series ilustrativas.

## Acceso local

```bash
npm run dev
```

Visita `http://localhost:3000/admin`. Esta ruta no se enlaza prominentemente desde la página pública; el shell incluye navegación de regreso a la web.

## Verificación

Las utilidades administrativas tienen pruebas en `src/lib/admin/utils.test.ts`; los comandos globales de lint, TypeScript, Vitest y build están en `package.json`. Registrar aquí el resultado real de cada ejecución al preparar una versión comercial.

## Validación de esta entrega

- ESLint: PASS, 0 errores y 0 advertencias.
- TypeScript: PASS.
- Vitest: PASS, 14 pruebas en 3 archivos.
- Build: PASS; prerenderizó las rutas pública y administrativa.
- npm audit: NO VERIFICADO; el entorno no resolvió `registry.npmjs.org` (DNS `ENOTFOUND`). No se actualizaron dependencias porque no fue posible consultar el advisory actual.
- Navegador responsive: no se ejecutó una pasada visual interactiva; los estilos sí contienen breakpoints para escritorio, tablet y móvil.
- HTTP local: no verificado. El servidor anterior identificó el puerto y el proyecto, pero las solicitudes del sandbox a `localhost` fueron bloqueadas por permisos de socket.
- `npm ci`: no completado; el sistema bloqueó borrar `.vite-temp` mientras el servidor de desarrollo existente lo mantenía abierto. `package-lock.json` quedó intacto.
