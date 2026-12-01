# Urban Barber Studio — Public Loyalty Marketing V1.3.2

## Objetivo

Hacer que Urban Loyalty Club funcione como una experiencia pública de conversión aspiracional, separada visualmente de la administración de sellos de V1.3.1. La tarjeta y su progreso son marketing de demostración: no representan ni modifican cuentas de clientes.

## Cambios

- Hero: mantiene “Reservar cita” y agrega “Unirme al Club” y “Ver mi tarjeta”. El primer CTA de reserva mantiene el recorrido al formulario de solicitud por WhatsApp; unirse abre el modal, y ver tarjeta navega a la pieza de membresía.
- Club público: tarjeta permanentemente visible, sin selector, nombre, ID, historial operativo ni controles de sellos/canje. La tarjeta conserva la estética de V1.2, medallones, progreso y revelación del corte gratuito.
- Progreso visual: avanza automáticamente, destaca hitos, revela la recompensa al alcanzar la meta, la sostiene brevemente y reinicia el recorrido. Esta animación vive en estado local del componente y no lee ni modifica `AdminDemoProvider` o la persistencia compartida de V1.3.1.
- Movimiento: detecta `prefers-reduced-motion`, mantiene una vista estática en esa preferencia y reacciona a cambios del ajuste mientras la página está abierta. El CSS también desactiva las animaciones relacionadas.
- Modal: aparece tras 1 segundo en la home y se recuerda en `sessionStorage` por pestaña/sesión. Incluye beneficios, CTA “Quiero unirme” que prepara una consulta a WhatsApp, “Ver beneficios”, “Ya soy miembro” como acceso a la tarjeta pública y “Ahora no”. El diálogo nativo modal admite Escape, cierre visible, clic fuera, foco contenido/restaurado y etiquetas accesibles. No pide datos personales, no registra, no autentica ni persiste inscripciones.
- La acción “Ver beneficios” cierra el modal y desplaza a la sección con scroll suave, excepto cuando el usuario solicita movimiento reducido. El enlace del hero enfoca visualmente la tarjeta.
- Responsive: ajustes para CTA, club y modal; el modal secundario usa fondo transparente en vez del fondo por defecto del navegador.

## Decisiones UX

El CTA “Ver mi tarjeta” lleva a la tarjeta editorial que ya está visible dentro de la sección. “Unirme al Club” no simula creación de cuenta: ofrece una consulta por WhatsApp y el modal aclara que el registro real requiere personalizar el negocio. El porcentaje/progreso se presenta como una demostración animada, no como recompensa disponible del administrador. El estado administrativo sigue intacto y no alimenta el ciclo público.

## Componentes y utilidades

- `src/components/site.tsx`: CTAs de hero, invitación temporizada y navegación/cierre del modal.
- `src/components/loyalty/urban-loyalty-club.tsx`: tarjeta permanente y animación aislada de marketing.
- `src/components/loyalty/club-entry-modal.tsx`: diálogo informativo accesible y vínculo a WhatsApp configurado.
- `src/lib/loyalty-marketing.ts`: funciones puras para avance cíclico y marca de bienvenida por sesión.
- `src/lib/loyalty-marketing.test.ts`: pruebas del ciclo, control de repetición del modal y almacenamiento bloqueado.
- `src/app/globals.css`: CTAs y estilos de club/modal, responsive y reduced motion.
- `README.md`: orientación sobre comportamiento comercial.

## Validaciones

| Comprobación | Resultado | Evidencia |
|---|---|---|
| ESLint | PASS | `npm run lint`, sin advertencias/errores |
| TypeScript | PASS | `npm run typecheck` |
| Vitest | PASS | 4 archivos, 24 pruebas aprobadas |
| Build | PASS | `npm run build`, ruta `/` y rutas `/admin/*` prerenderizadas |
| `npm audit` | PASS | 0 vulnerabilidades |
| `npm audit --omit=dev` | PASS | 0 vulnerabilidades |
| Modal | PASS | Apertura automática verificada; cierre con Escape; CTA abre modal; beneficios/copy visibles; no hay campos de registro dentro del diálogo |
| Club público | PASS | La tarjeta aparece sin hacer clic; tarjeta sin nombre/ID ni selector; hero “Ver mi tarjeta” apunta a ella |
| Resumen responsive | PASS | 360×800, 390×844, 430×932, 768×1024, 1024×768 y 1440×900: sin desbordamiento horizontal, CTA del hero sin solapamiento y tarjeta dentro del ancho disponible |
| Flujo administrativo | PASS | Rutas `/admin/*` incluidas en build; fuente de estado admin no fue modificada por V1.3.2 |
| Reduced motion | PARCIAL | Manejo de la preferencia implementado en JS/CSS y cubierto por inspección; no se pudo emular el ajuste del sistema en el navegador disponible |
| Git de solo lectura | NO VERIFICADO | En la comprobación anterior Git no detectó esta carpeta como work tree; no se realizaron operaciones Git de escritura |

Durante la revisión visual a 390 px, el botón secundario del modal apareció inicialmente con el fondo blanco por defecto del navegador. Se corrigió el estilo y se confirmó con una segunda captura que presenta borde oscuro y texto legible.

## Limitaciones

- No existe inscripción, login, gestión de membresías o acumulación pública real. El progreso que avanza solo es una secuencia visual ilustrativa.
- El CTA de unión prepara una consulta mediante el WhatsApp central del negocio; ningún mensaje se envía hasta que el visitante continúe en WhatsApp.
- `sessionStorage` evita reaperturas al navegar dentro de esa pestaña/sesión. En una pestaña nueva puede mostrarse una nueva invitación. Si el navegador bloquea almacenamiento, el modal puede reaparecer en una visita posterior.
- El ciclo automático no sincroniza con sellos, referidos o canjes administrados; esos flujos permanecen en el panel demo.

## Pasos para demostrar

1. Abrir la home y esperar alrededor de un segundo para ver la invitación. Cerrar con Escape o “Ahora no”.
2. Pulsar “Unirme al Club” en el hero para reabrir el modal.
3. Elegir “Ver beneficios” o “Ya soy miembro” para ir al club; “Ver mi tarjeta” del hero navega directamente a la tarjeta.
4. Observar que los sellos progresan, se muestra el corte gratuito de manera ilustrativa y luego el ciclo reinicia.
5. Abrir `/admin/loyalty` para enseñar el flujo administrativo separado; sus acreditaciones no cambian la tarjeta animada de marketing.

## Reutilización y siguientes pasos

Personaliza el mensaje, los beneficios, la recompensa y el número mediante la configuración tipada del negocio; las piezas visuales permanecen reutilizables. Antes de una implementación real, conectar la inscripción y el acceso a un backend seguro, y sustituir el progreso ficticio por el estado de cuenta autenticado. No presentar esta demo como sistema productivo.
