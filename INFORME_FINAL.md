# Informe final de entrega

**Revisión del 3 de diciembre de 2026, Europe/Madrid.** La aplicación está publicada. La aceptación del calendario semanal y la etiqueta estable quedan sujetas a los criterios registrados.

| Referencia | Estado verificable |
| --- | --- |
| Repositorio | [ivirocker/observatorio-de-derechos](https://github.com/ivirocker/observatorio-de-derechos), público y sincronizado con autorización expresa. El SHA remoto y las ejecuciones se registran en el [informe de migración](GITHUB_MIGRATION_REPORT.md). |
| URL pública real | [Observatorio de Derechos](https://ivirocker.github.io/observatorio-de-derechos/). HTTPS obligatorio, respuesta anónima 200 y redirección HTTP 301 comprobadas. |
| Disponibilidad local | La aplicación estática funciona mediante el [README](README.md#ejecutar-la-aplicación-en-windows). El catálogo, las herramientas, la memoria y la automatización se conservan en Git. |
| Último estado operativo | Actions habilitado. El [ensayo alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47174381332) pasó 102 pruebas de Vitest, 41 de Playwright y la compilación validada. La [primera publicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47175343870) pasó su verificación HTTPS. |

## Estado de las funcionalidades y criterios

La siguiente tabla aplica los criterios de [REQUIREMENTS.md](docs/REQUIREMENTS.md) a la revisión probada. «Verificado en local» indica que el resultado se observó en la aplicación o sus pruebas. Los requisitos del servicio alojado se acreditan con su ejecución pública.

| ID | Funcionalidad | Estado y evidencia |
| --- | --- | --- |
| MEM-001 | Memoria y contexto de proyecto | Verificado en local. [AGENTS.md](AGENTS.md) permite identificar el estado, el alcance, reglas, memorias y próximos pasos. |
| MEM-002 | Prompts, historial y decisiones | Verificado en local. Se comprobaron los 26 archivos numerados del [archivo](prompts/README.md) y el catálogo de [skills](docs/SKILLS.md). Las consultas y reanudaciones equivalentes se documentan sin duplicar el mismo encargo. |
| MEM-003 | GitHub como fuente principal | Verificado para acceso y reconstrucción. GitHub conserva el historial y la revisión sincronizada se instaló, probó y compiló en un runner nuevo. La publicación y el ciclo semanal se acreditan en OPS-002 y OPS-004. |
| DEV-001 | Reglas de desarrollo verificables | Verificado en local con el validador de memoria, reglas y [criterios de fase](docs/ROADMAP.md). |
| APP-001 | Acceso libre al sitio | Navegación sin sesión verificada en la vista previa. Pendiente comprobar la misma experiencia en HTTPS público. |
| APP-002 | Diseño adaptable y temas | Verificado en local en anchos de escritorio, tableta y móvil. Persistencia de tema, contraste y navegación por teclado registrados en la [auditoría](docs/SOFTWARE_AUDIT.md). |
| APP-003 | Histórico desde 2020 | Parcial. La adquisición y el inventario son reproducibles. Continúan el cotejo editorial y la ampliación por fuentes. |
| APP-004 | Fichas y trazabilidad | Verificado para el corte actual. Esquemas, referencias, fechas, estados y versiones, y enlaces cotejados con fuentes oficiales. |
| APP-005 | Clasificación jurídica | Verificada con impactos positivos, negativos, mixtos y pendientes, incluso por colectivo. [Metodología](docs/ANALYSIS_METHOD.md) |
| APP-006 | Contexto institucional y parlamentario | Verificado para los actos documentados. La muestra de grupos y afiliaciones por fecha sigue parcial. [Neutralidad](docs/NEUTRALITY_AUDIT.md) |
| APP-007 | Panorama y gráficos | Verificado en local. Recuentos, tabla alternativa y enlace del gráfico al explorador filtrado. |
| APP-008 | Búsqueda y filtros | Verificado en local. Filtros combinables, fechas, referencia oficial, casos sin coincidencias y parámetros compartibles. |
| APP-009 | Comparador y cronología | Verificado en local. Fichas, navegación por hitos, fuentes y comparación con estados de evidencia. |
| APP-010 | Novedades semanales | Tablón verificado en local, con lotes y avisos. Pendiente probar la actualización automática del sitio publicado. |
| APP-011 | Radar y votaciones | Funcionamiento comprobado sobre una muestra. El radar conserva un expediente histórico con caducidad documentada. Faltan más iniciativas contemporáneas y desgloses de las cámaras. |
| APP-012 | Cobertura y correcciones | Verificado en local. Metodología, indicadores y linaje de cortes disponibles. Los indicadores declaran los límites actuales. |
| APP-013 | Canal de avisos | El formulario, la validación y la copia del borrador pasaron las pruebas. Pendiente verificar la recepción por el buzón editorial autorizado. |
| APP-014 | Asistente informativo | Verificado en local con resultados deterministas por colectivo y estados de información insuficiente. Funciona sin inferencia externa. |
| APP-015 | Seguimiento temático | Verificado en local con almacenamiento disponible y con almacenamiento bloqueado durante la sesión. |
| OPS-001 | Entorno estático y objetivo de coste | Verificado en GitHub Pages con JSON versionado y runners estándar. El sitio funciona sin servidor permanente. El uso alojado se mantiene dentro de la configuración gratuita autorizada. |
| OPS-002 | Actualización semanal autónoma | Verificado el [ciclo manual alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47175743455) de consulta, validación, guardado y despliegue, con aviso de fuentes pendientes. Queda acreditar el primer evento programado. El [ensayo editorial autenticado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749) verificó la inferencia y la descarga cifrada para una ficha. |
| OPS-003 | Recuperación ante fallos | Verificada en local en integración y navegador. Registro del reintento, evidencia anterior conservada y control de cuota con sustituto de proveedor. Pendiente el ensayo alojado. |
| OPS-004 | Despliegue de Pages | Verificado en GitHub y en una comprobación anónima. Pasaron ruta base, HTTP 301 a HTTPS, SHA publicado, escritorio, móvil emulado y PWA sin red. |
| QA-001 | Pruebas unitarias, integración y navegador | Baterías completas ejecutadas. Véase el [informe de pruebas](#informe-final-de-pruebas). |
| QA-002 | Calidad antes de publicar | Lint, tipos, datos, seguridad del artefacto y recorridos de teclado, móvil y contraste comprobados localmente. El LCP medido supera el objetivo. Quedan la aceptación manual y el rendimiento en [KI-009 y KI-010](docs/KNOWN_ISSUES.md). |
| EXT-001 | PWA | Manifiesto, instalación local en Windows, comportamiento Chromium móvil, caché y consulta offline verificados. Pendiente instalación en Android físico sobre el sitio HTTPS publicado. [Guía PWA](docs/PWA.md) |

## Estado de la automatización

El [workflow](.github/workflows/deploy-pages.yml) define ejecución semanal los lunes a las 07:23 en Europe/Madrid y modos manuales. Separa adquisición y validación, guardado de datos y despliegue. Su entrada es el índice de lotes versionado y su salida es el artefacto validado. La verificación local y la transferencia Git se pueden ejecutar sin cuenta de IA. La información verificada del catálogo y los borradores editoriales tienen procesos separados. Se preparó y probó localmente el archivado cifrado de borradores para revisión editorial. Quedan su activación y verificación alojada con cuenta gratuita, secretos y custodia editorial autorizados. [Archivo editorial](docs/WORKERS_AI.md#archivo-editorial-cifrado)

En la [auditoría local](docs/SOFTWARE_AUDIT.md), la adquisición del 26 de noviembre al 2 de diciembre recuperó seis sumarios, un día sin edición acreditado, 66 candidatos y cuatro originales. Reintentar el mismo día mantuvo un solo intervalo. El Congreso quedó pendiente, el Senado devolvió una muestra y el lote carecía de pares de redacciones aptos para IA. La [ejecución manual alojada](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47175743455) guardó y publicó el SHA `5723483` por HTTPS tras un reintento parcial. El catálogo jurídico no cambió y el tablón mostró el resultado real. [Operación manual](docs/UPDATE_PIPELINE.md#actualización-manual)

## Informe final de pruebas

La revisión de partida se instaló en un clon local limpio con Windows, Node 26.13.1, npm 11.20.0 y Python 3.15.2. La configuración de GitHub Actions fija Node 24. Chromium corresponde al Playwright fijado en el archivo de bloqueo. En ese clon se ejecutaron `npm ci`, `npm test` y `npm run test:e2e`. Sobre el ajuste final del espacio de carga se repitieron `npm test`, `npm run deploy:prepare` y `npm run test:e2e:prepared`. Pasaron 99 pruebas de Vitest y 41 recorridos Playwright, así como lint, TypeScript estricto, validación de datos, actionlint y el validador de 166 documentos de memoria. El artefacto final ocupa 4.754.145 bytes. El corte activo ocupa 1.041.571 bytes y el JavaScript inicial, 95.715 bytes gzip. La inspección de patrones de secretos del historial y del índice no detectó coincidencias. Las variables de ejemplo tienen valores vacíos. Esta inspección está acotada a los patrones revisados.

### Rendimiento móvil

Cada valor es la mediana de tres cargas en frío en Chromium con perfil Pixel 7. El laboratorio usó 10 Mbit/s de descarga, 2 Mbit/s de subida, latencia de 80 ms, CPU limitada 4× y cachés HTTP y Service Worker deshabilitados. LCP mide la aparición del elemento principal visible y CLS mide el desplazamiento del contenido. El peso transferido se obtuvo de los registros de la navegación y sus recursos.

| Ruta | LCP inicial | LCP final | CLS inicial | CLS final | Transferencia final |
| --- | ---: | ---: | ---: | ---: | ---: |
| Panorama | 3,50 s | 3,52 s | 0,315 | 0,011 | 325.886 bytes |
| Explorador | 3,68 s | 3,97 s | 0,315 | 0,011 | 326.169 bytes |
| Ficha | 3,24 s | 3,24 s | 0,315 | 0,011 | 324.472 bytes |

La reserva de espacio de la zona principal redujo el desplazamiento del pie durante la carga. Las precargas de rutas y tipografía se retiraron tras medir tiempos similares o superiores. El objetivo de CLS ≤ 0,1 se cumple en los tres casos. El objetivo de LCP ≤ 2,5 s sigue abierto. [KI-010](docs/KNOWN_ISSUES.md)

Consulta el [procedimiento](README.md#pruebas-y-comandos) para reproducir los recorridos y la [auditoría](docs/SOFTWARE_AUDIT.md#ejecución-y-evidencia) para comprobar los casos jurídicos, de navegación y accesibilidad.

## Estado de la cobertura histórica

El inventario del BOE abarca del 1 de enero de 2020 al 2 de diciembre de 2026. Acredita 2.180 sumarios y 348 días sin edición, 171.044 referencias únicas y 13.202 candidatas para cribado. El corte `2026-12-03.3` contiene 16 fichas, 15 votaciones y 45 indicadores, 44 parciales y uno pendiente. Los recuentos del inventario describen adquisición. El número total de cambios de derechos de la ventana sigue siendo desconocido. [Inventario y procedimiento de cotejo](docs/HISTORICAL_BACKFILL.md) · [Metodología](docs/ANALYSIS_METHOD.md)

## Coste recurrente previsto y límites

**Objetivo de 0 €/mes**, condicionado a la configuración gratuita autorizada. Se comprobó la condición de bloqueo de gasto adicional antes de habilitar la publicación. La cuenta autorizada respondió a una inferencia mínima con el plan gratuito. La medición del primer lote editorial consta en [KI-003](docs/KNOWN_ISSUES.md). GitHub ofrece runners estándar gratuitos en repositorios públicos. GitHub Free incluye 500 MB de artefactos compartidos, 10 GB de caché por repositorio y USD 12 mensuales de cómputo incluido para usos facturables. Pages documenta 1 GB de sitio, un límite flexible de 100 GB al mes y diez minutos para desplegar. Workers Free dispone de 10.000 neuronas al día por cuenta, con renovación a las 00:00 UTC. El Observatorio reserva hasta 4.000 diarias y cuatro comparaciones por lote semanal. Al agotar el presupuesto el lote queda pendiente, con el corte disponible. [Política de costes](docs/COST_POLICY.md) · [Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Informe de limitaciones

- **Puesta en servicio.** La publicación y la disponibilidad por HTTPS están acreditadas. El modo de restauración se probó republicando el SHA vigente. Queda el primer disparo real del calendario. [KI-001, KI-005 y KI-007](docs/KNOWN_ISSUES.md)
- **Fuentes y alcance jurídico.** La revisión por materia, periodo, diario territorial y cámara sigue parcial. Las fichas son comparaciones de textos fechados y tienen distinto grado de verificación e incertidumbre. [KI-002 y KI-006](docs/KNOWN_ISSUES.md)
- **IA y avisos.** La IA está habilitada con la clave pública de custodia. Quedan la apertura y cotejo del borrador cifrado por la custodia y el ensayo de recepción del buzón. [KI-003 y KI-004](docs/KNOWN_ISSUES.md)
- **Rendimiento, accesibilidad y PWA.** La mediana móvil de LCP supera el objetivo de 2,5 s. Se ha acreditado el navegador de laboratorio. Quedan la prueba de Android físico, lectores de pantalla y navegadores adicionales. Las fichas comparten su enlace por fragmento de URL y el sitemap enumera la portada. [KI-008 a KI-010](docs/KNOWN_ISSUES.md)

## Acciones manuales pendientes

1. Comprobar la recepción de un aviso mediante un buzón aprobado y la instalación en Android físico. Registrar dispositivo y resultados.
2. Comprobar el primer evento del calendario. Comprobar cuota y evidencia del primer lote editorial de la cuenta Workers Free ya autorizada. La operación ordinaria puede seguir con IA desactivada. [Guía de recuperación](docs/RECOVERY.md)
3. Resolver los pendientes de cobertura y calidad que afectan a los criterios de aceptación. Cuando se cumplan, decidir la versión en la rama verificada y crear la etiqueta estable. [Hoja de ruta](docs/ROADMAP.md#mejoras-futuras)

## Continuar el desarrollo desde otro ordenador

Obtén un clon autorizado de GitHub y verifica el commit antes de empezar. Con Git, Node 24, npm y Python, abre [AGENTS.md](AGENTS.md), instala con `npm ci` y sigue el [README](README.md). Trabaja en una rama, valida los cambios, conserva el historial y registra el corte y los resultados. El [manual de mantenimiento](docs/MAINTENANCE.md) reúne las tareas semanales y [la guía de IA](docs/AI_PROVIDER.md) permite continuar sin Workers AI o sustituirlo.
