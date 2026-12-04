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
| Afirmación y evidencia | Una publicación autonómica conserva el diario originario y su jurisdicción. Cada afirmación registra su tipo, fecha de referencia y evidencias asociadas. Cada evidencia identifica entidad oficial, título o identificador, URL HTTPS, localizador de artículo, página o sesión, fecha del documento cuando conste y fecha de consulta. La interpretación contiene su razonamiento y distingue el texto verificable de la inferencia. |
| Publicación y cobertura | Versión del esquema y de los datos, corte y última actualización correcta, estado y periodos revisados por fuente y categoría, recuento de pendientes y motivos publicables. El historial conserva alta, modificación, corrección o retirada motivada y enlaza la revisión anterior. |

### Reglas del contrato

- Emite datos en JSON versionado con un manifiesto que enlaza los archivos de un mismo corte. Mantén identificadores que sobrevivan a cambios de título y texto. Una deduplicación, división o fusión conserva la relación con los identificadores anteriores. Valida las referencias entre entidades.
- Usa fechas ISO 8601. Separa las fechas de aprobación, publicación, entrada en vigor y consulta. Conserva excepciones por artículo, cambios de redacción y vigencia parcial. Etiqueta los casos sin evidencia o sin aplicación y registra el motivo. Un valor desconocido jamás se convierte en cero, texto ficticio o fecha de otra etapa.
- Preserva cada votación como acto de su propia cámara y sesión. Usa recuentos oficiales y comprueba sus sumas cuando el desglose permita reconciliarlos. Registra `partial` para recuentos del resto del texto tras votaciones separadas. Distingue `veto-override` para una votación del Congreso sobre el veto del Senado y `ratification` para la convalidación de un real decreto-ley posterior a su publicación. Recoge únicamente las agregaciones y vínculos institucionales necesarios y aplica las [reglas de datos](PROJECT_RULES.md). La fecha del evento no acredita por sí sola el papel del gobierno ni del grupo.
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

La [metodología de análisis](ANALYSIS_METHOD.md) define las dimensiones, las reglas comparativas y la agregación por colectivo. En v2, `analyses[].comparisons` es opcional y contiene el artículo, dimensión, ámbito, colectivos, regla, observaciones anterior y posterior con referencias, justificación y verificación. Si se usa, sustituye a los impactos editoriales previos del mismo análisis. `changes[].actions` admite actos verificados de iniciativa o ejecución con actor, fecha y evidencia propia. La aprobación conserva los hitos de la norma y el apoyo parlamentario sus votaciones enlazadas.

La verificación distingue **verificado**, **pendiente**, **ambiguo** y **no aplicable**. Una ficha pública exige verificación documental de sus hechos mínimos. La evaluación jurídica pertenece a otra entidad y conserva su propio estado. Un impacto pendiente puede mostrarse como tal sobre un acto suficientemente acreditado. Los candidatos sin evidencia base se mantienen fuera del catálogo. Véase el [flujo de publicación](UPDATE_PIPELINE.md).

## Cobertura y fuentes

Para cada fuente registra periodos previstos, revisados, parciales y fallidos, junto con la metodología de selección, la última comprobación y el alcance de sus limitaciones. Publica el número de registros incluidos y el denominador cuando se conozca. Una falta de cobertura o de respuesta de una fuente no equivale a ausencia de cambios. Las [fuentes oficiales](SOURCES.md) describen las entradas iniciales y su autoridad.

## Esquema JSON v2

El [manifiesto activo](../public/data/manifest.json) declara el esquema, el corte, su predecesor, la fecha de revisión y los años disponibles. El esquema deriva las rutas relativas de ese manifiesto. Las claves de entidad van en minúsculas con guiones y se conservan cuando cambia el texto descriptivo.

| Archivo de cada corte | Contenido |
| --- | --- |
| `manifest.json` | Copia archivada del puntero del corte, con `schemaVersion`, `dataVersion`, `previousDataVersion`, `scopeStart`, `reviewedOn`, `coverage` y `changeYears`. |
| `entities.json` | Evidencias, normas, artículos, versiones legislativas, votos, partidos, grupos, colectivos y categorías. Los documentos y definiciones se almacenan una vez y las fichas usan sus IDs. |
| `changes/AAAA.json` | Fichas y análisis de un año. Se usa el año de publicación si entra en la ventana revisada. Para publicaciones anteriores al ámbito se puede usar un hito de entrada en vigor o derogación que sí pertenezca a esa ventana. |
| `history.json` | Actualización del corte, correcciones del catálogo e indicadores de cobertura. |

Cada pieza declara la misma `dataVersion` en formato `AAAA-MM-DD.N`. El lector actual comprueba en paralelo las piezas declaradas del corte activo. La partición por año permite seleccionar años al ampliar la interfaz sin rediseñar los archivos. Los cortes previos se conservan para trazabilidad. El navegador consulta el corte activo y los archivos previos se comprueban en la construcción del artefacto.

### Registros e identidad

| Registro | Relaciones y datos clave |
| --- | --- |
| Evidencia | `id`, institución, referencia del documento, URL oficial HTTPS, localizador, clase, fecha del documento cuando se conoce y fecha de consulta. La unicidad se verifica por institución, documento, clase y localizador. |
| Norma | Referencia oficial única en su jurisdicción, autoridad, rango, estado, publicación primaria y las cuatro fechas jurídicas con su evidencia. Una referencia BOE exige que la URL de publicación identifique el mismo documento. |
| Artículo y versión | El artículo usa norma y localizador. La versión enlaza el artículo, la norma de origen y su predecesora. Contiene su fecha de publicación, intervalo de efectos con fin exclusivo, resumen y ámbito. Las versiones verificadas de un mismo artículo y ámbito no se solapan. |
| Votación | Cámara, legislatura, sesión, objeto, fase, fecha, resultado y acta de esa misma cámara y día. Los recuentos desconocidos son `null`. Comprueba los desgloses por cámara y grupo sin almacenar votos nominales. |
| Partido y grupo | Identificador de registro para el partido y clave por cámara y legislatura para el grupo. La afiliación enlaza partido con grupo, intervalo y evidencia. Los periodos de un mismo partido en un grupo no se solapan. |
| Colectivo y categoría | Definición y procedencia editorial u oficial. La categoría admite una jerarquía sin ciclos. |
| Cambio | Clave estable dentro de la norma, categoría, colectivos, resumen, versiones que se comparan, votos y fechas heredadas o específicas. Cada afirmación declarada remite a evidencias. La ficha de una derogación puede conservar la versión anterior y documentar la ausencia de versión posterior. |
| Análisis e impacto | Referencia al cambio, fecha de análisis, conclusión, razonamiento y evidencias. Cada impacto tiene ID, colectivos, dirección, afirmación y verificación propias. El resumen global queda pendiente mientras existan impactos sin verificar. |
| Actualización y corrección | Enlace entre el corte y su predecesor, fecha, motivo y fichas que cambian. Una corrección puede enmendar, fusionar, dividir o retirar. Conserva el ID anterior y los sucesores aplicables. Una retirada requiere una corrección. |
| Cobertura | Institución, categoría opcional, intervalo, actualización, estado, motivo, fichas incluidas y denominador opcional. Se comprueba que las fichas estén dentro del periodo y que el denominador, cuando consta, cubra todos los incluidos. |

### Verificación y aceptación

- `verification.status` acepta `verified`, `pending`, `ambiguous` y `not-applicable`. Un registro verificado exige evidencia y fecha de revisión. Cada otro estado exige un motivo. La validación editorial admite candidatos incompletos. El corte público exige fichas verificadas, comparables y con relaciones comprobadas. Un análisis o impacto sin verificar puede exponer el motivo y su ámbito sin difundir una conclusión ni una dirección provisional.
- `milestones` distingue aprobación, publicación, entrada en vigor y derogación. Cada fecha conocida se valida como ISO y referencia su evidencia. Una fecha pendiente, ambigua o no aplicable conserva motivo. La entrada en vigor puede preceder a la publicación cuando los efectos sean retroactivos y estén documentados. Si la ficha define fechas propias, su vigencia se calcula con ese calendario a la fecha de revisión.
- Los [esquemas ejecutables](../shared/model/dataset.ts) derivan los tipos TypeScript y rechazan campos ajenos. El [validador compartido](../shared/validation/dataset.ts) comprueba relaciones, duplicados, fechas y suficiencia estructural. La [validación de publicación](../automation/validation/public-data.ts) añade el linaje, la estabilidad de IDs, las correcciones y el inventario de archivos de datos. La revisión de que un documento respalda la afirmación sigue el [procedimiento jurídico](../.agents/skills/legal-data-validator/SKILL.md).

El corte `2026-12-01.2` migra la ficha del artículo 49 y conserva el [antecedente v1](../public/data/releases/2026-12-01.1/manifest.json). El [corte vigente](../public/data/manifest.json) dispone de particiones por año de 2020 a 2026 y de indicadores por fuente y materia. Consulta los [criterios y huecos del histórico](HISTORICAL_BACKFILL.md) para interpretar su cobertura.

## Extensión F11 en desarrollo

El [modelo de inventario independiente](../shared/model/parliamentary-inventory.ts) utiliza una versión propia de esquema de inventario (1), distinta del catálogo v2. Es un contrato editorial de trabajo, no una migración publicada. Admite iniciativas sin norma promulgada, votaciones con sentido explícito, nulos, fechas con evidencia, clasificación y relaciones recíprocas. La [taxonomía](../shared/model/rights-taxonomy.ts) conserva los siete IDs existentes, añade nueve categorías y define 26 colectivos generales sin sustituir los ámbitos específicos. No asignar automáticamente un colectivo general sin evidencia. Antes de publicar, completar referencias cruzadas con v2, integridad y transición de cortes, granularidad de verificación y cobertura, carga selectiva y comprobaciones de publicación.

## Ampliación F11

El manifiesto parlamentario apunta al último corte revisado y verifica su huella. Los cortes previos se conservan en su URL versionada. El validador comprueba sus esquemas y la continuidad de los identificadores públicos. Una votación acreditada por el Diario de Sesiones o el acta puede conservar número o huella nulos mientras se obtiene el fichero específico. La aprobación de una moción se acredita con el BOCG y el acta, con las fechas jurídicas reservadas para los casos en que sean aplicables.

El [manifiesto parlamentario](../public/data/parliamentary/index.json) declara un corte autónomo. Su SHA-256 se calcula sobre JSON compacto en UTF‑8, de modo que la indentación de Git y la compactación de Vite comparten la misma huella. Las huellas de las actas se calculan sobre sus bytes originales. Los vínculos declarados a normas, artículos o fichas se comprueban contra el catálogo v2. Los desgloses parciales conservan nulos y sus sumas conocidas deben caber dentro del resultado oficial.
