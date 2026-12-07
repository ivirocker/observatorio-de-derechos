# MEJ-002 · Continuación y separación de candidatos

Base inicial de la continuación: `232f7d6d0c152d8386beac87bd5b5b38749463ed` en main. La revisión pública era `b2b1689a7565c54347fb37d0e768385eda400cfa` y corresponde a la PR 73, autorizada y publicada antes de este encargo. No se integra, publica o despliega nada en esta continuación.

| IDs | Revisión exacta | Resultado |
| --- | --- | --- |
| 11, 35 | [#71](https://github.com/ivirocker/observatorio-de-derechos/pull/71) · `d509230f97557619975dc6193a47276cfd838d4b` | [Tres avances documentales](https://github.com/ivirocker/observatorio-de-derechos/blob/d509230f97557619975dc6193a47276cfd838d4b/docs/MEJ_002_DOCUMENTARY.md). Aún no se acreditan todas las enmiendas mantenidas en el expediente de clínicas. Los tres HEAD de nuevas referencias dieron 403; sin reintentos, falsos 404 ni consultas aplazadas. |
| 40 | [#74](https://github.com/ivirocker/observatorio-de-derechos/pull/74) · `e0e90ed16a283e30bf89ae455ae4a058c96757ca` | [Cola de adquisición aislada](https://github.com/ivirocker/observatorio-de-derechos/blob/e0e90ed16a283e30bf89ae455ae4a058c96757ca/docs/MEJ_002_QUEUE_VERIFIED.md). Conserva 48 fichas; no hay horas, prioridades, reglas ni cuota nuevas. |
| 38 | [#75](https://github.com/ivirocker/observatorio-de-derechos/pull/75) · `38f2555acadb9fdf9b1a619c5b24f346bc1cf97f` | [Cuatro fichas con fuentes oficiales](https://github.com/ivirocker/observatorio-de-derechos/blob/38f2555acadb9fdf9b1a619c5b24f346bc1cf97f/docs/MEJ_002_HISTORICAL_NEXT.md). Una recuperada del borrador anterior y tres nuevas. Candidato 48 → 52; ampliación general todavía parcial. 1.039 localizadas, 234 recuperadas, 805 sin resultado, sin nueva adquisición. |
| 32 | [#73](https://github.com/ivirocker/observatorio-de-derechos/pull/73) · `606f4535338d4e87aa5ee58b46e4d453ac2addc2` | Ya publicada bajo autorización anterior. Se reutilizan las 30 cargas pareadas; LCP mediana 2,36 / 2,32 / 2,23 s y CLS máximo 0,011. Sin repetir el banco ni acreditar rendimiento de campo. |
| 37 | [#69](https://github.com/ivirocker/observatorio-de-derechos/pull/69) · `3061018c597ff2e95e09563f95efeefc7fcf6404` | Distinciones documentales ya presentes por 10/28. Conservar [propuesta de cierre](MEJ_002_DOCUMENTARY_INDICATOR.md), sin cambios de código. |

El registro supera el borrador anterior #70, que no debe integrarse sobre el estado de publicación de #73. La PR 72 combinada queda solo como referencia; no mezclar con las ramas separadas. La PR 68 continúa sin integrar y no debe arrastrar trabajo duplicado. El [registro](IMPROVEMENTS_CONTROL.json) conserva los 40 IDs; la revisión exacta de esta memoria consta en la PR de esta rama, no dentro de su propio commit.

## Controles de los nuevos candidatos

Las tres ramas pasan localmente lint, TypeScript, validación de datos, compilación y validación de Pages. La batería dirigida de Chromium cubre además temas claro/oscuro, reflujo, accesibilidad básica y navegación según el área tocada. CI integral verifica la compilación, el catálogo completo, navegación, PWA y controles de memoria; no sustituye pruebas con hardware físico o lectores de pantalla.

- **#71:** 259 Vitest, 28 recorridos locales de fichas; [aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47857507413) y [memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47857507343).
- **#74:** 258 Vitest, 22 recorridos locales en Novedades y 4 repeticiones del retorno. El [head anterior](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47856841867) falló en dos intentos al comparar la posición al volver. El nuevo head mide el punto real del clic y espera las fuentes antes de medir; conserva el límite de 8 px y el foco. [Aplicación final](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47858646164) y [memoria final](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47858646167).
- **#75:** 258 Vitest, recorrido dirigido de las cuatro fichas a 390 px; [aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47857849408) y [memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47857849406).

Consumo: ningún servicio, cuota o corrida de adquisición nuevos. El informe de cola crece 280 bytes sin comprimir reutilizando la solicitud previa; los datos históricos de origen no variaron. Se respetan los aplazamientos y los descansos, así como la medición de adquisición del 8 de diciembre a las 08:00 de Madrid.
