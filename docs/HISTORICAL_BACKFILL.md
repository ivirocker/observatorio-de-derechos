# Reconstrucción histórica

El flujo abarca España desde el 1 de enero de 2020 hasta la fecha de corte en Europe/Madrid. Trabaja por fecha de publicación de los sumarios oficiales del BOE y conserva los antecedentes anteriores a 2020 cuando sirven para comparar redacciones. Un hito posterior también puede incorporar un cambio cuya norma se publicó antes de 2020, si cuenta con evidencia editorial. El [contrato v2](DATA_SPEC.md) y las [puertas de publicación](UPDATE_PIPELINE.md#puertas-de-publicación) rigen el corte.

## Buscar y reanudar

Desde PowerShell en el repositorio:

```powershell
npm.cmd run history -- scan --from 2020-01-01 --to 2020-01-31 --limit 14
npm.cmd run history -- report --from 2020-01-01 --to 2020-01-31 --limit 0
npm.cmd run history -- report --from 2020-01-01 --theme laboral --limit 25
npm.cmd run history -- report --query BOE-A-2020-16345 --limit 5
```

- `scan` admite entre 1 y 20 fechas por ejecución. Usa el sumario, respeta la caché y el límite de solicitudes del [conector](SOURCES.md#límites-operativos). Al omitir las fechas, empieza el 1 de enero de 2020 y termina en el día de Madrid. Ejecuta un lote a la vez.
- Al concluir cada fecha se sustituye atómicamente su punto de control en `local/historical/boe/`. El registro conserva estado, procedencia, hora, huella y referencias BOE-A. La repetición salta los éxitos y, por defecto, los errores ya anotados. Para reintentar un hueco, acota el intervalo y añade `--retry`. Una respuesta HTTP 404 marca un sumario no disponible y requiere contraste para confirmar si hubo diario. Otro error de fuente se registra y detiene el lote con salida distinta de cero.
- `report` opera sin red y admite búsquedas por texto o identificador, además del filtro por materia. `--limit 0` da solo los recuentos, huecos, bloques de fechas y fuentes. Las materias de cribado son laboral, familia y conciliación, protección social, pensiones, vivienda, igualdad y no discriminación y derechos ciudadanos. La selección usa términos de los títulos y prioriza leyes y decretos con señales de modificación. Una coincidencia es un candidato. Una referencia puede coincidir con varias materias. La selección automática puede omitir disposiciones con títulos poco descriptivos.
- Las referencias coincidentes se deduplican por BOE-A. Si un mismo ID aparece con datos incompatibles, se identifica como conflicto y queda fuera del recuento de candidatos hasta su cotejo. El informe indica cuántas fechas no se han consultado. El número de candidatos o de sumarios no mide cuántos cambios de derechos existen.

## Cotejar disposiciones y votaciones

```powershell
npm.cmd run history -- inspect 2020-12-17 BOE-A-2020-16345 BOE-A-1995-25444 a156
```

1. Usa el rango y las materias del BOE para ordenar la cola. `inspect` recupera el original, las materias documentadas y las referencias disponibles en el análisis consolidado. Si indicas una norma base y un bloque, busca la redacción atribuida a esa disposición y fecha y devuelve su antecedente inmediato. Verifica los dos originales y sus fechas. Si la relación falta, hay varias redacciones posibles o no existe un bloque, registra el motivo y consulta el original o la redacción en vigor de aquella fecha.
2. Para una votación prefiere un enlace del expediente oficial, con el número y la fase de la votación, o una exportación estructurada que incluya el expediente. En PowerShell usa `node --use-system-ca automation/cli.ts history link FECHA BOE-A-ID "URL_EXPEDIENTE" NUMERO_EXPEDIENTE "URL_VOTO_JSON"` para conservar los parámetros de las URL. El comando comprueba el título de la publicación en el expediente y el enlace exacto al voto cuando el detalle los ofrece. También admite las exportaciones JSON de iniciativas del Congreso. Con ellas comprueba legislatura, fechas y coincidencia de asunto. Si falla la descarga del voto, usa `--file` con el JSON oficial. Para documentos o cámaras con otras vías, aplica el [procedimiento de evidencia parlamentaria](SOURCES.md#congreso-de-los-diputados).
3. El resultado de `inspect` y `link` queda en `local/historical/research/` como revisión editorial pendiente. Coteja el expediente, la fase y los recuentos con el acta. La proximidad de fechas o la similitud de un título por sí solas no bastan. Una reforma con varias votaciones requiere identificar qué se votó en cada una. Usa el [procedimiento jurídico](../.agents/skills/legal-data-validator/SKILL.md) para separar hechos de interpretación.

## Preparar el corte y exponer la cobertura

- Prepara un JSON local con `dataVersion`, `reviewedOn`, `summary`, `updateEvidenceIds`, `tables` y `shards`. `tables` contiene solo las altas de tablas del contrato v2. Cada elemento de `shards` incluye `year`, `changes` y `analyses`, sin la cabecera de versión, que añade el programa. El campo opcional `coverage` añade indicadores editoriales de fuente y categoría, sin `updateId`. Si solo actualizas la cobertura, usa `tables: {}` y `shards: []`. Las fichas o versiones con el mismo ID y datos distintos se tramitan mediante el historial de correcciones.
- Ejecuta `npm.cmd run history -- prepare --file local/historical/lote.json`. El comando combina el corte vigente con las altas, calcula los indicadores del BOE a partir de los puntos de control, conserva los indicadores editoriales y comprueba el contrato de publicación y el linaje. Escribe un candidato en `local/historical/drafts/`.
- Revisa las evidencias del borrador y copia su nuevo directorio de corte a `public/data/releases/`. Actualiza `public/data/manifest.json` al final. Ejecuta `npm.cmd run validate`, `npm.cmd test` y `npm.cmd run test:e2e`. La página **Metodología** expone el resumen de días, los intervalos parciales o pendientes y las fichas incluidas por fuente y categoría. La cobertura autonómica, europea o por cámara requiere contrastar sus fuentes competentes y queda pendiente donde falten datos.
- Conserva `local/historical/boe/` entre ejecuciones y fuera de Git. Si se pierde, usa las referencias de los indicadores del último corte para reconstruir los puntos de control. El preparador detecta si faltan sumarios que ya sustentaban la cobertura publicada. Los fallos y los resultados nominales de la investigación permanecen fuera del catálogo.

## Primera muestra

El [corte histórico](../public/data/releases/2026-12-02.1/manifest.json) incorpora la reforma publicada el 17 de diciembre de 2020 que suprimió la excepción del artículo 156 del Código Penal. Se contrastaron la redacción anterior, el original de la modificación, el expediente 124/000001, la votación de conjunto del Congreso y la aprobación definitiva en el Senado. Las consultas abarcan enero de 2020, días seleccionados hasta 2025 y los últimos días de 2026 disponibles al corte. Las cifras y huecos exactos se mantienen en el [historial versionado](../public/data/releases/2026-12-02.1/history.json). La revisión jurídica exhaustiva de las disposiciones, la cobertura de otras categorías y fuentes y el desglose de las cámaras siguen abiertos.
