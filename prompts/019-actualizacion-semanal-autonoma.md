Implementa el sistema autónomo de actualización semanal de Observatorio de Derechos mediante GitHub Actions.

Las actualizaciones deben funcionar sin Codex, ChatGPT Plus ni un ordenador personal encendido.

Configura:

- Ejecución programada semanal.
- Ejecución manual mediante workflow_dispatch.
- Consulta incremental de fuentes oficiales.
- Detección de cambios.
- Descarga de documentos relevantes.
- Comparación de versiones.
- Análisis mediante Cloudflare Workers AI dentro de su cuota gratuita.
- Validación de esquemas y evidencias.
- Deduplicación.
- Actualización de datos JSON.
- Conservación del histórico.
- Generación de novedades semanales.
- Registro de ejecución.
- Compilación y despliegue.

Establece una separación clara entre datos verificados y elementos pendientes de revisión.

No publiques conclusiones ambiguas como hechos confirmados.

Implementa controles de seguridad, permisos mínimos, concurrencia, límites de ejecución y prevención de bucles de workflows.

Si falla una fuente, la IA o una validación:

- Conserva la última versión válida.
- Registra el problema.
- No elimines información histórica.
- Marca los elementos pendientes.
- Permite reanudar el procesamiento posteriormente.

Añade un indicador público de última actualización correcta y avisos cuando los datos estén desactualizados.

No superes deliberadamente los límites gratuitos.

Comprueba las condiciones actuales de GitHub Actions y Cloudflare Workers AI.

Realiza una ejecución de prueba cuando dispongas de autorización y credenciales.

Documenta cómo supervisar y recuperar el sistema.

Actualiza la memoria persistente.
