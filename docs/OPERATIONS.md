# Manual de uso y operación

## Consultar el Observatorio

Abre el sitio enlazado desde el [informe de migración](../GITHUB_MIGRATION_REPORT.md). En **Inicio**, el tablón **Novedades** muestra la última semana consultada y los huecos detectados. En **Catálogo**, busca por nombre o referencia BOE y abre la ficha. Ahí constan las fechas, el alcance, la situación anterior y la posterior, y las fuentes de las votaciones cuando se han cotejado. **Metodología** describe la cobertura y cómo se determina un impacto. Un intervalo consultado o una disposición candidata requieren revisión para convertirse en una ficha.

## Continuar el proyecto

Clona el [repositorio del proyecto](https://github.com/ivirocker/observatorio-de-derechos) con una cuenta autorizada. Usa `git clone https://github.com/ivirocker/observatorio-de-derechos.git`, abre la carpeta y sigue [AGENTS.md](../AGENTS.md). Con Node 24, Git y Python 3, ejecuta las [comprobaciones de instalación](../README.md#ejecutar-la-aplicación-en-windows). Para cambios, parte de `main` actualizado con `git pull --ff-only`, trabaja en una rama y usa una solicitud de incorporación con pruebas. Los cambios en el catálogo, el workflow y la configuración requieren revisión de sus efectos antes de integrar.

La aplicación en servicio se construye en Actions. La copia de trabajo y la vista previa de Vite sirven para desarrollar y verificar por separado.

## Activar el entorno autorizado

1. Verifica la visibilidad aprobada y la elegibilidad según la [política de costes](COST_POLICY.md). Para el recorrido gratuito público, habilita Actions y selecciona **GitHub Actions** como origen en **Settings → Pages**.
2. Revisa que el entorno `github-pages` admita despliegues desde `main` y que las reglas de rama permitan al workflow guardar los datos validados mediante `GITHUB_TOKEN`. Comprueba esos permisos en una ejecución real. Define la variable de repositorio `OBSERVATORIO_PAGES_ENABLED=true` después de la autorización.
3. En **Actions → Actualizar y publicar Observatorio → Run workflow**, selecciona `main` y `update`. Revisa el resumen, el commit de datos cuando aparezca, el resultado de las pruebas, el despliegue y la comprobación de la revisión por HTTPS. Confirma la URL sin iniciar sesión y abre una ficha desde móvil y escritorio.
4. Si se autoriza Workers AI, sigue el [procedimiento](WORKERS_AI.md). Añade los dos secretos en **Settings → Secrets and variables → Actions**. Define `OBSERVATORIO_AI_ENABLED=true` únicamente tras configurar una cuenta dedicada en Workers Free. Verifica el primer lote y contrasta el consumo observado. Los secretos se entregan exclusivamente al paso de inferencia.
5. Observa la primera ejecución del calendario. La operación habitual queda programada los lunes a las 07:23 en Europe/Madrid. GitHub puede retrasar o desactivar una programación en un repositorio público tras 60 días sin actividad. [Eventos programados de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## Recuperar una publicación

- Si falla adquisición o validación, consulta la ejecución en **Actions**. El próximo `update` reintenta desde el último intervalo guardado. Para el Congreso sigue el [procedimiento de evidencia parlamentaria](SOURCES.md#congreso-de-los-diputados) cuando persista un fallo de acceso.
- Si falló Pages después de guardar un commit, ejecuta `deploy` en `main`. El workflow recompila la última revisión y coteja el identificador publicado mediante HTTPS.
- Para restaurar temporalmente una publicación anterior, localiza en Actions el SHA completo de un despliegue correcto y ejecuta `rollback` con ese SHA. El workflow valida que pertenezca al historial de `main`. La siguiente publicación ordinaria vuelve a usar `main`. Para una recuperación duradera, incorpora a `main` una corrección o una reversión revisada, conservando el historial.
- Configura las notificaciones personales de GitHub para fallos de Actions y comprueba su recepción. La interfaz de Actions conserva estados, enlaces, mensajes de error y resúmenes de ejecución. [Notificaciones de workflows](https://docs.github.com/en/actions/how-tos/monitor-workflows/notifications-for-workflow-runs)
