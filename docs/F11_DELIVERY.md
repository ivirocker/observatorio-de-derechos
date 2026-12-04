# Ampliación F11 — entrega parcial

Revisión de trabajo del 4 de diciembre de 2026. La [pull request 1](https://github.com/ivirocker/observatorio-de-derechos/pull/1) contiene los commits y archivos modificados. El encargo original se conserva en [029](../prompts/029-ampliacion-integral-observatorio-2020.md).

## Implementación comprobada

- Corte independiente con manifiesto y huellas SHA-256. Los enlaces del catálogo previo y las 16 fichas jurídicas se conservan. Se añaden enlaces para las votaciones vinculadas a esas fichas.
- Ocho fichas parlamentarias y ocho votaciones con huellas verificadas en el [corte ampliado](../public/data/parliamentary/2026-12-04.3.json). La jornada acredita el expediente 121/000058, la devolución por 178 votos a favor y 170 en contra y nueve desgloses por grupo. El corte incluye también los dos subsidios, los dos decretos de pensiones de 2025, la moción sanitaria de Canarias, el decreto de cotización de autónomos y su proyecto posterior caducado.
- Taxonomía de 16 categorías y 27 colectivos, filtros en la URL, comparador de tres estados, cronología, exportación, seguimiento e impresión. Parlamento permite buscar por asunto o expediente y paginar las votaciones independientes. La copia offline se valida mediante el manifiesto y está sujeta a caducidad.
- Lotes reanudables de adquisición y cribado con indicadores públicos. El workflow de la rama incorpora la operación manual backfill y conserva la actualización semanal del lunes a las 07:23 de Madrid.

## Cobertura acreditada

| Año | Sumarios BOE | Días sin edición | Candidatos BOE | Votos del Congreso localizados | Resultados del Congreso recuperados |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2020 | 324 | 42 | 1.275 | 0 | 0 |
| 2021 | 313 | 52 | 1.827 | 0 | 0 |
| 2022 | 314 | 51 | 1.923 | 0 | 0 |
| 2023 | 312 | 53 | 1.830 | 75 | 1 |
| 2024 | 314 | 52 | 1.839 | 0 | 0 |
| 2025 | 313 | 52 | 2.284 | 0 | 0 |
| 2026, hasta el 3 de diciembre para el BOE | 291 | 46 | 2.231 | 298 | 15 |
| Total | 2.181 | 348 | 13.209 | 373 | 16 |

Los recuentos de la tabla proceden del lote alojado. Las ocho votaciones cotejadas de 2022, 2024 y 2025 se cuentan en el corte independiente. El Congreso proporcionó 488 expedientes de tres exportaciones y 317 fechas de sesión, de las que se procesaron 15. El Senado proporcionó 469 enlaces de expediente, 16 índices procesados y nueve enlaces de voto todavía sin resultado recuperado por el lote. El detalle HTML de dos casos devolvió HTTP 500 y sus ficheros XML enlazados devolvieron HTTP 404. La comprobación de actas y diarios sigue pendiente. Los [indicadores del Parlamento](../public/data/parliamentary-coverage.json) enumeran 1.112 trabajos de adquisición pendientes. El [cribado del BOE](../public/data/boe-review-coverage.json) obtuvo siete metadatos y cuatro conjuntos de relaciones normativas, con 19 errores de cribado. El lote incremental recuperó el sumario del 3 de diciembre.

## Verificación

Pasaron npm ci, lint, TypeScript estricto, validate:data, las compilaciones de producción y Pages, 117 pruebas de Vitest y 52 recorridos Playwright. La ficha de jornada se comprobó a 320, 360, 390, 800 y 1.440 píxeles, con teclado, modo oscuro y recarga sin red. La comprobación de la PWA incluye el arranque offline, el cambio de Service Worker y la recuperación del corte válido. actionlint validó los workflows y npm audit devolvió cero vulnerabilidades. Axe no detectó incidencias en siete vistas auditadas en escritorio claro y móvil oscuro. El artefacto de Pages de la PR 1 ocupa 5.983.323 bytes y el JavaScript inicial, 104.943 bytes en gzip.

## Operación y alcance pendiente

Quedan el cotejo integral de las actas, los casos prioritarios pendientes, la ampliación de las atribuciones por partido y representante, las comparaciones de versiones históricas entre normas y el paso de cribado a análisis jurídico a escala. El flujo alojado define la actualización semanal del lunes a las 07:23 y la adquisición histórica de martes, jueves y sábado a las 05:41, hora de Madrid. Queda por observar el primer disparo programado.

GitHub confirmó los dos secretos de Workers AI por nombre. El [ensayo editorial cifrado anterior](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749) conserva su evidencia. El backfill alojado consumió 132 segundos de ejecución sumados entre los tres jobs y cero inferencias de Workers AI. La comprobación directa de consumo de la cuenta de Cloudflare quedó pendiente por permisos. El despliegue no modificó la modalidad de facturación ni añadió dependencias de ejecución.

El [despliegue de la PR 1](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47310600125) verificó la revisión `752b03d` y la huella del corte 2026-12-04.2. El [primer backfill manual](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47310693643) recuperó documentos y conservó el corte válido al fallar una prueba de navegación. La [PR 2](https://github.com/ivirocker/observatorio-de-derechos/pull/2) corrigió el selector y publicó la precisión histórica del primer decreto de pensiones.

El [backfill alojado correcto](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47312132061) pasó `prepare`, `persist` y `deploy`. El commit [82d8e10](https://github.com/ivirocker/observatorio-de-derechos/commit/82d8e101b16c98cad2a96e616610f5ae5d62819f) guardó los puntos de control. El [indicador de revisión público](https://ivirocker.github.io/observatorio-de-derechos/observatorio-release.json) confirmó el mismo SHA y se verificó la huella de 2026-12-04.3. En Chromium móvil se comprobó la ficha de jornada por HTTPS y su recarga offline después de una primera visita. Las capturas son reproducibles con `OBSERVATORIO_CAPTURE=1` y el recorrido [parlamentario de Playwright](../tests/e2e/parliamentary.spec.ts).
