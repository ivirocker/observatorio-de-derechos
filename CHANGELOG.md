# Registro de cambios

## 2026-12-08 · Fichas más breves y votaciones relacionadas

- Los vínculos que explican una votación aparecen tras el recuento, con motivo y fecha. «Ver detalles» reúne alcance, hitos relevantes y fuentes sin repetir los mismos enlaces. El catálogo y la actualización automática no cambian.

## 2026-12-08 · Otros cambios en filas compactas

- Novedades ofrece un acceso directo al panel plegado. Las incorporaciones históricas muestran las fechas de alta y votación, con tres entradas iniciales por bloque y acceso al resto. Los hitos y correcciones conservan la evidencia oficial.

## 2026-12-07 · Cronología y fichas vistas en Novedades

- Novedades presenta un solo listado por fecha y conserva el rango sin barra de filtros. «Ya vista» se guarda en el navegador cuando se abre una ficha o se marca como consultada.

## 2026-12-07 · Novedades sin consultar (ID 15, publicado en la PR 77)

- Etiqueta «Nueva», filtro y marcado masivo. La barra inferior cuenta fichas nuevas por identidad en este navegador, no eventos de los últimos siete días. El primer catálogo completo sirve de referencia y las correcciones no reabren fichas conocidas.

## 2026-12-07 · Correcciones de la revisión de fichas y secciones

- Distingue la continuidad del ingreso mínimo vital de la derogación de su decreto inicial, las fechas de la reforma del subsidio y el inicio de un trámite frente a la aprobación de una ley.
- Comparar no trata los votos de grupo desconocido como un grupo, recupera el inicio de resultados al paginar y evita etiquetas de devolución redundantes.
- Fuentes distingue una carga fallida de un catálogo con cero resultados. Metodología explica qué compara la sección y Mi espacio pone primero lo guardado.

## 2026-12-07 · Encontrar, entender y seguir una votación

- Búsqueda con expresiones cotidianas y aviso diferenciado cuando los filtros ocultan coincidencias del catálogo.
- Una frase visible separa el efecto documentado de la decisión parlamentaria. Si falta evidencia, se indica sin deducir vigencia.
- Mi espacio permite seguir una iniciativa o, a falta de una vinculación acreditada, la votación concreta. El seguimiento está en el navegador y muestra solo hechos documentados asociados.

## 2026-12-07 · Cómo votan los grupos

- Comparar presenta los grupos elegidos y las posturas por acto antes del detalle. Filtros, cifras y metodología bajo demanda. «Solo discrepancias» conserva el denominador de votaciones con recuento completo.

## 2026-12-07 · Votaciones recientes primero en Novedades (revisión)

- Periodo inicial de 30 días, primeras cinco votaciones en orden cronológico inverso y fechas anteriores bien identificadas cuando no hay resultados. Cambios del BOE separados de archivo, correcciones y cobertura.

## 2026-12-06 · Una cabecera para las cuatro secciones

- Novedades, Comparar y Mi espacio adoptan el estilo de Votaciones con un componente común, sin cambiar sus funciones ni las métricas del catálogo.

## 2026-12-06 · Mi espacio

- Cabecera editorial común, tarjetas compactas de favoritos y un único mensaje si todavía no hay nada guardado. Importación, exportación y borrado en un apartado plegable.

## 2026-12-06 · Orden por representación parlamentaria

- Los grupos se ordenan por el número de escaños documentado para el acto, no por el número de votos. Los empates son alfabéticos y las filas sin identificación documentada quedan al final.

## 2026-12-06 · Observatorio del Congreso

- El nuevo nombre se aplica a la interfaz, el nombre de instalación, la página 404 y las vistas al compartir. Se mantienen la dirección, los enlaces y los datos guardados.

## 2026-12-06 · Lenguaje ciudadano en Cobertura y calidad de los datos (revisión)

- Se reorganizan todos los textos del desplegable de Votaciones en cinco bloques: qué puedes consultar, qué queda fuera y por qué, cuándo se revisó la información, búsqueda de información en el Congreso y revisión del BOE. Etiquetas y avisos explican la diferencia entre localizar, obtener datos y verificar un cambio de derechos. Las cifras no cambian. Las consultas pendientes no equivalen a votaciones faltantes; latestResolved es la fecha más reciente con adquisición resuelta (incluye días sin edición), no la verificación jurídica de todos los días previos. Se mantiene la carga bajo demanda y la alternativa de reconsulta ante un fallo. Sin cambios en datos, automatización ni otras secciones.
- Se actualizan recorridos de texto, reflujo y error/reintento. Pendiente CI y autorización de publicación. La simplificación de filtros fue publicada con HTTPS en 47581467111; esta revisión parte de main 37bf20a, que ya incorpora el nuevo logo parlamentario.

## 2026-12-06 · O parlamentaria

- La O identifica el icono instalable y el favicon; la variante con ojo acompaña al nombre en la cabecera. Adaptación a modo claro, oscuro y máscaras de icono.

## 2026-12-05 · Simplificación de Más filtros (revisión)

- Votaciones conserva Tema como selector principal y solo Asunto o expediente, Año, Resultado y Situación jurídica como criterios adicionales. Se eliminan los selectores de grupo y la casilla de explicación; Situación jurídica ocupa una fila completa. No se restringe por documentación o grupo en nuevas búsquedas, ni se cambian datos, indicadores documentales, fichas o Comparar.
- Por compatibilidad, enlaces y preferencias anteriores con legislatura, grupo o explicación conservan su semántica. Cada criterio retirado activo aparece explícitamente en Más filtros con acción de eliminación individual. No se alteran silenciosamente las búsquedas guardadas. Se actualizan recorridos de enlaces antiguos, reflujo en seis perfiles y ausencia de controles retirados. Pendientes CI y autorización de publicación. La revisión de icono de apariencia y legislatura anterior quedó publicada en 47578907393.

## 2026-12-05 · Apariencia activa y simplificación de filtros (revisión)

- El botón de cabecera muestra sol en claro y luna en oscuro, incluso cuando se sigue el sistema. Conserva el nombre accesible estable «Modo oscuro», `aria-pressed` y un título que indica el estado y la acción. No cambia la persistencia ni el menú de apariencia.
- Se retira el selector Legislatura de Más filtros. Asunto a ancho completo; año y grupo en la primera fila, resultado y situación jurídica en la segunda, dos columnas iguales desde 576 px y una en móvil estrecho. Los enlaces y búsquedas antiguas con legislatura conservan su semántica y muestran un aviso con acción explícita para eliminar ese criterio sin perder los demás; no se ofrecen nuevas selecciones de legislatura. Sin cambio en el registro ni la identidad parlamentaria.
- Pruebas de iconos, cambios de sistema, persistencia, compatibilidad de rutas antiguas y retícula en seis perfiles. Desglose visible de la ficha publicado y verificado por HTTPS en la ejecución 47575813722. Pendientes CI y autorización de publicación de estos dos ajustes.

## 2026-12-05 · Desglose de votos visible en la ficha (revisión)

- Se elimina el desplegable «Ver votos por grupo». El componente `CongressGroups` aparece directamente debajo del resultado general, antes de los accesos documentales. Mantiene el diseño de tabla en escritorio y tarjetas en móvil, cifras, barras, fuentes y el mensaje explícito cuando no hay desglose. «Ver detalles» conserva su comportamiento. Se ajusta la impresión para permitir que la tabla larga pagine por filas.
- Se actualizan las pruebas de todas las fichas, orden de lectura, teclado, recarga sin conexión y adaptación a dispositivos. No se modifican votos ni datos. Pendiente CI y autorización de publicación.

## 2026-12-05 · Novedades, fase 4 (revisión)

- Distribución diaria de los 40 trabajos del Congreso: 16 para el año vigente, 15 para años anteriores (desde 2025 hasta 2020 en 2026, rotación por año), 9 para catálogos y documentación. Las cuotas son preferencias de selección: se presta capacidad no utilizada a otros bloques. El año vigente cambia automáticamente en enero; el año anterior pasa al histórico. Se conserva el registro y sus puntos de control, el límite de llamadas, el ámbito desde 2020, la exclusión del Senado de la adquisición parlamentaria pública y el horario existente. No se aumenta la cuota de IA ni se automatiza la validación jurídica humana. El flujo semanal sigue preparando borradores, no leyes verificadas.
- Informe opcional compatible con cortes anteriores: trabajos distintos intentados, recuperados, con error y pendientes por bloque en el último día registrado. La fecha de consulta no implica éxito ni cobertura completa. La sección Novedades muestra fuentes, últimas fechas y horario programado, bajo demanda.
- Cronología relacionada bajo demanda por vínculos documentados y claves de normas; al consolidar un mismo hito se conservan todos los votos relacionados sin cambiar su identificador compartible. Se distingue fecha del hecho, incorporación, consulta y revisión cuando constan; no se fabrican hitos ni se promete exhaustividad del historial. Indicadores de explicación separados de la evidencia del hecho.
- Pendientes CI y publicación autorizada. Fase 3 publicada y verificada por HTTPS en la ejecución 47571967634. La primera ejecución real del nuevo reparto requiere comprobar el informe tras activar la revisión en main; los ensayos de PR no consultan fuentes reales ni escriben en el registro público.

## 2026-12-05 · Navegación y filtros de votaciones

- Novedades pasa delante de Comparar en el pie. «Más filtros» agrupa cada control con su ayuda y alinea la casilla de fichas con explicación.

## 2026-12-05 · Novedades, fase 3 (revisión)

- Búsqueda sin tildes y por todos los términos; filtros combinables de tema, tipo, periodo y temas seguidos. Recuentos de la sección sobre resultados filtrados y contador general semanal independiente, compartido desde App. Selectores nativos etiquetados, cronología por fecha real y carga progresiva; los enlaces antiguos de página se interpretan como número de bloques visibles.
- Retorno con filtros y posición local de sesión; compartir el hecho por su identificador y fecha, con API nativa o copia de enlace. Los enlaces no contienen preferencias. Mi espacio enlaza a las novedades de temas seguidos. Sin nuevos datos, dependencias ni servicios externos.
- Se añaden pruebas unitarias y de navegador. Pendientes CI y autorización de publicación. Fase 2 publicada y verificada por HTTPS en la ejecución 47567721256.

## 2026-12-05 · Filtros de Novedades (revisión visual)

- Se corrige el ancho ajustado al contenido heredado por los botones: los periodos ocupan su celda completa, las secciones separan título y recuento en pantallas estrechas y los tipos de novedad se organizan en filas de ancho completo en móvil. Selección de alto contraste, textos y márgenes interiores, sin truncar etiquetas.
- Se añaden pruebas de geometría de texto y controles a siete anchos, en temas claro y oscuro y ambas vistas. Validación y publicación pendientes; se integra en la rama de revisión de fase 2.

## 2026-12-05 · Novedades, fase 2 (propuesta)

- Síntesis ciudadana reutilizada de la ficha detallada: propuesta, colectivos, consecuencia de la votación y cautelas de alcance. Los hitos legales se etiquetan por su hecho específico y muestran contexto de la medida solo con respaldo documental, sin atribuirles la consecuencia de otra votación. Archivo y correcciones se mantienen como hechos editoriales.
- Fuentes del hecho y del contexto diferenciadas, textos sin truncado y pruebas de regresión de rechazo, hitos y cobertura pendiente. Sin nuevas afirmaciones jurídicas ni modificación del catálogo. Pruebas y publicación pendientes de comprobación y autorización.

## 2026-12-05 · Novedades, rediseño fase 1 (propuesta sin publicar)

- Separación de actualidad y archivo editorial, con periodos de 7/30/90 días, recuentos filtrables y sin repetir titulares en el resumen.
- Fichas con el título antes del contexto; se conserva el recuento en votaciones recientes y se evita atribuirlo a hitos del BOE o correcciones. Metodología plegable, estado vacío y aviso de datos parciales.
- Conserva catálogo, fuentes, navegación, gestos y enlaces antiguos. Pruebas Playwright actualizadas para siete anchos y ambos temas; ejecución en GitHub Actions y aprobación de publicación pendientes.

## 2026-12-05 — Márgenes y gestos de fichas

- Restaurado el relleno de la síntesis ciudadana y reforzado el reflujo de textos y recuentos en móvil.
- Superficie de tarjeta pulsable, con enlace semántico, favorito independiente y protección frente a arrastre y selección de texto.
- Pruebas de márgenes y gestos añadidas; publicación pendiente de CI y autorización.


## 2026-12-05 · Fichas de votación más directas

- Un único resumen inicial con resultado, efecto y colectivo, seguido del recuento y sus fuentes legibles. Desglose por grupos y detalle jurídico en desplegables accesibles. Sin modificar el catálogo ni los recuentos.

## 2026-12-05 · Fichas visuales

- Lectura individual de las 42 fichas seleccionadas, seis nuevos resultados contrastados, magnitudes con alcance explícito, índice interno, iconos temáticos, resumen, cronología y grupos adaptados a móvil.

## 2026-12-05 · Alcance material del Observatorio

- Catálogo público limitado a decisiones legislativas relevantes para derechos, obligaciones, prestaciones y garantías. Registro bruto conservado, selección común a todas las vistas y cribado de nuevas incorporaciones.

## 2026-12-05 · Cotejo documental ampliado

- 35 actos adicionales contrastados, nueve votaciones de enmiendas financieras, alertas de contenido parcial y divergencia de abstenciones, corrección de publicación del RDL 30/2021. Separación de carga editorial para preservar el presupuesto inicial.

## 2026-12-05 · Auditoría fase 2

- Resultados formales y contexto de 24 actos cotejados con BOE y Diario de Sesiones, estado documental de fichas, indicadores de cobertura y refuerzo de adquisición prioritaria.

## 2026-12-05 · Consolidación funcional de auditoría

- Avisos de registro parcial o en copia, novedades de categoría estable, deduplicación documental de hitos, filtro de explicaciones, retorno y validación de filtros guardados.

## 2026-12-05 · Mi Observatorio

- Buzón editorial privado desactivado expresamente y anunciado como mejora en proceso; se conserva el canal público voluntario.
- Seguimiento temático, copia local de preferencias y borradores de incidencias públicas con consentimiento.
- Favoritos, búsquedas guardadas, copia y WhatsApp, y borradores de avisos con fuentes oficiales. Preferencias locales sin cuenta.

## 2026-12-05 · Noticias y novedades

- Contador de novedades de siete días y resumen semanal documental automático.
- Tablón documental con fechas diferenciadas, primera incorporación acreditada al registro, hitos jurídicos y correcciones vinculadas a votaciones del Congreso.

## 2026-12-05 · Situación jurídica

- Separación entre resultado parlamentario y estado jurídico documentado, con fecha de revisión, alcance y fuentes. La falta de evidencia no implica entrada en vigor ni derogación.

## 2026-12-05 · Cómo vota cada partido

- Filtro de discrepancias documentadas y enlace directo reproducible con copia al portapapeles.
- Comparación de grupos parlamentarios por tema y periodo, cifras exactas por acto y resumen limitado a muestra común completa. Se conservan fuentes en las fichas y no se atribuyen votos ausentes ni puntuaciones políticas.

## 2026-12-04 · Fichas y registro diario

- La ficha abre con la explicación de la medida y muestra los totales y el voto por grupo en tres columnas de color. La portada simplifica los filtros y cada ficha conserva la búsqueda de origen. [Manual de usuario](docs/USER_GUIDE.md)
- El lote diario publica recuentos oficiales y continúa el histórico desde 2020. La primera proyección local contiene 55 votaciones con totales por grupo cotejados con sus ficheros. [Actualización diaria](docs/UPDATE_PIPELINE.md)

## 2026-12-04 · Votaciones del Congreso

- La portada reúne las votaciones del Congreso de los dos cortes. Las fichas conservan los resultados, los desgloses por grupo, las fuentes y el contexto legislativo. Se retiran de la interfaz las votaciones del Senado, «Cómo me afecta» y las demás vistas independientes. [Manual de usuario](docs/USER_GUIDE.md)

## 2026-12-04 · Fichas detalladas de derechos

- Las fichas de normas e iniciativas abren con el resumen, la comparación de tres etapas y el efecto por colectivo. Incorporan barras neutrales de votos, desplegables de evidencia y correcciones por ficha, y acciones de seguimiento y exportación. [Sistema de diseño](docs/DESIGN_SYSTEM.md#fichas-detalladas-de-derechos)

## 2026-12-04 · Ampliación del corte F11

- Se conservan ambos cortes parlamentarios con enlaces estables. El corte 2026-12-04.2 amplía la muestra revisada con pensiones de 2025, una moción de sanidad y dos expedientes de cotización de autónomos. Incluye una votación de trámite y un proyecto caducado.
- Parlamento permite buscar por asunto o expediente y paginar las votaciones independientes. Fuentes muestra la fecha documental más reciente del BOE y los errores de adquisición y cribado.
- El lote histórico continúa con los días posteriores al archivo; se acreditó el sumario del 3 de diciembre. El workflow coteja el corte parlamentario en la URL publicada.

## 2026-12-01

- Se crea la memoria inicial del proyecto, el archivo de encargos originales y el procedimiento de relevo entre agentes.
- Se incorpora una comprobación compartida entre la copia local y GitHub Actions. La comprobación y el alcance de esta fase se documentan en el [estado del proyecto](docs/PROJECT_STATUS.md).
- Se instala el [catálogo de skills de proyecto](docs/SKILLS.md) con siete skills de terceros y dos procedimientos propios para validar datos jurídicos y optimizar recursos.
- Se incorporan las [reglas permanentes de desarrollo](docs/PROJECT_RULES.md), el objetivo de coste recurrente y los [criterios verificables de aceptación](docs/ROADMAP.md).
- Se especifica el [producto](docs/REQUIREMENTS.md), el [contrato de datos](docs/DATA_SPEC.md), la [actualización semanal](docs/UPDATE_PIPELINE.md) y el plan de implementación por fases.
- Se entrega la base local React y una ficha verificable del artículo 49, con validación compartida y preparación estática para Pages.
- Se incorpora el [modelo JSON v2](docs/DATA_SPEC.md) con esquemas cerrados, historial de cortes y validación de publicación. La ficha piloto conserva su identificador.
- Se incorporan los [conectores oficiales](docs/SOURCES.md#conectores-y-alternativas) del BOE y el Congreso. Se contrastan textos, expedientes y votos con fuentes en vivo y se documenta la adquisición alternativa mediante actas.

## 2026-12-02

- Se incorpora la [reconstrucción histórica incremental](docs/HISTORICAL_BACKFILL.md) y se publica en el corte estático local la ficha de 2020 sobre el artículo 156 del Código Penal junto con los indicadores de cobertura y huecos.
- Se completa la adquisición diaria del BOE hasta el 2 de diciembre de 2026 y se amplía el corte estático a 14 fichas verificadas. El calendario oficial acredita los días sin diario, el Senado aporta índices históricos por expediente y el catálogo incorpora una publicación originaria autonómica.
- Se incorpora el [motor de análisis por colectivo](docs/ANALYSIS_METHOD.md), la metodología pública y el flujo local de borradores asistidos. Las fichas pueden distinguir iniciativa, aprobación, votación y ejecución con evidencia propia.

## 2026-12-03

- Se completa la [integración local de Workers AI](docs/WORKERS_AI.md) con lotes, caché por contenido, comprobación de modalidad gratuita y reserva diaria. Los resultados validados quedan como borradores pendientes.
- Se sincroniza el historial privado en GitHub y se comprueba desde un clon nuevo. La [migración](GITHUB_MIGRATION_REPORT.md) incorpora el inventario histórico depurado, el tablón de novedades, la actualización semanal, artefactos identificables y la recuperación documentada.
- Se aplica el [sistema de diseño editorial](docs/DESIGN_SYSTEM.md) a diez vistas públicas. Se incorporan los indicadores navegables, filtros enlazables, cronología, comparador, consulta parlamentaria y transparencia de los cortes.
- Se amplían la búsqueda, los filtros, el historial y las novedades. Se incorporan el radar, el seguimiento local, el asistente determinista y el formulario de avisos. El corte `2026-12-03.1` documenta una rectificación y el primer desglose por grupo. Véase la [guía](docs/ADVANCED_FEATURES.md).
- Se incorpora la [auditoría de neutralidad y fiabilidad jurídica](docs/NEUTRALITY_AUDIT.md). El corte `2026-12-03.2` precisa fases, iniciativa y recuentos parlamentarios. El radar documenta un expediente caducado. La metodología y las fichas muestran por separado verificación documental, alcance interpretativo y vigencia.
- Se completa la [automatización semanal local](docs/UPDATE_PIPELINE.md) con reintentos persistentes, cola de IA por huellas, frescura pública y guardado aislado antes de publicar en Pages. El primer ensayo alojado queda pendiente de activación.
- Se prepara el [artefacto de producción para Pages](docs/OPERATIONS.md#comprobar-el-artefacto-de-publicación) con favicon, metadatos, sitemap de portada, 404 estático y comprobaciones de contenido y HTTPS.
- Se incorpora la [PWA instalable](docs/PWA.md) con iconos, actualización de recursos, consulta sin conexión del corte validado y caducidad de la copia local.

- Se reduce el tamaño inicial y las descargas repetidas, se acota el uso de IA y se fijan [presupuestos medidos de rendimiento](docs/RESOURCE_OPTIMIZATION.md).

- La [auditoría integral](docs/SOFTWARE_AUDIT.md) corrige avisos de recuperación, caducidad offline, acceso a una sentencia y seguridad del HTML de producción. Registra pruebas de navegador y fuentes, y los criterios pendientes de puesta en servicio.

- Se consolidan los manuales de usuario, administración, mantenimiento, recuperación y sustitución del proveedor de IA. La [entrega](INFORME_FINAL.md) registra el resultado de las pruebas, el presupuesto, la cobertura y los criterios pendientes de la versión estable.

- Se verifica el estado remoto de F1 y F7. Se incorpora el [archivo editorial cifrado](docs/WORKERS_AI.md#archivo-editorial-cifrado) para recuperar borradores de Workers AI y cotejarlos antes de incorporar datos al catálogo.

- Se sincroniza el repositorio autorizado, se configura Pages con HTTPS obligatorio y se habilita Actions. El primer ensayo alojado identifica un selector ambiguo y una instalación larga de paquetes del sistema. Se ajustan los recorridos y la instalación del navegador. La puesta en servicio sigue en el [informe de migración](GITHUB_MIGRATION_REPORT.md).

- Se publica [Observatorio de Derechos](https://ivirocker.github.io/observatorio-de-derechos/) por HTTPS. Se verifican el modo offline de la PWA y el primer guardado y despliegue semanal desde GitHub. La [evidencia operativa](GITHUB_MIGRATION_REPORT.md) identifica la revisión publicada y el pendiente del calendario.

- Se amplía el catálogo con el permiso para preparar una donación en vivo y el grado III+ de dependencia extrema, respaldados por el BOE y las cámaras. Se prepara el [ensayo manual de una ficha en Workers AI](docs/WORKERS_AI.md#ensayar-una-ficha-publicada-en-github) con archivo cifrado y cuota compartida.

## 2026-12-04

- Se registra la clave pública de custodia, se habilita Workers AI y se verifica la primera [ejecución editorial cifrada](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749) en GitHub Actions.

- Se ajusta el tamaño mínimo del titular de portada para evitar el desbordamiento en móviles de 320 píxeles. La prueba de actualización de la PWA espera a la recarga antes de comprobar la caché.
- Se documenta el acceso opcional de Codex a Cloudflare. Se corrige la lectura de la paginación de suscripciones, se verifican los secretos y una inferencia real y se registra el [ensayo pendiente de Workers AI en GitHub](docs/KNOWN_ISSUES.md).

## 2026-12-04 — F11 en rama de trabajo (no publicado)

- Contrato editorial de inventario parlamentario, taxonomía de 16 categorías y 26 colectivos generales, clasificación de propuestas y nueve pruebas añadidas.
- Candidato documental acotado de reducción de jornada de 2025, sin publicar en catálogo. Pendientes integración, pruebas completas, ampliación histórica y despliegue. Véase [estado](docs/PROJECT_STATUS.md) y [relevo](docs/SESSION_HANDOFF.md).

## Ampliación F11

- Corte parlamentario independiente con la devolución de la jornada y los dos expedientes de subsidio. Explorador, fichas, comparación, cronología, exportación y consulta sin conexión.
- Lotes reanudables del Congreso, Senado y BOE con cobertura pública y operación backfill en la rama F11.

## Identidad visual unificada

- Se adopta el símbolo aprobado del ojo, la balanza, el libro abierto y las tres líneas. Sus variantes de tema y sus derivados para navegador, instalación, accesos directos y compartición proceden del mismo trazado. [Sistema de diseño](docs/DESIGN_SYSTEM.md#logotipo-oficial)
- Se verifican geometría, accesibilidad, dimensiones, ruta de Pages, CSP y actualización de precache. Los recursos de marca se pueden consultar sin conexión.

## 2026-12-05 — Identidad de votaciones

- Unifica identidad de actos del Congreso, consolida reintentos, conserva enlaces y fuentes y valida duplicados antes de publicar. PR 7, revisión publicada `c57fb339`.

## 2026-12-05 — Cobertura documental

- Mejora las notas parciales, localizadores, documentación y recuperación automática de publicaciones oficiales; distingue el registro de la interpretación pendiente.

- Retira JSON, APIs y enlaces técnicos de la interfaz; prioriza fuentes legibles y añade regresiones de navegación.

- Refuerza el lote diario del Congreso y BOE, retira consultas automáticas al Senado, diagnostica Workers AI y recupera contexto oficial del expediente.

- Ajusta la escala de titulares y secciones de votaciones a móvil, distingue apartados, mejora recuentos y agrupa documentación oficial sin perder información.

### 2026-12-05 · Navegación principal

- Barra inferior persistente con cuatro destinos, estado activo, iconos y adaptación móvil/escritorio; conserva el contador semanal de portada y el listado filtrado durante la navegación.
- Prueba de recorrido añadida y selectores existentes adaptados. Validación y despliegue pendientes de Actions.

- Carga diferida del contador de novedades para respetar el presupuesto inicial y ajuste de su posición. La primera ejecución bloqueó correctamente el exceso de tamaño; no se omiten validaciones.

- Cabecera fija al desplazar la página, margen de anclaje según altura efectiva y retirada de enlaces de regreso redundantes. Las fichas vuelven a su sección de procedencia por la barra inferior; se conservan enlaces de contexto y recuperación de la página 404 independiente.

- Clasificación de devolución aprobada como proyecto rechazado, devolución rechazada como trámite diferenciado; resultado formal y votos intactos. Regla común, filtro y auditoría automática del catálogo público.

- Portada editorial: lema protagonista, degradado claro/oscuro, ilustración vectorial del Congreso, recuento dinámico del catálogo y año de alcance; se mantiene el h1 funcional y la cobertura parcial.

- Cabecera de utilidades: búsqueda global, menú de información y estado documental, tres apariencias, compartir, instalación PWA e indicador de lectura; autoría y origen accesibles desde el menú y el pie.


- 2026-12-05: propuesta de ajustes responsive y matriz de regresión de todas las vistas; pendiente de CI y revisión física.

- 2026-12-05: tarjetas compartidas en Votaciones y Novedades; misma cuadrícula, accesibilidad y gestos, distinguiendo fecha del hecho y de la votación. Pendiente CI y publicación.

## 2026-12-06 — rendimiento 1–2 (publicado)

- CI documental acotada, cancelación de auditorías de PR obsoletas y caché compartida de originales oficiales, con pruebas y telemetría. PR 54 publicada y verificada por HTTPS. [Informe](docs/PERFORMANCE_PHASES_1_2.md). Fases 3–7 intactas; pendiente medir cron productivo.

## 2026-12-07 — auditoría multidispositivo ampliada (publicada)

- PR 64: reflujo de cabecera y contador, títulos largos, selector de grupos Firefox e importación WebKit; 180/180 escenarios ampliados y 377 pruebas habituales, 48 fichas. Publicada y verificada mediante Actions 47807253311. [Evidencia](docs/RESPONSIVE_AUDIT.md). Sin datos ni cron modificados.
