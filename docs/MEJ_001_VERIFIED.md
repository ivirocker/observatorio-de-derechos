# MEJ-001 · Cinco mejoras verificadas, entrega independiente

**NO INTEGRAR, NO PUBLICAR, NO DESPLEGAR.** Separación solicitada el 7 de diciembre de 2026. Candidato: [PR 69](https://github.com/ivirocker/observatorio-de-derechos/pull/69), solo IDs **10, 20, 21, 26 y 28**, sobre main `6f5f83db0d81c569351e17fad93685f43f6f4fed`. Código exacto: `d0de048209a1012225d6b35a2ad0278bb914a4bb`; el head de entrega incluye este registro documental y se consulta en la PR. Publicación solo con autorización expresa posterior del head comprobado.

| IDs | Cambios incluidos |
| --- | --- |
| 10 y 28 | Estado y motivo de los campos esenciales; agrupación de fechas de voto, publicación, comprobación y actualización. No se confunde descarga con revisión ni se cambia el contenido parlamentario. |
| 20 | Comparar separa el catálogo, los actos comparables y las discrepancias; conserva las bases por grupo y periodo al cambiar el filtro. |
| 21 | Mi espacio ordena por último hecho posterior documentado, con fecha y tipo visibles. Guarda las preferencias como antes, incluido el orden de guardado para empates. |
| 26 | Fuentes presenta el corte del Congreso por año y tema principal, separa adquisición, clasificación y comprobación, y deja claras las lagunas sin extrapolar un porcentaje al universo desconocido. |

**Exclusiones.** Las mejoras 11 y 35 y los cotejos adicionales (por ejemplo, la enmienda 86 de Cliente Financiero) quedan fuera de este candidato. Se conserva el [borrador completo #68](https://github.com/ivirocker/observatorio-de-derechos/pull/68) como referencia histórica de ambos trabajos, no como candidato duplicado de publicación. Para completar esos IDs en el futuro, preparar solo el diferencial desde el main vigente y mantener los aplazamientos. Esta separación no vuelve a consultar fuentes externas.

[Registro versionado](IMPROVEMENTS_CONTROL.json), con los 40 IDs y la trazabilidad de ambas PR. Los controles de aplicación y memoria se vinculan al head exacto en GitHub. Sin cambios en datos, recuentos, fuentes externas, cron ni reglas del Auditor. No se añaden peticiones a la app, servicios ni costes.

### Publicación exclusiva de la PR 69 — 2026-12-07

Autorizada e integrada exclusivamente la PR 69, head `3061018c597ff2e95e09563f95efeefc7fcf6404`. La web sirve la revisión exacta `c7499094a51ceaf930c3cb0e6ed1958be1c13e73`; [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47844398285) completado a 2026-12-07T14:42:08Z (UTC). CI del head 47843450418 y memoria 47843450479 correctas; 257 pruebas unitarias/integración y 148 recorridos de navegador. La verificación pública independiente en Chromium a 390 px comprobó las fechas y los faltantes de ficha, los denominadores de Comparar, la cobertura por año/tema y el orden en Mi espacio con preferencias locales preservadas. PR 68 excluida, incluidos 11/35. Nada nuevo en datos, recuentos, adquisición ni Auditor. Autorización consumida.
