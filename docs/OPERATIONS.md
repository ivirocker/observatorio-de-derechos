# Manual de uso y operación

## Consultar el Observatorio

Abre el sitio enlazado desde el [informe de migración](../GITHUB_MIGRATION_REPORT.md). En **Inicio** y **Novedades semanales** se muestra la fecha del último lote continuo válido del BOE. Aparece un aviso si han pasado más de diez días desde el último día cubierto. El tablón conserva los lotes anteriores, sus fuentes, las muestras pendientes y los resultados de reintento. **Metodología** describe la cobertura y cómo se determina un impacto. Un intervalo consultado o una disposición candidata requieren revisión para convertirse en una ficha.

## Continuar el proyecto

Clona el [repositorio del proyecto](https://github.com/ivirocker/observatorio-de-derechos) con una cuenta autorizada. Usa `git clone https://github.com/ivirocker/observatorio-de-derechos.git`, abre la carpeta y sigue [AGENTS.md](../AGENTS.md). Con Node 24, Git y Python 3, ejecuta las [comprobaciones de instalación](../README.md#ejecutar-la-aplicación-en-windows). Para cambios, parte de `main` actualizado con `git pull --ff-only`, trabaja en una rama y usa una solicitud de incorporación con pruebas. Los cambios en el catálogo, el workflow y la configuración requieren revisión de sus efectos antes de integrar.

La aplicación en servicio se construye en Actions. La copia de trabajo y la vista previa de Vite sirven para desarrollar y verificar por separado.

La [guía de la PWA](PWA.md) explica cómo instalar la app en Android y Windows, consultar la copia sin conexión y aceptar nuevas versiones.

## Comprobar el artefacto de publicación

Ejecuta `npm.cmd run deploy:prepare` y `npm.cmd run preview:pages`. La compilación de producción en `dist/` usa `/observatorio-de-derechos/`. La validación comprueba el inventario de archivos, el catálogo público, patrones de credenciales, el tamaño, los recursos, la URL canónica y los enlaces de recuperación. `npm.cmd run test:e2e` prueba esa misma ruta con Chromium.

Las fichas y los filtros usan enlaces como `#/cambios/reforma-articulo-49-2024`. El navegador puede recargarlos en la misma portada de Pages. Una ruta HTTP inexistente usa la página `404.html`, que enlaza al inicio y al catálogo incluso con JavaScript desactivado. El sitemap enumera la única URL HTTP de la aplicación. La visibilidad individual de fichas en buscadores requeriría publicar páginas con rutas HTML propias.

## Activar el entorno autorizado

1. Verifica la visibilidad aprobada y la elegibilidad según la [política de costes](COST_POLICY.md). `preview` permite ensayar en un repositorio privado tras autorizar el uso de Actions y comprobar su presupuesto. El ensayo consulta fuentes, valida, compila y ejecuta las pruebas con permisos de lectura. Carece de acceso a Workers AI y de trabajos de escritura y publicación. Para el recorrido gratuito de producción, autoriza la visibilidad pública, habilita Actions y selecciona **GitHub Actions** como origen en **Settings → Pages**.
2. Revisa que el entorno `github-pages` admita despliegues desde `main` y que las reglas de rama permitan al workflow guardar los datos validados mediante `GITHUB_TOKEN`. Comprueba esos permisos en una ejecución real. Define la variable de repositorio `OBSERVATORIO_PAGES_ENABLED=true` después de la autorización.
3. En **Actions → Actualizar y publicar Observatorio → Run workflow**, selecciona `main` y `deploy` para la primera publicación. Comprueba en **Settings → Pages** la URL y la configuración de HTTPS. El workflow valida la revisión publicada, el redireccionamiento desde HTTP, la página 404 y los recursos. Para verificar también la actualización semanal, ejecuta `update` una vez comprobada la primera publicación.
4. Si se autoriza Workers AI, sigue el [procedimiento](WORKERS_AI.md). Añade `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN` en **Settings → Secrets and variables → Actions**. Define `OBSERVATORIO_AI_ENABLED=true` únicamente tras configurar una cuenta dedicada en Workers Free. Verifica el primer lote con comparaciones disponibles y contrasta el consumo observado. Los secretos se entregan exclusivamente al paso de inferencia.
5. Observa la primera ejecución del calendario. La operación habitual queda programada los lunes a las 07:23 en Europe/Madrid. GitHub puede retrasar o desactivar una programación en un repositorio público tras 60 días sin actividad. [Eventos programados de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## Recuperar una publicación

- Si falla adquisición o validación, consulta la ejecución en **Actions**. El próximo `update` reintenta desde el último intervalo guardado. Las muestras incompletas se rotan por turno y el registro conserva el resultado del reintento. Para el Congreso sigue el [procedimiento de evidencia parlamentaria](SOURCES.md#congreso-de-los-diputados) cuando persista un fallo de acceso o no aparezcan datos del intervalo en el catálogo consultado.
- Si `persist` falla porque `main` avanzó o su protección rechaza el token, comprueba los permisos y ejecuta `update` desde el `main` actual. El push exige avance rápido y el despliegue depende de él. Si el fallo afecta a la transferencia, comprueba el SHA, el padre y los archivos permitidos en el registro del trabajo.
- Si falló Pages después de guardar un commit, ejecuta `deploy` en `main`. El workflow recompila la última revisión y coteja el identificador publicado mediante HTTPS.
- Para restaurar temporalmente una publicación anterior, localiza en Actions el SHA completo de un despliegue correcto y ejecuta `rollback` con ese SHA. El workflow valida que pertenezca al historial de `main` y que produzca la página de error y el sitemap requeridos. Para una recuperación duradera, incorpora a `main` una corrección o una reversión revisada que conserve el historial.
- Configura las notificaciones personales de GitHub para fallos de Actions y comprueba su recepción. La interfaz de Actions conserva estados, enlaces, mensajes de error y resúmenes de ejecución. [Notificaciones de workflows](https://docs.github.com/en/actions/how-tos/monitor-workflows/notifications-for-workflow-runs)

## Verificar la primera ejecución alojada

Comprueba el sitio público sin sesión iniciada y abre una ficha en escritorio y móvil. Puedes repetir el recorrido en Chromium con resoluciones de escritorio y móvil después de confirmar la URL del despliegue.

```powershell
$env:PLAYWRIGHT_PUBLIC_URL = 'https://ivirocker.github.io/observatorio-de-derechos/'
npx.cmd playwright test tests/e2e/publication.spec.ts
Remove-Item Env:PLAYWRIGHT_PUBLIC_URL
```

En el resumen de `update` confirma el intervalo, las fuentes pendientes, los tests y el estado de IA. Si hay un cambio, coteja el mismo SHA en `persist`, en `deploy` y en `observatorio-release.json` de la web. Comprueba el indicador de frescura y carga los JSON desde una sesión sin autenticación. Guarda los enlaces del ensayo manual y de la primera ejecución programada en el [informe de migración](../GITHUB_MIGRATION_REPORT.md).
