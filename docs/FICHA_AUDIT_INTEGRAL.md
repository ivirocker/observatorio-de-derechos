# Auditoría integral del catálogo público — lote 01

Base: `6255bcfc91da140ed6a34be4fd9d978c82765e65`. El relevo existente informa de 44 fichas públicas y 177 registros brutos; el inventario exacto se recalcula con el mismo selector de App.tsx y sus tres fuentes en `tests/integration/ficha-audit.test.ts`. El test emite cada ID, alias, fecha, título, fuentes y carencias estructurales, y el recuento incluido/excluido/pendiente. Los indicadores señalan candidatos a revisión, no ausencia cierta ni certificación de un derecho. No exigir comparación numérica cuando no proceda.

Registro persistente: [FICHA_AUDIT_PROGRESS.json](FICHA_AUDIT_PROGRESS.json). Cada lote mantiene fuentes, fecha, estado y pendientes; no confundir una mejora parcial con ficha verificada. Añadir los siguientes lotes al registro sin sobreescribir los anteriores. Priorizar fichas públicas sin explicación exacta ni resultado verificado.

## Lote 01 — contraste parcial

| Acto | Recuento a favor / en contra / abstenciones (registro del Congreso) | Mejora |
| --- | --- | --- |
| Esterilización no consentida, 15/10/2020 | 348 / 0 / 0 | Disposición transitoria, fecha de vigencia y expediente 124/000001. |
| Instrucción penal, 18/02/2020 | 251 / 1 / 90 | Propuesta inicial, expediente 122/000024, diferencias con ley final y régimen transitorio. |
| Pensiones, 04/02/2020 | 289 / 0 / 49 | Modalidades, excepciones, garantía condicionada y límites de aplicación temporal. |
| Retribuciones públicas, 04/02/2020 | 291 / 0 / 52 | Límite homogéneo general, incrementos condicionados y masa salarial. |
| Eutanasia, 18/03/2021 | 202 / 141 / 2 | Votación definitiva, requisitos, garantías y financiación pública. |

Los recuentos se mantienen en el registro oficial. No se han comprobado nuevamente todos los votos nominales ni todos los cambios legales posteriores. Pruebas y publicación: pendientes de CI; no afirmar despliegue hasta comprobar el SHA servido. 
