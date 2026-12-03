# Informe final de entrega

**Revisión del 3 de diciembre de 2026, Europe/Madrid.** Entrega técnica y documental local. La puesta en producción y la etiqueta estable siguen pendientes de los criterios de aceptación.

| Referencia | Estado verificable |
| --- | --- |
| Repositorio | [ivirocker/observatorio-de-derechos](https://github.com/ivirocker/observatorio-de-derechos). El último SHA remoto acreditado consta en el [informe de migración](GITHUB_MIGRATION_REPORT.md). La revisión local de entrega está pendiente de sincronización autorizada. La comprobación más reciente acreditó acceso administrativo de lectura, repositorio privado, Actions deshabilitado y Pages sin configurar. |
| URL pública real | Pendiente. Tanto la [dirección prevista](https://ivirocker.github.io/observatorio-de-derechos/) como su manifiesto devolvieron HTTP 404. |
| Disponibilidad local | La aplicación estática funciona mediante el [README](README.md#ejecutar-la-aplicación-en-windows). El catálogo, las herramientas, la memoria y la automatización se conservan en Git. |
| Último estado operativo | La adquisición y la recuperación se han ensayado localmente. El funcionamiento de Pages y la actualización semanal alojada siguen pendientes. Véase [automatización](#estado-de-la-automatización). |

## Estado de las funcionalidades y criterios

La siguiente tabla aplica los criterios de [REQUIREMENTS.md](docs/REQUIREMENTS.md) a la revisión probada. «Verificado en local» indica que el resultado se observó en la aplicación o sus pruebas. Los requisitos del servicio alojado se acreditan con su ejecución pública.

| ID | Funcionalidad | Estado y evidencia |
| --- | --- | --- |
| MEM-001 | Memoria y contexto de proyecto | Verificado en local. [AGENTS.md](AGENTS.md) permite identificar el estado, el alcance, reglas, memorias y próximos pasos. |
| MEM-002 | Prompts, historial y decisiones | Verificado en local. Se comprobaron los 26 archivos numerados del [archivo](prompts/README.md) y el catálogo de [skills](docs/SKILLS.md). Las consultas y reanudaciones equivalentes se documentan sin duplicar el mismo encargo. |
| MEM-003 | GitHub como fuente principal | Parcial. El historial remoto previo se clonó y la revisión actual se reconstruyó desde un clon local limpio. Pendientes la sincronización de esta entrega y su validación desde GitHub. |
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
| OPS-001 | Entorno estático y objetivo de coste | Verificado en local. La aplicación se compila y ejecuta con el JSON versionado y sin servidor permanente. Pendiente acreditar el consumo alojado. |
| OPS-002 | Actualización semanal autónoma | Ensayada localmente con fuentes oficiales. Pendiente `preview`, `update`, ejecución programada y prueba de recuperación en GitHub. El lote autenticado de IA tiene su comprobación propia. |
| OPS-003 | Recuperación ante fallos | Verificada en local en integración y navegador. Registro del reintento, evidencia anterior conservada y control de cuota con sustituto de proveedor. Pendiente el ensayo alojado. |
| OPS-004 | Despliegue de Pages | Compilación y ruta base verificadas en local. Pendiente publicación autorizada y comprobación pública anónima. |
| QA-001 | Pruebas unitarias, integración y navegador | Baterías completas ejecutadas. Véase el [informe de pruebas](#informe-final-de-pruebas). |
| QA-002 | Calidad antes de publicar | Lint, tipos, datos, seguridad del artefacto y recorridos de teclado, móvil y contraste comprobados localmente. El LCP medido supera el objetivo. Quedan la aceptación manual y el rendimiento en [KI-009 y KI-010](docs/KNOWN_ISSUES.md). |
| EXT-001 | PWA | Manifiesto, instalación local en Windows, comportamiento Chromium móvil, caché y consulta offline verificados. Pendiente instalación en Android físico sobre el sitio HTTPS publicado. [Guía PWA](docs/PWA.md) |

## Estado de la automatización

El [workflow](.github/workflows/deploy-pages.yml) define ejecución semanal los lunes a las 07:23 en Europe/Madrid y modos manuales. Separa adquisición y validación, guardado de datos y despliegue. Su entrada es el índice de lotes versionado y su salida es el artefacto validado. La verificación local y la transferencia Git se pueden ejecutar sin cuenta de IA. La información verificada del catálogo y los borradores editoriales tienen procesos separados. Se preparó y probó localmente el archivado cifrado de borradores para revisión editorial. Quedan su activación y verificación alojada con cuenta gratuita, secretos y custodia editorial autorizados. [Archivo editorial](docs/WORKERS_AI.md#archivo-editorial-cifrado)

En la [auditoría local](docs/SOFTWARE_AUDIT.md), la adquisición del 26 de noviembre al 2 de diciembre recuperó seis sumarios, un día sin edición acreditado, 66 candidatos y cuatro originales. Reintentar el mismo día mantuvo un solo intervalo. El Congreso quedó pendiente, el Senado devolvió una muestra y el lote carecía de pares de redacciones aptos para IA. Falta acreditar un evento real que guarde y publique el mismo SHA en GitHub. [Operación manual](docs/UPDATE_PIPELINE.md#actualización-manual)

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

El inventario del BOE abarca del 1 de enero de 2020 al 2 de diciembre de 2026. Acredita 2.180 sumarios y 348 días sin edición, 171.044 referencias únicas y 13.202 candidatas para cribado. El corte `2026-12-03.2` contiene 14 fichas, 12 votaciones y 41 indicadores, 40 parciales y uno pendiente. Los recuentos del inventario describen adquisición. El número total de cambios de derechos de la ventana sigue siendo desconocido. [Inventario y procedimiento de cotejo](docs/HISTORICAL_BACKFILL.md) · [Metodología](docs/ANALYSIS_METHOD.md)

## Coste recurrente previsto y límites

**Objetivo de 0 €/mes**, condicionado a la configuración gratuita autorizada. La cuenta y el consumo alojado todavía requieren comprobación. GitHub ofrece runners estándar gratuitos en repositorios públicos. GitHub Free incluye 500 MB de artefactos compartidos, 10 GB de caché por repositorio y USD 12 mensuales de cómputo incluido para usos facturables. Pages documenta 1 GB de sitio, un límite flexible de 100 GB al mes y diez minutos para desplegar. Workers Free dispone de 10.000 neuronas al día por cuenta, con renovación a las 00:00 UTC. El Observatorio reserva hasta 4.000 diarias y cuatro comparaciones por lote semanal. Al agotar el presupuesto el lote queda pendiente, con el corte disponible. [Política de costes](docs/COST_POLICY.md) · [Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Informe de limitaciones

- **Puesta en servicio.** El intento público devolvió HTTP 404. Falta acreditar la disponibilidad y el calendario semanal en GitHub, así como la recuperación del sitio publicado. Las consultas locales prueban el código y su artefacto. [KI-001, KI-005 y KI-007](docs/KNOWN_ISSUES.md)
- **Fuentes y alcance jurídico.** La revisión por materia, periodo, diario territorial y cámara sigue parcial. Las fichas son comparaciones de textos fechados y tienen distinto grado de verificación e incertidumbre. [KI-002 y KI-006](docs/KNOWN_ISSUES.md)
- **IA y avisos.** Quedan abiertos la prueba con una cuenta Cloudflare autorizada, la conservación privada de borradores alojados si se requiere y el ensayo de recepción del buzón editorial. [KI-003 y KI-004](docs/KNOWN_ISSUES.md)
- **Rendimiento, accesibilidad y PWA.** La mediana móvil de LCP supera el objetivo de 2,5 s. Se ha acreditado el navegador de laboratorio. Quedan la prueba de Android físico, lectores de pantalla y navegadores adicionales. Las fichas comparten su enlace por fragmento de URL y el sitemap enumera la portada. [KI-008 a KI-010](docs/KNOWN_ISSUES.md)

## Acciones manuales pendientes

1. Autorizar la sincronización de la revisión de entrega, la visibilidad pública de GitHub y la activación de Actions y Pages. Revisar la cuenta y sus límites antes del primer trabajo. [Manual de administración](docs/OPERATIONS.md#activar-el-entorno-autorizado)
2. Verificar el HTTPS desde una sesión anónima, la recepción de un aviso mediante un buzón aprobado y una instalación en Android físico. Registrar URL, SHA, cortes, dispositivos y resultados.
3. Acreditar `preview`, `update`, un evento del calendario y una recuperación. Si se autoriza Workers AI, conectar una cuenta Workers Free y comprobar cuota y evidencia del primer lote autenticado. La operación ordinaria puede seguir con IA desactivada. [Guía de recuperación](docs/RECOVERY.md)
4. Resolver los pendientes de cobertura y calidad que afectan a los criterios de aceptación. Cuando se cumplan, decidir la versión en la rama verificada y crear la etiqueta estable. [Hoja de ruta](docs/ROADMAP.md#mejoras-futuras)

## Continuar el desarrollo desde otro ordenador

Obtén un clon autorizado de GitHub y verifica el commit antes de empezar. Mientras la entrega esté pendiente de sincronización, usa una copia Git aprobada de la revisión local para acceder a los documentos nuevos. Con Git, Node 24, npm y Python, abre [AGENTS.md](AGENTS.md), instala con `npm ci` y sigue el [README](README.md). Trabaja en una rama, valida los cambios, conserva el historial y registra el corte y los resultados. El [manual de mantenimiento](docs/MAINTENANCE.md) reúne las tareas semanales y [la guía de IA](docs/AI_PROVIDER.md) permite continuar sin Workers AI o sustituirlo.
