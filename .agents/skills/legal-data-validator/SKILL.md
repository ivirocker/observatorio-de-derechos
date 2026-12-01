---
name: legal-data-validator
description: Verifica afirmaciones sobre normas españolas, referencias BOE, vigencia de artículos y votaciones del Congreso o del Senado. Úsala cuando la tarea requiera producir o revisar datos jurídicos o parlamentarios verificables.
---

# Legal Data Validator

## Alcance

Separa el material en afirmaciones verificables. Para cada una identifica jurisdicción, norma o expediente, artículo o acto concreto y fecha de referencia. Si la pregunta es sobre vigencia actual, anota la fecha de consulta. Si es histórica, trabaja con la versión aplicable al día de los hechos. Consulta las [fuentes jurídicas primarias](../../../docs/SOURCES.md#fuentes-jurídicas-primarias).

## Normas y vigencia

1. Localiza la publicación oficial. En el BOE contrasta identificador `BOE-A-…`, título, número y fecha del diario, artículo o disposición y enlace oficial estable. Usa el ELI cuando conste. Comprueba el CVE si la tarea exige autenticar un PDF o la copia recibida.
2. Registra por separado fecha de la disposición, publicación y entrada en vigor. Cita la disposición de vigencia aplicable. Comprueba las excepciones por artículo, los aplazamientos y, si procede, el régimen transitorio, la fecha de aplicación y los efectos retroactivos. Si deduces una fecha mediante una regla supletoria, cita la regla y explica el cálculo.
3. Usa el histórico consolidado para localizar la redacción en la fecha investigada. Contrasta cada cambio pertinente con la publicación oficial que lo introduce y su propia fecha de efecto. Revisa correcciones, modificaciones, derogaciones totales o parciales y resoluciones que afecten al precepto. El texto consolidado del BOE tiene carácter informativo. Una posible derogación tácita o un alcance discutido se documentan como interpretación y con su respaldo.
4. Si el ámbito es autonómico o europeo, usa el diario oficial competente y comprueba su versión aplicable. Cuando una conclusión dependa de jurisprudencia, cita la resolución oficial y el fundamento pertinente.

## Votaciones

Busca el expediente legislativo en la cámara que votó. Identifica legislatura, cámara, órgano, fecha de sesión, fase, texto sometido a votación y número o identificador si existe. Distingue la votación de una enmienda, la votación final y los trámites posteriores. Contrasta el resultado oficial con el acta o diario de sesiones cuando haya ambigüedad. Registra síes, noes, abstenciones y otros datos cuando consten. Marca los valores ausentes como pendientes y conserva las discrepancias con sus referencias. Aplica las [reglas de datos](../../../docs/PROJECT_RULES.md) a los materiales y resultados que se incorporen al repositorio.

## Resultado y criterios de evidencia

| Afirmación | Tipo | Resultado | Fecha de referencia | Evidencia oficial | Incertidumbre o acción pendiente |
| --- | --- | --- | --- | --- | --- |

Usa **hecho** para lo directamente respaldado por la evidencia y **interpretación** para una inferencia jurídica. Usa **verificado**, **contradicho** o **pendiente** como resultado de la comprobación. Una inferencia requiere base citada y un razonamiento separado. Etiqueta como pendiente cualquier conclusión sin respaldo suficiente o con fuentes contradictorias y precisa qué falta comprobar.

Aplica el mismo criterio de evidencia a todas las fuerzas políticas. Atribuye valoraciones a su fuente, usa términos descriptivos y evita atribuir intenciones. Identifica a las cámaras y las fases con sus denominaciones oficiales.
