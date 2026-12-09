# Manual de administración

Consulta [PROJECT_STATE.json](PROJECT_STATE.json) para el corte observado y contrasta main y `observatorio-release.json`; el [informe de entrega](../INFORME_FINAL.md) conserva la evidencia histórica. Para usar la aplicación visita el [manual de usuario](USER_GUIDE.md). Para continuar el desarrollo desde otro equipo sigue el [README](../README.md) y la [guía de mantenimiento](MAINTENANCE.md).

## Comprobar el artefacto de publicación

Ejecuta `npm.cmd run deploy:prepare` y `npm.cmd run preview:pages`. La compilación de producción en `dist/` usa `/observatorio-de-derechos/`. El validador comprueba el inventario, el catálogo público, patrones de credenciales, tamaños, recursos, URL canónica y enlaces de recuperación. `npm.cmd run test:e2e` prueba esa misma ruta con Chromium.

Las fichas y los filtros se comparten por fragmento de URL. El navegador recarga ese enlace en la portada de Pages. Una ruta HTTP inexistente usa la página `404.html`, que enlaza al inicio y al catálogo sin JavaScript. El sitemap enumera la única URL HTTP de la aplicación.

## Activar el entorno autorizado

Los pasos siguientes son de preparación inicial o recuperación, no órdenes vigentes. No repetir preview/update/backfill ni publicar por consultar este manual. Los comandos que adquieren fuentes o despliegan necesitan autorización correspondiente; para publicación ya acreditada, reutiliza evidencia del workflow exacto.

1. Con autorización, compara la rama remota y la revisión que se va a publicar. Audita la visibilidad y el historial antes de cambiar el repositorio a público. Verifica los presupuestos y límites de la cuenta según la [política de costes](COST_POLICY.md). El proyecto prevé Pages con repositorio público bajo GitHub Free.
2. Habilita GitHub Actions y, en **Settings → Pages**, elige **GitHub Actions** como origen. Asegúrate de que `main` sea la rama predeterminada. Restringe a `main` el entorno `github-pages` y coteja que las reglas de rama permitan al workflow guardar el commit validado con `GITHUB_TOKEN`. Comprueba sin autorizar reglas de gasto facturable. [Configurar el origen de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Comprueba en **Billing and licensing → Budgets and alerts** que Actions no pueda generar gasto adicional. Sin método de pago, GitHub bloquea el sobreconsumo. Si existe un método de pago, comprueba un presupuesto de 0 USD para Actions con alcance en este repositorio y bloqueo de gasto adicional. Confirma la cuota de artefactos disponible. [Presupuestos de GitHub](https://docs.github.com/en/billing/how-tos/set-up-budgets)
4. Configura `OBSERVATORIO_PAGES_ENABLED=true` en las variables del repositorio. Antes de activar la integración opcional de IA, verifica en una cuenta autorizada el modo Workers Free. Deja `OBSERVATORIO_AI_ENABLED` sin activar durante la primera prueba del sitio. El enlace real de contacto requiere un buzón público autorizado.
5. Ejecuta `preview` si quieres acreditar el flujo de solo lectura y `deploy` para publicar la revisión validada. Tras confirmar HTTPS, ejecuta `update`. Obtén las pruebas de la primera ejecución del calendario y de una recuperación. [Actualización manual](UPDATE_PIPELINE.md#actualización-manual) · [Guía de recuperación](RECOVERY.md)

| Configuración | Uso |
| --- | --- |
| `OBSERVATORIO_PAGES_ENABLED` | Variable del repositorio que permite desplegar desde `main` público. |
| `OBSERVATORIO_CORRECTIONS_EMAIL` | Variable del repositorio con el buzón editorial autorizado. Se incorpora al cliente como dirección pública. [Aceptar el canal](ADVANCED_FEATURES.md#avisos-de-errores) |
| `OBSERVATORIO_AI_ENABLED` y `CLOUDFLARE_AI_DAILY_NEURONS` | Variables del repositorio para activar IA y reducir su tope interno. [Presupuesto y comprobación del proveedor](WORKERS_AI.md#modelo-y-coste) |
| `OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY` | Variable con la clave pública RSA de la custodia editorial. Configúrala antes de habilitar IA. [Archivo y recuperación](WORKERS_AI.md#archivo-editorial-cifrado) |
| `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN` | Secretos de repositorio que consume exclusivamente el paso de inferencia del trabajo `prepare`. Configúralos solo para la cuenta y el token autorizados. [Guía de Workers AI](WORKERS_AI.md) · [Secretos de Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) |

## Verificar la primera ejecución alojada

Una actualización documental sin cambio de código o datos puede no desplegar. Distingue main observado de la revisión HTTPS: no exijas su igualdad tras un commit solo documental.

Comprueba **Settings → Pages** para obtener la URL efectiva. Abre esa URL desde una sesión sin autenticación, pulsa un enlace de ficha y recárgalo en escritorio y móvil. Verifica protocolo HTTPS y redirección desde HTTP. Sobre la revisión publicada puedes repetir las pruebas focalizadas en PowerShell.

```powershell
$env:PLAYWRIGHT_PUBLIC_URL = 'https://ivirocker.github.io/observatorio-de-derechos/'
npx.cmd playwright test tests/e2e/publication.spec.ts
Remove-Item Env:PLAYWRIGHT_PUBLIC_URL
```

En **Actions**, coteja el intervalo, las fuentes pendientes, las pruebas y el estado de IA en el resumen de `update`. Si hubo cambios, compara el mismo SHA en `persist`, `deploy` y `observatorio-release.json`. Comprueba el indicador de frescura y los JSON desde la sesión anónima. Registra el ensayo manual, la recuperación y el primer evento programado en el [informe de migración](../GITHUB_MIGRATION_REPORT.md). Continúa con el [ensayo de instalación real](PWA.md#verificación-y-mantenimiento) y las comprobaciones del [informe final](../INFORME_FINAL.md#acciones-manuales-pendientes).

## Ampliación F11

Ensaya los lotes con `npm.cmd run history:parliament -- 12` y `npm.cmd run history:boe-review -- 8`. En GitHub, selecciona **backfill** en el workflow de publicación. Contrasta las cifras con el commit persistido, la revisión de Pages y la validación del nuevo manifiesto parlamentario. El lote histórico consulta el estado de Workers AI e intenta preparar comparaciones oficiales del BOE; solo ejecuta inferencia cuando se cumplen las puertas gratuitas y editoriales.
