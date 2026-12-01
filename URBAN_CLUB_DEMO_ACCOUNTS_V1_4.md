# Urban Loyalty Club — cuentas demo V1.4

## Alcance

Esta versión añade una experiencia ilustrativa de membresía al proyecto Urban Barber Studio en `C:\Users\Guillermo Apumayta\Desktop\Barberias`. Todo ocurre dentro del navegador: no hay backend, autenticación, envío automático de mensajes, pagos ni recompensas válidas.

## Rutas

- `/club/registro`: formulario de alias, correo ficticio y teléfono ficticio opcionales, y código de referido opcional.
- `/club/acceso`: selección de perfiles demo precargados o creados localmente; no solicita contraseñas.
- `/club`: tarjeta, progreso, historial, recompensa, datos del perfil y código personal demo.
- `/admin`: gestión demostrativa existente de clientes, fidelización, referidos y canjes.

Las páginas del club tienen `noindex`. La página pública conserva su tarjeta promocional animada, siempre anónima y separada de los saldos del perfil. La sección pública de referidos describe la mecánica, sin revelar un código personal.

## Arquitectura y modelos

`DemoMember` en `src/types/admin/index.ts` asocia un ID de miembro local con un cliente, alias, datos opcionales ficticios, código demo individual, referidor opcional y fecha. `AdminDemoData` agrega `members` y `activeMemberId`; la cuenta de sellos sigue en `loyaltyAccounts`, con historial en `loyaltyTransactions` y recompensas en `rewards`. Los códigos tienen formato `URB-DEMO-XXXXX` y no conceden beneficios fuera de la simulación.

La validación y creación de perfiles vive en `src/lib/admin/members.ts`. Las reglas de operación de sellos y referidos reutilizan `src/lib/admin/operations.ts`; no se crea un contador paralelo. La vinculación administrativa verifica servicio terminado, pagado, del referido y, para perfiles de miembro, que sea su primer servicio pagado. La aprobación reutiliza la operación idempotente existente de bono.

## Estado local

`src/lib/admin/demo-store.ts` maneja el esquema V3 en `localStorage` bajo `urban-barber-demo-state-v3`. Si solo existe V2, migra los datos base y genera perfiles demo compatibles. JSON corrupto, estructuras inválidas, cuentas de sellos imposibles e IDs activos ausentes se recuperan con la semilla demo. El proveedor sigue sincronizando cambios entre pestañas del mismo origen. No hay sincronización entre dispositivos; cualquier usuario del navegador puede editar este estado.

Cuando el almacenamiento está bloqueado, el formulario no presenta el registro como guardado: ofrece ir a perfiles ficticios precargados. La selección puede continuar en memoria para la visita actual, con aviso de que no persistirá.

## Flujo de presentación comercial

1. Desde la web pública, elegir **Unirme al Club**.
2. Crear un alias ficticio (opcionalmente usar un código mostrado en un perfil demo) y pulsar **Crear membresía demo**.
3. Mostrar `/club`: tarjeta en cero sellos, código individual, progreso e historial.
4. Compartir el código de prueba. La nueva membresía que lo use registra un referido pendiente sin bono.
5. En `/admin`, registrar para el referido un servicio completado y pagado; abrir el referido, asociar el primer servicio elegible y aprobarlo.
6. Volver a la tarjeta del miembro que invitó para mostrar el sello de bono. Para llegar a diez sellos y emitir una recompensa, acreditar servicios válidos desde el panel; el canje también se limita al panel.

El WhatsApp de invitación abre el enlace con un mensaje editable y el código ficticio, sin nombre, correo ni teléfono. No se envía nada hasta que el usuario confirma manualmente en WhatsApp.

## Funcionalidades demostrativas y límites

- Los perfiles seed son ficticios y seleccionables en `/club/acceso`.
- Sellos, recompensas y referidos solo cambian por acciones de demostración en el panel.
- La tarjeta pública automática es marketing y nunca modifica la tarjeta personal.
- Referidos nuevos quedan pendientes; no acreditan sello al registrarse.
- No se implementan registro real, login, contraseñas, correos, base de datos, APIs, pagos ni validación real de fraude.
- No usar datos personales auténticos. `localStorage` no es seguridad ni una fuente de verdad.
- Los datos V2 preservados pueden contener información ingresada en ese navegador; revisar que todo siga siendo ficticio antes de mostrar la demo.

## Pruebas

`src/lib/admin/members.test.ts` cubre validación, creación con cero sellos, código y referido pendiente, selección de perfiles, vinculación del primer servicio pagado, aprobación idempotente y canje. `src/lib/admin/utils.test.ts` conserva las pruebas de finanzas, operaciones del panel y almacenamiento versionado. Ejecutar `npm test`, `npm run lint`, `npm run typecheck` y `npm run build`.

## Diferencia frente a producto productivo

Una versión real necesita backend con identidad verificada, controles de acceso, integridad transaccional, auditoría y protección contra autorreferidos/duplicados/manipulación. La tarjeta, códigos, sellos y recompensas de V1.4 son visualizaciones locales modificables, no beneficios reales.
