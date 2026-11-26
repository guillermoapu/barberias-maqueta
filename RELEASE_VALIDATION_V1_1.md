# Urban Barber Studio V1.1 — Validación de release

Fecha: 26 de noviembre de 2026. Carpeta revisada: `C:\Users\Guillermo Apumayta\Desktop\Barberias`.

## Resumen de cambios

- Dependencias actualizadas en la instalación revisada: Next.js y eslint-config-next 16.4.6, Vitest 5.1.2, Vite 8.4.0, ESLint 9.39.5, React/React DOM 19.3.1. TypeScript 5.9.3, Lucide React 0.468.0 y tipos Node/React se conservaron sin cambio mayor; npm audit no los reportó vulnerables.
- Se corrigió el test que asumía un nombre comercial particular: ahora valida dinámicamente el servicio, producto, marca, importe y moneda del catálogo configurado; se comprobaron además URL/WhatsApp y reserva.
- Se reemplazó exportación ESLint anónima y se preparó flat config con ignores de artefactos Next. La configuración final usa ESLint 9 en manifest y lock para ajustarse a los peers del plugin import/react y eslint-config-next.
- Se reemplazaron alineaciones flexibles `end` por `flex-end` en reglas Flexbox; se preservaron deliberadamente tres `align-items:end` de CSS Grid (`.section-head-row`, `.products-heading`, `.gallery-head`) para conservar semántica y geometría.
- Vitest pasó a configuración ESM `vitest.config.mts`, eliminando la ruta CJS de Vite.
- Las imágenes de contenido se pasaron a `/public/images` y WebP optimizado para evitar el error de TLS del optimizador remoto y la referencia Unsplash 404; se añadieron mockups de producto generados sin marcas visibles. Fuentes/licencia se registran en `IMAGE_ATTRIBUTIONS.md`.
- README documenta la ruta oficial del Escritorio, personalización y límites.

## Hallazgos originales y solución

| Problema original | Causa/solución |
|---|---|
| 8 vulnerabilidades reportadas por npm (4 moderadas, 2 altas, 2 críticas) | Actualización controlada de framework/test/build y sus transitivas en lock. Auditoría de lock actual: 0; ver resultados siguientes. |
| Test esperaba “Corte Fade / Degradado”, catálogo proveía “Fade / Degradado” | Expectativa no reutilizable/obsoleta. Testa datos configurados sin copiar nombres/precios de marca a la aserción. |
| Warning `import/no-anonymous-default-export` | Config ESLint exportada mediante variable nombrada. |
| Cuatro advertencias Autoprefixer de `align-items:end` | Valores flex corregidos; grids conservan `end` por semántica. |
| Advertencia CJS Vite | Archivo de config ESM `.mts`. |
| URL Unsplash 404 | Retirada de URLs remotas del catálogo/UI. Todos los `Image` apuntan a paths locales. |
| Error de prerender Next 16 | No se reprodujo en segundo build; página y not-found prerenderizados correctamente. El primer fallo fue una ejecución previa/entorno; el segundo build confirmó recuperación. |

## Resultados verificables

| Validación | Estado | Evidencia/limitaciones |
|---|---|---|
| Ubicación y código fuente | PASS | Revisados `package.json`, `package-lock.json`, `src`, `public`, Next, TypeScript, Vitest y ESLint. No se trabajó en carpeta vieja, WALRUS o CRICZO. |
| Instalación existente / árbol | PENDIENTE | La instalación funcional previa se interrumpió al ejecutar `npm ci`; Windows devuelve `EPERM/EBUSY` sobre `node_modules/@next/swc-win32-x64-msvc/next-swc.win32-x64-msvc.node` incluso sin procesos Node visibles. `npm ci` no se declara exitoso. El lock es coherente según `npm ls --package-lock-only --depth=0`. |
| Dependencias / peers | GO CON CONDICIÓN | ESLint 9.39.5 y lock se eligieron por los rangos de los plugins incluidos con eslint-config-next 16.4.6, y `npm ls --package-lock-only --depth=0` es consistente. No se pudo reinstalar/ejecutar lint con esta versión final porque SWC bloqueó npm. El lint previo con ESLint 10 produjo 0 issues pero `npm ci` advertía que plugins import/react solo aceptan ESLint hasta 9. |
| Seguridad, audit total | PASS (lockfile) | `NODE_USE_SYSTEM_CA=1 npm audit --package-lock-only`: 0 vulnerabilidades. Instalación antes de la interrupción: `npm audit`: 0 vulnerabilidades; `npm audit --omit=dev`: 0 vulnerabilidades. |
| ESLint | PASS previo | Ejecutado después del cambio CSS y antes del último ajuste ESLint 9: 0 errores y 0 advertencias con ESLint 10.15. No se pudo repetir en la instalación limpia final. |
| TypeScript | PASS previo | `npm run typecheck` completado sin error antes del problema de instalación; build final también pasó TypeScript. |
| Vitest | PASS previo | 1 archivo, 5 pruebas aprobadas (5/5) tras mejoras; no se pudo repetir al finalizar npm ci fallido. No se modificó para ocultar fallos. |
| Build | PASS | `npm run build`: Next 16.4.6 compila y prerenderiza `/` y `/_not-found`. Build realizado antes del `npm ci` fallido. |
| CSS | PASS | Regla de Autoprefixer aplicada; los tres `end` restantes son Grid. Build produjo cero advertencias CSS. |
| Vite CJS | PASS | Vitest config `.mts`; `npm test` exitoso sin mensaje deprecado CJS. |
| Imágenes | PASS local, licencia condicionada | Inventario de archivos locales WebP/JPG. La demo ya no solicita Unsplash remoto ni contiene la URL 404; no se pudo completar un crawl HTTP tras perderse Next/node_modules. Las fotografías editoriales tienen licencia Unsplash base, pero releases de personas/espacio no verificados individualmente. Mockups originales de IA, no son catálogo de fabricante. |
| WhatsApp | PASS automatizado | 5 tests cubren número central, codificación de caracteres, mensaje de servicio/producto/cantidad/precio, validación de fecha y horario y solicitud. No se envió mensaje. |
| Responsive/browser | NO VERIFICADO V1.1 | Se había abierto la página con navegador en el build previo (200 y DOM con secciones), sin inspección fiable de todas las resoluciones. No se completó CUA visual de 7 tamaños ni auditoría de consola/recursos después de migrar las imágenes locales. |
| Personalización | PASS de arquitectura; parcialmente centralizada | Brand, locale, moneda, zona, contacto, horarios, tema, redes y demo club/referidos centralizados en `business.ts`; catálogos en `catalog.ts`. Parte de titulares y navegación sigue definida en `site.tsx`. |
| Documentación | PASS | README, licencias de imágenes y este informe creados/actualizados. |

## Rendimiento e imágenes

Los originales se conservaron donde estaban y se añadieron variantes WebP. Portada WebP ~359 KB; fotos de barbería/galería ~23–75 KB; mockups producto ~10–17 KB. `next/image` mantiene `sizes`, `fill` y `priority` únicamente en hero. El último build antes de instalación fallida generó páginas estáticas. No se tomó un nuevo First Load JS medible con el build final después del cierre.

## Riesgos y limitaciones pendientes

1. Resolver el handle de archivo SWC en Windows (cerrar proceso de desarrollo/editor/antivirus que lo retenga o reiniciar) y correr `npm ci`, seguido de lint, typecheck, test, build y audit.
2. Confirmar test/lint bajo ESLint 9.39.5 en la instalación limpia. La suite/lint exitosos ocurrieron con los paquetes funcionales anteriores; después se alineó manifest+lock a ESLint 9 recomendado.
3. Hacer comprobación de navegador en 1920×1080, 1440×900, 1366×768, 768×1024, 390×844, 375×812 y 320×568; revisar overflow, imágenes, menú y consola. No abrir los enlaces de WhatsApp para evitar envío accidental.
4. Confirmar permisos/releases de fotos Unsplash antes de redistribuir el paquete como producto; los identificadores y restricciones se documentan en `IMAGE_ATTRIBUTIONS.md`.

## Veredicto

**GO CON CONDICIONES.** La compilación, tipado y pruebas unitarias ya quedaron comprobados y el lock auditado no tiene vulnerabilidades. El lockfile verifica consistencia con ESLint 9.39.5 y `npm ls --package-lock-only --depth=0` resulta limpio. Durante el último intento de reinstalación Windows bloqueó el binario SWC, por lo que no se debe usar la instalación local hasta ejecutar correctamente `npm ci` y repetir lint/tests/build desde instalación limpia; también falta el recorrido responsive. Fidelización y referidos siguen siendo demos visuales sin persistencia o recompensas reales.
