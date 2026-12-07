# Funcionalidades avanzadas

Este documento conserva la descripción de la interfaz anterior a la simplificación del 4 de diciembre de 2026. La [guía de votaciones](USER_GUIDE.md) describe la interfaz vigente.

## Explorar y comparar

La búsqueda combina términos de los títulos, normas, preceptos, resúmenes, redacciones y fuentes de cada ficha. Ignora acentos y puntuación y admite frases entre comillas. Los filtros se combinan de forma acumulativa. El intervalo de fechas es inclusivo y se refiere a la publicación de la norma. El filtro por partido incluye una ficha cuando alguna de sus votaciones contiene un desglose por grupo y existe evidencia del vínculo con el partido en la fecha del acto. El recuento pertenece al grupo y a esa votación.

El explorador, el comparador, la cronología, las votaciones, el radar, las novedades y las selecciones del asistente guardan su estado consultable en el fragmento de URL. Un enlace directo funciona en el sitio estático. La ficha jurídica conserva la procedencia de las redacciones, las fechas, el alcance, los efectos y las votaciones documentadas.

## Radar, novedades e historial

El radar conserva una [muestra de expedientes con fase documentada](../public/data/radar.json), validada por identidad, URL institucional y fechas. Las normas se muestran aparte a partir del corte revisado y conservan la fecha de esa revisión. La muestra actual documenta el último trámite cotejado y la caducidad por disolución del expediente sobre violencia vicaria. El alcance de la muestra y su procedencia están en [fuentes](SOURCES.md).

El tablón enlaza candidatos y fuentes por fecha de adquisición y muestra las actualizaciones y correcciones editoriales del intervalo. El historial público lee el linaje de los cortes estructurados y enlaza las fichas y registros originales. El [corte 2026-12-03.1](../public/data/releases/2026-12-03.1/history.json) documenta la rectificación del objeto de la votación de 2020 y el primer desglose oficial de un grupo. Los indicadores de fiabilidad cuentan fichas verificadas, impactos pendientes, votaciones documentadas e indicadores con cobertura incompleta. Los denominadores desconocidos permanecen sin estimar.

## Asistente y seguimiento

El asistente solicita una ficha y un colectivo del catálogo. Selecciona únicamente los efectos acreditados para ese colectivo y muestra su justificación, observaciones antes y después, fechas y fuentes. Los casos con comparaciones incompletas muestran qué falta. La selección se procesa localmente con el motor y sus resultados publicados. Es información general y no sustituye el asesoramiento profesional.

El seguimiento temático guarda los temas elegidos en el navegador cuando está disponible el almacenamiento. Si se bloquea, la selección sigue disponible durante la navegación en la sesión. Las preferencias se mantienen en el dispositivo y se pueden quitar desde la misma vista.

Cada ficha permite seguir su iniciativa si hay un expediente identificado con certeza. Si no, permite seguir la votación, sin deducir relaciones por tema ni por título. Mi espacio enlaza las votaciones posteriores y publicaciones del BOE atribuidas documentalmente. Si no constan novedades, lo indica. No se envían notificaciones ni se usa otra fuente: el seguimiento es local y usa el mismo corte público.

## Avisos de errores

Accede desde una ficha, la metodología o el pie de página. El formulario prepara un borrador con la versión, la ficha, el tipo de error, la descripción y una fuente opcional. Se puede copiar o revisar localmente. Con un buzón editorial institucional autorizado, el botón de correo abre un borrador en la aplicación del usuario. La persona decide si lo envía. El sitio no recoge direcciones, no transmite el formulario y no confirma la recepción.

Para activar la entrega, configura `VITE_OBSERVATORIO_CORRECTIONS_EMAIL` en la compilación local o la variable de repositorio `OBSERVATORIO_CORRECTIONS_EMAIL` para el despliegue. El valor será público en la aplicación. La aceptación del canal requiere comprobar la recepción en el buzón y su procedimiento editorial con una prueba autorizada. Véase [KI-004](KNOWN_ISSUES.md).
