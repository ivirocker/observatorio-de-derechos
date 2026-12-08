# Reglas del proyecto

## Trabajo con la memoria

- Antes de trabajar, sigue la ruta de [AGENTS.md](../AGENTS.md). Analiza el comportamiento vigente, el alcance, el diff y los puntos de entrada afectados antes de editar. Consulta el historial pertinente e integra el trabajo previo. Usa búsquedas acotadas y vuelve a leer un archivo cuando haya cambiado o debas resolver una duda concreta.
- Usa el documento que ya mantiene cada hecho y añade referencias relativas desde otros documentos. Consulta el [archivo de prompts](../prompts/README.md) para recuperar instrucciones originales. Si una instrucción cambia, registra la fuente y el cambio en el documento vigente.
- Incorpora requisitos únicamente a partir de una fuente autorizada. Identifica dudas y pendientes como tales. Justifica las decisiones de arquitectura en el [registro de decisiones](DECISIONS.md).
- Al cerrar una fase, revisa el estado, las decisiones, los problemas y los próximos pasos según el [procedimiento de cierre](../.agents/skills/cierre-de-fase/SKILL.md). Registra cambios coherentes en commits descriptivos. Conserva el historial y coordina cualquier reconciliación de ramas.
- Usa `origin/main` en GitHub como referencia al sincronizar. Comprueba el remoto y el estado de ambas ramas antes de publicar cambios. La operación habitual y la recuperación siguen el [manual](OPERATIONS.md).

## Desarrollo

- Respeta la [arquitectura](ARCHITECTURE.md) y los contratos vigentes. Reutiliza sus módulos y haz cambios pequeños y comprobables. Una reescritura completa exige una necesidad demostrada. Documenta el alcance, las alternativas y las consecuencias antes de plantearla.
- Consulta el [catálogo de skills](SKILLS.md) según la tarea. Antes de añadir una dependencia, justifica qué resuelve, qué alternativas existentes evaluaste y su impacto en mantenimiento, seguridad, compatibilidad o costes. Aplica la [política de costes](COST_POLICY.md).
- Mantén ejecutables los flujos de desarrollo habituales en Windows desde la terminal integrada de Visual Studio Code con PowerShell. Usa rutas relativas o resueltas de forma portable. Si una instrucción requiere otro shell, documenta un equivalente viable en Windows y comprueba el recorrido afectado.

## Evidencia jurídica y datos

- Toda afirmación jurídica o parlamentaria presentada como hecho requiere evidencia oficial y fecha de referencia. Justifica por separado las interpretaciones con sus fuentes y razonamiento. Marca como pendiente lo que no puedas verificar. Consulta el [procedimiento de validación jurídica](../.agents/skills/legal-data-validator/SKILL.md).
- Usa datos simulados únicamente en pruebas o demostraciones aisladas. Los datos de producción deben conservar su procedencia verificable. Si una fuente falla o falta información, muestra el estado real y evita sustituirlo por datos simulados o resultados de éxito.

## Verificación y transparencia

- Después de cada modificación, ejecuta las comprobaciones pertinentes al componente y al riesgo. Para cambios documentales usa el [validador de memoria](../README.md). En código, comprueba los tipos y la compilación cuando correspondan y verifica el comportamiento desde su punto de entrada habitual. Cubre los casos de error y las integraciones afectados por el cambio.
- Una compilación correcta acredita que el código compila. La aceptación funcional requiere comprobar el resultado observable de los flujos afectados. Registra el entorno, los comandos o pasos, los resultados y los criterios pendientes. Haz visibles los errores y las funcionalidades incompletas en el estado del proyecto y, cuando afecten al usuario, en la interfaz correspondiente sin exponer información sensible.

## Autonomía y autorización

- Resuelve sin confirmación las decisiones técnicas menores y reversibles dentro del alcance autorizado. Ante un bloqueo, identifica la causa y prueba alternativas compatibles con los requisitos. Si persiste, documenta el impacto y los intentos y solicita solo la intervención imprescindible.
- Solicita autorización expresa para obtener o usar credenciales fuera de los permisos vigentes, publicar o transferir contenido fuera del entorno autorizado, crear o vincular un remoto, contratar servicios, ejecutar operaciones destructivas o introducir cambios importantes de alcance. Comprueba el destino, su visibilidad y los permisos aplicables.

## Credenciales y datos restringidos

- Excluye del repositorio contraseñas, tokens, claves API, claves privadas y datos personales, incluidos los presentes en adjuntos, ejemplos, prompts o metadatos de autoría. Usa una identidad Git de proyecto o una identidad seudónima de autoría aprobada. Revisa el contenido que vas a confirmar, incluidos los archivos de ejemplo permitidos por [la configuración de exclusiones](../.gitignore).
- Inyecta las credenciales mediante variables de entorno en los procesos autorizados. Para GitHub Actions, conserva los valores en [GitHub Secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) e inyéctalos solo en los pasos que los necesiten. Mantén fuera de Git los archivos locales con valores. Si se usa `.env.example`, incluye solo nombres y valores vacíos para las credenciales. Evita exponer los valores en código cliente, logs o chat.
- Si un encargo incluye información prohibida, conserva solo una copia autorizada con las secciones retiradas explícitamente marcadas. Registra la limitación en [fuentes](SOURCES.md) sin incluir los valores ni una ruta privada. Si encuentras una exposición en Git, detén la sincronización y notifícala por un canal autorizado para coordinar su revocación y retirada.

## Fichas nuevas de votación

Toda ficha debe explicar qué acto concreto se vota, distinguir su fase de una ley vigente, conservar el resultado y sus fuentes oficiales, y ofrecer acceso a la sesión del Congreso (y al acta o expediente específico cuando se hayan localizado). Los apartados o enmiendas cuyo texto no esté acreditado quedan expresamente pendientes de revisión documental. Mantener el identificador de acto y no deduplicar por título.

## Enlaces públicos de fuentes

Las fichas y cualquier interfaz ciudadana solo ofrecen documentos oficiales legibles vinculados al acto, expediente, norma o artículo pertinente. Toda fuente dinámica pasa por `readableSourceUrl`/`readableSourceUrls` o `PublicSourceLink`/`EvidenceLink`. No enlazar JSON, XML, APIs, manifiestos, archivos de cortes, índices técnicos ni portadas genéricas como prueba de una ficha. Una equivalencia humana solo se genera si conserva la identidad documental (sesión/fecha/legislatura o norma/artículo); no se inventan PDF. Si no existe destino legible se omite el enlace y se conserva la evidencia interna y el localizador. Los historiales se leen dentro de la aplicación. Mantener los datos de máquina para ingestión, validación y PWA.

## Temas de votaciones del Congreso

Cada ficha publicada tiene un tema principal y, cuando proceda, temas secundarios. Usar exclusivamente los identificadores de `shared/model/vote-topics.ts`. El clasificador común se aplica después de reconciliar el registro oficial, el inventario y los cambios jurídicos; las futuras actualizaciones pasan por el mismo punto. La revisión de los 105 registros del corte de diciembre de 2026 queda en `shared/model/reviewed-vote-topics.ts`, asociada a la identidad del acto, no al título. Priorizar la revisión editorial y las categorías jurídicas acreditadas. Cuando falte evidencia, mostrar «Pendiente de clasificación». Los temas no califican el voto ni su efecto jurídico. El explorador de Votaciones ofrece un único panel plegable «Explora por temas» con nueve accesos rápidos y botones con icono para el resto, sin repetir categorías. Las opciones comparten el mismo filtro; admiten coincidencias de temas principales y secundarios, conservan los demás filtros y reinician la página al cambiar. No modificar los archivos de origen ni sus huellas para clasificar la vista.

## Representación parlamentaria en las fichas

Ordenar de mayor a menor con el registro nominal del acto, incluyendo «No vota». Nunca usar la suma de votos, ni la composición de una fecha distinta. Las nuevas adquisiciones conservan los escaños agregados solo si el registro nominal y los totales permiten comprobarlo. No versionar nombres de diputados para este fin. Para el corte anterior, [revisión de composiciones por acto](../shared/data/reviewed-congress-seats.ts). Empates alfabéticos; filas sin representación identificada al final. Sin composición acreditada, mostrar orden alfabético con aviso explícito.

## Resumen ciudadano de votaciones

Cada ficha del Congreso, actual o futura, incluye un resumen inicial derivado del mismo modelo de datos: acto, propuesta, personas/colectivos, resultado parlamentario y consecuencia. No convertir categorías temáticas en colectivos, mayorías en resultado formal ni aprobaciones en vigencia jurídica. Usar las consecuencias documentadas de una iniciativa verificada inequívocamente vinculada; identificar el contexto de normas vinculadas y mostrar los datos pendientes de forma explícita. Conservar fuentes y significado de cada sentido del voto. Los cambios de experiencia se publican de uno en uno y requieren revisión del usuario antes de continuar.

En actos con varios expedientes, elegir el expediente del trámite cuando el acto acredita la tramitación como proyecto y hay un único proyecto verificado; no heredar el resultado de la convalidación. Las relaciones entre votaciones se construyen por identidad editorial, expediente y legislatura compartidos o vínculo documental explícito, nunca por tema exclusivamente. En decretos con múltiples medidas, advertir que el voto corresponde al texto completo. Resaltar cantidades con unidad sin alterar la frase ni fabricar comparaciones.

Los titulares ciudadanos se revisan por identidad y apartado del acto; en ausencia de título editorial se conserva el original. Mantener el título y objeto oficiales desplegables y buscables. La cronología solo contiene votaciones vinculadas acreditadas, con acto actual identificado y sin afirmar exhaustividad. El grado de documentación describe el respaldo del resumen, no una calificación de veracidad absoluta ni un estado de vigencia. El tema es el único desplegable principal; asunto/expediente y año se encuentran una sola vez en «Más filtros».

El selector de temas muestra el número de fichas únicas que cumplen los demás filtros, sin aplicar el propio tema seleccionado al cálculo. Los temas secundarios cuentan una vez por ficha y se conservan las opciones con cero resultados. Explicar que una votación puede estar en varios temas; no sumar recuentos como si fueran un total de actos distintos.

## Accesos visuales por tema (fase 2)

Nueve accesos rápidos curados (empleo, pensiones, autónomos, vivienda, sanidad, educación, familia, justicia e internacional) comparten el estado, recuento y comportamiento del selector completo de temas. No duplicar fichas ni introducir un segundo criterio de filtrado. Mantener todos los temas en el desplegable, incluidos los de cero coincidencias. Una segunda pulsación o «Quitar tema» limpia únicamente el tema, conservando el resto de filtros. El filtro por sentido del voto se retira de la interfaz y del filtrado, también para enlaces antiguos con direction; se conservan todos los recuentos, significados y desgloses en las fichas.

El indicador «recientes» cuenta actos celebrados durante hoy y los seis días naturales anteriores (Europe/Madrid), respetando los demás filtros y la identidad de cada ficha. No usar fecha de descarga, consulta o actualización como fecha de votación. Mostrar solo números positivos y explicar el periodo; los registros históricos añadidos requieren una fecha de incorporación acreditada y se tratarán en la fase de novedades.

## Gráficos de votaciones (fase 3)

Representar a favor, en contra y abstenciones en una barra horizontal proporcional, con recuentos exactos y, en detalle, porcentajes sobre la suma de esas tres direcciones (no sobre escaños). Nunca calcular proporciones si algún recuento falta; distinguir cero de «Sin dato». En cada grupo la barra usa el total propio del grupo, no su peso en el pleno. Mantener la tabla semántica y las fuentes legibles. Paleta azul/violeta/ámbar para sentidos, neutral para resultado formal; ningún color califica derechos ganados/perdidos. SVG decorativo acompañado siempre por cifras accesibles, sin dependencias ni estilos inline.

## Cómo vota cada partido (fase 4)

Sección independiente de comparación de grupos, no un ranking de partidos. Usa los mismos actos deduplicados del Congreso y claves de grupos del filtro. Permite 2–4 grupos, tema y año o periodo completo. No presupone la existencia de un grupo ni imputa abstenciones a datos ausentes. Los recuentos exactos de cada acto están disponibles aunque no exista una muestra común completa. Los resúmenes cuentan actos, no diputados, exclusivamente sobre la intersección con tres sentidos completos en todos los grupos elegidos; separar voto dividido y cero documentado. No interpretar los sentidos como apoyo a derechos ni extrapolar cobertura parcial. Conservar enlaces y filtros al volver de la ficha. Sin fuentes nuevas ni cambios en adquisición.

El filtro de discrepancias compara conjuntos de sentidos positivos, no número de diputados ni porcentajes. Requiere recuento completo de todos los grupos seleccionados, excluye cero como motivo autónomo y exige dos grupos con conjuntos distintos. Aplica al resumen y la tabla sobre la misma selección. Los enlaces compartibles codifican tema, año, grupos, discrepancias y página mediante los parámetros de la ruta local; el enlace consulta el catálogo disponible, no congela un corte histórico. Ofrecer copia accesible y alternativa manual cuando el portapapeles no esté disponible.

## Situación jurídica (fase 5)

Separar resultado del acto y estado jurídico del expediente o norma vinculada, tanto en el listado como en cada ficha. Mostrar fecha de revisión y alcance, fechas jurídicas acreditadas y enlaces legibles a fuentes. Utilizar solo expedientes verificados vinculados recíprocamente o normas del catálogo verificadas con hitos documentales BOE; no deducir vigencia de un voto, ni confundir una moción aprobada, una devolución, la caducidad de un proyecto y la derogación de una norma. No elevar vigencia desconocida a vigente por conocer la entrada en vigor histórica. Mantener el estado a fecha de revisión, no presentarlo como cotejo de hoy. Si varias normas están vinculadas, mostrar estados separados. Si falta evidencia, «Pendiente de verificar». No alterar datos de origen.

El filtro «Situación jurídica» es opcional, dentro de Más filtros, combina criterios y facetas, conserva el parámetro legal al navegar y coincide con al menos un estado jurídico documentado de la ficha sin duplicarla. Mantener el presupuesto de arranque de 115 kB gzip.

## Noticias y novedades (fase 6)

Tablón documental de 7, 30 o 90 días naturales de Madrid; distingue fecha de celebración de voto, primera incorporación acreditada al registro automático, hitos jurídicos BOE y correcciones documentadas. La consulta/revisión no equivale a primera incorporación. El registro opcional firstRecordedOn se establece solo para identidades nuevas comparadas con el registro anterior validado; se conserva en reintentos y se deja ausente en registros previos sin evidencia. No presentar incorporaciones como actos recientes, ni inferir efectos jurídicos por el resultado. Limitar a votaciones visibles del Congreso, fuentes legibles y sin enlaces del Senado. Vacíos y cobertura parcial explícitos. Sin nueva IA ni servicio de pago.

El contador de portada y resumen semanal utilizan los mismos hechos y la misma ventana de 7 días naturales de Madrid, independientemente de los filtros del listado. Mostrar recuento parcial si falla una fuente; no convertir la falta de datos en ausencia de actividad. El resumen cuenta hitos documentales distintos y selecciona el último por categoría, sin jerarquía política ni IA generativa.

## Mi Observatorio (fase 7)

Favoritos por identidad oficial/alias y búsquedas por filtros permitidos, guardados únicamente en localStorage versionado (máximo 200/40), sin cuenta, analítica ni sincronización remota. Mantener selección en memoria si falla el almacenamiento. No guardar datos personales en servidor ni enviar avisos automáticamente. El enlace compartido usa la ficha canónica sin parámetros personales. WhatsApp se abre exclusivamente por acción explícita. Los avisos aceptan evidencia legible BOE/Congreso y preparan un borrador local; solo se ofrece correo si hay buzón editorial configurado y no se afirma recepción. Mantener la validación de fuentes, el presupuesto de carga y el alcance Congreso.

Fase 7.1: seguimiento local por ID de tema de votaciones (sin pendiente de clasificación), con recuento y actos celebrados en siete días. Copia de preferencias JSON versionada, límite de 250 kB, validación de estructura e identidad/rutas, vista previa y confirmación explícita de reemplazo, sin subir archivos al servidor. Canal alternativo de borrador de incidencia pública en el repositorio oficial, mediante acción explícita y consentimiento informado; exige cuenta GitHub, no envía automáticamente ni sustituye un buzón privado autorizado.

Por decisión expresa del usuario (2026-12-05), mantener el buzón editorial privado desactivado en la interfaz vigente, incluso si existiera una variable de compilación con una dirección. Mostrar «Buzón editorial · Mejora en proceso» en Mi Observatorio y en el formulario de avisos. No mostrar acción de correo hasta autorización posterior y prueba de recepción. Mantener borrador local y canal público voluntario de GitHub.

## Auditoría integral · fase 1 (correcciones funcionales)

Distinguir fuente de registro en línea, copia validada y registro no disponible, con aviso global explícito. Incorporación histórica significa primera inclusión acreditada al menos siete días después del acto, independiente del intervalo elegido; celebrar e incorporar son hechos distintos. Unir hitos jurídicos solo por instrumento BOE inequívoco de la publicación, mismo tipo y fecha; conservar fuentes, nunca fusionar por similitud de título. Filtro de explicaciones por nivel real compartido con ficha (documentada/parcial), no por origen. Conservar retorno desde resumen semanal. Validar sintaxis de filtros guardados y de entrada sin excluir grupos legítimos sin datos. No inventar títulos ni fechas; no ampliar datos históricos en esta fase.

## Auditoría fase 2: evidencia y cobertura

Priorizar la documentación de fichas existentes y la recuperación reciente sin abandonar el histórico. No inferir el resultado formal de mayorías. Cada hecho editorial nuevo se vincula a identidad, título/encabezado y, para resultados del Diario de Sesiones, recuento y apartado cuando consten. Las resoluciones BOE acreditan la convalidación/derogación del instrumento, no la votación de tramitación ni la vigencia actual de cada artículo. No perder filas previamente publicadas por una adquisición incompleta; ante divergencia de recuento conservar el corte previo y señalar necesidad de cotejo. Mostrar los tres cortes independientes y los indicadores de cobertura, no un porcentaje global de derechos verificados.

Resultado formal y contenido documental son dimensiones independientes. Una enmienda con resultado acreditado pero texto parcial conserva la advertencia y no se eleva a revisión integral. Una discrepancia de recuento se explica con ambos valores, fuentes y localizador; no se ajusta el desglose de grupos sin evidencia.


## Alcance material del catálogo (2026-12-05)

El usuario solicita retirar votaciones menores que no puedan afectar directamente a la ciudadanía. Se conserva el registro original y se añade una selección pública única tras reconciliación por identidad: incluidas, fuera de alcance y pendientes. Se incluyen decisiones normativas materiales (convalidación/derogación, aprobación/rechazo, toma en consideración, devolución y enmiendas sustantivas con alcance acreditado), no mociones/PNL no vinculantes, comisiones/investigaciones, prórrogas, avocaciones, trámites de decreto como proyecto ni organización interna. Una aprobación no prueba vigencia y un rechazo de reforma material sigue siendo relevante. Se revisan explícitamente 62 actos del corte, con motivo por identidad; los tipos excluidos se reconocen de forma uniforme. Casos dudosos, especialmente bloques de enmiendas y tratados sin efecto concreto cotejado, permanecen en cola. Nuevos actos solo se admiten con vinculación material verificada o coincidencia de fase legislativa decisiva y medida específica identificada en título oficial, sin inferir su resultado. La selección se aplica a todas las vistas y rutas por alias; los favoritos retirados se conservan localmente sin ficha activa. Se reduce la recuperación auxiliar de expedientes de actos claramente excluidos, sin borrar datos ni detener adquisición general. Marco: https://www.congreso.es/es/cem/tit5, https://www.congreso.es/es/web/guest/cem/tit6, https://www.congreso.es/es/cem/tit10. Pendiente pruebas y publicación. No avanzar a fase 3.


## Fichas visuales y lectura individual (2026-12-05)

Último alcance publicado y verificado: [47532646070](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47532646070), 42 fichas, 182 pruebas unitarias/integración y 61 de navegador. El usuario solicita implementación directa, no prompts. Se añade lectura individual de 42 actos por identidad/alias (punto clave y límites), basada en el contenido editorial y documentos vinculados; no es una revisión completa de vigencia. Se incorporan cuatro resultados formales cotejados con fuentes oficiales: dos enmiendas de protección del acceso a clínicas (DSCD-14-PL-156, p. 89; BOCG-14-B-167-4, pp. 15–17), RDL 23/2026 (BOE-A-2026-18828 y 19845) y toma en consideración de Formentera (BOCG-15-B-6-2; reforma posterior BOE-A-2026-10881). Se mantiene cautela para el bloque de enmiendas y expedientes pendientes. La captura de los PDF del Congreso no respondió; se cotejó el texto extraído. Nueva marca temática vectorial, panel Lo esencial, límites, índice interno con foco sin alterar hash, cronología jurídica con fuentes y grupos adaptados al móvil. Colores de sentido de voto neutrales existentes, no semáforo político. No se eliminan fuentes, controles ni contenido detallado. Prueba integral verifica las lecturas de todas las fichas del corte, móvil y navegación. Pendiente CI y despliegue; sin afirmar verificación jurídica exhaustiva.


Revisión complementaria: la primera CI 47534499081 superó 62 pruebas de navegador y auditó las 42 fichas con lectura individual. Se amplían otros dos actos de 29/09/2026 (notas oficiales 52453 y 52454), con cifras de propuestas de curso judicial y alcoholemia, no de legislación vigente. Se resaltan diez magnitudes con su contexto; se añaden hitos jurídicos posteriores de Formentera y entradas en vigor de eutanasia. Se contempla una lectura rápida genérica explícitamente pendiente de revisión para nuevas incorporaciones, para que las futuras actualizaciones no queden bloqueadas por exigir una nota editorial previa. Prueba de diagnóstico por ficha y de resultados, sin exigir que el catálogo futuro tenga exactamente 42 actos. Pendiente nueva CI y publicación.

## Devolución de proyectos de ley (2026-12-05)

Conservar el resultado formal y los recuentos sin alteración. La clasificación ciudadana de una devolución explícita aprobada es «Proyecto rechazado» (art. 112.4 del [Reglamento del Congreso](https://www.congreso.es/es/cem/tit5)); una devolución rechazada se clasifica separadamente como trámite, sin inferir aprobación definitiva ni vigencia. No aplicar esta inversión a enmiendas al articulado ni a enmiendas de totalidad con texto alternativo. No inferir el resultado formal a partir de mayorías. Aplicar el mismo criterio en tarjetas, ficha, comparador, cronología y filtro Resultado, y preservar las fuentes y el resultado del acto. Auditar el catálogo reconciliado completo en cada ejecución.

## 2026-12-05 · Apariencia activa y simplificación de filtros (revisión)

- El botón de cabecera muestra sol en claro y luna en oscuro, incluso cuando se sigue el sistema. Conserva el nombre accesible estable «Modo oscuro», `aria-pressed` y un título que indica el estado y la acción. No cambia la persistencia ni el menú de apariencia.
- Se retira el selector Legislatura de Más filtros. Asunto a ancho completo; año y grupo en la primera fila, resultado y situación jurídica en la segunda, dos columnas iguales desde 576 px y una en móvil estrecho. Los enlaces y búsquedas antiguas con legislatura conservan su semántica y muestran un aviso con acción explícita para eliminar ese criterio sin perder los demás; no se ofrecen nuevas selecciones de legislatura. Sin cambio en el registro ni la identidad parlamentaria.
- Pruebas de iconos, cambios de sistema, persistencia, compatibilidad de rutas antiguas y retícula en seis perfiles. Desglose visible de la ficha publicado y verificado por HTTPS en la ejecución 47575813722. Pendientes CI y autorización de publicación de estos dos ajustes.

## 2026-12-05 · Simplificación de Más filtros (revisión)

- Votaciones conserva Tema como selector principal y solo Asunto o expediente, Año, Resultado y Situación jurídica como criterios adicionales. Se eliminan los selectores de grupo y la casilla de explicación; Situación jurídica ocupa una fila completa. No se restringe por documentación o grupo en nuevas búsquedas, ni se cambian datos, indicadores documentales, fichas o Comparar.
- Por compatibilidad, enlaces y preferencias anteriores con legislatura, grupo o explicación conservan su semántica. Cada criterio retirado activo aparece explícitamente en Más filtros con acción de eliminación individual. No se alteran silenciosamente las búsquedas guardadas. Se actualizan recorridos de enlaces antiguos, reflujo en seis perfiles y ausencia de controles retirados. Pendientes CI y autorización de publicación. La revisión de icono de apariencia y legislatura anterior quedó publicada en 47578907393.

## 2026-12-06 · Lenguaje ciudadano en Cobertura y calidad de los datos (revisión)

- Se reorganizan todos los textos del desplegable de Votaciones en cinco bloques: qué puedes consultar, qué queda fuera y por qué, cuándo se revisó la información, búsqueda de información en el Congreso y revisión del BOE. Etiquetas y avisos explican la diferencia entre localizar, obtener datos y verificar un cambio de derechos. Las cifras no cambian. Las consultas pendientes no equivalen a votaciones faltantes; latestResolved es la fecha más reciente con adquisición resuelta (incluye días sin edición), no la verificación jurídica de todos los días previos. Se mantiene la carga bajo demanda y la alternativa de reconsulta ante un fallo. Sin cambios en datos, automatización ni otras secciones.
- Se actualizan recorridos de texto, reflujo y error/reintento. Pendiente CI y autorización de publicación. La simplificación de filtros fue publicada con HTTPS en 47581467111; esta revisión parte de main 37bf20a, que ya incorpora el nuevo logo parlamentario.

## Autorización permanente del auditor bajo demanda

El [encargo 032](../prompts/032-auditor-del-congreso.md) autorizó inicialmente al [Auditor del Congreso](../.agents/skills/auditor-del-congreso/SKILL.md) a revisar, corregir y publicar. El [encargo 034](../prompts/034-publicacion-manual-auditor.md) sustituye únicamente la autorización de publicación: auditar, corregir y probar autónomamente; conservar cambios en PR y no integrar ni desplegar sin orden expresa posterior del propietario para la revisión preparada. Las instrucciones antiguas de inicio o reanudación no autorizan publicación. La adquisición automática diaria no se modifica. No se eliminan los límites anteriores, la revisión documental independiente ni las aprobaciones técnicas obligatorias del proveedor. No se autoriza el gasto adicional ni cambios de credenciales. El 100 % es objetivo de cobertura de campos aplicables, nunca una declaración de certeza sin evidencia.

## Descanso de fichas sin novedades

El [encargo 033](../prompts/033-descanso-auditoria-fichas.md) añade al [Auditor del Congreso](../.agents/skills/auditor-del-congreso/SKILL.md) tres revisiones válidas consecutivas sin novedades (máximo una por día de Madrid) y descanso de 90 días por identidad estable. El descanso no certifica la ficha ni altera datos públicos; las carencias y los contadores quedan en GitHub. Una novedad material acreditada ya adquirida permite reabrir antes del plazo. Los bloqueos de fuentes se registran aparte y se aplazan sin contarlos como revisiones válidas. Las demás fichas elegibles continúan.

## Fichas esenciales (2026-12-06)

La [política común](FICHA_POLICY.md) reemplaza la obligatoriedad indiscriminada de apartados complementarios en todas las fichas y en los tres circuitos de trabajo. No borrar archivos, fuentes ni estados históricos; no confundir prioridad operativa con verificación factual.
