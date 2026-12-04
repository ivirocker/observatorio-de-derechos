# Reconstrucción histórica

El flujo abarca España desde el 1 de enero de 2020 hasta la fecha de corte en Europe/Madrid. Trabaja por fecha de publicación de los sumarios oficiales del BOE y conserva los antecedentes anteriores a 2020 cuando sirven para comparar redacciones. Un hito posterior también puede incorporar un cambio cuya norma se publicó antes de 2020, si cuenta con evidencia editorial. El [contrato v2](DATA_SPEC.md) y las [puertas de publicación](UPDATE_PIPELINE.md#puertas-de-publicación) rigen el corte.

## Buscar y reanudar

Para empezar desde un clon nuevo, consulta el [inventario depurado por años](../data/history/). Conserva referencias, categorías de cribado, huellas, calendarios y comprobaciones de cobertura hasta el 2 de diciembre de 2026. Abre el original en el BOE por identificador o recupera únicamente los sumarios de las fechas que necesites para buscar por título. Con los puntos de control recuperados, `npm.cmd run history -- archive-inventory --from 2020-01-01 --to 2026-12-02` regenera este inventario. Los títulos de las publicaciones, las descargas originales y las transcripciones nominales se tratan como materiales locales de consulta.

Desde PowerShell en el repositorio:

```powershell
npm.cmd run history -- calendar --from 2020-01-01
npm.cmd run history -- scan --from 2020-01-01 --to 2020-01-31 --limit 14
npm.cmd run history -- report --from 2020-01-01 --to 2020-01-31 --limit 0
npm.cmd run history -- report --from 2020-01-01 --theme laboral --limit 25
npm.cmd run history -- report --query BOE-A-2020-16345 --limit 5
```

- `scan` admite entre 1 y 20 fechas por ejecución. Usa el sumario, respeta la caché y el límite de solicitudes del [conector](SOURCES.md#límites-operativos). Al omitir las fechas, empieza el 1 de enero de 2020 y termina en el día de Madrid. Ejecuta un lote a la vez.
- Al concluir cada fecha se sustituye atómicamente su punto de control en `local/historical/boe/`. El registro conserva estado, procedencia, hora, huella y referencias BOE-A. La repetición salta los éxitos y, por defecto, los errores ya anotados. Para reintentar un hueco, acota el intervalo y añade `--retry`. Una respuesta HTTP 404 marca un sumario no disponible y requiere contraste para confirmar si hubo diario. Otro error de fuente se registra y detiene el lote con salida distinta de cero.
- `report` opera sin red y admite búsquedas por texto o identificador, además del filtro por materia. `--limit 0` da solo los recuentos, huecos, bloques de fechas y fuentes. Las materias de cribado son laboral, familia y conciliación, protección social, pensiones, vivienda, igualdad y no discriminación y derechos ciudadanos. La selección usa términos de los títulos y prioriza leyes y decretos con señales de modificación. Una coincidencia es un candidato. Una referencia puede coincidir con varias materias. La selección automática puede omitir disposiciones con títulos poco descriptivos.
- Las referencias coincidentes se deduplican por BOE-A. Si un mismo ID aparece con datos incompatibles, se identifica como conflicto y queda fuera del recuento de candidatos hasta su cotejo. El informe indica cuántas fechas no se han consultado. El número de candidatos o de sumarios no mide cuántos cambios de derechos existen.

El calendario anual distingue los días expresamente marcados sin diario de los domingos con publicación extraordinaria. Se guarda la URL y la huella de cada año en `local/historical/calendar-AAAA.json`. Los lotes saltan esas ausencias confirmadas y conservan los sumarios como prueba prioritaria si aparece un resultado discrepante. Si no consta el calendario, un HTTP 404 sigue pendiente. Los días futuros quedan fuera del intervalo.

El informe incluye `nextOffset`. Pásalo a `--offset` con los mismos filtros y fechas para continuar el cribado. Cierra primero el intervalo de adquisición si necesitas que las páginas representen un mismo conjunto de candidatos.

## Cotejar disposiciones y votaciones

```powershell
npm.cmd run history -- inspect 2020-12-17 BOE-A-2020-16345 BOE-A-1995-25444 a156
```

1. Usa el rango y las materias del BOE para ordenar la cola. `inspect` recupera el original, las materias documentadas y las referencias disponibles en el análisis consolidado. Si indicas una norma base y un bloque, busca la redacción atribuida a esa disposición y fecha y devuelve su antecedente inmediato. Verifica los dos originales y sus fechas. Si la relación falta, hay varias redacciones posibles o no existe un bloque, registra el motivo y consulta el original o la redacción en vigor de aquella fecha.
2. Para una votación prefiere un enlace del expediente oficial, con el número y la fase de la votación, o una exportación estructurada que incluya el expediente. En PowerShell usa `node --use-system-ca automation/cli.ts history link FECHA BOE-A-ID "URL_EXPEDIENTE" NUMERO_EXPEDIENTE "URL_VOTO_JSON"` para conservar los parámetros de las URL. El comando comprueba el título de la publicación en el expediente y el enlace exacto al voto cuando el detalle los ofrece. También admite las exportaciones JSON de iniciativas del Congreso. Con ellas comprueba legislatura, fechas y coincidencia de asunto. Si falla la descarga del voto, usa `--file` con el JSON oficial. Para documentos o cámaras con otras vías, aplica el [procedimiento de evidencia parlamentaria](SOURCES.md#congreso-de-los-diputados).
3. El resultado de `inspect` y `link` queda en `local/historical/research/` como revisión editorial pendiente. Coteja el expediente, la fase y los recuentos con el acta. La proximidad de fechas o la similitud de un título por sí solas no bastan. Una reforma con varias votaciones requiere identificar qué se votó en cada una. Usa el [procedimiento jurídico](../.agents/skills/legal-data-validator/SKILL.md) para separar hechos de interpretación.

Para el Senado, `npm.cmd run history -- senate-catalog 14` inventaría los expedientes con XML enlazado desde su catálogo oficial. Repite con `15` para la siguiente legislatura. El inventario queda fuera de Git en `local/historical/research/`. Coteja un expediente con `node --use-system-ca automation/cli.ts history senate "URL_XML_EXPEDIENTE"`. El índice conserva sus votaciones y los archivos ofrecidos. Los recuentos se acreditan con el acta cuando el detalle devuelve un error de acceso.

Registra la convalidación de un real decreto-ley como una fase propia del Congreso. Puede ser posterior a la publicación. Acredita aparte la votación para tramitarlo como proyecto de ley. Para normas autonómicas consulta la publicación originaria y su fecha. La reproducción por el BOE facilita la comparación, mientras que la entrada en vigor puede depender de la publicación en el diario autonómico.

## Preparar el corte y exponer la cobertura

- Prepara un JSON local con `dataVersion`, `reviewedOn`, `summary`, `updateEvidenceIds`, `tables` y `shards`. `tables` contiene solo las altas de tablas del contrato v2. Cada elemento de `shards` incluye `year`, `changes` y `analyses`, sin la cabecera de versión, que añade el programa. El campo opcional `coverage` añade indicadores editoriales de fuente y categoría, sin `updateId`. Si solo actualizas la cobertura, usa `tables: {}` y `shards: []`. Las fichas o versiones con el mismo ID y datos distintos se tramitan mediante el historial de correcciones.
- Ejecuta `npm.cmd run history -- prepare --file local/historical/lote.json`. El comando combina el corte vigente con las altas, calcula los indicadores del BOE a partir de los puntos de control, conserva los indicadores editoriales y comprueba el contrato de publicación y el linaje. Escribe un candidato en `local/historical/drafts/`.
- Revisa las evidencias del borrador y copia su nuevo directorio de corte a `public/data/releases/`. Actualiza `public/data/manifest.json` al final. Ejecuta `npm.cmd run validate`, `npm.cmd test` y `npm.cmd run test:e2e`. La página **Metodología** expone el resumen de días, los intervalos parciales o pendientes y las fichas incluidas por fuente y categoría. La cobertura autonómica, europea o por cámara requiere contrastar sus fuentes competentes y queda pendiente donde falten datos.
- Conserva `local/historical/boe/` entre ejecuciones y fuera de Git. Si se pierde, usa las referencias de los indicadores del último corte para reconstruir los puntos de control. El preparador detecta si faltan sumarios que ya sustentaban la cobertura publicada. Los fallos y los resultados nominales de la investigación permanecen fuera del catálogo.

## Primera muestra

El [corte histórico](../public/data/releases/2026-12-02.1/manifest.json) incorpora la reforma publicada el 17 de diciembre de 2020 que suprimió la excepción del artículo 156 del Código Penal. Se contrastaron la redacción anterior, el original de la modificación, el expediente 124/000001, la votación de conjunto del Congreso y la aprobación definitiva en el Senado. Las consultas abarcan enero de 2020, días seleccionados hasta 2025 y los últimos días de 2026 disponibles al corte. Las cifras y huecos exactos se mantienen en el [historial versionado](../public/data/releases/2026-12-02.1/history.json). La revisión jurídica exhaustiva de las disposiciones, la cobertura de otras categorías y fuentes y el desglose de las cámaras siguen abiertos.

## Corte ampliado

El [corte vigente](../public/data/manifest.json) conserva las fichas anteriores y suma doce cambios documentados. Incluye normas estatales y un caso originario del País Vasco. Los indicadores del Senado cuentan los expedientes con índice XML disponible. La ficha solo vincula una votación verificada cuando se han contrastado su expediente, fase y resultado. La revisión de los demás diarios autonómicos, el cotejo por materias y los desgloses de las cámaras siguen abiertos en [KI-002](KNOWN_ISSUES.md).

El [historial versionado](../public/data/releases/2026-12-02.2/history.json) conserva los indicadores de adquisición del 1 de enero de 2020 al 2 de diciembre de 2026. Cada fecha queda respaldada por el sumario o por la marca expresa de día sin diario. El [estado del proyecto](PROJECT_STATUS.md) recoge los recuentos del índice y del filtro temático. Los 13.202 candidatos proceden del cribado de títulos del BOE y sirven como punto de partida para el cotejo editorial de su contenido.

Para extender la revisión, elige un trimestre y una materia. Revisa primero las disposiciones reformadoras, confirma el precepto y su antecedente y registra el motivo cuando un documento resulte fuera del ámbito, ambiguo o pendiente. Conserva todos los resultados en el registro editorial del lote, incluso cuando produzcan cero altas. Amplía la consulta con los originales y materias oficiales porque una búsqueda por título puede omitir cambios dentro de disposiciones amplias. Cuenta como cobertura jurídica únicamente los intervalos y fuentes donde el registro permita acreditar la revisión.

## Lotes F11 a partir de los inventarios existentes

El cribado del BOE conserva el inventario diario archivado hasta el 2 de diciembre de 2026. A partir de esa fecha, `npm run history:boe-review -- 8` incorpora jornadas completas, con un máximo de cuatro peticiones para calendario y sumarios. La otra mitad del lote investiga candidatos del histórico y reserva un hueco para novedades cuando las hay. El punto de control versionado guarda fechas, huellas y candidatos derivados. Un fallo sigue pendiente y se reintenta otro día. Una fecha sin edición se cierra cuando la acredita el calendario oficial.

El cribado inicial aplica las 16 categorías a las incorporaciones. Los inventarios anteriores conservan la selección original. La investigación posterior contrasta metadatos y relaciones normativas. La fecha documental más reciente acreditada puede ser posterior a un hueco de adquisición y no acredita que el análisis jurídico esté terminado.

- npm run history:boe-review -- 8 vuelve a usar las referencias de los siete inventarios anuales. Lee metadatos y relaciones normativas vía BOE en trabajos distintos. Conserva cada acierto y el motivo de los fallos en [la cola del BOE](../data/history/boe-review.json).
- npm run history:parliament -- 12 localiza los días con votación en el calendario publicado por el Congreso, lee los enlaces anunciados por cada sesión y guarda resultados estructurados. Usa el catálogo de iniciativas para localizar exportaciones y el índice del Senado por expediente. Guarda identidades y estados en [la cola parlamentaria](../data/history/parliamentary/acquisition.json).
- Los lotes limitan tiempo y peticiones. Los datos en revisión se guardan fuera del directorio público. Los archivos públicos de cobertura recogen sumarios, documentos localizados, resultados recuperados y pendientes sin porcentajes de cobertura jurídica.
- El [corte editorial](../public/data/parliamentary/2026-12-04.1.json) acredita tres iniciativas y sus tres votaciones. El motor calcula efectos solo para el alcance presentado. La edición y la validación del corte son independientes de la cola de adquisición.
