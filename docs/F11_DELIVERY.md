# Ampliación F11 — entrega parcial

Revisión de trabajo del 4 de diciembre de 2026. La [pull request 1](https://github.com/ivirocker/observatorio-de-derechos/pull/1) contiene los commits y archivos modificados. El encargo original se conserva en [030](../prompts/030-ampliacion-integral-observatorio-2020.md), dado que el número 029 ya se utilizó para Cloudflare.

## Implementación comprobada

- Corte independiente con manifiesto y huellas SHA-256. Los enlaces del catálogo previo y las 16 fichas jurídicas se conservan. Se añaden enlaces para las votaciones vinculadas a esas fichas.
- Tres fichas parlamentarias cotejadas con sus actas. La [ficha de jornada](../public/data/parliamentary/2026-12-04.1.json) acredita el proyecto 121/000058, la devolución por 178 votos a favor y 170 en contra y los totales de nueve grupos. El plazo del subsidio de desempleo se evalúa en los expedientes del RDL 7/2023 y del RDL 2/2024.
- Taxonomía de 16 categorías y 26 colectivos generales, filtros en la URL, comparador de tres estados, cronología, exportación, seguimiento e impresión. La copia offline se valida mediante el manifiesto y está sujeta a caducidad.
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
| 2026, hasta el 2 de diciembre para el BOE | 290 | 46 | 2.224 | 225 | 11 |
| Total | 2.180 | 348 | 13.202 | 300 | 12 |

Los recuentos del Congreso de la tabla proceden del lote automático. La muestra cotejada de 2024 y 2025 se cuenta en el corte independiente. El Congreso proporcionó 488 expedientes de tres exportaciones y 317 fechas de sesión, de las que se procesaron 11. El Senado proporcionó 469 enlaces de expediente, 12 índices procesados y nueve enlaces de voto todavía sin resultado recuperado en el lote. El detalle HTML de dos casos devolvió HTTP 500 y sus ficheros XML enlazados devolvieron HTTP 404. La comprobación de actas y diarios sigue pendiente. Los [indicadores del Parlamento](../public/data/parliamentary-coverage.json) enumeran 1.051 trabajos de adquisición pendientes. El [cribado del BOE](../public/data/boe-review-coverage.json) obtuvo tres metadatos y dos conjuntos de relaciones normativas, con 11 errores registrados.

## Verificación

Pasaron npm ci, lint, TypeScript estricto, validate:data, las compilaciones de producción y Pages, 116 pruebas de Vitest y 51 recorridos Playwright. La ficha de jornada se comprobó a 320, 360, 390, 800 y 1.440 píxeles, con teclado, modo oscuro y recarga sin red. La comprobación de la PWA incluye el arranque offline, el cambio de Service Worker y la recuperación del corte válido. actionlint validó los workflows y npm audit devolvió cero vulnerabilidades. El artefacto de Pages ocupa 5.917.630 bytes y el JavaScript inicial, 104.843 bytes en gzip.

## Operación y alcance pendiente

Quedan el cotejo integral de las actas, los casos prioritarios pendientes, la ampliación de las atribuciones por partido y representante, las comparaciones de versiones históricas entre normas, el paso de cribado a análisis jurídico a escala y la activación del calendario alojado. El circuito de IA semanal conserva sus secretos y su autorización. El lote F11 ejecutado localmente no consumió inferencias y queda pendiente contrastar el consumo real de la cuenta en el panel autorizado. Los cambios no incorporan dependencias de ejecución ni planes de pago.

El [sitio público](https://ivirocker.github.io/observatorio-de-derechos/) respondió por HTTPS con el corte jurídico 2026-12-03.3 y el [SHA publicado](https://ivirocker.github.io/observatorio-de-derechos/observatorio-release.json) que corresponde a 975e50d. La ampliación sigue en la rama de trabajo y su publicación queda pendiente de completar los criterios de aceptación.
