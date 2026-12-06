# Actualización diaria de fuentes

## Entradas y ejecución

El [workflow](../.github/workflows/deploy-pages.yml) comprueba las fuentes todos los días a las 05:41 en Europe/Madrid. El lunes a las 07:23 también ejecuta el circuito semanal de comparaciones y preparación editorial. GitHub ejecuta los horarios desde la rama predeterminada y puede retrasar o desactivar el evento programado si un repositorio público pasa 60 días sin actividad. El resumen de Actions y la portada muestran el último intento registrado. [Eventos programados de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

| Paso | Operación y evidencia |
| --- | --- |
| 1 · Adquirir | Consultar sumarios diarios de la AEBOE desde el día siguiente al último lote, hasta ayer en Madrid, con tope de 14 días. Cotejar una muestra de votaciones y expedientes del Congreso y del Senado. Reintentar un intervalo previo pendiente como máximo en cada ejecución y una vez por intervalo y día UTC. |
| 2 · Detectar | Normalizar identificadores, contrastar huellas y versiones, separar cambios de formato y de contenido y deduplicar antes del análisis. Enlazar la versión anterior y la modificadora por artículo o iniciativa. La recuperación histórica y la lectura semanal comparten este procesamiento. |
| 3 · Extraer y analizar | Seleccionar un máximo de seis originales y ocho comparaciones por intervalo. El lote semanal de IA tiene hasta cuatro tareas. Las demás conservan su lugar según antigüedad y estado de revisión. La selección deduplica por norma, bloque y huellas de ambas redacciones. Verifica las dos huellas antes de enviar el material a Workers AI. La autenticación y la inferencia se ejecutan en el paso de IA, cuando el plan gratuito y la reserva se han comprobado. |
| 4 · Validar | Ejecutar las puertas de abajo. Separar candidatos ambiguos y registrar qué evidencia o revisión falta. Generar los JSON y el historial mediante lógica determinista. |
| 5 · Publicar | Compilar y probar con permiso de lectura. Si hay cambios, transferir el commit de los JSON autorizados a un trabajo con permiso de escritura. Comprobar el padre, el SHA y los archivos permitidos. Hacer push de avance rápido. Desplegar el artefacto probado en el mismo workflow y cotejar el SHA publicado por HTTPS. |

## Actualización manual

En un repositorio activo y autorizado, abre **Actions → Actualizar y publicar Observatorio → Run workflow** y selecciona `main`.

| Operación | Resultado esperado |
| --- | --- |
| `preview` | Consulta fuentes, valida, compila y ejecuta la batería. Usa permisos de lectura y omite IA autenticada, guardado y despliegue. En privado puede consumir la asignación de la cuenta. |
| `update` | Ejecuta el lote diario y procesa el siguiente intervalo semanal y un posible reintento. Puede preparar borradores de IA cuando se activa el proveedor autorizado. |
| `backfill` | Ejecuta el lote diario, valida el registro y publica el avance histórico. |
| `deploy` | Compila, prueba y publica el `main` actual sin adquirir un intervalo nuevo. |
| `rollback` | Compila una revisión anterior comprobada. Usa `revision` con el SHA completo y sigue la [guía de recuperación](RECOVERY.md). |
| `editorial` | Prepara un borrador cifrado de una sola ficha publicada indicada en `change_id`. Reutiliza el bloqueo y la cuota de IA. [Ensayo manual](WORKERS_AI.md#ensayar-una-ficha-publicada-en-github) |

Para ensayar en un clon de trabajo sin Actions, ejecuta `npm.cmd run update:weekly` con red a fuentes oficiales. El comando usa el día de Madrid y escribe en `public/data/weekly/` cuando hay avance o recuperación. Revisa el resumen y las diferencias con `git status --short` y `git diff -- public/data/weekly`. Después usa `npm.cmd test` y `npm.cmd run test:e2e`. El ensayo local carece de publicación remota. Para incorporar fichas al catálogo jurídico sigue el [procedimiento histórico](HISTORICAL_BACKFILL.md#preparar-el-corte-y-exponer-la-cobertura).

## Trabajos de GitHub Actions

| Workflow o trabajo | Función |
| --- | --- |
| [Verificar memoria](../.github/workflows/check-memory.yml) | Valida la estructura, los prompts y las referencias en pushes a `main` y solicitudes de incorporación. |
| [Verificar aplicación](../.github/workflows/check-application.yml) | Ejecuta pruebas en solicitudes de incorporación y en cambios de aplicación en `main` mientras el despliegue automático no las cubra. |
| `prepare` | Obtiene el código y ejecuta adquisición, IA si procede, pruebas y compilación con permiso de lectura. Produce el artefacto y, si hay cambios de datos, el bundle de transferencia. |
| `persist` | Comprueba padre, revisión y rutas del commit semanal. Usa permiso de escritura solo para guardar el commit validado, sin forzar la rama. |
| `deploy` | Consume el artefacto probado con permisos de Pages e identidad del entorno. Comprueba el SHA público y los recursos de HTTPS. |

La concurrencia serializa las ejecuciones de actualización, despliegue y recuperación. Los presupuestos de tiempo y retención se mantienen en la [política de costes](COST_POLICY.md). La [administración](OPERATIONS.md#activar-el-entorno-autorizado) enumera la configuración necesaria y separa variables de secretos.

## Archivos y alcance público

- `public/data/weekly/index.json` ordena las primeras adquisiciones y referencia el estado operativo. Cada `weekly/AAAA-MM-DD.json` conserva el intervalo original, los candidatos, comparaciones y evidencias. Una edición fallida impide mover el índice. Un calendario oficial acredita los días sin edición.
- `weekly/status.json` reúne resultados de reintento, referencias de comparaciones de IA y su estado. `weekly/rechecks/AAAA-MM-DD.json` conserva la última recuperación válida de un intervalo y el historial de Git conserva los intentos guardados. Si una nueva respuesta es menos completa, se conserva la evidencia anterior de esa fuente y se registra el intento parcial. Las consultas pendientes y los resultados de IA se mantienen diferenciados de las fichas del catálogo.
- Las novedades muestran la fecha del último lote continuo válido del BOE y avisan si han pasado más de diez días desde el último día cubierto. También muestran la situación de las muestras parlamentarias y de los reintentos. La fecha del corte jurídico se consulta por separado. La cobertura de las cámaras y las comparaciones de originales es muestral.
- `public/data/manifest.json` y `public/data/releases/` siguen siendo el corte jurídico editorial. La ejecución semanal publica automáticamente hechos de adquisición y evidencia de comparación. La incorporación de una nueva ficha exige cotejar su alcance, interpretación y fuentes conforme a las puertas siguientes.

## Puertas de publicación

1. **Fuentes y contrato.** Comprobar esquema, identificadores, referencias cruzadas y ausencia de duplicados. Verificar URL oficial, destino de redirección, documento y localizador. La conectividad y un enlace válido por sí solos no certifican el contenido.
2. **Hechos y alcance.** Comprobar contra la evidencia las fechas, el estado, el artículo, las cifras y los conceptos citados. Bloquear datos fabricados, atribuciones políticas no respaldadas, credenciales y datos personales. Validar que una iniciativa o voto no se publique como ley vigente.
3. **Impacto.** Una propuesta de IA requiere verificación independiente contra los documentos oficiales y las reglas de clasificación. Los casos con inferencia ambigua, conflicto o posible derogación tácita quedan pendientes de revisión. Publicar una etiqueta de evaluación pendiente solo para hechos base comprobados.
4. **Corte y artefacto.** Verificar integridad, cobertura declarada e historial. Compilar y comprobar enlaces y recorridos críticos sobre el artefacto exacto. Publicar únicamente la revisión aprobada por las comprobaciones. Una modificación sin cambios de contenido no duplica el historial.

## Fallos, costes y permisos

- Los fallos de IA conservan la selección en cola según su causa. Los estados recuperables reintentan en un día UTC posterior. Un borrador validado queda en revisión editorial y el material insuficiente requiere comprobación humana. El corte jurídico se conserva en todos estos casos. Los fallos de una muestra conservan las fuentes disponibles. Un fallo del sumario diario, la validación o el commit aborta la publicación.
- Registra por fuente las marcas de adquisición y el corte publicado. Avanza la primera solo cuando el trabajo pendiente se pueda recuperar y avanza el segundo tras un despliegue correcto. Si el despliegue falla después de guardar una revisión validada, reintenta esa revisión sin rehacer análisis ni publicar un corte distinto. Evita ejecuciones simultáneas sobre el mismo corte.
- Actions conserva el resumen y el error en su registro de ejecución. Los JSON publican hora, ID de ejecución, huellas, avance, recuentos y pendientes estructurados. Los extractos, credenciales y textos generados quedan fuera de Git y del artefacto estático. Si se activa la IA, el workflow conserva los borradores validados en un artefacto cifrado durante 14 días. Si el artefacto no queda disponible, la tarea sigue en cola. El registro permite recuperar la selección oficial exacta para una revisión autorizada. Véase [archivo editorial](WORKERS_AI.md#archivo-editorial-cifrado).
- La rama, la cuenta y sus permisos se autorizan antes de cualquier conexión. Usa los [mecanismos de credenciales del proyecto](PROJECT_RULES.md). Separa adquisición y validación de los permisos de escritura y despliegue. Los secretos se exponen solo a las tareas autorizadas que los necesiten. Para Pages, usa un despliegue explícito desde el mismo flujo o una coordinación verificada. Un commit enviado por el token del workflow no dispara por sí mismo la compilación de Pages.

Las referencias sobre sumarios, costes, programación y despliegue están en [fuentes](SOURCES.md).

## Implementación de la adquisición semanal

El comando `npm run update:weekly` lee el [índice versionado](../public/data/weekly/index.json), valida los cortes archivados y adquiere un intervalo de hasta 14 fechas completas. El primer ensayo reconstruyó del 26 de noviembre al 2 de diciembre de 2026 desde las fuentes. Con el índice vigente, cada intervalo nuevo empieza justo después del último guardado. Un HTTP 404 del BOE solo se admite como día sin edición cuando lo confirma el calendario oficial. Una fecha sin resolver bloquea el avance del BOE.

El lote conserva la huella y URL oficial por fecha y las referencias BOE-A del cribado. Coteja hasta seis XML originales de normas prioritarias y hasta ocho parejas de textos por coincidencia exacta de precepto, referencia y publicación de la modificación. Las comparaciones conservan huellas de las redacciones y mantienen pendientes el análisis del impacto, la vigencia y los vínculos parlamentarios. Los JSON públicos contienen referencias, fechas, huellas y recuentos agregados. El catálogo jurídico conserva su propio manifiesto y su revisión editorial.

El Congreso se consulta a partir de los enlaces JSON presentes en su catálogo público. Se valida una muestra de hasta seis resultados del intervalo. El Senado aporta una muestra de hasta cinco índices XML sin inferir fechas de voto. El registro identifica consultas parciales o pendientes. La revisión manual por expediente sigue el [procedimiento de fuentes](SOURCES.md#congreso-de-los-diputados). Los republicados de días cerrados y la cobertura completa por cámara requieren cotejo adicional.

El mismo workflow verifica la memoria, ejecuta pruebas, compila, prueba Chromium y empaqueta el sitio. Si se añadieron datos validados, guarda un commit sin forzar la rama. El job de publicación separado consume el artefacto de ese flujo y coteja su SHA por HTTPS. El push del token automático queda dentro de la ejecución que despliega. La concurrencia serializa actualización, publicación y recuperación. El registro de adquisición válido y el historial jurídico se pueden publicar aunque la IA esté pendiente.

El esquema v2 incorpora dos modos de validación. Usa el modo editorial para candidatos conservados fuera de `public/data/` y el de publicación para el corte verificado. El comando de compilación pasa por la validación del inventario público, los cortes archivados y sus transiciones. Véase el [contrato v2](DATA_SPEC.md).

La [reconstrucción histórica](HISTORICAL_BACKFILL.md) usa un flujo manual de adquisición y preparación de cortes compatible con las mismas puertas de publicación. Los puntos de control permiten reanudar un periodo sin repetir las consultas completadas.

## Lote diario e histórico

Cada lote consulta hasta 40 recursos del Congreso y 20 del BOE. Refresca el catálogo del Congreso, alterna sesiones recientes e históricas y vuelve a tomar trabajos pendientes de distintos años desde 2020. Conserva los puntos de control entre ejecuciones y continúa en el siguiente lote cuando una solicitud falla. La fuente puede publicar sesiones, corregir archivos o pasar jornadas sin actividad.

El registro en `public/data/congress/` publica los textos oficiales, fechas, expedientes identificados y resultados que se pueden verificar automáticamente. La agregación por grupo exige que los tres totales coincidan con el fichero oficial. Los votos sin grupo identificado conservan esa condición. Los nombres de diputados se descartan durante el procesamiento. Cada año se valida con la huella registrada en el índice. La aplicación conserva una copia local válida durante siete días.

El presupuesto del BOE incluye la continuación de sumarios y el cribado de referencias. El cotejo jurídico y las explicaciones de nuevas medidas siguen el circuito editorial. Las fichas automáticas se incorporan al catálogo público solo tras superar el criterio de relevancia material APP-017. Las decisiones legislativas concretas con alcance ciudadano claramente identificado pueden mostrar resultado y explicación pendientes; el resto permanece en el registro documental sin ficha pública. Se evita encolar documentación auxiliar de actos ya excluidos, sin perder ni borrar el registro original. Para comprobar un lote en producción, ejecuta `backfill` y coteja el resumen, el índice público y la revisión servida por Pages. El primer evento programado acredita la operación diaria.

## Identidad de votación y prevención de duplicados

El registro diario consolida reintentos por legislatura, fecha, sesión y número oficial, no por título ni expediente. Versiones incompatibles se bloquean antes de publicar. La proyección pública agrupa el catálogo, inventario y registro por esa misma identidad, conserva los enlaces anteriores, contexto editorial y fuentes adicionales. Dos números oficiales diferentes son dos actos, aunque coincidan el expediente y los recuentos. La validación de publicación coteja las tres fuentes: una coincidencia de recuentos sin identidad documentada no autoriza fusionar y requiere revisión antes de publicar. No se eliminan fuentes originales ni cortes históricos.

## Explicación y enlace de cada votación

La proyección usa una explicación por identidad oficial, con el objeto concreto, la fase y el sentido del voto cuando consta. Los resúmenes revisados del registro vigente están en `shared/data/congress-explanation-notes.ts`. Para nuevas votaciones se construye automáticamente la explicación del acto a partir del objeto y apartado oficiales, sin confundir enmiendas, mociones, convalidaciones o devoluciones con leyes aprobadas. El contenido concreto no acreditado se identifica como pendiente de cotejo. El lote captura enlaces a PDF y expediente presentes en la página oficial, valida su identidad y conserva el JSON original. Cada ficha tiene acceso a la página de votaciones de la sesión en castellano con fecha y legislatura. No inventar enlaces directos sustituyendo extensiones ni presentar una interpretación jurídica como comprobada sin fuente.

## Cotejo documental y recuperación de fuentes

Las fichas publican el localizador, el texto del registro conservado y una explicación de los límites de la evidencia. La adquisición agenda la consulta de los expedientes enlazados en las sesiones y conserva enlaces a publicaciones oficiales de la misma legislatura. Un enlace documental no equivale a una interpretación verificada. Si el servidor falla se conserva el estado de adquisición, la ficha y su texto anterior, sin inventar el contenido faltante. Los recursos se consultan dentro del presupuesto diario. El marcador `[backfill]` en un commit de integración autorizado permite ejecutar un lote real durante la publicación, sin añadir un horario.

La integración con `[backfill]` ejecuta también una auditoría HTTP de enlaces del registro, notas y evidencia de votación del catálogo. Separa accesibilidad, bloqueos, recursos ausentes, errores temporales, formatos inesperados y no consultados por presupuesto; no equivale a certificar el texto del documento. Los fallos externos no se convierten en hechos ni eliminan evidencia conservada.

## Fuentes legibles en la interfaz

Cada actualización conserva la evidencia técnica original en el registro, pero el filtro central `src/data/readable-sources.ts` impide publicarla como enlace ciudadano. Las pruebas unitarias y de navegación comprueban las fichas del corte, incluidas las secciones plegadas. No se sustituye un JSON por un PDF supuesto.

## Refuerzo de la actualización autónoma (2026-12-05)

Se duplica el presupuesto parlamentario de 20 a 40 consultas y se eleva el del BOE de 12 a 20. No se consultan nuevas fuentes del Senado en los procesos automáticos; se conservan los puntos de control históricos. El trabajo diario también intenta adquirir comparaciones oficiales para IA, dentro de un límite de cuatro minutos y sin impedir el lote parlamentario si falla. La comprobación de Workers AI informa exclusivamente de configuración, plan gratuito, clave de archivo y presupuesto, sin imprimir credenciales. La inferencia sigue limitada por el bloqueo diario, material elegible y revisión editorial; no se publican borradores como hechos. Se intenta recuperar el objeto literal explícitamente rotulado del expediente oficial, sin equipararlo al texto de una enmienda. La preparación tiene un techo de 25 minutos en runner público; sin servicios de pago.

El lote incorpora también recuperación de fragmentos literales de enmiendas individuales desde BOCG oficiales, únicamente si el documento identifica un único expediente y el número y grupo coinciden de forma explícita. Conserva huella, página y cita acotada; los bloques, textos ambiguos, documentos escaneados o sin coincidencia quedan pendientes de cotejo. No se convierte el fragmento en una conclusión jurídica automática. Se usa `pdftotext` disponible en el runner; un fallo no detiene la adquisición.

La recuperación documental permite un lote focalizado mediante `[documents]` en un commit autorizado: reintenta hasta 12 documentos pendientes, incluso si fallaron hoy, sin repetir el histórico ni el circuito IA. Normaliza el prefijo de idioma del expediente sin cambiar su número ni legislatura. Acepta PDF u octet-stream con cabecera PDF real y verifica la disponibilidad de `pdftotext` en el runner; si falta, instala poppler-utils de los repositorios del sistema. Los errores se registran sin volcar el cuerpo de los documentos.

El lote diario reserva cuatro turnos por ciclo para sesiones y votos recientes, un turno para sesiones ya recuperadas con documentación ausente y turnos para expedientes, publicaciones e histórico rotatorio. No incrementa el presupuesto. La portada distingue cortes de datos y el avance de adquisición; las fechas no significan revisión jurídica exhaustiva. La publicación conserva las filas previas si una adquisición es incompleta, y mantiene el recuento anterior si hay divergencia hasta cotejo editorial.

## 2026-12-05 · Novedades, fase 4 (revisión)

- Distribución diaria de los 40 trabajos del Congreso: 16 para el año vigente, 15 para años anteriores (desde 2025 hasta 2020 en 2026, rotación por año), 9 para catálogos y documentación. Las cuotas son preferencias de selección: se presta capacidad no utilizada a otros bloques. El año vigente cambia automáticamente en enero; el año anterior pasa al histórico. Se conserva el registro y sus puntos de control, el límite de llamadas, el ámbito desde 2020, la exclusión del Senado de la adquisición parlamentaria pública y el horario existente. No se aumenta la cuota de IA ni se automatiza la validación jurídica humana. El flujo semanal sigue preparando borradores, no leyes verificadas.
- Informe opcional compatible con cortes anteriores: trabajos distintos intentados, recuperados, con error y pendientes por bloque en el último día registrado. La fecha de consulta no implica éxito ni cobertura completa. La sección Novedades muestra fuentes, últimas fechas y horario programado, bajo demanda.
- Cronología relacionada bajo demanda por vínculos documentados y claves de normas; al consolidar un mismo hito se conservan todos los votos relacionados sin cambiar su identificador compartible. Se distingue fecha del hecho, incorporación, consulta y revisión cuando constan; no se fabrican hitos ni se promete exhaustividad del historial. Indicadores de explicación separados de la evidencia del hecho.
- Pendientes CI y publicación autorizada. Fase 3 publicada y verificada por HTTPS en la ejecución 47571967634. La primera ejecución real del nuevo reparto requiere comprobar el informe tras activar la revisión en main; los ensayos de PR no consultan fuentes reales ni escriben en el registro público.

## 2026-12-06 · Revisión diaria de reserva (propuesta en comprobación)

El evento programado 47613847825 publicó correctamente 150 registros oficiales (125 antes). No generó borradores: no había comparaciones BOE elegibles. La selección de reserva propuesta revisa hasta dos fichas jurídicas verificadas con material admitido por el contrato editorial, en rotación UTC determinista, si el lote de comparaciones queda vacío. Comparte el bloqueo diario, el presupuesto, la comprobación de cuenta gratuita y el archivo cifrado. Los estados de reserva se registran en el resumen de Actions; no se incorporan a la cola BOE ni se confunden con correcciones públicas. Las propuestas generadas siguen requiriendo cotejo editorial. El filtro de relevancia añade medidas concretas de jubilación sin penalización y elegibilidad identificadas por título oficial, sin relajar las exclusiones de trámites y actos no vinculantes. La fase parlamentaria y la vigencia mantienen sus estados independientes.

Pendientes de aceptación: CI de la rama y ejecución real del circuito de reserva en main; implementar y verificar el circuito editorial de actos del Congreso con material primario y una transición automática limitada a hechos verificables; mostrar recuentos públicos de altas, mejoras y pendientes. No se garantiza una ficha nueva por día ni se publican interpretaciones generadas como hechos.

## 2026-12-06 · Avance documental y revisión de votaciones

La ejecución [104](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47627703245) publicó 177 registros y 44 fichas, con 204 pruebas unitarias/integración y 101 de navegación. La IA de reserva ejecutó el circuito de inferencia y archivo. Se incorpora ahora una selección parlamentaria en ese mismo lote: hasta dos actos materiales con documentación de propuesta conservada y revisión parcial, solo si no existe comparación BOE elegible. El contrato parlamentario admite citas literales, no prosa interpretativa, comparaciones ni conclusiones sobre derechos. El registro independiente vuelve a cotejar las citas contra el documento exacto y verifica identidad y huella del borrador; solo una cita literal puede publicarse, tras el archivo cifrado. Si no hay material, se mantiene la revisión de fichas jurídicas de reserva. No aumenta el presupuesto ni se añade un servicio.

Cada acto conserva fechas y tipos de mejoras documentales (nuevos enlaces, texto de iniciativa o enmienda, desglose, composición, recuento completado y cita literal cotejada); una consulta repetida no crea una corrección. La interfaz Novedades muestra el acumulado diario de altas y fichas mejoradas y las mejoras fechadas en el archivo. Las fechas anteriores sin evidencia se mantienen desconocidas. Si se modifica el documento, una cita incompatible se retira. No se cuenta una mejora documental como nueva ley ni se adelanta la vigencia.

Se cotejan editorialmente tres actos de 14/02/2023 y 22/09/2026, con resultado formal, colectivos, fase y consecuencias limitadas al acto, mediante el Diario de Sesiones, BOCG y notas oficiales del Congreso; el cotejo está asociado a sus identidades y recuentos en shared/data/reviewed-congress-facts.ts. La revisión de los artículos completos y situación jurídica posterior sigue abierta donde no consta evidencia. El resto de fichas parciales requiere cotejo; el sistema no promete completar todas con IA ni publica una interpretación jurídica como un hecho. Aceptación pendiente de CI y de una inferencia parlamentaria real en una ventana UTC con cuota disponible.

## Segunda capa de auditoría bajo demanda

La adquisición automática conserva su horario y controles. Tras la actualización, el propietario puede convocar al [Auditor del Congreso](../.agents/skills/auditor-del-congreso/SKILL.md), que compara cortes, reanuda pendientes, coteja fuentes primarias y completa las fichas. Corrige por PR y valida autónomamente. Según el [encargo 034](../prompts/034-publicacion-manual-auditor.md), espera autorización expresa separada para integrar los cambios del auditor y desplegar Pages; solo tras superar controles de la revisión autorizada. El recolector diario conserva su horario y publicación habitual. No es un segundo recolector programado ni sustituye las puertas de publicación. La cola y los marcadores se conservan en [DAILY_AUDIT_STATE.json](DAILY_AUDIT_STATE.json), con detalle en [FICHA_AUDIT_PROGRESS.json](FICHA_AUDIT_PROGRESS.json).

El auditor evita ciclos de revisión: después de tres revisiones válidas sin información nueva, aplaza la ficha 90 días naturales, conservando su estado documental y el contador en el registro diario. La adquisición primaria no se detiene. Las novedades materiales ya detectadas por el recolector pueden reactivar la ficha; los bloqueos técnicos se aplazan aparte. Consulta el [procedimiento](../.agents/skills/auditor-del-congreso/SKILL.md).

## Política común de fichas esenciales

Ambos horarios aplican [FICHA_POLICY.md](FICHA_POLICY.md). El reintento de un intervalo no se activa solo por versiones comparativas no disponibles; se conserva `pendingBoe` como evidencia de cobertura. El recolector histórico aplica espera de 7/90 días ante fallos y revisión documental de 90 días para recursos adquiridos; una URL nueva reabre su control. La adquisición de nuevas votaciones y ediciones continúa. No cambia la publicación automática preexistente ni la autorización manual del auditor.

La excepción de adquisición en PR 51 protege los catálogos activos y las sesiones/votaciones o ediciones de los últimos 14 días del descanso histórico: se reintentan al día siguiente si fallan. La ventana semanal nueva no depende de la cola de reintentos históricos; la cola persistente limita los intervalos incompletos a siete días entre intentos y 90 después de tres intentos no resueltos sin nueva evidencia esencial. Se conservan las evidencias y errores originales.
