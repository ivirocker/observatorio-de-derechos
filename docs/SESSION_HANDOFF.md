# Relevo de sesión

**Actualizado el 2026-12-05.**

La simplificación de fichas de votación conserva el mismo modelo y las fuentes. Al revisar cambios futuros, comprobar la vista inicial y los dos desplegables con el recorrido de catálogo de `tests/e2e/readable-sources.spec.ts`, además del despliegue.

La portada y las fichas rediseñadas están publicadas. El [ensayo del lote diario](PROJECT_STATUS.md#fichas-y-registro-diario) verificó el guardado en Git, Pages y el aumento del registro. El siguiente hito de operación es confirmar el primer evento de las 05:41 y registrar su resultado en [KI-005](KNOWN_ISSUES.md). Los puntos de control de F4 y F11 permiten continuar el histórico y preparar explicaciones para nuevas fichas.

La reconstrucción histórica de F4 conserva los puntos de control locales del BOE en `local/historical/boe/` y las pruebas de cobertura en el nuevo corte. Se añadió el calendario oficial, el inventario de índices XML del Senado y el cotejo documental de cambios de 2020 a 2026. Véanse el [estado](PROJECT_STATUS.md), la [guía histórica](HISTORICAL_BACKFILL.md) y la [ADR-011](DECISIONS.md).

El motor de comparación y sus casos reales están en el corte `2026-12-02.3`. Consulta la [metodología](ANALYSIS_METHOD.md) y la [ADR-012](DECISIONS.md) para añadir comparaciones y actos con sus referencias. El flujo asistido prepara y valida borradores locales pendientes.

Tras retomar Workers AI se completaron los lotes, el registro de fallos y la verificación local. La [guía](WORKERS_AI.md) permite reproducir el plan con fichas oficiales. El primer lote editorial autenticado se generó en GitHub. Quedan la apertura y el cotejo por la custodia en [KI-003](KNOWN_ISSUES.md). Conserva el registro privado de cuota entre ejecuciones.

La [auditoría de neutralidad](NEUTRALITY_AUDIT.md) verificó el conjunto local y dejó el corte `2026-12-03.2` con cuatro correcciones trazables. Conserva los archivos de cortes anteriores. Aplica la [ADR-017](DECISIONS.md#adr-017--separación-de-vigencia-evidencia-e-incertidumbre) antes de incorporar nuevas votaciones o interpretaciones.

## Próximos pasos

La ejecución 104 del 6 de diciembre publicó 177 registros y 44 fichas. La rama de avance documental incorpora las mejoras fechadas, tres actos cotejados y selección IA parlamentaria de citas literales; consulta [el circuito diario](UPDATE_PIPELINE.md). Validar CI antes de publicar. El bloqueo diario de cuota puede impedir una segunda inferencia el mismo 6 de diciembre; no se debe eludir. Queda validar la primera inferencia parlamentaria en producción y completar los cotejos jurídicos pendientes con sus fuentes.

La [configuración asistida](../prompts/031-configuracion-asistida-cloudflare.md) instaló las 24 skills de Cloudflare y registró en el perfil de Codex el servidor oficial. OAuth quedó confirmado tras reiniciar la [autorización](WORKERS_AI.md#conexión-opcional-de-codex). Se verificó la creación del token limitado y los dos secretos en GitHub. La prueba mínima devolvió HTTP 200 después de adaptar la comprobación de suscripciones a la paginación real. GitHub conserva la clave pública y tiene la IA activa. El [ensayo alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749) confirmó reserva, inferencia y cifrado para la ficha de donación en vida. El [artefacto](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749/artifacts/15786777361) se descarga hasta el 18 de diciembre a la 01:00 de Madrid.

La [puesta en servicio](../prompts/027-puesta-en-servicio-f1-f7.md) publicó el [Observatorio](https://ivirocker.github.io/observatorio-de-derechos/) en GitHub Pages. Se comprobó HTTPS anónimo, redirección, SHA y navegación en escritorio y móvil emulado. El [informe de migración](../GITHUB_MIGRATION_REPORT.md) registra las ejecuciones y los criterios pendientes de F7.

El [archivo editorial cifrado](WORKERS_AI.md#archivo-editorial-cifrado) permite recuperar propuestas de IA en otro equipo autorizado. Para el siguiente paso, la custodia editorial abre el borrador con su clave privada y contrasta las citas con sus originales. Pages y la actualización manual de fuentes ya se comprobaron con la IA desactivada.

La tarea interrumpida fue la [entrega definitiva](../prompts/026-entrega-definitiva.md). Ya existían el clon limpio, las baterías completas de la revisión de partida y el primer borrador de los manuales. La reanudación consolidó los documentos, retomó la medición del artefacto y registró la matriz de [aceptación](../INFORME_FINAL.md). La etiqueta estable depende del resultado pendiente en GitHub, la cobertura y las comprobaciones de calidad. La [medición de rendimiento](../INFORME_FINAL.md#informe-final-de-pruebas) define el perfil para continuar KI-010.

La [auditoría integral](SOFTWARE_AUDIT.md) registra las correcciones y los pendientes por gravedad. Para la aceptación final acredita primero el HTTPS público y la ejecución alojada de Actions. Después completa el cotejo editorial y las comprobaciones de recepción y acceso con los casos del informe.

En la primera ejecución autorizada, registra tiempos y uso de Actions y contrasta el primer lote de Workers AI con el panel de cuota. Usa la [medición local y los presupuestos](RESOURCE_OPTIMIZATION.md) como referencia. Si el catálogo se acerca a 3 MB, divide la proyección pública por periodos con pruebas de equivalencia y navegación sin red.

El [ensayo de recuperación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47176504253) republicó el SHA conocido `5723483` sin retroceder el catálogo. Sigue la [guía de recuperación](RECOVERY.md) ante una regresión y coteja el SHA de Actions con el sitio anónimo.

Incluye en la comprobación pública la [instalación PWA](PWA.md) en un Android físico. Comprueba el arranque en modo avión, las fechas del corte y la actualización al reconectar. El [estado](PROJECT_STATUS.md) registra los recorridos de Chromium con perfil móvil y el ensayo de instalación en Chrome para Windows.

Para continuar la interfaz, parte del [sistema de diseño](DESIGN_SYSTEM.md) y la [guía de funcionalidades avanzadas](ADVANCED_FEATURES.md). La prueba de recepción requiere el buzón institucional autorizado. Amplía la muestra del radar y los desgloses por grupo con evidencia fechada. Prioriza el lector de pantalla y los navegadores adicionales antes de la aceptación general de accesibilidad.

El modo `update` guardó y publicó el SHA `5723483` en la [ejecución manual](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47175743455). Coteja el primer evento programado del lunes 7 de diciembre a las 07:23 de Madrid según el [informe de migración](../GITHUB_MIGRATION_REPORT.md). Para comprobar IA autenticada, sigue la configuración de [Workers Free](WORKERS_AI.md). Continúa la revisión jurídica con los estados y evidencias de `weekly/status.json`.

1. Reanuda el cotejo jurídico en bloques por materia y trimestre. Empieza por las leyes reformadoras de 2020 sobre empleo y prestaciones. Usa `report` con `--theme`, fechas, `--limit` y `--offset`. Contrasta los originales y registra el motivo cuando una disposición resulte fuera del alcance o quede pendiente.
2. Amplía la revisión parlamentaria y autonómica de [KI-002](KNOWN_ISSUES.md). Coteja los expedientes de la ficha con el Diario de Sesiones si falla el detalle electrónico. Consulta el boletín autonómico originario antes de registrar la fecha de publicación. Para el RDL 42/2026, busca el acto oficial de convalidación o derogación y coteja la Diputación Permanente mientras ejerza las facultades de la Cámara disuelta.
3. Para el siguiente corte jurídico, usa el [contrato v2](DATA_SPEC.md) y el [inventario histórico](HISTORICAL_BACKFILL.md) para ampliar el conjunto verificable. Para el análisis, separa las observaciones que puedan compararse de los efectos que queden pendientes.

Para el relevo de [KI-003](KNOWN_ISSUES.md), usa el [modo editorial](WORKERS_AI.md#ensayar-una-ficha-publicada-en-github) y el estado del último ensayo. Continúa la revisión acotada del RDL 42/2026 y de las resoluciones de los RDL 28/2026 y 29/2026 sobre vivienda. El inventario los identifica como candidatos. Verifica sus normas originarias y su alcance antes de ampliar el catálogo.


### Antecedentes de identidad visual (3 de diciembre de 2026)

Los commits `2cc419e` y `adc13f5` incorporaron un emblema WebP en la cabecera. La identidad unificada del 4 de diciembre sustituye esa decisión.

La primera publicación del emblema falló en tres pruebas E2E ([ejecución 47207828040](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47207828040)): CSP bloqueaba el WebP incrustado como data URI y la cabecera excedía el ancho de tableta. Se fuerza un archivo local con `?no-inline`, se incluye en el precache PWA y en la validación del artefacto, y se recupera el ancho de marca anterior en pantallas estrechas. Se conserva CSP sin cambios. La [siguiente ejecución](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47208329752) confirmó la carga del emblema y dejó un fallo a 320 píxeles. La reproducción local aisló el desbordamiento en el titular de portada. Se redujo su tamaño mínimo para pantallas estrechas. En Windows pasaron la compilación para Pages, 102 pruebas de Vitest con dos procesos y los 42 recorridos de Playwright. [GitHub](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47224344347) confirmó la corrección del desbordamiento y detectó una carrera en la prueba de actualización de la PWA. La prueba espera ahora a la navegación principal antes de consultar la caché de la nueva versión. El [informe de migración](../GITHUB_MIGRATION_REPORT.md) registra el despliegue correcto de `82815c6` y las pruebas sobre la URL pública.

## Relevo F11 (2026-12-04)

La ampliación incremental y el [encargo F11](../prompts/029-ampliacion-integral-observatorio-2020.md) están en `main`. El [backfill alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47312132061) comprobó persistencia y publicación en `82d8e10`. Reanuda desde los puntos de control de `origin/main`. La reconstrucción documental y el análisis jurídico siguen abiertos. Mantén el flujo semanal, los controles de coste y la custodia editorial.

## Continuación de F11

La copia de trabajo se ha recuperado del remoto y el [encargo 029](../prompts/029-ampliacion-integral-observatorio-2020.md) conserva el original. El encargo de configuración de Cloudflare se conserva en el registro 031. Para retomar, usa la punta de [la PR 1](https://github.com/ivirocker/observatorio-de-derechos/pull/1), comprueba los resultados de Actions y recupera ambas colas con los comandos del [histórico](HISTORICAL_BACKFILL.md#lotes-f11-a-partir-de-los-inventarios-existentes).

Consulta el [informe de entrega F11](F11_DELIVERY.md) para conservar las pruebas y cifras verificadas.

Prioridades pendientes. Cotejar las sesiones en cola y ampliar la recuperación de resultados del Senado a partir de sus diarios. Completar los casos prioritarios y las afiliaciones por fecha. Documentar el paso de cribado a análisis jurídico y las exclusiones editoriales. El ensayo cifrado previo de Workers AI sigue sujeto a revisión de custodia. Las tareas históricas de adquisición no invocan inferencias.

## Identidad visual unificada (2026-12-04)

El [original aprobado](../design/brand/original.jpg) identifica la marca vigente. Para reproducir los derivados, instala el Chromium de Playwright con `npm.cmd run e2e:install` y ejecuta `node automation/brand/generate.ts`. Sirve los SVG desde `public/brand/` para que la CSP los acepte como recursos del mismo origen. Las pruebas de marca comprueban ancho a 320 y 800 px entre otras medidas, lo que cubre las regresiones de las ejecuciones anteriores. El [estado](PROJECT_STATUS.md#identidad-visual-unificada) reúne la evidencia. La rama anterior de fichas `feat/f11-fichas-ciudadanas` conserva su commit local `3f3d4ba` para su revisión independiente.

## Fichas detalladas de derechos (2026-12-04)

Las fichas se integraron en `main` mediante la [PR 5](https://github.com/ivirocker/observatorio-de-derechos/pull/5). La rama `feat/tarjetas-catalogo` guarda el rediseño anterior. El [estado](PROJECT_STATUS.md#fichas-detalladas-de-derechos) enlaza las pruebas y la publicación de Pages. Para repetir la comprobación pública, configura `PLAYWRIGHT_PUBLIC_URL` según el [manual de operación](OPERATIONS.md) y ejecuta los recorridos de las fichas y de publicación. La cobertura documental se sigue en [KI-011](KNOWN_ISSUES.md#ampliación-f11) y la revisión manual con lectores de pantalla y otros motores en [KI-009](KNOWN_ISSUES.md).

## Identidad de votaciones (2026-12-05)

La auditoría inicial de main `d9656a2` encontró 71 actos distintos en el registro, ocho del inventario presentes también en el registro y tres coincidencias del catálogo jurídico por identidad oficial. El registro no tenía duplicados internos; la corrección centraliza la identidad y la fusión entre fuentes, conserva enlaces previos y bloquea recuentos incompatibles o posibles duplicados sin número acreditado. La [PR 7](https://github.com/ivirocker/observatorio-de-derechos/pull/7) se integró en `main` como `c57fb339`. La [verificación de aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47496204392) superó 122 pruebas unitarias/de integración y 40 recorridos Playwright, lint, tipos, datos y compilación. El [despliegue](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47496310594) verificó la misma revisión por HTTPS. La adquisición diaria real del nuevo código queda pendiente del siguiente lote; los casos sin identidad suficiente o recuentos incompatibles requieren cotejo, sin fusionar por similitud de título. Véase [actualización](UPDATE_PIPELINE.md#identidad-de-votación-y-prevención-de-duplicados).

## Explicaciones y fuentes (2026-12-05)

Se revisaron los 71 actos del registro de partida, con 25 explicaciones parciales que requieren el texto exacto de enmiendas o mociones. La rama `feat/vote-explanations-sources` incorpora resúmenes, enlace a la sesión, significado de votos por fase, captura de enlaces PDF/expediente y reglas de futuras fichas. La explicación automática es documental, no una evaluación jurídica. La PR 8 superó 126 pruebas unitarias/de integración y 40 recorridos Playwright, y el [despliegue](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47498089459) terminó correctamente. Se redujo a 21 el número de notas parciales.

## Cotejo de notas parciales

Se añadieron localizadores y evidencia a las 21 notas parciales, incluida la documentación de enmiendas financieras (BOCG A 134-5/7), reforma penal (B 167-4), eutanasia y mociones. Los contenidos exactos que no se han podido cotejar siguen indicados como parciales. Se incorpora recuperación de publicaciones del expediente, texto original visible y comprobación con un lote real en la integración. Pendiente verificar ejecución y despliegue.

## Fuentes legibles (2026-12-05)

Se incorpora un filtro central de fuentes para todas las fichas y componentes de evidencia; se eliminan enlaces a JSON internos y exportaciones JSON de la interfaz, se conservan enlaces documentales exactos y los localizadores. Las rutas retiradas continúan retiradas. Se conserva el corte previo `dc680c4` con 79 actos, verificado por HTTPS. La [PR 10](https://github.com/ivirocker/observatorio-de-derechos/pull/10) se integró como `3e540eae`. [CI](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47501385546) y [publicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47501493943) superaron 133 pruebas unitarias/de integración y 41 recorridos Playwright, incluido el recorrido de las 86 fichas de votación con todos sus enlaces del DOM (también los plegados). La publicación HTTPS verificó la misma revisión. No se modificaron los 79 registros originales. El filtro confirma identidad y formato admitido, no disponibilidad HTTP futura ni lectura semántica de cada documento externo; nuevas fuentes no reconocidas requieren revisión. Los archivos técnicos siguen sirviéndose para consumo de la aplicación, no como enlaces ciudadanos. El siguiente lote diario utilizará el mismo filtro; cualquier nuevo tipo documental debe incorporarse con su prueba y fuente oficial.

## Refuerzo autónomo (2026-12-05)

Se amplían los lotes a 40 recursos del Congreso y 20 del BOE; se preservan los archivos históricos del Senado pero se excluyen de la cola activa y la cobertura actual. Se prepara la comparación BOE diaria sin bloquear la adquisición principal y se registra el diagnóstico seguro de Workers AI. El objeto explícito del expediente se muestra como contexto, no como explicación íntegra de enmienda. Próximo paso: verificar CI, lote real, estado de IA y Pages. Sigue pendiente el cotejo exacto de las enmiendas y la revisión editorial de borradores.

La recuperación literal de enmiendas usa un expediente, grupo y número inequívocos y documento BOCG, con huella y localizador de página. Si no hay correspondencia o el PDF no se puede leer, no inventa la cita. Verificar los resultados reales de extracción.


### Resultado verificado del lote autónomo ampliado — 2026-12-05
- PR #11: https://github.com/ivirocker/observatorio-de-derechos/pull/11. Lote real https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47503479827: 105 votaciones registradas (+26), 112 fichas visibles, 616 votaciones localizadas y 317 sesiones (43 procesadas). Sin consultas nuevas al Senado. Cloudflare confirmó credenciales, modalidad gratuita, clave de archivo y presupuesto 4000; no hubo candidatos elegibles para inferencia.
- PR #13: https://github.com/ivirocker/observatorio-de-derechos/pull/13. Reintento https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47504326394: 3 expedientes y 2 PDF recuperados; 4 extractos de enmienda en el estado de adquisición. 139 pruebas unitarias/integración y 41 E2E superadas; publicación HTTPS verificada. Revisión publicada 27bd8b8b985d38c29d5c68ac88db1daee2df588d.
- Pendientes: 511 votaciones de las ya localizadas, 274 sesiones, 785 trabajos activos de distintas clases; cobertura no exhaustiva. Explicaciones jurídicas completas y enmiendas ambiguas requieren contraste documental. La IA de BOE no sustituye la revisión editorial ni analiza todos los votos. Primera ejecución programada con los cambios todavía por observar; auditoría previa de enlaces: 165 accesibles, 2 fallos temporales, 19 sin comprobar por límite de tiempo.

## Mejora de lectura de fichas (2026-12-05)

Se reduce el titular en móvil, se conserva íntegro el título oficial y se distingue el apartado votado en las tarjetas. La explicación principal y el resultado tienen jerarquía compacta; las fuentes y textos técnicos se agrupan más abajo. El desglose conserva cifras, tabla semántica y diferencia entre cero y ausencia de dato. Sin cambios en datos, filtros ni adquisición. CI y publicación HTTPS verificadas. [PR #15](https://github.com/ivirocker/observatorio-de-derechos/pull/15), [pruebas](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47505870827) y [despliegue](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47506126849): 139 pruebas unitarias/integración y 43 E2E superadas en ambos flujos; 112 fichas auditadas a 320 px, matriz de título largo a 320/390/768/1440 px en ambos temas y prueba de ampliación al 200 % (640 px equivalentes a 320 px de espacio). Revisión publicada `ba26f2596c940217faa43703e09675d2e3173d86`. Se conserva la CSP y se corrigen los desbordamientos de texto ampliado. Pendiente comprobación física en Android/iOS; no bloquea la publicación.


## Lema de portada (2026-12-05)

Se incorpora «Lo que votan. Lo que te afecta.» bajo el titular de la portada, conservando la descripción del listado, el aviso de cobertura y la fecha de consulta. Sin cambios en los datos, filtros ni automatización. Se añade una comprobación de visibilidad al recorrido E2E público; la ejecución y publicación se verifican en GitHub Actions.


## Evolución incremental de la experiencia ciudadana (2026-12-05)

Encargo: entregar y publicar cada una de las siete mejoras por separado, con revisión del usuario antes de comenzar la siguiente. Orden: 1) resumen ciudadano; 2) accesos rápidos por temas; 3) gráficos de votaciones; 4) comparador de grupos; 5) situación jurídica; 6) novedades de la semana; 7) personalización y aportaciones. Al cerrar cada fase, proponer refinamientos adicionales sin ejecutarlos sin aprobación.

Fase 1: se añade un resumen común a toda ficha del Congreso, incluidas las futuras. Distingue acto, propuesta, colectivos, resultado formal y consecuencia documentada; las comparaciones numéricas solo se muestran para una iniciativa verificada vinculada inequívocamente y una dimensión comparable. No se infieren beneficiarios a partir del tema ni la vigencia a partir de una mayoría. Se conserva el detalle original de votos, fuentes y contexto; la comprobación E2E recorre todas las fichas a 320 px. Se han añadido pruebas unitarias. Pendiente comprobar CI/publicación y revisión del usuario antes de iniciar la fase 2.


### Refinamiento de fase 1 (2026-12-05)

Se corrigen las seis observaciones de la revisión: selección del expediente del trámite de autónomos, resultados concretos según el acto, enlaces recíprocos de pensiones/autónomos y otros actos documentados, cantidades destacadas, alcance de decretos completos y separación de contenido repetido (objeto oficial plegado). Las fuentes y cifras de origen no se modifican. Se añaden pruebas unitarias y de navegador sobre pensiones y autónomos. Pendiente verificar el despliegue y obtener revisión del usuario antes de fase 2.


### Fase 1.2: lectura ciudadana y filtros (2026-12-05)

Se incorpora cronología de actos relacionados, grado de respaldo documental del resumen y titulares ciudadanos revisados por identidad para 98 actos, conservando el título oficial y la búsqueda por ambos. Los títulos sin revisión mantienen la denominación original. Tema sigue visible; asunto/expediente y año pasan a «Más filtros» sin duplicación ni pérdida de parámetros. Nuevas comprobaciones de navegación, verificación y diseño. Pendiente comprobar CI/publicación y revisión del usuario antes de fase 2.


### Cierre de validación de fase 1.2 (2026-12-05)

La primera ejecución de fase 1.2 superó las pruebas unitarias, compilación y 44 de 46 pruebas E2E; dos recorridos quedaron desactualizados por la apertura automática de filtros con año y por la aparición de un segundo texto de resultado en la cronología. Se ajustan los recorridos al comportamiento nuevo, incluyendo el titular simplificado. Se añaden recuentos dinámicos por tema según los demás filtros, sin contar dos veces una ficha dentro de un tema, y pruebas de facetas con cero/una coincidencia. Pendiente verificar nueva CI y publicación antes de fase 2.


## Fase 2: accesos rápidos por temas (2026-12-05)

La fase 1.2 quedó publicada y verificada en [ejecución 47513199267](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47513199267). A petición del usuario se retira el filtro de sentido del voto y se ignoran parámetros antiguos; los votos y las fuentes de las fichas permanecen intactos. Se añaden nueve accesos visuales compactos con iconos SVG locales, recuentos compartidos con el desplegable y selección accesible mediante aria-pressed. El selector completo sigue disponible. Los accesos conservan año, búsqueda, grupo, legislatura y resultado; pulsar el activo o Quitar tema limpia solo el tema. Pruebas E2E de sincronización, navegación, cero coincidencias y compatibilidad con enlaces antiguos. Pendiente CI, publicación y aprobación del usuario antes de fase 3.


### Fase 2.1: indicador de votaciones recientes (2026-12-05)

Fase 2 publicada y verificada en [ejecución 47514015934](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47514015934). Se añade indicador de actos celebrados durante los últimos siete días naturales, incluidos hoy y seis días previos en Madrid, tanto en los accesos rápidos como en el selector completo. No se confunde la incorporación de una ficha histórica con una votación reciente. Los recuentos respetan filtros, se calculan sobre fichas reconciliadas y no requieren una IA ni nuevas fuentes. Se añade prueba de límites temporales y deduplicación de temas. El usuario autoriza avanzar a fase 3 después de esta mejora.


## Fase 3: gráficos de votaciones (2026-12-05)

Autorizada por el usuario tras la fase 2. Se reemplazan los tres medidores independientes por una barra horizontal proporcional compacta en catálogo y ficha. La ficha añade porcentajes y denominador explícito; la tabla de grupos conserva cifras exactas y muestra una barra por grupo con recuento completo. Se omiten las barras/porcentajes en recuentos incompletos o suma cero. La paleta azul/violeta/ámbar distingue sentidos sin asignar valor político; resultado formal en color neutral. Pruebas unitarias de porcentajes, cero y ausencia de datos y prueba E2E sobre jornada. Pendiente verificar CI/publicación y revisión del usuario antes de fase 4.


## Fase 4: Cómo vota cada partido (2026-12-05)

Fase 3 publicada y verificada en [ejecución 47514688327](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47514688327). El usuario autoriza la fase 4 y el título «Cómo vota cada partido». Se habilita una sección independiente en #/comparador con entrada desde la portada, tema, año y elección de 2–4 grupos. Reutiliza fichas reconciliadas y etiquetas oficiales. La tabla compara actos idénticos, muestra las tres cifras exactas, identifica división y datos ausentes y enlaza cada ficha conservando filtros. Los gráficos estadísticos usan únicamente la muestra común con datos completos y cuentan actos por sentido único, división o cero; no se puntúan grupos ni se presupone su existencia. Se añaden pruebas unitarias y de navegación, retorno y diseño móvil. Pendiente CI, publicación y revisión antes de fase 5.


### Fase 4.1: discrepancias y enlace compartible (2026-12-05)

Fase 4 inicial publicada con éxito en [ejecución 47515785983](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47515785983). A petición del usuario se añade filtro de discrepancias (conjuntos de sentidos de voto distintos entre al menos dos grupos, con recuento completo de todos) al resumen y matriz; ausencia y cero no se consideran discrepancia por sí solos. Se añade URL directa y copia al portapapeles con alternativa manual, conservando todos los parámetros y navegación de regreso. La URL utiliza el catálogo disponible, no un corte congelado. Pruebas unitarias de discrepancias y E2E de copia, reapertura y retorno. Pendiente comprobar nueva CI y publicación. No iniciar fase 5 sin autorización.


## Fase 5: situación jurídica de la medida (2026-12-05)

Fase 4.1 publicada y verificada en [ejecución 47516507283](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47516507283); filtro de discrepancias opcional y desactivado por defecto. El usuario autoriza fase 5. Se añade situación jurídica independiente del resultado parlamentario, resumen en listado y bloque de detalle con alcance, revisión, fechas y fuentes legibles. Se reutilizan expedientes verificados inequívocamente vinculados y normas verificadas con hitos oficiales; no se presume vigencia actual ni se confunde caducidad del proyecto con derogación del decreto. Los casos sin evidencia quedan pendientes. Pruebas unitarias y recorrido de todas las fichas a 320 px. Pendiente CI, publicación y aprobación antes de fase 6.


### Fase 5.1: filtro de situación jurídica (2026-12-05)

Se añade filtro opcional por situación jurídica en Más filtros, independiente del resultado parlamentario; conserva criterios al volver y actualiza las facetas de temas. La fase 5 original no se publicó: CI superó unitarias/integración y compilación, pero el artefacto excedió 115 kB gzip de JavaScript inicial. Se extrae el selector de iniciativa documentada y se carga la vista del listado de forma diferida, sin relajar el presupuesto. Se añade prueba E2E de coincidencia, ausencia y retorno. Pendiente verificar la nueva CI y publicación antes de fase 6.


### Verificación de fase 5.1

La ejecución 47518552669 supera 161 pruebas unitarias e integración, lint, tipos, validación de datos y presupuesto de carga (106153 bytes gzip frente a 115000). 49 de 50 pruebas E2E pasan; audita 112 fichas a 320 px. La única prueba fallida espera el nombre accesible exacto del enlace de regreso, cuyo pseudoelemento añade un carácter. Se fija aria-label explícito, se comprueba que la URL preserve el filtro y se amplía la auditoría de las 112 fichas para contrastar la igualdad del estado jurídico del listado y detalle. Se conserva el límite de tamaño original. Nueva ejecución pendiente.


## Fase 6: Noticias y novedades (2026-12-05)

Fase 5.1 publicada y verificada en [ejecución 47519124845](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47519124845). El usuario autoriza fase 6. Se añade tablón documental independiente, ventanas 7/30/90 días, tipos separados, recuentos, fuentes y retorno a fichas. Se añade fecha opcional firstRecordedOn al registro automático, conservada por identidad mediante comparación con el corte previo validado, sin asignar fechas retrospectivas a fichas existentes. Se separan hitos jurídicos y correcciones de la fecha de revisión. No se amplía la cobertura ni se crean noticias artificiales. Se añaden pruebas; pendiente CI y publicación. No iniciar fase 7 sin autorización.


### Fase 6.1: contador y resumen semanal (2026-12-05)

Fase 6 publicada y verificada en [ejecución 47520233972](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47520233972). A petición del usuario, se comparte la carga del historial y cálculo de novedades entre portada y tablón. Contador de siete días en el acceso y resumen semanal independiente de los filtros, con desglose y último hecho por tipo, fechas, enlaces y aviso de datos parciales. Sin IA adicional ni tareas de pago. Pruebas de igualdad de recuentos, ventana semanal y deduplicación. Pendiente CI y publicación; no iniciar fase 7.


## Fase 7: Mi Observatorio (2026-12-05)

Fase 6.1 publicada y verificada en [ejecución 47520750492](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47520750492). El usuario autoriza fase 7. Biblioteca local versionada de favoritos y búsquedas, marcador en listado y ficha, recuperación de filtros, copia de enlace y WhatsApp por acción explícita, avisos con borrador revisable y fuente oficial. No se envían preferencias ni avisos automáticamente. Buzón editorial no configurado según última ejecución; preparar/copiar el aviso no equivale a recibirlo. Pruebas de límites, alias, rutas, persistencia, navegación y móvil. Pendiente CI y despliegue. Cobertura histórica completa y aceptación física móvil siguen pendientes.


### Fase 7.1: temas, copia de preferencias y participación (2026-12-05)

Fase 7 publicada y verificada en [ejecución 47521982135](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47521982135). Se añade seguimiento temático con recuentos, acceso desde filtro y Mi Observatorio, exportación e importación local versionada con vista previa y confirmación. Repositorio público con Issues habilitados: se ofrece abrir borrador de incidencia con aviso y consentimiento, sin publicar automáticamente. No se ha configurado buzón editorial privado: falta dirección autorizada y prueba de recepción; la consulta de variables privadas no está disponible por este conector. Pruebas de migración, copia, datos inválidos, persistencia, móvil y consentimiento. Pendiente nueva CI y publicación.


### Fase 7.2: cierre y buzón en proceso (2026-12-05)

Fase 7.1 publicada y verificada en [ejecución 47522819631](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47522819631): pruebas unitarias/integración, compilación/navegador y comprobación HTTPS superadas. Por decisión del usuario, el buzón privado queda explícitamente no disponible y se informa como mejora en proceso en Mi Observatorio y avisos. Se elimina el envío por correo de la vista vigente, independientemente de variables de compilación. Se mantienen los borradores locales y la opción pública de GitHub con consentimiento. Pruebas nuevas comprueban aviso visible y ausencia de mailto antes y después de preparar borrador. Pendiente verificar esta última CI y publicación. KI-004 aplazado por decisión del usuario; cobertura histórica y aceptación física móvil siguen siendo limitaciones conocidas.


## Auditoría integral: fase 1 de consolidación (2026-12-05)

Fase 7.2 publicada, [ejecución 47523992024](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47523992024): 169 pruebas unitarias/integración, 54 de navegador, 112 fichas auditadas y 107976 bytes gzip inicial. El usuario autoriza comenzar fase 1 de la auditoría. Correcciones: ausencia/copia del registro visible globalmente, categoría histórica estable por retraso de siete días en primera inclusión, deduplicación conservadora de hitos por BOE de publicación/tipo/fecha, fuentes unidas, filtro de explicación según nivel documental, retorno desde resumen semanal con filtros, validación de valores de filtros guardados y URL. Se añaden pruebas de regresión. Sin cambios de diseño, adquisición, textos jurídicos ni buzón. La coherencia temporal entre tres cortes y títulos nuevos requieren revisión de adquisición/editorial en fase 2; la publicación y CI de este cambio están pendientes. No iniciar fase 2 sin comprobar publicación y autorización del usuario.


## Auditoría fase 2: ampliación documental y adquisición (2026-12-05)

Fase 1 publicada en [47525735961](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47525735961). Diagnóstico anterior: 105 registros, 102 con grupos, 71 con notas, 37 notas con fuentes adicionales, 64 expedientes por registro/nota, 4 extractos de enmienda, 317 sesiones localizadas/43 recuperadas, 785 trabajos pendientes. Se incorporan 24 revisiones explícitas por identidad (12 decretos, 8 comisiones, 4 actos separados de febrero de 2020), respaldadas por resoluciones BOE y Diario de Sesiones 6/7; guardas de título/encabezado y recuento en Diario. No se afirma que todas las fichas tengan revisión jurídica integral. Se muestran publicaciones de expediente recuperadas, estado documental en cada ficha y cobertura con fechas independientes. El lote prioriza actualidad y documentación existente, mantiene rotación histórica y conserva registros previos en caso de ausencia/discrepancia. La derogación RDL 16/2025 se acredita por BOE-A-2026-2024 y BOE-A-2025-26458; otras vigencias quedan pendientes. Los títulos no revisados mantienen la denominación oficial. Sin cambios en buzón, arquitectura ni cuotas. Pendiente CI, lote de fuentes y publicación; no iniciar fase 3 sin autorización.

Fase 2: primera ampliación publicada y verificada por [CI 47527007848](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47527007848). Segundo lote: conservar desglose, acto y enlaces oficiales ante descargas incompletas, admitir completado de un recuento compatible sin combinar documentos parciales, y propagar hitos BOE revisados a novedades. Se prueba el panel de cobertura y la conservación de datos. Se solicita lote real [backfill] dentro de las cuotas existentes; sus resultados dependen de disponibilidad de fuentes. No equivale a revisión jurídica integral de las 112 fichas iniciales.


## Auditoría fase 2 · nuevo lote de cotejo (2026-12-05)

[47527353003](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47527353003) publicada, persistencia y HTTPS correctos: 125 registros, 132 fichas visibles, 174 pruebas unitarias/integración y 57 de navegador, 132 fichas auditadas. 54 sesiones y 11 expedientes recuperados; 915 trabajos pendientes al descubrir nueva actividad. Auditoría HTTP: 174 accesibles, 1 fallo temporal, 91 sin consultar. Se amplían 35 actos con resultado explícito y contexto documental (Diarios 7, 53, 74, 89-C1, 153, 154, 193, 239, 271; resoluciones BOE 2020-2897 y 2023-2156; originales BOE y BOCG ya recuperados). Incluye eutanasia, vivienda, transparencia, Registro Civil, derechos electorales, discapacidad, incentivos laborales, trámites y nueve votaciones de enmiendas financieras. Resultado formal acreditado no elimina el aviso de contenido parcial. El Diario 89-C1 informa 150 abstenciones en la PNL rural mientras el registro da 149; se conserva el desglose publicado y queda pendiente la reconciliación, con nota explícita y fuente. Corregida la fecha de publicación de RDL 30/2021 al 23 de diciembre de 2021. No se infiere vigencia actual ni contenido de enmiendas no cotejadas. Capturas PDF de varios diarios no disponibles, cotejo por texto recuperado y fuentes oficiales. Pendiente CI, publicación y resto de revisión documental.

El lote de 35 actos (59 revisiones explícitas acumuladas, guardas de identidad y recuento comprobadas contra los registros actuales) superó las pruebas unitarias/integración en [47529140747](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47529140747), pero el JavaScript inicial superó el límite de 115 kB gzip. Se separa la carga del módulo de reconciliación y contenido editorial, en paralelo con los tres cortes, antes de mostrar los resultados; se conserva el presupuesto y se muestra un error explícito si no carga. Todos los chunks siguen incluidos en el precache PWA. Se añade prueba de navegador para enmiendas parciales y discrepancia de PNL rural. Pendiente nueva CI y publicación.


## Colectivos afectados en las fichas (2026-12-05)

Se revisa «¿A quién afectaba?» en el corte de votaciones presente y se hace visible «¿A quién afecta esta medida?» en la norma vinculada. El [cotejo editorial](../src/data/reviewed-vote-collectives.ts) se asocia a la identidad del acto y enlaza el documento oficial o su sesión. Distingue los destinatarios de una medida, los trámites sin efecto directo y el contexto de la iniciativa cuando aún no se acredita el alcance del apartado exacto. No inferir colectivos del tema, ni derechos vigentes a partir de una votación. Las incorporaciones futuras conservan el mensaje de dato pendiente si no hay evidencia. No se cambian registros, huellas ni automatizaciones.


## Alcance material del catálogo (2026-12-05)

El usuario solicita retirar votaciones menores que no puedan afectar directamente a la ciudadanía. Se conserva el registro original y se añade una selección pública única tras reconciliación por identidad: incluidas, fuera de alcance y pendientes. Se incluyen decisiones normativas materiales (convalidación/derogación, aprobación/rechazo, toma en consideración, devolución y enmiendas sustantivas con alcance acreditado), no mociones/PNL no vinculantes, comisiones/investigaciones, prórrogas, avocaciones, trámites de decreto como proyecto ni organización interna. Una aprobación no prueba vigencia y un rechazo de reforma material sigue siendo relevante. Se revisan explícitamente 62 actos del corte, con motivo por identidad; los tipos excluidos se reconocen de forma uniforme. Casos dudosos, especialmente bloques de enmiendas y tratados sin efecto concreto cotejado, permanecen en cola. Nuevos actos solo se admiten con vinculación material verificada o coincidencia de fase legislativa decisiva y medida específica identificada en título oficial, sin inferir su resultado. La selección se aplica a todas las vistas y rutas por alias; los favoritos retirados se conservan localmente sin ficha activa. Se reduce la recuperación auxiliar de expedientes de actos claramente excluidos, sin borrar datos ni detener adquisición general. Marco: https://www.congreso.es/es/cem/tit5, https://www.congreso.es/es/web/guest/cem/tit6, https://www.congreso.es/es/cem/tit10. Pendiente pruebas y publicación. No avanzar a fase 3.

La primera CI 47532219008 detectó un error de tipado en el nuevo test del comparador: recibe objetos ComparisonGroup, no cadenas. Corregido sin modificar el motor ni reducir la cobertura. Pendiente nueva validación.

Segunda ejecución [47532330302](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47532330302): tipado y pruebas unitarias/integración superados, 42 fichas públicas auditadas. Tres pruebas E2E conservaron expectativas obsoletas (trámite de autónomos retirado, enmienda organizativa y moción retiradas, resultado de devolución de violencia vicaria ya acreditado). Se corrigen con comprobaciones equivalentes de actos incluidos y exclusiones explícitas. El registro de 125 actos se reparte en 37 relevantes, 77 excluidos y 11 pendientes antes de reconciliar otras fuentes. Pendiente última CI y despliegue. El criterio se documenta como APP-017.


## Fichas visuales y lectura individual (2026-12-05)

Último alcance publicado y verificado: [47532646070](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47532646070), 42 fichas, 182 pruebas unitarias/integración y 61 de navegador. El usuario solicita implementación directa, no prompts. Se añade lectura individual de 42 actos por identidad/alias (punto clave y límites), basada en el contenido editorial y documentos vinculados; no es una revisión completa de vigencia. Se incorporan cuatro resultados formales cotejados con fuentes oficiales: dos enmiendas de protección del acceso a clínicas (DSCD-14-PL-156, p. 89; BOCG-14-B-167-4, pp. 15–17), RDL 23/2026 (BOE-A-2026-18828 y 19845) y toma en consideración de Formentera (BOCG-15-B-6-2; reforma posterior BOE-A-2026-10881). Se mantiene cautela para el bloque de enmiendas y expedientes pendientes. La captura de los PDF del Congreso no respondió; se cotejó el texto extraído. Nueva marca temática vectorial, panel Lo esencial, límites, índice interno con foco sin alterar hash, cronología jurídica con fuentes y grupos adaptados al móvil. Colores de sentido de voto neutrales existentes, no semáforo político. No se eliminan fuentes, controles ni contenido detallado. Prueba integral verifica las lecturas de todas las fichas del corte, móvil y navegación. Pendiente CI y despliegue; sin afirmar verificación jurídica exhaustiva.


Revisión complementaria: la primera CI 47534499081 superó 62 pruebas de navegador y auditó las 42 fichas con lectura individual. Se amplían otros dos actos de 29/09/2026 (notas oficiales 52453 y 52454), con cifras de propuestas de curso judicial y alcoholemia, no de legislación vigente. Se resaltan diez magnitudes con su contexto; se añaden hitos jurídicos posteriores de Formentera y entradas en vigor de eutanasia. Se contempla una lectura rápida genérica explícitamente pendiente de revisión para nuevas incorporaciones, para que las futuras actualizaciones no queden bloqueadas por exigir una nota editorial previa. Prueba de diagnóstico por ficha y de resultados, sin exigir que el catálogo futuro tenga exactamente 42 actos. Pendiente nueva CI y publicación.

## Navegación inferior · 2026-12-05

Revisar el resultado de Actions para el commit de navegación principal, incluido `tests/e2e/navigation.spec.ts`, y verificar el SHA de Pages. La barra reutiliza las cuatro rutas existentes; no se modificaron fichas ni fuentes. Pendiente comprobar dispositivo Android real y publicación.

La primera ejecución falló en el presupuesto de JavaScript, antes de Playwright. El contador se carga ahora de forma diferida; conservar el límite de 115 kB y verificar el nuevo despliegue.

Verificada la publicación de la barra inferior en [47536454021](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47536454021). Siguiente ajuste: cabecera fija y navegación inferior como único retorno general; mantener el contexto de los enlaces de ficha, los filtros y los destinos del índice interno. Revisar la nueva CI y SHA público.

Cabecera y barra publicadas en [47537123520](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47537123520). Corrección siguiente: `voteDecision` separa la devolución del resultado formal; revisar las pruebas del catálogo completo y del filtro, y confirmar el despliegue.

Auditoría de 42 fichas superada en 47539099702; corregida la advertencia de incertidumbre de la iniciativa en el resumen. No se suprimen pruebas. Revisar CI y Pages.

Corregidos los dos fallos E2E de 47539181083: etiqueta accesible Resultado y excepción estricta para el texto oficial del Reglamento. Verificar nueva CI y publicación.

Devoluciones publicadas en [47539801410](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47539801410). Portada editorial implementada conforme al diseño aprobado; comprobar la matriz de capturas, contraste y métricas en `tests/e2e/design.spec.ts`, el presupuesto de tamaño y el SHA de publicación. La revisión de dispositivo Android físico sigue abierta.

Corregido el doble escape de la expresión regular de la prueba del contador de portada; mantener la comparación con cobertura, el contraste y la matriz responsive. Comprobar la ejecución nueva y el SHA servido.

La portada superó 65/66 E2E; se corrige la altura excesiva en móvil estrecho detectada en 47541577943. No se modifica la prueba ni se ocultan datos. Confirmar nueva CI y HTTPS antes de declarar publicado.

En 47541851000 la altura de portada en claro a 320 px pasó; contraste oscuro falló por el analizador de hex abreviado de la prueba (la cifra coincide con tratar #fff como rojo). Se normaliza y se añade regresión; conservar todos los umbrales, esperar validación completa de Actions y confirmar HTTPS antes de declarar publicado.

Portada validada: 185/185 unitarias y 67/67 navegador en 47542127290 (intento 2); publicación bloqueada por artefacto duplicado. Se separan nombres de paquete Pages por intento de preparación y se enlaza el output al despliegue. Comprobar nuevo flujo y SHA HTTPS; no confundir validación con publicación.

Portada editorial publicada en [47543408372](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47543408372). Nueva fase: cabecera de utilidades y autoría autorizada. Verificar `tests/e2e/header-tools.spec.ts`, los recorridos existentes de marca, PWA, fuentes y navegación, el presupuesto de tamaño y el SHA de publicación. La instalación depende del navegador y la comprobación en Android físico sigue abierta.

CI 47545148524: 70/71 E2E; las nuevas utilidades pasan, pero la prueba histórica de rutas retiradas contradice la recuperación aprobada de metodología y fuentes. Se conserva la prohibición de las otras cuatro rutas y se exige acceso a las tres vistas informativas y cuatro destinos inferiores. Revisar siguiente CI y SHA público.


## Auditoría responsive integral (2026-12-05)

Revisión estática sobre `6d37ea8e`, cuyo despliegue [47551154453](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47551154453) superó la validación y HTTPS. Se prepara ajuste de zonas seguras, reserva inferior según altura real y barras compactas en paisaje, sin modificar datos ni rutas. La nueva matriz Playwright recorre portada, ficha y desplegables, comparación con grupos seleccionados, novedades, preferencias, avisos y páginas informativas, con ambos temas y seis tamaños. Pendiente ejecución de CI de esta rama, revisión visual y verificación física de Safari/iOS, Android/PWA y otros motores; no se da por aprobada la matriz antes de obtener los resultados.


La revisión responsive `88795b0` quedó publicada y verificada por HTTPS en [47552948544](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47552948544), con 262 pruebas superadas. Nueva fase 2026-12-05: `fix/vote-card-touch-and-spacing`, restauración de relleno en `.vote-brief`, ajustes de reflujo y apertura de tarjeta por toque sin arrastre. Revisar CI de `tests/e2e/vote-card-touch.spec.ts`, conservar enlace nativo, favoritos y selección de texto; no integrar si falla. Pendiente validación física y aprobación de publicación.

La revisión `c1c8eff` de tarjetas quedó publicada y verificada por HTTPS en [47558797905](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47558797905), con 266 pruebas superadas. Nueva fase: `fix/coverage-below-topics`, reubicación del desplegable fuera y debajo del cuadro completo de exploración y filtros; comprobar CI y autorización de publicación, sin cambiar datos ni filtros.

Cobertura publicada en `312345e`, HTTPS confirmado en [47560724235](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47560724235). Nueva fase: `fix/clean-vote-links`, retirar subrayados de títulos y accesos documentales principales con señales visuales alternativas y conservar enlaces de texto corrido. Revisar CI, incluida la prueba de estilos y accesibilidad; pendiente publicación autorizada y comprobación física.

Estilo de enlaces publicado en `f6d9721`, HTTPS confirmado en [47561676998](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47561676998). Nueva fase: `fix/shared-news-vote-cards`, componente común de tarjetas, conserva distinción de fecha del hecho y votación, fuentes específicas, filtros, favoritos y gestos. Revisar CI de `tests/e2e/news.spec.ts` y regresión de fichas; no integrar si falla. Pendiente autorización de publicación y prueba física.

## Novedades: revisión de fase 1

La propuesta se prepara en `review/novedades-fase-1`. No fusionar ni desplegar sin confirmación explícita. Revisar las comprobaciones de la PR (incluidas las capturas y pruebas de Novedades), resolver cualquier fallo y solicitar aceptación. Las fases posteriores de contenidos, búsqueda y optimización del contador no forman parte de esta rama.

## Novedades: fase 2

Fase 1 publicada y verificada por HTTPS en la ejecución 47565522360. Revisar la propuesta `review/novedades-fase-2`: verificar CI, comprobar los textos de las cuatro categorías y resolver fallos antes de solicitar aprobación de publicación. No confundir la consecuencia de una votación con un hito legal. La fase 3 (búsqueda y filtros temáticos) queda fuera del alcance.


## 2026-12-05 · Filtros de Novedades (revisión visual)

- Se corrige el ancho ajustado al contenido heredado por los botones: los periodos ocupan su celda completa, las secciones separan título y recuento en pantallas estrechas y los tipos de novedad se organizan en filas de ancho completo en móvil. Selección de alto contraste, textos y márgenes interiores, sin truncar etiquetas.
- Se añaden pruebas de geometría de texto y controles a siete anchos, en temas claro y oscuro y ambas vistas. Validación y publicación pendientes; se integra en la rama de revisión de fase 2.

## 2026-12-05 · Novedades, fase 3 (revisión)

- Búsqueda sin tildes y por todos los términos; filtros combinables de tema, tipo, periodo y temas seguidos. Recuentos de la sección sobre resultados filtrados y contador general semanal independiente, compartido desde App. Selectores nativos etiquetados, cronología por fecha real y carga progresiva; los enlaces antiguos de página se interpretan como número de bloques visibles.
- Retorno con filtros y posición local de sesión; compartir el hecho por su identificador y fecha, con API nativa o copia de enlace. Los enlaces no contienen preferencias. Mi espacio enlaza a las novedades de temas seguidos. Sin nuevos datos, dependencias ni servicios externos.
- Se añaden pruebas unitarias y de navegador. Pendientes CI y autorización de publicación. Fase 2 publicada y verificada por HTTPS en la ejecución 47567721256.

La primera CI de fase 3 (47569030451) superó 194 pruebas unitarias/de integración, lint, tipos, datos y compilación, pero el artefacto excedió el presupuesto de 115 kB gzip de JavaScript inicial. La revisión difiere la importación del constructor de novedades y del historial, manteniendo el límite sin modificarlo. Verificar de nuevo el artefacto y la suite de navegador antes de fusionar.

La CI 47569545733 confirmó 194 pruebas unitarias/de integración y el presupuesto inicial (102247 bytes gzip), con 88/93 pruebas de navegador. Se corrigen etiquetas accesibles explícitas, el argumento numérico de la comprobación de desplazamiento y la reutilización persistente del historial inmutable con validación en cada lectura; caché limitada y descartada ante fallo. Pendiente nueva CI.

La revisión 5730835 superó CI 47570056837 y memoria 47570056823. Se reconcilia con main 1c5376f, que reordena la navegación y ajusta Más filtros en Votaciones, conservando ambas modificaciones y sus pruebas. Validar la integración antes de publicar.

## 2026-12-05 · Novedades, fase 4 (revisión)

- Distribución diaria de los 40 trabajos del Congreso: 16 para el año vigente, 15 para años anteriores (desde 2025 hasta 2020 en 2026, rotación por año), 9 para catálogos y documentación. Las cuotas son preferencias de selección: se presta capacidad no utilizada a otros bloques. El año vigente cambia automáticamente en enero; el año anterior pasa al histórico. Se conserva el registro y sus puntos de control, el límite de llamadas, el ámbito desde 2020, la exclusión del Senado de la adquisición parlamentaria pública y el horario existente. No se aumenta la cuota de IA ni se automatiza la validación jurídica humana. El flujo semanal sigue preparando borradores, no leyes verificadas.
- Informe opcional compatible con cortes anteriores: trabajos distintos intentados, recuperados, con error y pendientes por bloque en el último día registrado. La fecha de consulta no implica éxito ni cobertura completa. La sección Novedades muestra fuentes, últimas fechas y horario programado, bajo demanda.
- Cronología relacionada bajo demanda por vínculos documentados y claves de normas; al consolidar un mismo hito se conservan todos los votos relacionados sin cambiar su identificador compartible. Se distingue fecha del hecho, incorporación, consulta y revisión cuando constan; no se fabrican hitos ni se promete exhaustividad del historial. Indicadores de explicación separados de la evidencia del hecho.
- Pendientes CI y publicación autorizada. Fase 3 publicada y verificada por HTTPS en la ejecución 47571967634. La primera ejecución real del nuevo reparto requiere comprobar el informe tras activar la revisión en main; los ensayos de PR no consultan fuentes reales ni escriben en el registro público.

La CI 47573590652 superó 198 de 199 pruebas. El ensayo simulado del reparto diario agotó los cinco segundos al esperar los intervalos reales de recuperación HTTP 503; se utiliza ahora un reloj virtual que conserva la semántica de espera sin retrasar la prueba. No se modifican las pausas de producción ni las aserciones. Pendiente nueva CI.

## 2026-12-05 · Desglose de votos visible en la ficha (revisión)

- Se elimina el desplegable «Ver votos por grupo». El componente `CongressGroups` aparece directamente debajo del resultado general, antes de los accesos documentales. Mantiene el diseño de tabla en escritorio y tarjetas en móvil, cifras, barras, fuentes y el mensaje explícito cuando no hay desglose. «Ver detalles» conserva su comportamiento. Se ajusta la impresión para permitir que la tabla larga pagine por filas.
- Se actualizan las pruebas de todas las fichas, orden de lectura, teclado, recarga sin conexión y adaptación a dispositivos. No se modifican votos ni datos. Pendiente CI y autorización de publicación.

## 2026-12-05 · Apariencia activa y simplificación de filtros (revisión)

- El botón de cabecera muestra sol en claro y luna en oscuro, incluso cuando se sigue el sistema. Conserva el nombre accesible estable «Modo oscuro», `aria-pressed` y un título que indica el estado y la acción. No cambia la persistencia ni el menú de apariencia.
- Se retira el selector Legislatura de Más filtros. Asunto a ancho completo; año y grupo en la primera fila, resultado y situación jurídica en la segunda, dos columnas iguales desde 576 px y una en móvil estrecho. Los enlaces y búsquedas antiguas con legislatura conservan su semántica y muestran un aviso con acción explícita para eliminar ese criterio sin perder los demás; no se ofrecen nuevas selecciones de legislatura. Sin cambio en el registro ni la identidad parlamentaria.
- Pruebas de iconos, cambios de sistema, persistencia, compatibilidad de rutas antiguas y retícula en seis perfiles. Desglose visible de la ficha publicado y verificado por HTTPS en la ejecución 47575813722. Pendientes CI y autorización de publicación de estos dos ajustes.

## 2026-12-05 · Simplificación de Más filtros (revisión)

- Votaciones conserva Tema como selector principal y solo Asunto o expediente, Año, Resultado y Situación jurídica como criterios adicionales. Se eliminan los selectores de grupo y la casilla de explicación; Situación jurídica ocupa una fila completa. No se restringe por documentación o grupo en nuevas búsquedas, ni se cambian datos, indicadores documentales, fichas o Comparar.
- Por compatibilidad, enlaces y preferencias anteriores con legislatura, grupo o explicación conservan su semántica. Cada criterio retirado activo aparece explícitamente en Más filtros con acción de eliminación individual. No se alteran silenciosamente las búsquedas guardadas. Se actualizan recorridos de enlaces antiguos, reflujo en seis perfiles y ausencia de controles retirados. Pendientes CI y autorización de publicación. La revisión de icono de apariencia y legislatura anterior quedó publicada en 47578907393.

La CI 47579789542 superó las 199 pruebas unitarias/de integración, lint, tipos, datos, compilación y presupuesto de arranque (102648 bytes gzip), y 91/97 de navegador, incluidas las 42 fichas. Los seis recorridos de adaptación agotaron su tiempo al buscar mediante etiqueta exacta el selector genérico de año, cuya etiqueta implícita incorpora opciones en la consulta de Playwright. Se añade `aria-label` explícito al componente FilterSelect, y se verifica el selector mediante rol y nombre exacto con espera acotada; se conservan todas las comprobaciones geométricas y de navegación. Pendiente nueva CI antes de publicar.

## 2026-12-06 · Lenguaje ciudadano en Cobertura y calidad de los datos (revisión)

- Se reorganizan todos los textos del desplegable de Votaciones en cinco bloques: qué puedes consultar, qué queda fuera y por qué, cuándo se revisó la información, búsqueda de información en el Congreso y revisión del BOE. Etiquetas y avisos explican la diferencia entre localizar, obtener datos y verificar un cambio de derechos. Las cifras no cambian. Las consultas pendientes no equivalen a votaciones faltantes; latestResolved es la fecha más reciente con adquisición resuelta (incluye días sin edición), no la verificación jurídica de todos los días previos. Se mantiene la carga bajo demanda y la alternativa de reconsulta ante un fallo. Sin cambios en datos, automatización ni otras secciones.
- Se actualizan recorridos de texto, reflujo y error/reintento. Pendiente CI y autorización de publicación. La simplificación de filtros fue publicada con HTTPS en 47581467111; esta revisión parte de main 37bf20a, que ya incorpora el nuevo logo parlamentario.

## Auditoría integral — lote 1 (2026-12-06)

Publicación inicial verificada en Actions 47635362335. Segundo contraste jurídico: cinco comparaciones antes/propuesta/resultado y situación jurídica acotada a la medida. Véase [registro persistente](FICHA_AUDIT_PROGRESS.json). Pendientes: CI del segundo cambio, publicación, comprobación visual independiente y cotejo nominal de grupos y composición histórica. No certificar la auditoría íntegra por el mero resultado de CI.

## Lote 1 — contraste nominal y público (2026-12-06)

Se prepara el flujo de solo lectura `Auditoría nominal y visual lote 1`, con evidencia de fuentes y capturas en tres resoluciones. El estado está en [FICHA_AUDIT_PROGRESS.json](FICHA_AUDIT_PROGRESS.json). No asignar los votos de grupo vacío hasta comprobar los nombres y altas/bajas. La nota ciudadana aclara esta limitación. Pendientes: analizar informes y artefactos, comprobar composición independiente y publicar la nota si supera CI.

## Lote 1 — evidencia recuperada (2026-12-06)

[Actions 47641069163](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47641069163) recuperó cinco PDF y cinco JSON originales (350 nombres por acto, huellas JSON coincidentes, subtotales exactos) y verificó las 15 visitas en Pages. El BOCG-14-D-30 acredita que Medel y Pita tomaron posesión el día 4 y fueron dadas de alta en GCUP-EC-GC el 5. Se conservan los votos sin grupo del día 4. Se añade la nota específica y los PDF a las fichas. Pendientes: CI del cambio, despliegue y cotejo PDF línea a línea si se desea cerrar la auditoría documental al máximo nivel. El informe y los límites quedan en [FICHA_AUDIT_PROGRESS.json](FICHA_AUDIT_PROGRESS.json).

## Relevo: simplificación 2026-12-06

Rama `feature/fichas-esenciales-20261206`: [política común](FICHA_POLICY.md). Preparar PR, revisar CI del head exacto y no fusionar/publicar hasta autorización expresa nueva. La publicación PR50 anterior se conserva como último despliegue acreditado.

PR 51 sigue abierta: head inicial 194be0cfad2cd640d172b990ada1a59d1215bb04 con dos fallos de Playwright, reparados en 6b5f4387d4b7f1e7e11423c99564baa57587874e. La memoria y las pruebas adicionales quedan en la revisión posterior. Recuperar el head exacto vigente y revisar sus controles en Actions. Las ejecuciones 47674482295/47674482309 corresponden a la revisión intermedia, no son certificación de la final. No publicar. Ver `fichaPolicyMigration.validation` y `activePending` en el registro diario.

PR 51, revisión 005cb1bcc5a843c3da70c5fe72db37786b50a449: memoria 47674671902 correcta; aplicación 47674671945 con 225/227 unitarias/integración. Las comprobaciones específicas de adquisición diaria Congreso/BOE y omisión de comparación opcional pasan. Los dos fallos son fixtures semanales: fecha de reintento anterior a siete días y fechas from/to heredadas de la ventana antigua. Se corrigen y se añaden comprobaciones del contador y reentrada a 90 días. CI del head nuevo pendiente; no se ha ejecutado Playwright en esta revisión fallida. NO PUBLICAR.

PR 51, revisión 400f26a169ffa029a345d5de9371ed19217e1833: 227/227 unitarias/integración superadas en 47675066491, lint correcto, Chromium instalado. TypeScript detectó TS2322 en fixture semanal por pendingBoe opcional frente a obligatorio en collectWindow; se añade [] al mock. No llegó a ejecutar navegador. Control de memoria: job correcto, ejecución completed/success. Pendiente CI completa del nuevo head. NO PUBLICAR.

PR 51: revisión 822a67ee768a3ca931d95a818303040c65bda30b validada sin errores (47675404092: 227/227 unitarias/integración, 106/106 Playwright, 48/48 fichas con lectura individual, lint/tipos/datos/build Pages correctos; 47675404047: memoria correcta). Base 4f176d3c9635b7441d67c76762a13457e1780ea7 compatible, sin fusión. Aviso no bloqueante de Vite sobre carga nativa futura. La prueba de adquisición utiliza fuentes simuladas, no cron productivo. El commit que registra esta evidencia modifica únicamente documentación; comprobar CI del head exacto antes de integrar, y registrar su resultado en comentario PR 51 sin generar otro commit de memoria. Estado: NO PUBLICAR, autorización expresa pendiente.

## Cierre PR 51 — publicación acreditada

PR 51 integrada y publicada con autorización expresa, head c11bcf3e133e89385be4d874f4de46328f2b92f4; revisión pública 2bf54048e3ee10ce27bb06cbbe49689abb471bb3, ejecución 47678456802 exitosa a 2026-12-06T17:24:11Z. Jobs 146173650502 (227 pruebas unitarias/integración y 106 Playwright, 48 fichas) y 146174853144 (HTTPS y revisión exacta). Memoria 47678456834 correcta. Consultar fichaPolicyMigration.publication y activePending en DAILY_AUDIT_STATE.json. Preservar el corte anterior de auditoría jurídica y evidencias nominales; no repetir la publicación. Próximo control: ejecución real programada, no confundir con las pruebas simuladas. El commit de cierre solo cambia docs; no dispara otro despliegue. Toda nueva corrección del auditor requiere autorización independiente.

## Rendimiento 1–2 (2026-12-06) — cierre publicado

[Informe de optimización y publicación](PERFORMANCE_PHASES_1_2.md): PR 54 integrada y HTTPS verificado como `97d7d7c83eac49e38d17933dd0c0080a2a178393`, ejecución 47713072474 success. No repetir publicación. Revisar la primera adquisición programada real y métricas de caché de main, conservar los límites, descansos y publicación manual del Auditor. Fases 3–7 requieren encargo independiente; no implementar por defecto.

## Seguimiento de rendimiento productivo (2026-12-07, 00:04 Madrid)

Primer cron posterior a PR 54 aún no observado; consulta anterior a 05:41. [Punto de partida y protocolo de comparación](PERFORMANCE_PHASES_1_2.md#control-previo-al-primer-cron-productivo--2026-12-07-0004-madrid). Repetir consulta después de la ejecución efectiva, no generar un disparo manual ni publicar para comprobarla. Preservar el estado de auditoría jurídica y las autorizaciones anteriores.

## Novedades: relevo 2026-12-07

La revisión prioriza las votaciones recientes sin cambiar fuentes, registros ni automatizaciones. Consultar [criterios de diseño](DESIGN_SYSTEM.md#2026-12-07--votaciones-recientes-primero-en-novedades). Para publicar, obtener autorización, comprobar CI de la revisión exacta y verificar posteriormente el marcador público de Pages.

## Comparar: relevo 2026-12-07

El rediseño no cambia las rutas ni la procedencia del dato. Verificar los casos del [recorrido de Comparar](../tests/e2e/group-comparison.spec.ts), incluida la copia del enlace y los datos incompletos. Para cerrar la entrega autorizada, comprobar CI y la revisión pública por HTTPS.

## Seguimiento productivo PR 54 — 2026-12-07

Primer run schedule 47759393414 success; 261 s, 63 peticiones instrumentadas, caché fría guardada (34 archivos), 28 registros nuevos y 48 fichas sin incremento. Segundo run no localizado a las 07:58 Madrid. [Informe](PERFORMANCE_PHASES_1_2.md#primer-cron-productivo-observado--2026-12-07-0758-madrid). No atribuir mejora causal a PR54 sin comparar ejecuciones equivalentes calientes; conservar política jurídica y autorización manual. No publicar desde el control.


## Segundo seguimiento productivo PR 54 — 2026-12-07

Schedule #122 [47775983716](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47775983716) success, ~195 s por logs; restauración exacta de caché del primer cron, 34 archivos, 3 consultas reales y 0 aciertos documentales; histórico diario omitido. 234 registros y 48 fichas sin cambio. HTTPS dd494a9... verificado. Véase [informe detallado](PERFORMANCE_PHASES_1_2.md#segundo-cron-productivo--2026-12-07-0945-madrid). Pendiente medición caliente con adquisición histórica comparable; no publicar ni modificar Auditor o fases 3–7.


## Prueba nominal anticipada — 2026-12-07

Run 47787842379, job 146522417689, scope lot-18, OBSERVATORIO_FRESH_SOURCES=0. Inicio 09:13:56 UTC; job 09:14:00–09:14:24 UTC (24 s), cotejo 18 s incluyendo instalación Poppler. Restaurada clave de producción observatorio-source-docs-v1-Linux-47775983716-1-prepare (100551 bytes comprimidos). SOURCE CACHE nominal: networkRequests=9, diskHits=0. Tres actos, 1049/1049 filas PDF/JSON coincidentes, totales globales y grupos correctos, sin diferencias. Guardada clave observatorio-source-docs-v1-Linux-47787842379-1-audit-new, 40 archivos/1804753 bytes frente a 34/1282687 previos. Evidencia: https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47787842379. Sin publicación ni modificación de datos. Repetir mismo lote con fresh_sources=false permitiría comparación homogénea; no afirmar ahorro hasta medirlo. La ejecución diaria completa sigue pendiente de comparación.

## Caché del lote 18 verificada — 2026-12-07

Auditoría completa [47788723892](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47788723892) cancelada. Repetición manual [47789245668](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47789245668) en `main` con `scope=lot-18`, `revision` vacía y `fresh_sources=false`: restauró la caché del lote anterior (47787842379), reutilizó seis documentos, redujo peticiones al Congreso de 9 a 3 (−66,7 %) y cotejó 1.049/1.049 filas sin errores ni cambios de huellas. No hubo ahorro de tiempo: el paso nominal pasó de 18,170 a 27,517 s, con casi toda la diferencia en la preparación de Poppler. Véase [medición y límites](PERFORMANCE_PHASES_1_2.md#repetición-nominal-con-caché-del-lote-18--2026-12-07-1023-madrid). Sigue pendiente una medición equivalente de adquisición diaria; esta prueba no la sustituye. Solo se actualiza memoria; sin cambios de código, datos, cuotas o reglas ni despliegue.


## Banco rápido aislado (propuesta sin publicar)

Rama perf/rapid-cache-benchmark: workflow rapid-cache-benchmark.yml, pruebas unitarias sin red en PR, medición real exclusivamente manual. Mismo runner, Poppler una vez (si existe no instalar), caché temporal independiente con TTL y validación originales, lote 18 fijo, límite de 12 llamadas urlopen instrumentadas por prueba doble (no cuenta redirecciones HTTP internas), sin IA ni cambios en datos o reglas. Mide preparación, apertura de red (no lectura completa), lectura/escritura de caché, extracción PDF y total; coteja informes completos salvo procedencia y exige 1049 filas, seis aciertos y 9→3 peticiones. Alternativas: imagen preinstalada o contenedor fijado por digest requieren medir descarga y mantenimiento; caché de paquetes puede no compensar; runner propio añade coste y seguridad. No se adoptan sin evidencia. Pendiente CI y ejecución manual real; no fusionar ni desplegar sin autorización.


### Revisión PR 61

Head inicial b60de2fe19495562332d9bf26599b364a7c32108: 47792177305 correcto (4 pruebas unitarias sin red), 47792177007 memoria correcta, 47792176977 aplicación en curso al consultar; GitHub mergeable=true. Solo cuatro archivos de infraestructura y memoria. Revisión d2c7cd71e03348ccb033474d1878a24551c0480f añade tiempo de lectura de cuerpo HTTP separado de apertura y procesamiento residual, dos controles negativos (grupos y actos duplicados). Pendiente CI del nuevo head y prueba real manual; no afirmar ahorro medido. El límite de 12 llamadas de alto nivel no contabiliza redirecciones internas; no cambia políticas productivas. NO PUBLICAR.


### Medición real PR 61 — 2026-12-07

Ejecución 47794203917, head 859a0082c3d6f5352caa95836a9735307b97fc52, job 146543742617: éxito, seis pruebas unitarias, Poppler 24.02.0 preparado una vez, artefacto 16046629522. Aplicación 47794203876 y memoria 47794203881 correctas. Fría/caliente (s): total 9.419637434/1.085907527; apertura HTTP 8.389135859/0.117588905; lectura HTTP 0.118409880/0.061263951; lectura caché 0.001587922/0.003036372; escritura 0.004412720/0.000019897; PDF 0.050596973/0.042732737; residual 0.855494080/0.861265665. Ahorro 8.333729907 s (88.47%, 8.67x), 9→3 llamadas (66.67%), 0→6 aciertos, 1049 registros e integridad true; comparación completa salvo procedencia, hashes y totales iguales por control del script. Preparación fuera del total. Una pareja secuencial: latencia y calentamiento de red pueden influir, no extrapolar a producción. Disparador temporal retirado en a4690cab521942de3aacede63c6e2185adf1ff3d; CI posterior sin red pendiente. Sin fusión ni publicación, sin cambios de datos, cuotas o reglas. No repetir medición sin necesidad.


### Cierre e integración PR 61

Autorización expresa del head 3d0c9ecae8dab5c572100483485fd54b6116a3d0. Controles finales 47798601376 (6/6 sin red, medición real y Poppler omitidos), 47798601334 (179 Markdown), 47798601333 (237 Vitest y 125 Playwright) correctos; mergeable clean. Integrada exclusivamente PR 61 mediante merge 2fe4c211e5ca7f0e826dc33e6a6654b9c46868c1. Disparador real exclusivamente workflow_dispatch; no iniciar auditorías ni mediciones adicionales. Sin cambios de datos públicos, cuotas ni reglas del Auditor. Push de integración puede activar despliegue ordinario sin adquisición histórica; estado de despliegue pendiente de comprobar.

## Búsqueda, efecto y seguimiento de fichas — 2026-12-07

Tres cambios coordinados de interfaz para el catálogo público, incluidas las fichas ya publicadas y futuras. La búsqueda admite términos comunes y conserva los filtros y sus enlaces. El efecto documentado se distingue del resultado y no atribuye vigencia sin respaldo. Mi espacio conserva el seguimiento en el navegador, vincula hechos por identidad parlamentaria y muestra cuando no hay vínculo o novedad acreditados. No se modifican los cortes, documentos originales, resultados parlamentarios, cuotas, automatización ni el Auditor. Las PR ajenas quedan fuera.

## Auditoría multidispositivo ampliada — 2026-12-07

PR 64 audit/responsive-matrix. [Plan](RESPONSIVE_AUDIT.md). Main avanzó por PR 63 durante la preparación, reconciliado sin eliminar cambios ajenos. Verificar los tres motores y CI integral, corregir incidencias reales. NO PUBLICAR.

PR 64: primer CI integral 47804119990 aprobado (248 Vitest, 129 Playwright); primer diagnóstico multidispositivo 47804120088 en curso. Corrección geométrica de cabecera a 200 %, contador en flujo y reflujo de controles; seguimiento PR 63 y solapamientos añadidos a la matriz. Comprobar head nuevo, tres motores y CI integral. No integrar ni publicar.

Diagnóstico parcial 47804120088 recuperado tras cancelación: títulos desbordados en Avisos e información, lectura bloqueada por cabecera en 344/390 px a 200 %, etiquetas de grupos en Firefox y archivo de preferencias en WebKit. Correcciones de CSS y comprobación con selector abierto en PR 64. Repetir matriz, revisar logs por motor y no certificar hasta éxito. Sin publicación.

### Cierre PR 64 — 2026-12-07

PR 64 publicada con autorización expresa exclusiva del head 61700270fe57c254ffd4fc3e9a95433bfe0ac35f; merge ca9d95a43a90ecc78983f02df90eeade995e47bb, padres 9b59665e9709737369354444fd994c6bb2787731 y head autorizado. Matriz 47805537431 correcta: 60/60 por motor, 180/180, cero RESPONSIVE_ISSUES, 54 recorridos y seis transiciones por motor. CI 47805537448: 248 Vitest y 129 Playwright; memoria 47805537444 correcta. [Despliegue 47807253311](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47807253311) completed/success, prepare 146588280187 (248 Vitest, 129 Playwright, 48/48 fichas), persist 146590176449 omitido, deploy 146590173270 correcto, Verificar publicación HTTPS correcto, revisión exacta y manifiestos/recursos PWA, corte parlamentario y 404 comprobados. Cierre 2026-12-07T11:13:08Z (12:13 Madrid). Sin nueva adquisición, cambios de datos, reglas del Auditor, cuotas ni otras PR integradas por esta operación. La consulta HTTPS independiente desde el entorno de chat no estuvo disponible; la evidencia pública procede de la verificación HTTP real del workflow. Las pruebas de tres motores en Linux, reflujo de raíz y plegado simulado no certifican dispositivos físicos, Safari nativo, bisagra real, zoom OS ni lectores de pantalla. Autorización consumida.

No repetir la publicación. Para futuras modificaciones de interfaz, conservar CI habitual y ejecutar la matriz ampliada mediante despacho manual o cambios de su batería cuando proceda. No introducirla en el cron diario. Mantener autorización separada para cualquier PR pendiente.

## Correcciones de la revisión pública — 2026-12-07

La revisión de las 48 fichas publicadas en la versión 9b59665 comprobó que no había rutas de ficha duplicadas y que su efecto coincidía con la tarjeta. Se corrige el alcance del IMV, las fechas del subsidio y las etiquetas de inicio de tramitación con evidencia ya disponible, sin afirmar efectos actuales no acreditados. Comparar conserva los totales oficiales y excluye las adscripciones desconocidas de la comparación, vuelve al inicio de los resultados al paginar y explica las devoluciones. Fuentes diferencia conectividad y disponibilidad; Metodología describe la comparación de grupos. Mi espacio destaca las secciones con datos y conserva las preferencias locales. El ajuste de la PR 62 queda incluido en el cambio, sin integrar ese borrador por separado. Sin cambios en adquisición, Auditor, cuotas ni recuentos.

## Piloto de situaciones jurídicas — 2026-12-07

[Diez expedientes y catorce fichas](LEGAL_DOSSIER_PILOT_2026-12-07.md), con alcance y fuentes por caso. Correcciones propuestas en borrador, sin adquisición ni publicación. Conservar evidencia parcial, recuentos y aplazamientos; no integrar sin autorización posterior.

## Segundo lote de situaciones jurídicas — 2026-12-07

[Diez expedientes adicionales, once fichas](LEGAL_DOSSIER_LOT_2_2026-12-07.md), acumulados con el piloto en la PR 66. Quedan seis pendientes genéricos con trabajo en PR 44–46; conservar su trazabilidad y no integrar por arrastre. No se declaran fichas completamente verificadas y el despliegue requiere autorización expresa del head final.

## Cierre de pendientes genéricos de situación jurídica — 2026-12-07

[Últimas seis fichas](LEGAL_DOSSIER_LOT_3_2026-12-07.md) en el borrador acumulado #66: 31 fichas enriquecidas y las 48 con situación concreta o evidencia de alcance acotado. Mantener advertencias y pendientes específicos: no es una certificación jurídica integral. Las PR 44–46 no se integran ni cierran. Publicación solo con autorización expresa del head final validado.

### Publicación de los tres lotes jurídicos — 2026-12-07

Se publicó exclusivamente la PR 66 tras la orden expresa del propietario sobre el head `b6fdae3c6fd3c7cb0969f87c7a815226fbfb20f3`. Revisión pública exacta: `1b25958155d0517542ab5bd380e97569a6c1adc2`; [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47817133481) correcto a las 2026-12-07T12:12:40Z (UTC). CI del head validado: aplicación 47816044760 y memoria 47816044612. Pasaron 253 pruebas unitarias/integración y 142 recorridos de navegador; 48 fichas comprobadas. La verificación pública HTTPS confirmó el marcador exacto, cuatro fichas y el filtro jurídico a 390 px. Resultado: 31 fichas enriquecidas en 26 expedientes y ninguna con «Pendiente de verificar» genérico. Se mantienen los límites por artículo, los pendientes operativos y la prohibición de publicación automática del Auditor. No se integraron las PR 44–46, ni se cambió la adquisición, los recuentos, las cuotas o las reglas. Autorización consumida.

## Botones de tema en Votaciones — 2026-12-07

Cambio preparado en borrador, sin publicar. Una sola cuadrícula de botones sustituye los nueve accesos y el desplegable redundante: ofrece icono y nombre para todas las categorías del catálogo y «Todos los temas». Sigue siendo un filtro de selección única, conserva las URL, el resto de criterios, las fichas y los seguimientos. Mantiene recuentos ajustados a los filtros, valores cero e indicadores recientes. Comparar y Novedades no cambian.

Publicada exclusivamente la [PR 67](https://github.com/ivirocker/observatorio-de-derechos/pull/67) bajo autorización expresa. [Despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47834129749) correcto, revisión pública `fcd65d81bb118ce1b87c3e8dc17397f0244b3533`. Superadas 253 pruebas unitarias/integración y 143 recorridos. Comprobados por HTTPS en Chromium móvil los 28 botones con icono, la selección y el retorno a «Todos los temas» sin perder la búsqueda ni el año. Sin cambios en datos ni otras PR integradas.

## MEJ-001: candidato independiente de los cinco IDs verificados — 2026-12-07

[Borrador #69](https://github.com/ivirocker/observatorio-de-derechos/pull/69), [alcance y pruebas](MEJ_001_VERIFIED.md), [registro de los 40 IDs](IMPROVEMENTS_CONTROL.json). Solo 10, 20, 21, 26 y 28. No integrar ni publicar sin autorización separada sobre su revisión exacta. La PR 68 conserva como referencia los cotejos parciales 11/35, pero también contiene los cambios extraídos: no integrarla por arrastre ni duplicar el trabajo. No reconsultar fuentes aplazadas durante esta separación.

### Publicación exclusiva de la PR 69 — 2026-12-07

Autorizada e integrada exclusivamente la PR 69, head `3061018c597ff2e95e09563f95efeefc7fcf6404`. La web sirve la revisión exacta `c7499094a51ceaf930c3cb0e6ed1958be1c13e73`; [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47844398285) completado a 2026-12-07T14:42:08Z (UTC). CI del head 47843450418 y memoria 47843450479 correctas; 257 pruebas unitarias/integración y 148 recorridos de navegador. La verificación pública independiente en Chromium a 390 px comprobó las fechas y los faltantes de ficha, los denominadores de Comparar, la cobertura por año/tema y el orden en Mi espacio con preferencias locales preservadas. PR 68 excluida, incluidos 11/35. Nada nuevo en datos, recuentos, adquisición ni Auditor. Autorización consumida.

## Publicación exclusiva de la PR 73 (MEJ-002/32) · 2026-12-07

Autorización condicionada del propietario: se integró solo [#73](https://github.com/ivirocker/observatorio-de-derechos/pull/73), head `606f4535338d4e87aa5ee58b46e4d453ac2addc2`. El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47850405908) sirvió la revisión `b2b1689a7565c54347fb37d0e768385eda400cfa` a las `2026-12-07T15:12:32Z`. Controles de aplicación y memoria correctos (257 Vitest y 149 Playwright); comprobación HTTPS independiente con apertura de Votaciones y ficha en perfil Pixel 7 emulado. De las 30 cargas de laboratorio, las medianas LCP son 2,36 s en Inicio, 2,32 s en Votaciones y 2,23 s en ficha; CLS máximo 0,011. KI-010 sigue abierto para la validación en campo. La PR 72 no se integra porque el ID 38 sigue en ejecución. No se integraron las PR 68, 70 ni 71. Sin cambios en datos, recuentos, horarios, reglas o cuotas del Auditor. Véase [MEJ-002](https://github.com/ivirocker/observatorio-de-derechos/blob/7e11894397b4a0b6050ca63fd0aa933556b730ae/docs/MEJ_002_REPORT.md).

## Publicación exclusiva de la PR 74 (MEJ-002/40) · 2026-12-07

Se publicó únicamente [#74](https://github.com/ivirocker/observatorio-de-derechos/pull/74), con autorización expresa para el head `e0e90ed16a283e30bf89ae455ae4a058c96757ca`. El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47860595644) sirvió la revisión exacta `fbd9a333fe4954fdc7cfc5cd0b16271e03f7d9c9` a las `2026-12-07T16:02:17Z`. Controles correctos: 258 Vitest y 150 Playwright. Verificación independiente por HTTPS y Chromium a 320 px: Novedades muestra la cola, histórico, aplazamientos y etapas de cobertura; Votaciones conserva 48 fichas. Sin nueva adquisición ni cambios en votos, presupuestos, prioridades, horarios o reglas del Auditor. Se mantiene la comprobación del 8 de diciembre de 2026 a las 08:00 de Madrid. La ampliación histórica (#75), los cotejos (#71) y el borrador de registro (#76) siguen sin integrar. Véase [MEJ-002](https://github.com/ivirocker/observatorio-de-derechos/blob/e8adbce0844ca3c8399cf7a0f4fdcb9ca5e41b0e/docs/MEJ_002_RESUME.md).

## ID 15 · Novedades sin consultar — 2026-12-07

[PR 77](https://github.com/ivirocker/observatorio-de-derechos/pull/77) separada de otras mejoras, implementación `c3e1e7ee9c219299a29e2b1871cb7cbd516ec808`. [Alcance, decisión local y pruebas](ID15_NOVEDADES.md); [registro de 40 IDs](IMPROVEMENTS_CONTROL.json). Mantiene las 48 fichas de partida, el diseño de Novedades, enlaces y adquisición. Sin cuentas ni cambios del Auditor. Consulta el head de entrega y sus comprobaciones en la PR. No integrar, publicar ni desplegar sin autorización expresa posterior del head exacto.

## Publicación exclusiva de la PR 77 · 2026-12-07

Iván autorizó solo la [PR 77](https://github.com/ivirocker/observatorio-de-derechos/pull/77), head `f7abe21177221d99b8dedfb3b872b61385bb85f6`. El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47881234446) sirvió la revisión exacta `98d6212a9b59b331e33b5e438e21ae4c24e8cb25` a las `2026-12-07T17:41:59Z`. La aplicación, la memoria y la matriz Chromium/Firefox/WebKit pasaron sobre el head autorizado (runs 47878316093, 47878316288, 47878316335). Verificación HTTPS independiente en Chromium emulado a 320 px, tema oscuro y texto al 200 %: primera visita sin contador; en un perfil de prueba, 48 pendientes, 47 tras abrir la primera ficha, cero tras marcar todas, y estado persistente tras recargar. El catálogo conserva 48 fichas. Sin nueva adquisición, cambios en datos, cuotas ni Auditor; no se integraron otras PR.

## Preparación del lote histórico de la PR 75 — 2026-12-07

[Informe](MEJ_002_HISTORICAL_NEXT.md) y [PR 75](https://github.com/ivirocker/observatorio-de-derechos/pull/75): el candidato actualizado no modifica las 48 fichas anteriores ni los 234 registros. Solamente añade cuatro actos ya recuperados. ID 38 sigue en ejecución. No publicar sin autorización expresa de la revisión probada.

## Publicación exclusiva de la PR 75 — 2026-12-07

Iván autorizó solo la [PR 75](https://github.com/ivirocker/observatorio-de-derechos/pull/75), head `b0b6285d0b74c50b191014b802bcca6cb5249fcf`. El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47884934017) sirvió la revisión exacta `d9ca358f90ad7646ecf67f87ccfd60b6cc7b7835` a las `2026-12-07T18:00:55Z`. CI del head: aplicación y memoria correctas (263 Vitest, 157 Playwright). Validación pública independiente por HTTPS a 390 px en Chromium oscuro: 52 fichas y cuatro nuevas con resultado, una fuente oficial pertinente y alcance comprobado, sin desbordamientos. Las 48 previas permanecen iguales; 234 registros adquiridos, sin nueva adquisición. Sin cambios en el Auditor, sus reglas, horarios o cuotas, ni integración de otras PR. El ID 38 permanece en ejecución y no se cambia el control del 8 de diciembre.

## Reconciliación ligera de memoria y PR antiguas — 2026-12-07

Se rescata de la PR 76 solamente la continuación parcial de [11 y 35 en la PR 71](https://github.com/ivirocker/observatorio-de-derechos/blob/d509230f97557619975dc6193a47276cfd838d4b/docs/MEJ_002_DOCUMENTARY.md) y la [propuesta de equivalencia del ID 37](MEJ_002_DOCUMENTARY_INDICATOR.md). El [registro](IMPROVEMENTS_CONTROL.json) conserva los 40 IDs y el estado de las publicaciones posteriores; no debe sustituirse con la copia antigua de la PR 76. Mantener pendientes, 403 y aplazamientos; no se vuelven a consultar fuentes ni se toca la PR 71.

Las PR [43](https://github.com/ivirocker/observatorio-de-derechos/pull/43), [44](https://github.com/ivirocker/observatorio-de-derechos/pull/44), [45](https://github.com/ivirocker/observatorio-de-derechos/pull/45) y [46](https://github.com/ivirocker/observatorio-de-derechos/pull/46) se cerraron sin integrar: el cotejo nominal y las precisiones documentales ya se conservan en main, varios contenidos con aclaraciones posteriores. Su historial permanece consultable. No se modifican la app, los datos, el Auditor ni sus reglas, ni se solicita despliegue. La memoria se prepara para revisión separada.

## Publicación exclusiva de la PR 79: tema claro — 2026-12-07

La paleta clara se publicó separadamente y se verificó por HTTPS en la revisión `f546fe0678d6fd601ab86a0630e4c2cb1c95ad9b`. Véanse [el sistema de diseño](DESIGN_SYSTEM.md#tema-claro-papel-neutro-y-contraste-de-apoyo) y [Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47891684537). El tema oscuro conserva su paleta y las versiones probadas se veían idénticas antes y después. No se modificaron reglas, cuotas ni datos; sigue pendiente el control de rendimiento del 8 de diciembre y no se tocó la PR 71.

## Explorador de temas de Votaciones: formato compacto restaurado — 2026-12-07

El único desplegable «Explora por temas» contiene los nueve accesos rápidos con icono y las demás categorías en una segunda cuadrícula, sin repetir temas ni dejar atajos por fuera, con los 27 temas aunque alguno tenga cero coincidencias. Se mantiene la cabecera sin cifra entre paréntesis. Los botones conservan sus recuentos y nombres accesibles, sin párrafo explicativo. Los paneles de filtros e información de toda la app comparten estilo sin perder su funcionamiento nativo. La selección única cierra el panel, devuelve el foco y conserva los filtros, enlaces compartidos y recuentos actuales. No se revierte la paleta de la PR 79 ni se modifican las 52 fichas, sus temas, los datos de origen, la PWA ni el Auditor. Pruebas de accesibilidad y reflujo en [diseño](../tests/e2e/design.spec.ts), de sincronización de filtros en [sitio](../tests/e2e/public-site.spec.ts) y de carga en frío. Publicado mediante la [PR 80](https://github.com/ivirocker/observatorio-de-derechos/pull/80), revisión pública `e08bfcc1199bc022a55e2d7f4ff2fbcea8924f0a`, verificada a 390 px en el [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47907101390).

## Cobertura y acceso a las fichas — 2026-12-07

El panel de cobertura pasa entre la cabecera y los filtros de Votaciones y mantiene solo el borde de su desplegable. La cabecera de Votaciones ya no repite la cobertura ni la última consulta automática; el desplegable conserva ambos datos. Se iguala la separación de los bloques principales, se compactan los filtros en escritorio sin alterar el diseño compartido de las cabeceras, y se acerca el recuento a las fichas. La llamada «Ver fichas de votación» aparece justo después de los filtros cuando hay coincidencias, desplaza la vista y enfoca el inicio del listado sin cambiar URL, criterios ni página. El listado dice «Votaciones» sin filtros; con filtros anuncia los resultados sin repetir el total del catálogo. Mantiene el comportamiento de cobertura al abrir y respeta movimiento reducido. No modifica datos ni automatizaciones. Publicado mediante la [PR 81](https://github.com/ivirocker/observatorio-de-derechos/pull/81), revisión pública `9c0d6da1a21e54749cc3fb8bf949362335874d33`, verificada a 390 px en el [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47918342560).

## Cobertura más fácil de consultar — 2026-12-07

El desplegable compartido en Votaciones y Fuentes muestra primero alcance parcial, última votación incluida y fichas disponibles. El detalle conserva las fechas de revisión, los desgloses y los informes, sin contar como cero lo que no se pudo cargar. Consultar el resumen no descarga los dos informes. En el detalle solo se reintenta la fuente que falló. Sin cambios en los datos ni automatizaciones. Publicado mediante la [PR 82](https://github.com/ivirocker/observatorio-de-derechos/pull/82), revisión pública `7a2021aaf298490d32e3e99aa17e204701ecd114`, verificada a 390 px en el [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47921881077).

## Cobertura esencial en Votaciones — 2026-12-07

Se elimina el desplegable anidado y el total repetido. Votaciones presenta directamente el alcance, las lagunas y la fecha de la última votación incluida. El enlace a Fuentes conserva las fechas, el desglose por año y tema y los informes; al abrir allí se muestra directamente el detalle. El resumen de Votaciones no descarga esos informes. Sin cambios en los datos ni automatizaciones. Publicado mediante la [PR 83](https://github.com/ivirocker/observatorio-de-derechos/pull/83), revisión pública `bdb9882b9449ca65720be76bb15602d51d721f1a`, verificada a 390 px en el [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47925207403).

## MEJ-002: cotejo acotado retomado de la PR 71 — 2026-12-07

[Informe y límites de la entrega](MEJ_002_DOCUMENTARY_VERIFIED.md). Tres fichas reciben precisiones sobre el texto u objeto que se votó. El registro compartido conserva los IDs 11 y 35 en ejecución; no se integran la PR 71 ni sus pendientes. El reintento directo del Cliente Financiero sigue aplazado hasta el 13/12/2026. Candidato sin publicar; requiere autorización sobre el head probado.

## Cobertura en Fuentes, sin duplicado en portada (2026-12-07)

Votaciones no monta el panel de cobertura ni reserva espacio para él. Todo el contenido sigue en [Acerca del Observatorio → Fuentes](https://ivirocker.github.io/observatorio-de-derechos/#/fuentes). Mantener la navegación desde el menú, el acceso por teclado y la carga de informes solo al abrir el panel. Sin cambios en fichas, datos ni Auditor.

## Novedades por fecha y estado de lectura (2026-12-07)

Se retiran controles de filtros, el literal de la zona y los dos avisos de la cabecera de Novedades. «Últimas votaciones» abre por defecto y se puede plegar sin ocultar el rango. La vista general ordena los hechos por su fecha acreditada y conserva los tipos, el rango, la paginación y el retorno. Los enlaces antiguos se mantienen. El estado local amplía el mismo registro con las visitas acreditadas para «Ya vista»; no presenta la referencia inicial como leída. Mantener [pruebas de cronología](../tests/e2e/news.spec.ts) y [lectura](../tests/e2e/unread-news.spec.ts). Sin cambios de adquisición, auditoría o datos.

## Cronología breve y cobertura en Fuentes (2026-12-07)

«Últimas novedades» sigue abierto por defecto. La vista general usa titulares editoriales precisos para los cuatro actos cotejados con títulos largos, sin sustituir el título del instrumento en hitos legales. Solo se muestra la acción de marcar todas cuando hay pendientes. Novedades conserva la actividad del día, el calendario y la cola; remite a Fuentes para fechas, informes y desglose de cobertura. El último intento registrado del BOE se conserva allí. No se toca la adquisición, el Auditor ni los datos.

## Solo votaciones en Novedades (2026-12-07)

«Últimas votaciones» queda abierto inicialmente y muestra solo votaciones celebradas en los últimos 7, 30 o 90 días, con su rango inclusivo visible en cada opción. En un periodo vacío no mezcla correcciones, incorporaciones antiguas ni votaciones fuera de fecha. La fecha de referencia sigue siendo la de Madrid sin texto de zona en el filtro. Se conservan los enlaces previamente compartidos a acontecimientos concretos, las vistas explícitas y las fichas sin consultar. Sin cambios en la adquisición y sin devolver a Novedades la información de Fuentes.

## Otros cambios y periodos legibles (2026-12-07)

Novedades separa votaciones celebradas de «Otros cambios», cerrado inicialmente y con el mismo intervalo. Destaca correcciones solo con asuntos, enmiendas o recuentos documentados; conserva rutas de archivo, correcciones y hechos compartidos. Las fechas originales y de incorporación no se sustituyen. Fuentes agrupa actividad, horarios y cola; Metodología explica las fechas y etiquetas. Los periodos son filas en móvil con selección visible y pasan a tres columnas en pantallas amplias. No hubo cambios en catálogos, adquisición ni Auditor.

## Selector de periodos en una fila (2026-12-08)

En «Últimas votaciones», 7, 30 y 90 días tienen sus textos completos en una fila. Solo el rango seleccionado se muestra debajo, con sus fechas inclusivas. No cambia la selección de 30 días por defecto, el rango compartido con «Otros cambios», ni se modifica el catálogo o la adquisición.


## Cron diario completo — 2026-12-08, control 08:00 Madrid

[47995662372](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47995662372) schedule success, 06:37:02–06:42:24 Madrid (322 s; inicio real 56 min después de 05:41 prevista, causa no acreditada). Prepare 288 s, persist 13 s, deploy 10 s. Metadatos homogéneos: 47613847825 360 s (prepare 250), 47759393414 261 s (224), 47775983716 201 s (170, sin histórico diario). Hoy -10,6% frente a base, +23,4% frente a cron completo anterior; segundo cron no comparable. Pasos semanal/PDF/histórico/compilación-e2e en segundos: base 20/28/63/109; primer cron 1/8/67/121; segundo 3/omitido/omitido/124; hoy 2/28/69/152. Suite 267 Vitest y 167 Playwright correctos (base 201/101, anterior 237/125), 190 Markdown válidos. Restaurada clave observatorio-source-docs-v1-Linux-47789245668-1-audit-new (269435 bytes comprimidos); guardada clave del run, 70 archivos/3208967 bytes. Telemetría instrumentada semanal BOE 1 Congreso 1, histórico Congreso 40, BOE-review 19 red +1 disco; total 61 red, 1 disco, 0 memoria/coalescidas/errores escritura. Primer cron 63 red/0 disco, segundo 3 red/0 disco sin histórico; base sin contador comparable. Solo una petición evitada acreditada por caché, no atribuir toda diferencia 63→61 a caché ni extrapolar PR61. 40/40 tareas Congreso (16 actuales,18 históricas,6 compartidas); pendientes 1120, tres errores previos en cola; sesiones procesadas 93, expedientes 29. BOE resuelto hasta 7/12, una edición, 17 candidatos, cero comparaciones, Congreso semanal pendiente; 140 errores acumulados de análisis BOE (25+22+23+22+15+16+17), cero acquisitionErrors. IA seleccionó una ficha, cero extractos añadidos. Diff exacto 4fa2a900fb07a97a86616874cc1d60d5e6ac1685→7dbd9292e1beaf8fc645d195a16c987960eba598: 15 archivos de adquisición, índice 234→260 (+26, +16 de 2026), catálogo 52→52 sin cambios; cuatro fichas añadidas antes por PR75 no atribuibles al cron. Inventario 52 incluidas/131 excluidas/84 pendientes; 48 revisadas individualmente, 46 parciales. Persist 147240285967 y deploy 147240401635 correctos; HTTPS exacto 7dbd9292e1beaf8fc645d195a16c987960eba598 verificado por Actions, incluido hash del corte parlamentario; sin navegador independiente. Despliegue previo PR61 47800355637 también correcto por Actions. Control solo lectura salvo actualización de estos dos documentos; sin despacho, publicación, cambios de código/datos/cuotas/reglas. Priorizar análisis de errores BOE y medir coste de pruebas/Poppler antes de optimizar; no iniciar fases adicionales sin autorización.

## Otros cambios en filas compactas (2026-12-08)

«Otros cambios» empieza cerrado. El atajo indica las novedades disponibles, mueve el foco al panel y lo abre sin alterar el periodo. Las secciones enseñan hasta tres filas al inicio y permiten expandir el resto sin perder el retorno a la ficha. Las rutas previas por tipo y las novedades compartidas conservan el detalle. Antes de desplegar, comprobar la PR exacta, sus controles y la autorización de Iván.

## Fichas: relaciones útiles y simplificación de detalles (2026-12-08)

Encargo aprobado para implementación, pendiente autorización de publicación del head comprobado. El bloque abierto incluye las seis series cotejadas: pensiones 2025, subsidio 2024, eutanasia, ingreso mínimo vital, desahucios y ayudas de La Palma. La relación es direccional, con texto y evidencia primaria en `src/data/related-vote-context.ts`. Cliente financiero y enmiendas paralelas sobre clínicas no se enlazan solo por compartir expediente. No publicar fichas nuevas ni cambiar adquisición, datos, reglas del Auditor, enlaces de resultado o recuentos. «Qué pasó después» distingue fechas, dispone evidencia en Fuentes y omite huecos técnicos sin silenciar pendientes esenciales. Validar enlaces existentes, navegación y las 52 fichas antes de publicar.

## Ajuste visual transversal (2026-12-08)

Revisión de márgenes y líneas de los desplegables en fichas, Votaciones, Novedades, Comparar, Mi espacio y Fuentes; sin cambios en datos, navegación ni apertura inicial. El caso de la jornada de 37,5 horas, sin votaciones relacionadas, es la regresión principal: «Ver detalles» queda separado del recuento y conserva solo el borde de su encabezado. No integrar ni desplegar sin autorización del cambio exacto.

## Diez candidatos de 2026 — 2026-12-08

Rama `feat/10-fichas-congreso-2026-1208`: selección editorial de diez actos ya recuperados del Congreso (120 registros de 2026 en el índice). Se amplía exclusivamente la clasificación de alcance, hechos revisados y temas. Identidades oficiales: s202/v12 y v15 (30/09), s198/v17, v20, v21, v23 y v24 (16/09), s197/v2 (15/09), s196/v3 y v16 (10/09). Se cotejaron los totales y su desglose por grupo conservados; fuentes parlamentarias: notas 52420 y 52314, BOCG CG A 254 y 264, A 115-1 y 64-9, B 300-1/2, 84-9 y 352-1/6, diarios 203 y 204 y sesión oficial del 16/09. Las consultas de texto completo mediante apertura directa no siempre respondieron; se usaron los extractos oficiales indexados y el registro conservado. No se afirma vigencia actual ni se añade ninguna relación solo por compartir expediente. No se alteran adquisiciones, cuotas, datos originales ni Auditor. El test `tests/unit/ten-votes-2026.test.ts` comprueba identidad, admisión, proyección, temas, hechos y recuentos; pendiente resultado de CI y comprobación del incremento real del catálogo completo. **No integrar ni publicar sin autorización expresa del head comprobado.**


### Revisión del borrador PR #96 — 2026-12-08
CI inicial 48051560756: 276 pruebas superadas y dos expectativas antiguas fallidas (52→62 fichas y protocolo de jóvenes pendiente→incluido); memoria 48051560733 correcta. El incremento exacto se observó en la prueba de catálogo completo. Se conservan las comprobaciones del catálogo anterior y se añaden identidad única y diez altas exactas. Fuentes: BOE-A-2026-18429 y 19420 (Ceuta), BOE-A-2026-20528 (Ley 4/2026, publicada 03/10, en vigor 23/10), Congreso BOCG A 64-9, notas 52333, 52273 y 52258, expedientes y sesión exacta. Se acota la obligación de baños a obra nueva/reforma/rehabilitación de especial entidad; se distingue el rechazo de las enmiendas 111 y 113. Se sustituyen notas de prensa no específicas por sesiones y expedientes. Se añade relación bidireccional entre propuestas saharauis de 2023 y 2026, expedientes distintos; no se enlazan enmiendas paralelas solo por compartir expediente. Acceso directo a algunos BOCG no disponible; cotejo por extractos indexados y BOE íntegro cuando disponible. Ratificación de tratados y desenlace posterior de las propuestas saharaui y sanitaria no acreditados; no se infieren. Pendiente nueva CI y navegador. No publicar.

Se añadieron estados jurídicos acotados por identidad, legislatura, expediente y resultado a las diez altas: rechazo de la propuesta/enmienda exacta o hito/medida documentada, sin afirmar vigencia integral. Se conserva el control de ausencia de fichas sin estado explicativo en el catálogo completo, con fechas BOE en los dos cambios aprobados de discapacidad. Pendiente CI del nuevo head.

### Compatibilidad de PR #96 con main
El head 906ba608 carecía de nuevas ejecuciones y no era fusionable tras la integración de los ajustes visuales de PR #95 en main 00d1e0d. Comparación de cambios: único solapamiento docs/SESSION_HANDOFF.md, ambos añadidos al final. Se preservan ambas secciones y los cambios de diseño de main al sincronizar la rama. No se toca main, no se integra PR #96 y no se publica. Pendiente verificar CI del nuevo head.

## Textos y fuentes sin duplicados en fichas (2026-12-08)

Revisión de la interfaz de las 62 fichas de PR #96, con todos los desplegables abiertos: 60 repetían el objeto del voto junto al recuento, 49 duplicaban al menos un enlace dentro del resultado y cinco comparaciones reiteraban un resultado ya explicado. En adelante, el resultado conserva la precisión imprescindible de las dos devoluciones de proyecto; las comparaciones no repiten resultados ya visibles y la cronología no repite un estado jurídico único. No se suprimen fechas, colectivos, recuentos, fuentes distintas ni referencias a páginas específicas. En violencia vicaria se distingue la decisión de devolución rechazada de la caducidad posterior. Cambios de presentación, sin modificar datos, adquisición, cuotas, reglas del Auditor ni publicación.


### Cierre y publicación de PR #96 — 2026-12-08
Estado: **publicada y verificada por GitHub Actions**. Autorizado head `835f18d45758acdaf12453a406f74b9146b96804`, CI 48054601872/48054601840 correctas, 278/278 unitarias/integración y 176/176 E2E; ocho expectativas de navegación anteriores corregidas sin duplicar efectos ni perder controles. Integración squash exclusiva en `bcca9062ed7b441c20fce1c074aae0adb038c7ce`. Despliegue 48055862013, prepare 147441073940 y deploy 147442924875 correctos: se repitieron 278 + 176 pruebas, 62 fichas auditadas a 320 px (48 con lectura individual), comprobación HTTPS de SHA exacto, recursos, manifiestos y corte parlamentario satisfactoria. CI memoria 48055862012 correcta. Catálogo 52→62, diez identidades únicas, recuentos intactos, situaciones jurídicas y relación saharaui bidireccional comprobadas. La consulta web independiente desde el asistente no pudo acceder; la verificación pública HTTPS se acredita por los logs del runner, no por una sesión interactiva en producción. Persisten las limitaciones documentales anteriores (algunos BOCG y desenlaces posteriores). Todas las adquisiciones y preparación de IA del despliegue fueron omitidas; no se integraron otras PR ni se alteraron datos originales, cuotas, Auditor o programación en esta intervención. Durante la comprobación main avanzó por una intervención ajena de presentación sin cambios de datos; se conserva íntegramente su memoria y código. Este cierre es exclusivamente documental y no exige redesplegar el artefacto publicado.


## Segundo lote de diez fichas de 2026 (2026-12-08)
Propuesta independiente: 62→72 fichas. Diez actos conservados en el registro de la sesión 198 del 16/09/2026: v16, v37, v38, v39, v41, v43, v44, v45, v52 y v53. Nueve enmiendas materialmente distintas de 121/000064 (BOCG A 64-9, mensaje motivado y extractos indexados; texto BOE-A-2026-20528), y derogación del RDL 21/2026 (130/000052, BOE-A-2026-18148 y 19419). Recuentos por grupo cotejados 10/10. Se precisan plazos, renumeración de disposiciones y límites de aplicación; no se infiere implantación individual. Relaciones complementarias entre v38/v41 y v44/v45, no por mero expediente. No se modifican adquisiciones, cuotas, datos originales ni Auditor. CI pendiente; no publicar sin autorización expresa del head comprobado.


### Auditoría del segundo lote — PR #98, 2026-12-08
Head inicial `2aca3506509bbc383ce785629ea06bb2e3e5eb7d`: CI 48089089652/48089089632 success; 279/279 Vitest (53 archivos), 176/176 Playwright, recorrido de 72 fichas a 320 px (47 con bloque de lectura individual; el bloque es condicional y no equivale a ausencia de explicación). Cotejo de diez identidades y sumas de grupos 10/10; integración exige 72 identidades únicas, ausencia de situaciones jurídicas desconocidas y relaciones bidireccionales v38/v41 y v44/v45. Fuentes: sesión 198, BOCG A 64-9 (extractos indexados; apertura directa no disponible), BOE íntegro Ley 4/2026, DA 21/23/24/25, art. segundo y DF 12.2, entrada general 23/10; BOE-A-2026-18148 y 19419, expediente 130/000052. Se mejora exclusivamente el estado del RDL 21/2026 para distinguir publicación 26/08, entrada 27/08, acuerdo de derogación 16/09 y publicación de la resolución 18/09, con enlace directo y fecha de revisión correcta; se añade prueba específica. Pendiente CI del nuevo head. Sin integrar ni publicar, sin adquisiciones o cambios de reglas.
