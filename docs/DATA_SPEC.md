# Especificación de datos y metodología

## Alcance

El catálogo cubre España desde el **2020-01-01** hasta el día efectivamente revisado, con fecha de corte en la zona `Europe/Madrid`. Ingresa un cambio normativo por su publicación en la ventana o por una entrada en vigor, modificación o derogación verificable dentro de ella. Los antecedentes anteriores pueden citarse para reconstruir el estado previo. Las iniciativas y votaciones se incorporan al radar según la fecha oficial de su hito. La vista pública informa por separado del alcance previsto, el corte revisado y los huecos de captura.

Taxonomía inicial. Derechos laborales, familiares, sociales, colectivos, económicos vinculados a la protección social, igualdad y no discriminación, conciliación, permisos laborales, prestaciones y protección social, pensiones y vivienda cuando exista un cambio relevante. Admite etiquetas múltiples y otros derechos ciudadanos cuando su encaje esté documentado. Cada ficha tiene una categoría principal para recuentos sin duplicación.

## Entidades y vínculos

| Entidad | Campos del contrato |
| --- | --- |
| Cambio normativo | ID estable, título, descripción en español claro, categoría y etiquetas, norma e identificador oficial, artículos afectados, fecha de aprobación, publicación y entrada en vigor, situación de vigencia con fecha de referencia, organismo y gobierno correspondientes con el papel documentado, iniciativas y votaciones vinculadas, situación anterior y posterior, colectivos afectados, impacto y clase, evidencias, nivel de verificación y fecha de última revisión. |
| Norma y versión | Identificador BOE, ELI u otro oficial, rango y jurisdicción, referencia oficial, documento original, localizadores, fecha de publicación de la versión e intervalo de aplicabilidad si es verificable. Incluye la norma modificadora, corrección o derogación cuando proceda. Contrasta los consolidados informativos con la publicación oficial. |
| Iniciativa y votación | Expediente y legislatura, cámara y órgano, fecha de sesión, fase, objeto exacto, estado de tramitación, resultado, síes, noes, abstenciones y otros totales si constan. Las intervenciones se registran por grupo u organismo, con acción, fecha y evidencia. Relaciona el grupo con un partido solo mediante una fuente aplicable al momento. |
| Afirmación y evidencia | Cada afirmación registra su tipo, fecha de referencia y evidencias asociadas. Cada evidencia identifica entidad oficial, título o identificador, URL HTTPS, localizador de artículo, página o sesión, fecha del documento cuando conste y fecha de consulta. La interpretación contiene su razonamiento y distingue el texto verificable de la inferencia. |
| Publicación y cobertura | Versión del esquema y de los datos, corte y última actualización correcta, estado y periodos revisados por fuente y categoría, recuento de pendientes y motivos publicables. El historial conserva alta, modificación, corrección o retirada motivada y enlaza la revisión anterior. |

### Reglas del contrato

- Emite datos en JSON versionado con un manifiesto que enlaza los archivos de un mismo corte. Mantén identificadores que sobrevivan a cambios de título y texto. Una deduplicación, división o fusión conserva la relación con los identificadores anteriores. Valida las referencias entre entidades.
- Usa fechas ISO 8601. Separa las fechas de aprobación, publicación, entrada en vigor y consulta. Conserva excepciones por artículo, cambios de redacción y vigencia parcial. Etiqueta los casos sin evidencia o sin aplicación y registra el motivo. Un valor desconocido jamás se convierte en cero, texto ficticio o fecha de otra etapa.
- Preserva cada votación como acto de su propia cámara y sesión. Usa recuentos oficiales y comprueba sus sumas cuando el desglose permita reconciliarlos. Recoge únicamente las agregaciones y vínculos institucionales necesarios y aplica las [reglas de datos](PROJECT_RULES.md). La fecha del evento no acredita por sí sola el papel del gobierno ni del grupo.
- Estado parlamentario y vigencia jurídica tienen campos distintos. Una propuesta, anuncio, iniciativa, aprobación parlamentaria o enmienda solo acredita su fase. La ficha normativa requiere el documento oficial de publicación y verifica la vigencia por separado.
- Los filtros por fecha indican su dimensión. La publicación es la dimensión inicial para cambios normativos y la sesión para votaciones. Combina dimensiones distintas con intersección y varias opciones de una dimensión con unión. Declara cómo se cuentan los registros sin fecha en la metodología.

## Clasificación del impacto

| Clase | Criterio |
| --- | --- |
| Ganancia | La comparación acredita un derecho nuevo o una ampliación de cobertura, protección, duración o acceso respecto de la situación anterior. |
| Pérdida | La comparación acredita la supresión o restricción de un derecho, cobertura, protección, duración o acceso. |
| Mixto | Se sostienen efectos en direcciones distintas según el artículo, colectivo, horizonte o criterio. Muestra cada efecto y su base. |
| Pendiente de evaluación | La dirección no está acreditada, hay evidencia contradictoria o la modificación verificada requiere interpretación adicional. Explica cuál es el caso. |

Describe por separado los cambios observables, por ejemplo una duración o un requisito de acceso, y la interpretación jurídica. Declara población, versión comparada y fecha cuando afecten a la conclusión. No se atribuye mérito o perjuicio político en función del signo de un cambio o de una asociación temporal. La revisión aplica el mismo criterio a todos los actores.

La verificación distingue hechos **verificados**, **parcialmente verificados** o **pendientes**. Un registro con evidencia parcial solo puede exponer las afirmaciones que sí están verificadas e identificar lo restante. Un impacto pendiente puede mostrarse como tal sobre un acto suficientemente acreditado. Los candidatos sin evidencia base se mantienen fuera del catálogo. Véase [flujo de publicación](UPDATE_PIPELINE.md).

## Cobertura y fuentes

Para cada fuente registra periodos previstos, revisados, parciales y fallidos, junto con la metodología de selección, la última comprobación y el alcance de sus limitaciones. Publica el número de registros incluidos y el denominador cuando se conozca. Una falta de cobertura o de respuesta de una fuente no equivale a ausencia de cambios. Las [fuentes oficiales](SOURCES.md) describen las entradas iniciales y su autoridad.

## Contrato implementado en F3

[El manifiesto](../public/data/manifest.json) identifica la versión del esquema, el corte, el inicio del ámbito y la fecha de revisión. La aplicación deriva de ese corte la ruta de [su JSON de cambios](../public/data/releases/2026-12-01.1/changes.json) y rechaza discrepancias de versión, referencias huérfanas y URLs fuera de las fuentes admitidas. La ficha piloto ofrece comparación, vigencia y recuentos agregados con sus fuentes. La dirección del impacto queda pendiente. La ampliación del contrato a iniciativas, gobiernos, grupos y cobertura histórica corresponde a F4.
