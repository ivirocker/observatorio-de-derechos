# MEJ-002 · ID 37: indicador documental por ficha

Se conserva la propuesta de no añadir otro distintivo, barra, nivel o contador. La equivalencia se comprobó con los IDs 10 y 28, publicados mediante la [PR 69](https://github.com/ivirocker/observatorio-de-derechos/pull/69). Esto documenta el análisis del ID 37, no lo cierra.

En «Ver detalles → Comprobación de la ficha» ya se explica qué información esencial falta. «Fechas y demás comprobaciones» separa información verificada, pendiente, no aplicable y complementaria no disponible, y distingue las fechas de votación, publicación, comprobación y actualización. No acredita vigencia jurídica. Otro distintivo en cabecera repetiría la información o la convertiría en un sello de confianza.

Referencias: [componente](../src/components/VoteDocumentationStatus.tsx), [política común](FICHA_POLICY.md), [pruebas de estados](../tests/unit/vote-documentation-status.test.ts) y [recorrido móvil](../tests/e2e/vote-documentation-status.spec.ts). No se vuelven a ejecutar estos controles en esta recuperación documental: es una nota de equivalencia ya comprobada en MEJ-002.

Fuente del análisis: [borrador documental de la PR 76](https://github.com/ivirocker/observatorio-de-derechos/blob/e8adbce0844ca3c8399cf7a0f4fdcb9ca5e41b0e/docs/MEJ_002_DOCUMENTARY_INDICATOR.md). Los IDs 11 y 35 conservan sus pendientes por separado.
