# MEJ-002 · ID 37: indicador documental por ficha

## Resultado

Se propone dar por satisfecha esta mejora por equivalencia con los IDs 10 y 28 publicados en la PR 69. No se añade otro distintivo, barra, nivel ni contador.

En la ficha, `Ver detalles → Comprobación de la ficha` ya identifica la información esencial pendiente y explica cada ausencia. `Fechas y demás comprobaciones` separa lo verificado, no aplicable y complementario no disponible, además de distinguir votación, publicación, comprobación y actualización individual. Su advertencia excluye expresamente una certificación de vigencia. Otro aviso en la cabecera repetiría información o convertiría distinciones cualitativas en un sello de confianza. No se propone ocultar ni simplificar los pendientes existentes.

- Referencia publicada: [PR 69](https://github.com/ivirocker/observatorio-de-derechos/pull/69), revisión pública `c7499094a51ceaf930c3cb0e6ed1958be1c13e73`.
- Comportamiento vigente: [componente único](../src/components/VoteDocumentationStatus.tsx), [política común](FICHA_POLICY.md), [pruebas de estados](../tests/unit/vote-documentation-status.test.ts) y [recorrido móvil](../tests/e2e/vote-documentation-status.spec.ts).
- Alcance: exclusivamente propuesta de cierre de ID 37; no añade código, datos, tráfico, cambios en el Auditor o publicación. Las carencias documentales de 11 y 35 conservan su propio estado.
