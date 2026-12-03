# Especificación de actualización semanal

## Entradas y ejecución

El [workflow](../.github/workflows/deploy-pages.yml) define una actualización semanal y un disparo manual en la rama `main`. El [manual de operación](OPERATIONS.md) detalla el horario y las modalidades `update`, `preview`, `deploy` y `rollback`. La operación habitual se ejecuta en runners estándar de GitHub. El control operativo se basa en el último intervalo publicado y en el último intento que registra Actions.

| Paso | Operación y evidencia |
| --- | --- |
| 1 · Adquirir | Consultar sumarios diarios de la AEBOE desde el día siguiente al último lote, hasta ayer en Madrid, con tope de 14 días. Cotejar una muestra de votaciones y expedientes del Congreso y del Senado. Reintentar un intervalo previo pendiente como máximo en cada ejecución y una vez por intervalo y día UTC. |
| 2 · Detectar | Normalizar identificadores, contrastar huellas y versiones, separar cambios de formato y de contenido y deduplicar antes del análisis. Enlazar la versión anterior y la modificadora por artículo o iniciativa. La recuperación histórica y la lectura semanal comparten este procesamiento. |
| 3 · Extraer y analizar | Seleccionar un máximo de seis originales y ocho comparaciones por intervalo. El lote semanal de IA tiene hasta cuatro tareas. Las demás conservan su lugar según antigüedad y estado de revisión. La selección deduplica por norma, bloque y huellas de ambas redacciones. Verifica las dos huellas antes de enviar el material a Workers AI. La autenticación y la inferencia se ejecutan en el paso de IA, cuando el plan gratuito y la reserva se han comprobado. |
| 4 · Validar | Ejecutar las puertas de abajo. Separar candidatos ambiguos y registrar qué evidencia o revisión falta. Generar los JSON y el historial mediante lógica determinista. |
| 5 · Publicar | Compilar y probar con permiso de lectura. Si hay cambios, transferir únicamente el commit de los JSON semanales a un trabajo con permiso de escritura. Comprobar el padre, el SHA y los archivos permitidos. Hacer push de avance rápido. Desplegar el artefacto probado en el mismo workflow y cotejar el SHA publicado por HTTPS. |

## Archivos y alcance público

- `public/data/weekly/index.json` ordena las primeras adquisiciones y referencia el estado operativo. Cada `weekly/AAAA-MM-DD.json` conserva el intervalo original, los candidatos, comparaciones y evidencias. Una edición fallida impide mover el índice. Un calendario oficial acredita los días sin edición.
- `weekly/status.json` reúne resultados de reintento, referencias de comparaciones de IA y su estado. `weekly/rechecks/AAAA-MM-DD.json` conserva la última recuperación válida de un intervalo y el historial de Git conserva los intentos guardados. Si una nueva respuesta es menos completa, se conserva la evidencia anterior de esa fuente y se registra el intento parcial. Las consultas pendientes y los resultados de IA se mantienen diferenciados de las fichas del catálogo.
- Las novedades muestran la fecha del último lote continuo válido del BOE y avisan si han pasado más de diez días desde el último día cubierto. También muestran la situación de las muestras parlamentarias y de los reintentos. La fecha del corte jurídico se consulta por separado. La cobertura de las cámaras y las comparaciones de originales es muestral.
- `public/data/manifest.json` y `public/data/releases/` siguen siendo el corte jurídico editorial. La ejecución semanal publica automáticamente hechos de adquisición y evidencia de comparación. La incorporación de una nueva ficha exige cotejar su alcance, interpretación y fuentes conforme a las puertas siguientes.

## Puertas de publicación

1. **Fuentes y contrato.** Comprobar esquema, identificadores, referencias cruzadas y ausencia de duplicados. Verificar URL oficial, destino de redirección, documento y localizador. La conectividad y un enlace válido por sí solos no certifican el contenido.
2. **Hechos y alcance.** Comprobar contra la evidencia las fechas, el estado, el artículo, las cifras y los conceptos citados. Bloquear datos fabricados, atribuciones políticas no respaldadas, credenciales y datos personales. Validar que una iniciativa o voto no se publique como ley vigente.
3. **Impacto.** Una propuesta de IA requiere verificación independiente contra los documentos oficiales y las reglas de clasificación. Los casos con inferencia ambigua, conflicto o posible derogación tácita quedan pendientes de revisión. Publicar una etiqueta de evaluación pendiente solo para hechos base comprobados.
4. **Corte y artefacto.** Verificar integridad, cobertura declarada e historial. Compilar y comprobar enlaces y recorridos críticos sobre el artefacto exacto. Publicar únicamente la revisión aprobada por las comprobaciones. Una modificación sin cambios de contenido no duplica el historial.

## Fallos, costes y permisos

- Los fallos de IA conservan la selección en cola según su causa. Los estados recuperables reintentan en un día UTC posterior. Un borrador validado queda en revisión editorial y el material insuficiente requiere comprobación humana. El corte jurídico se conserva en todos estos casos. Los fallos de una muestra conservan las fuentes disponibles. Un fallo del sumario diario, la validación o el commit aborta la publicación.
- Registra por fuente las marcas de adquisición y el corte publicado. Avanza la primera solo cuando el trabajo pendiente se pueda recuperar y avanza el segundo tras un despliegue correcto. Si el despliegue falla después de guardar una revisión validada, reintenta esa revisión sin rehacer análisis ni publicar un corte distinto. Evita ejecuciones simultáneas sobre el mismo corte.
- Actions conserva el resumen y el error en su registro de ejecución. Los JSON publican hora, ID de ejecución, huellas, avance, recuentos y pendientes estructurados. Los extractos, credenciales y textos generados quedan fuera de Git y del artefacto estático. El runner conserva los borradores completos solo durante la ejecución. El registro permite recuperar la selección exacta para una revisión autorizada. Véase [Workers AI](WORKERS_AI.md#ejecución-semanal-alojada).
- La rama, la cuenta y sus permisos se autorizan antes de cualquier conexión. Usa los [mecanismos de credenciales del proyecto](PROJECT_RULES.md). Separa adquisición y validación de los permisos de escritura y despliegue. Los secretos se exponen solo a las tareas autorizadas que los necesiten. Para Pages, usa un despliegue explícito desde el mismo flujo o una coordinación verificada. Un commit enviado por el token del workflow no dispara por sí mismo la compilación de Pages.

Las referencias sobre sumarios, costes, programación y despliegue están en [fuentes](SOURCES.md).

## Implementación de la adquisición semanal

El comando `npm run update:weekly` lee el [índice versionado](../public/data/weekly/index.json), valida los cortes archivados y adquiere un intervalo de hasta 14 fechas completas. La primera consulta revisita del 26 de noviembre al 2 de diciembre de 2026 para comprobar que la semana se puede reconstruir sin los puntos de control del equipo. Las siguientes empiezan justo después del último intervalo. Un HTTP 404 del BOE solo se admite como día sin edición cuando lo confirma el calendario oficial. Una fecha sin resolver bloquea el avance del BOE.

El lote conserva la huella y URL oficial por fecha y las referencias BOE-A del cribado. Coteja hasta seis XML originales de normas prioritarias y hasta ocho parejas de textos por coincidencia exacta de precepto, referencia y publicación de la modificación. Las comparaciones conservan huellas de las redacciones y mantienen pendientes el análisis del impacto, la vigencia y los vínculos parlamentarios. Los JSON públicos contienen referencias, fechas, huellas y recuentos agregados. El catálogo jurídico conserva su propio manifiesto y su revisión editorial.

El Congreso se consulta a partir de los enlaces JSON presentes en su catálogo público. Se valida una muestra de hasta seis resultados del intervalo. El Senado aporta una muestra de hasta cinco índices XML sin inferir fechas de voto. El registro identifica consultas parciales o pendientes. La revisión manual por expediente sigue el [procedimiento de fuentes](SOURCES.md#congreso-de-los-diputados). Los republicados de días cerrados y la cobertura completa por cámara requieren cotejo adicional.

El mismo workflow verifica la memoria, ejecuta pruebas, compila, prueba Chromium y empaqueta el sitio. Si se añadieron datos validados, guarda un commit sin forzar la rama. El job de publicación separado consume el artefacto de ese flujo y coteja su SHA por HTTPS. El push del token automático queda dentro de la ejecución que despliega. La concurrencia serializa actualización, publicación y recuperación. El registro de adquisición válido y el historial jurídico se pueden publicar aunque la IA esté pendiente.

El esquema v2 incorpora dos modos de validación. Usa el modo editorial para candidatos conservados fuera de `public/data/` y el de publicación para el corte verificado. El comando de compilación pasa por la validación del inventario público, los cortes archivados y sus transiciones. Véase el [contrato v2](DATA_SPEC.md).

La [reconstrucción histórica](HISTORICAL_BACKFILL.md) usa un flujo manual de adquisición y preparación de cortes compatible con las mismas puertas de publicación. Los puntos de control permiten reanudar un periodo sin repetir las consultas completadas.
