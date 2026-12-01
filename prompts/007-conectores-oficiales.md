Implementa los conectores reales con fuentes oficiales de Observatorio de Derechos.



Investiga y verifica los mecanismos de acceso disponibles del BOE y del Congreso de los Diputados.



Utiliza preferentemente APIs oficiales, datos abiertos, documentos estructurados y mecanismos de acceso autorizados.



Implementa:

- Consulta de legislación.
- Recuperación de textos normativos.
- Referencias oficiales.
- Metadatos.
- Versiones y modificaciones.
- Fechas relevantes.
- Actividad parlamentaria.
- Resultados de votaciones cuando estén disponibles.

Añade caché, reintentos limitados, control de errores, deduplicación y límites de solicitudes.



No inventes endpoints ni presupongas que todos los datos parlamentarios están disponibles mediante API.



Cuando una fuente no pueda automatizarse de forma fiable, documenta la limitación y crea un procedimiento alternativo verificable.



Conserva las referencias originales.



Realiza pruebas con información oficial real.



Actualiza docs/SOURCES.md y la memoria persistente.
