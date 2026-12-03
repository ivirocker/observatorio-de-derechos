# Informe de migración a GitHub

**Fecha de revisión:** 3 de diciembre de 2026, Europe/Madrid.

| Comprobación | Estado verificable |
| --- | --- |
| Repositorio | [ivirocker/observatorio-de-derechos](https://github.com/ivirocker/observatorio-de-derechos), privado, con `main` remoto en `6c58049` en la comprobación previa a la publicación. El primer envío y el clon independiente se comprobaron en [f6511e7](https://github.com/ivirocker/observatorio-de-derechos/commit/f6511e72477b845c852889931e4dce59bf4af4c9). |
| URL pública y despliegue | Pendientes de autorización. El destino previsto es `https://ivirocker.github.io/observatorio-de-derechos/`. La URL real se registra tras comprobar la respuesta de Pages, el redireccionamiento HTTPS y la revisión publicada. |
| Automatización | Programación, lanzamiento manual, reanudación y despliegue preparados en el [workflow](.github/workflows/deploy-pages.yml). La consulta de solo lectura del 3 de diciembre de 2026 confirmó que Actions está deshabilitado, el remoto sigue privado y Pages permanece sin configurar. |
| Última ejecución correcta en GitHub | La API devolvió cero ejecuciones del workflow. El ensayo `preview`, el guardado y despliegue de `update`, la primera ejecución programada y la comprobación de Workers AI siguen pendientes. |
| Último ensayo local con fuentes | 3 de diciembre de 2026. BOE del 26 de noviembre al 2 de diciembre, seis ediciones, un día sin edición acreditado y 66 candidatos por título. Una repetición con el índice actualizado no volvió a generar el lote. El Senado respondió y el Congreso devolvió HTTP 403. En una consulta adicional, el BOE devolvió las dos redacciones oficiales del artículo 156 del Código Penal mediante un localizador concreto. |
| Ensayo local de recuperación | 3 de diciembre de 2026 a las 11:18 de Madrid. En una copia aislada se recuperaron seis ediciones, cuatro originales y cinco referencias de expedientes del Senado para el intervalo hasta el 2 de diciembre. El Congreso quedó pendiente y el lote carecía de nuevas comparaciones para IA. Se conservaron el corte jurídico `2026-12-03.2` y el índice original. |
| Ensayo previo desde GitHub | Un clon nuevo desde GitHub instaló con `npm ci` en una caché vacía y descargó Chromium. Pasaron 78 pruebas de Vitest, 11 recorridos de Playwright, memoria, lint, tipos estrictos, validación del catálogo y compilación para Pages en Windows. Los workflows pasaron actionlint 1.7.12. |
| Ensayo histórico del artefacto | Pasaron 97 pruebas de Vitest y 32 de Playwright en Windows. El artefacto de 5.895.085 bytes respondió bajo `/observatorio-de-derechos/`. Se verificaron enlaces directos y recargas en escritorio y móvil emulado, fuentes y datos locales, favicon, sitemap y 404 sin JavaScript. Dos marcadores sintéticos quedaron fuera del artefacto. |
| Coste previsto | 0 €/mes con Pages y runners estándar en repositorio público, y Workers Free cuando se autorice. La disponibilidad de cuota se comprueba por cuenta antes de usar servicios de ejecución en el repositorio privado. |

El uso previsto es un sitio informativo con archivos estáticos y consulta de fuentes públicas. Encaja en Pages para repositorios públicos bajo GitHub Free. La aplicación distribuye un catálogo de lectura, publica el historial editorial y prepara los avisos localmente. Se aplican los límites de tamaño y tráfico de Pages. [Qué es GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Límites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Auditoría de independencia

| Área | Resultado |
| --- | --- |
| Código y entorno | Git conserva código, lockfile, configuración de Vite, TypeScript y Playwright, pruebas, automatización, memoria, prompts y skills. Actions define Ubuntu y Node 24, instala con `npm ci` y descarga su Chromium de pruebas. |
| Datos históricos | Los [cortes JSON](public/data/releases/) conservan los datos jurídicos publicados, correcciones e indicadores. El [inventario depurado](data/history/) conserva 2.528 días de adquisición, 171.044 referencias BOE-A contabilizadas y 13.202 candidatas para retomar la revisión. Los títulos o descargas con potenciales datos personales permanecen en la fuente original o en materiales de consulta excluidos del repositorio. |
| Rutas, archivos y servicios | El artefacto se construye con rutas relativas, prefijo de Pages y navegación por fragmentos. Vite y Playwright usan loopback para desarrollo y pruebas. El sitio distribuido requiere únicamente archivos estáticos. La caché Node, los navegadores instalados, los informes temporales, la caché BOE y los espacios de trabajo fuera de Git se regeneran según la tarea. |
| Tareas y procesos de Windows | Los puntos de entrada de ejecución y el calendario están versionados. La inspección local no encontró tareas registradas con el nombre o la ruta del proyecto. Ningún workflow invoca el equipo, una IP privada, un túnel o un proceso de Windows. |
| Variables y credenciales | [.env.example](.env.example) lista la configuración local. El [manual](docs/OPERATIONS.md) documenta las variables de GitHub y los nombres de los secretos. GitHub suministra su token de ejecución. Se revisó el historial por rutas y formatos reconocidos de secretos. GitHub CLI pudo clonar el remoto privado. El conector de ChatGPT devolvió 404 y requiere conceder acceso a este repositorio si se mantiene privado y se desea usar ese conector. |
| PWA | La [PWA](docs/PWA.md) se verifica sobre la compilación de Pages local. Incluye instalación, recursos versionados y consulta del catálogo sin red con caducidad de siete días. Se comprobó la instalación en Chrome para Windows y la apertura en ventana autónoma sin red. El ensayo en Android físico y la validación por HTTPS siguen pendientes. |

## Servicios y límites gratuitos

- **GitHub.** La cuenta aloja código e historial. En un repositorio público los runners estándar alojados son gratuitos. Pages admite hasta 1 GB publicado, un límite flexible de 100 GB al mes y diez minutos por despliegue. Consulta los supuestos de carga y almacenamiento en la [política de costes](docs/COST_POLICY.md). [Coste de Actions](https://docs.github.com/en/actions/concepts/billing-and-usage) · [Límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- **Fuentes legislativas y parlamentarias.** La consulta usa datos oficiales abiertos de AEBOE, Congreso y Senado con límites de solicitudes en el cliente, reintentos y trazabilidad. npm y la distribución de Playwright son dependencias de compilación y pruebas. [Registro técnico de fuentes](docs/SOURCES.md)
- **Cloudflare Workers AI.** Integración opcional pendiente de conexión de cuenta. El plan Free incluye 10.000 neuronas diarias y el código aplica un máximo interno de 4.000. Consulta suscripción antes de inferir y detiene llamadas ante cuota, error o elegibilidad desconocida. [Configuración y comprobación](docs/WORKERS_AI.md) · [Cuota oficial](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Pendientes de aceptación

1. Autorizar la visibilidad pública de este repositorio para activar Pages y los runners estándar sin coste previsto. El repositorio permanece privado mientras se resuelve esa autorización.
2. Ejecutar el flujo en GitHub, verificar que prepara y publica el commit correcto por HTTPS y comprobar la primera ejecución del calendario y una recuperación. El resultado local acredita la preparación del artefacto.
3. Si se autoriza Cloudflare, conectar la cuenta dedicada, configurar los secretos y verificar la primera inferencia real con evidencia y cuota en el panel. El sitio y la adquisición del BOE pueden operar sin esa conexión.
4. Verificar el acceso al catálogo parlamentario desde el runner y continuar la revisión de impactos, periodos y fuentes documentada en [problemas pendientes](docs/KNOWN_ISSUES.md). Los datos adquiridos por el workflow alimentan el tablón, y las altas jurídicas dependen de verificación editorial.

## Recuperación y continuación

Para clonar desde otro ordenador, volver a desplegar un commit validado, reintentar un intervalo o comprobar una notificación, sigue el [manual de uso y operación](docs/OPERATIONS.md). Para el contexto y las decisiones aplicables, empieza por [AGENTS.md](AGENTS.md).

La [entrega actual](INFORME_FINAL.md) reúne la última comprobación local y su comparación con el estado público. Para recuperar un despliegue o continuar desde otro equipo consulta el [manual de administración](docs/OPERATIONS.md) y la [guía de recuperación](docs/RECOVERY.md).
