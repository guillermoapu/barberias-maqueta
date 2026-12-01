# Urban Barber Studio — Validación V1.3.1

## Objetivo y alcance

Esta entrega conecta el panel demostrativo y la tarjeta pública mediante un estado local compartido, incorpora flujos administrativos de sellos, referidos y canjes, y calcula estadísticas financieras desde transacciones ficticias. Se conservan el diseño general aprobado, los catálogos y precios públicos, la navegación y WhatsApp. No se agregó autenticación, backend, pagos reales ni datos personales reales.

## Cambios principales

- `/admin/analytics`: filtros de 7/30/90 días, ingresos totales, desglose servicios/productos, ticket promedio, tendencias respaldadas por datos, gráfico de evolución, servicios con mayor ingreso, actividad y movimientos financieros. Solo las operaciones pagadas y de importe positivo cuentan como ingreso; se excluyen citas no pagadas, cancelaciones, anulaciones y recompensas gratuitas.
- `/admin/loyalty`: selector y estado de clientes, registro de servicio completado/pagado con confirmación, bloqueo de duplicados, historial y confirmación administrativa de canje.
- `/admin/referrals`: aprobación condicionada a un primer servicio elegible pagado, rechazo con motivo, protección ante autorreferidos, duplicados y clientes ya referidos.
- Web pública: selector de perfiles ficticios y botón **VER MI TARJETA** de solo lectura; los controles públicos de incremento, canje y reinicio fueron retirados. Se mantiene el estado visual premium y las animaciones ligadas a cambios válidos.
- Estado: proveedor global, persistencia local versionada `urban-barber-demo-state-v2`, validación básica del esquema, fallback para JSON corrupto/almacenamiento bloqueado y evento `storage` para otras pestañas. El esquema anterior V1.2 no se importa como acreditación administrativa: se inicia el dataset semilla V1.3.1.
- Seguridad de dependencias: `npm audit fix` no-forzado actualizó la dependencia vulnerable dentro de rangos compatibles y sincronizó el lockfile.

## Reglas de dominio

- Un servicio concede un sello solo cuando está completado y el pago está confirmado. Un servicio completado sin pago puede confirmarse después; el sello se concede una vez y la fecha de pago queda registrada. Citas pendientes o canceladas no acreditan.
- Un servicio elegible por referido debe estar completado, pagado y asociado al cliente referido. El bono se concede una vez a quien refiere; rechazos y autorreferidos no lo conceden.
- Al alcanzar el máximo configurado se emite una recompensa disponible. Solo el administrador de demostración puede canjearla; el canje conserva su historial, reinicia el ciclo y añade una transacción de importe cero.
- Ventas de productos se registran aparte y solo ingresan a estadísticas cuando se marcan pagadas. Los importes históricos se guardan en la transacción.

## Modelo y persistencia

Los tipos en `src/types/admin/index.ts` separan servicios, pagos, sellos, referidos, recompensas y movimientos de ingreso. Las operaciones de dominio se centralizan en `src/lib/admin/operations.ts`, la semilla coherente en `src/data/admin/seed.ts` y la lectura/escritura/recuperación en `src/lib/admin/demo-store.ts`.

**Los cambios se comparten únicamente dentro del mismo origen y perfil del navegador. No existe sincronización real entre dispositivos o usuarios.** `localStorage` no es una barrera de seguridad; los perfiles solo permiten recorrer la demostración, no autentican a nadie. Reiniciar datos restaura la semilla demostrativa.

## Escenario de demostración

1. Abrir `/admin/loyalty`, seleccionar un cliente y registrar un servicio completado; marcar pago recibido y confirmar.
2. Abrir la web pública en otra pestaña del mismo navegador, elegir el mismo perfil y pulsar **VER MI TARJETA** para consultar el progreso actualizado.
3. Validar un referido con una operación de servicio pagada asociada al referido; comprobar el sello en la tarjeta de quien invita.
4. Completar diez sellos de demostración para habilitar el ticket; regresar al panel y validar el canje una vez.
5. Abrir `/admin/analytics`, cambiar entre 7, 30 y 90 días y revisar ingresos, productos y operaciones.

No se envían mensajes reales ni se procesan pagos durante este flujo.

## Archivos cambiados

- `src/types/admin/index.ts`
- `src/data/admin/seed.ts`
- `src/lib/admin/demo-store.ts`
- `src/lib/admin/operations.ts`
- `src/lib/admin/utils.test.ts`
- `src/app/layout.tsx`, `src/app/admin/layout.tsx`
- `src/components/admin/resource-manager.tsx`, `src/components/admin/chart.tsx`
- `src/components/loyalty/urban-loyalty-club.tsx`
- `src/app/admin/admin.css`, `src/app/globals.css`
- `package-lock.json` (actualización de `cross-spawn`)
- `README.md`
- `ADMIN_LOYALTY_FINANCE_V1_3_1.md` (nuevo)

## Validaciones ejecutadas

| Validación | Resultado | Evidencia |
|---|---|---|
| ESLint | PASS | `npm run lint`, sin errores ni advertencias |
| TypeScript | PASS | `npm run typecheck` |
| Vitest | PASS | 3 archivos, 21 pruebas aprobadas, incluyendo confirmar pago tardío una sola vez |
| Build | PASS | `npm run build`, rutas públicas y `/admin/*` generadas estáticamente |
| Auditoría completa | PASS | `npm audit` luego de actualización no-forzada: 0 vulnerabilidades |
| Auditoría de producción | PASS | `npm audit --omit=dev`: 0 vulnerabilidades |
| Navegador | PARCIAL | `/admin`, `/admin/analytics`, `/admin/loyalty` y `/` renderizaron; el filtro de 30 días actualizó cifras; un corte pagado actualizó el contador de 8 a 9 en el panel y tarjeta pública abierta en otra pestaña del mismo origen. Se restauró luego la semilla. Enlaces WhatsApp inspeccionados sin abrirlos. |
| Responsive por viewport | NO VERIFICADO | El control de viewport no está disponible en la API CUA de esta sesión; no se afirma revisión visual completa a 360–1440 px. |
| Git de solo lectura | NO VERIFICADO | `git status`/`git diff` responden “not a work tree”; no se ejecutaron comandos Git de escritura ni se modificó `.git`. |

La primera ejecución de build/tests sin elevación no pudo escribir archivos temporales en la carpeta oficial; ambas validaciones se repitieron después con acceso autorizado y finalizaron correctamente. La auditoría inicial falló por DNS restringido; la consulta posterior autorizada sí completó y permitió corregir la vulnerabilidad crítica transitiva `cross-spawn@7.0.6` (solo desarrollo, vía ESLint; GHSA-ghv9-86vm-4v8m) a una versión corregida compatible.

## Limitaciones y pendientes

- No existe autenticación, autorización productiva, API, base de datos, sincronización multiusuario ni persistencia entre dispositivos.
- Finanzas, pagos, visitas, sellos, referidos, clientes y recompensas son datos de demostración; los controles administrativos no deben usarse para operar un negocio real.
- No se hizo una auditoría visual de todos los viewports ni una prueba automatizada cross-browser. La sincronización de un sello entre pestañas se comprobó manualmente; los flujos completos de aprobación de referido y canje no se recorrieron manualmente en navegador.
- El repositorio no fue detectado como work tree por Git en esta ubicación; el propietario debe revisar/gestionar Git desde su configuración habitual.
