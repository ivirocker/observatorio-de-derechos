# MEJ-002 · Entrega y relevo

Selección: 11, 35, 38, 40, 32 y 37. No se integra, publica ni despliega ningún candidato. No hay costes ni nuevos servicios. Base común `392cf9f47919bb86dff0e6b8ce372e6af0ac5f52`; revisión pública inicial `c7499094a51ceaf930c3cb0e6ed1958be1c13e73` (PR 69). Se comprobaron además las PR 43–46, 62 y 68; ninguna se integra o modifica. No se disparó la adquisición, no se alteraron controles, cuotas ni aplazamientos y no se intervino en el control del 8 de diciembre a las 08:00 de Madrid.

| Bloque | PR e identificador exacto | Resultado |
| --- | --- | --- |
| A · 11 y 35 | [#71](https://github.com/ivirocker/observatorio-de-derechos/pull/71) · `47bcd8b956ef3f54f19e1c6376189c1fb673491c` | [Evidencia parcial](https://github.com/ivirocker/observatorio-de-derechos/blob/47bcd8b956ef3f54f19e1c6376189c1fb673491c/docs/MEJ_002_DOCUMENTARY.md). Aísla el trabajo de #68, precisa dos pasajes de eutanasia y añade alternativa oficial para el Diario de clínicas. Se conservan las carencias de ambos bloques; tres 403 nuevos no son enlaces rotos. |
| B · 38 y 40 | [#72](https://github.com/ivirocker/observatorio-de-derechos/pull/72) · `d5616821f8d24172c3582c5a424fff937252f832` | [Avance histórico y progreso](https://github.com/ivirocker/observatorio-de-derechos/blob/d5616821f8d24172c3582c5a424fff937252f832/docs/MEJ_002_COVERAGE.md). Una ficha histórica nueva (49 candidatas), sin alterar recuentos ni adquirir registros; cola verificada sin nuevas llamadas públicas. Histórico progresivo pendiente. |
| C · 32 | [#73](https://github.com/ivirocker/observatorio-de-derechos/pull/73) · `606f4535338d4e87aa5ee58b46e4d453ac2addc2` | [Medición reproducible](https://github.com/ivirocker/observatorio-de-derechos/blob/606f4535338d4e87aa5ee58b46e4d453ac2addc2/docs/MEJ_002_MOBILE_PERFORMANCE.md). Mejora mediana de 64 a 128 ms en tres rutas. LCP mediana 2,36 / 2,32 / 2,23 s. CLS máximo 0,0108; dos cargas LCP individuales superaron 2,5 s. No acredita rendimiento real. |
| D · 37 | [#70](https://github.com/ivirocker/observatorio-de-derechos/pull/70), solo memoria | [Propuesta de cierre](MEJ_002_DOCUMENTARY_INDICATOR.md). Los estados ya aparecen en las fichas desde #69; no se añade otro distintivo. 2 Vitest y 2 recorridos Chromium sobre el comportamiento vigente. |

## Comprobaciones

| PR | Lint, TypeScript, datos y Pages | Vitest | Playwright | GitHub |
| --- | --- | ---: | --- | --- |
| #71 | Correctos | 258/258 | 148/148 en CI. En la primera pasada local, 147/148: una recarga intencionada canceló una consulta de archivo. El caso volvió a pasar en 2/2 repeticiones locales. | [Aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47847600958) y [memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47847601008) correctas. |
| #72 | Correctos | 259/259 | 149/149 en local y CI, incluidas las 49 fichas y la cola a 320 px. | [Aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47847689801) y [memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47847689667) correctas. |
| #73 | Correctos | 257/257 | 149/149 en local sobre el head final. El ajuste sincroniza la prueba de recarga con la consulta de archivo, sin omitir errores. 4/4 repeticiones locales del caso ajustado. | [Aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47848700282) y [memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47848700231) del head final. |

Se ejecutaron también las seis pruebas CI de ámbito y caché en las tres ramas de código. La batería de Chromium cubre responsive, claros y oscuros, navegación por teclado, enlaces legibles y PWA con y sin conexión. No se repitió la matriz de Firefox/WebKit ni se probó hardware físico. El informe de cola crece 280 bytes sin comprimir y se obtiene por la misma solicitud que antes. No se midió una combinación de ramas; las mediciones de rendimiento corresponden solo a la PR 73. La comprobación de enlaces en interfaz no certifica que un portal oficial externo responda en todas las redes.

## Criterios para un siguiente lote

En los datos versionados: 1.039 votaciones localizadas y 234 resultados recuperados; 805 localizadas sin resultado. Las mayores lagunas históricas del corte están en 2022 (104), 2023 (88) y 2020 (82). 2025 y 2024 son los años con menos resultados recuperados (5 y 12). En las 49 fichas candidatas, vivienda solo tiene una ficha como tema principal (la nueva de 2021); educación no figura como tema principal y quedan dos fichas con clasificación principal pendiente (2023 y 2024). Son prioridades editoriales sugeridas, no falta demostrada de votaciones relevantes en esas materias. El corte de adquisición no está clasificado por materia ni representa un universo completo. Mantener el carril reciente.

Para reanudar 11 y 35, comprobar primero los registros de identidad y los aplazamientos anidados en el [estado del Auditor](DAILY_AUDIT_STATE.json), usar documentos ya consultados, y no considerar el restablecimiento de un enlace como acreditado por su versión indexada. No fusionar la PR 68. Para el rendimiento móvil, repetir en un dispositivo real cuando se disponga de uno, sin tocar la medición de la actualización automática.

Se conserva además el [registro de las 15 cargas de la línea base anterior a la edición](MEJ_002_MOBILE_BASELINE.jsonl).

El [registro del centro de control](IMPROVEMENTS_CONTROL.json) conserva los 40 identificadores. Las tres ramas de implementación son independientes y esta rama concentra el registro para que no compitan por sus filas. El head de esta memoria lo muestra la PR 70 (un commit no puede incluir literalmente su propio hash).
