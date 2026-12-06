# Política común de fichas esenciales — 2026-12-06

Encargo expreso del propietario: simplificar las fichas actuales y futuras; aplicar las mismas instrucciones a la actualización diaria, semanal y Auditor del Congreso. **Preparar PR y pruebas; no integrar ni publicar sin autorización.** Contrato ejecutable: [ficha-policy.ts](../shared/model/ficha-policy.ts).

| Nivel | Tratamiento |
|---|---|
| Esencial | Identidad, fecha, título, acto y resultado formal, recuento y grupos, explicación ciudadana, colectivos, fuentes legibles y situación jurídica expresada con incertidumbre cuando proceda. Una ausencia esencial se mantiene pendiente, nunca se inventa. |
| Complementario | Comparación con evidencia comparable, requisitos y excepciones pertinentes, hitos relevantes, escaños históricos, historial normativo exhaustivo y doble contraste nominal independiente. Ausencia justificada no genera trabajo obligatorio. |
| Interno | Historial de correcciones, textos íntegros, localizadores y comprobaciones técnicas. Conservar todos los datos y evidencias en Git y registros; ofrecer enlaces oficiales legibles y advertencias materiales al ciudadano. |

Estados por campo: verificado, pendiente (esencial), no aplicable (razón) y complementario no disponible. El estado operativo no certifica el estado jurídico. El resultado parlamentario no equivale a entrada en vigor; si faltan evidencias, indicar vigencia no confirmada. No declarar una ficha plenamente verificada por omitir comprobaciones.

Ordenar por escaños acreditados, y alfabéticamente donde no estén documentados; nunca por votos emitidos como si fueran escaños. No atribuir adscripciones desconocidas. Si un subtotal o adscripción contradice una fuente, tratarlo como defecto esencial. Cotejar fuentes nominales cuando sean necesarias para comprobar recuentos, no repetir cotejos independientes ya acreditados. No forzar comparación ni reconstrucción artículo por artículo. Mantener condiciones materiales en el resumen cuando omitirlas pueda inducir a error.

Diaria y semanal: adquirir novedades oficiales, conservar huellas y datos previos, priorizar nuevas evidencias, originales y errores materiales; la falta exclusiva de comparación no activa un reintento de intervalo. Los fallos de fuente histórica tienen espera de siete días, 90 después de tres fallos consecutivos, reinicio tras éxito; la documentación ya adquirida tiene espera de 90 días y URL nueva reabre su consulta. No alterar cobertura de adquisición ni presentar pendiente como verificado. El presupuesto, horarios y publicación automática existentes no se amplían. No usar IA para fabricar complementos.

Auditor: aplicar descanso de 90 días tras tres revisiones válidas sin novedades, diferenciar bloqueos (7/90), no volver a revisar solo para llenar campos complementarios. Usar migración de pendientes del registro diario; conservar tareas antiguas y revisar únicamente las que tengan relevancia material o evidencia nueva. La publicación sigue siendo manual y requiere aprobación del head comprobado.

Pruebas: preservar catálogo, alias, totales, grupos, fuentes, navegación, PWA y comparaciones acreditadas. Verificar que apartados internos desaparecen, que hitos sin datos se omiten, que la incertidumbre jurídica permanece y que un original ausente no se confunde con versiones opcionales. No es una nueva certificación jurídica de las 48 fichas.

### Protección de novedades y reintentos (PR 51)

Los catálogos activos del Congreso, las iniciativas actuales y las sesiones/votaciones de los últimos 14 días son adquisición, no auditoría histórica: tras un fallo vuelven a ser elegibles al día siguiente, incluso después de tres fallos. Las sesiones recientes ya recuperadas pueden volver a consultarse para detectar publicaciones tardías. Las ediciones BOE recientes tienen la misma excepción. Los intervalos históricos semanales incompletos conservan su estado real, esperan siete días entre intentos y 90 tras tres intentos consecutivos sin evidencia esencial adicional; el contador se reinicia al resolver o recuperar evidencia esencial. La ventana nueva se adquiere primero y no depende del descanso de la histórica. Las comparaciones faltantes siguen constando como complementos, no activan por sí solas un reintento. Los descansos de fichas no impiden incorporar nueva evidencia oficial.

Los estados y huellas históricas se conservan; consultar `fichaPolicyMigration.activePending` en la memoria del auditor para la cola filtrada. Las tareas archivadas se reabren ante contradicción o evidencia material, no por el mero transcurso de tiempo salvo que corresponda a una revisión jurídica esencial.
