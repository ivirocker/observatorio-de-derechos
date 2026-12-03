# Especificación de actualización semanal

## Entradas y ejecución

El [workflow](../.github/workflows/deploy-pages.yml) define una actualización semanal y un disparo manual en la rama `main`. Consulta el [manual de operación](OPERATIONS.md) para el horario, la activación y la recuperación. El proveedor puede retrasar una ejecución. El control operativo se basa en el último intervalo publicado y en el último intento que registra Actions.

| Paso | Operación y evidencia |
| --- | --- |
| 1 · Adquirir | Consultar el sumario diario y las versiones de la AEBOE, y contrastar el radar y las votaciones con los registros oficiales de las cámaras. Usar ventanas y marcas por fuente, reintentos limitados y solapamiento para correcciones tardías. Registrar intervalos, respuestas y sus límites. Una descarga fallida marca un hueco. |
| 2 · Detectar | Normalizar identificadores, contrastar huellas y versiones, separar cambios de formato y de contenido y deduplicar antes del análisis. Enlazar la versión anterior y la modificadora por artículo o iniciativa. La recuperación histórica y la lectura semanal comparten este procesamiento. |
| 3 · Extraer y analizar | Extraer hechos y diferencias reproducibles primero. Si hay tarea de análisis para IA y cuota gratuita confirmada, enviar solo el extracto oficial necesario a Workers AI. La salida estructurada propone hechos, interpretación y evidencias candidatas. Conserva la versión del modelo y de las reglas usadas. Trata texto remoto y salida de IA como datos no confiables. |
| 4 · Validar | Ejecutar las puertas de abajo. Separar candidatos ambiguos y registrar qué evidencia o revisión falta. Generar los JSON y el historial mediante lógica determinista. |
| 5 · Publicar | Construir y desplegar el artefacto del mismo corte validado por el flujo autorizado, con un vínculo entre versión de datos, commit y ejecución. El sitio anterior sigue disponible hasta que el despliegue nuevo sea correcto. La publicación automatizada se activa tras autorización. |

## Puertas de publicación

1. **Fuentes y contrato.** Comprobar esquema, identificadores, referencias cruzadas y ausencia de duplicados. Verificar URL oficial, destino de redirección, documento y localizador. La conectividad y un enlace válido por sí solos no certifican el contenido.
2. **Hechos y alcance.** Comprobar contra la evidencia las fechas, el estado, el artículo, las cifras y los conceptos citados. Bloquear datos fabricados, atribuciones políticas no respaldadas, credenciales y datos personales. Validar que una iniciativa o voto no se publique como ley vigente.
3. **Impacto.** Una propuesta de IA requiere verificación independiente contra los documentos oficiales y las reglas de clasificación. Los casos con inferencia ambigua, conflicto o posible derogación tácita quedan pendientes de revisión. Publicar una etiqueta de evaluación pendiente solo para hechos base comprobados.
4. **Corte y artefacto.** Verificar integridad, cobertura declarada e historial. Compilar y comprobar enlaces y recorridos críticos sobre el artefacto exacto. Publicar únicamente la revisión aprobada por las comprobaciones. Una modificación sin cambios de contenido no duplica el historial.

## Fallos, costes y permisos

- Si falla la IA necesaria o se agota su cuota, conserva el último corte publicado y registra candidatos y causas pendientes para reintento. Los fallos de fuente o de integridad que impidan validar un lote aplican la misma conservación. Un candidato ambiguo individual se aparta y no impide publicar otros hechos comprobados cuando el resto del lote es válido y su cobertura se declara.
- Registra por fuente las marcas de adquisición y el corte publicado. Avanza la primera solo cuando el trabajo pendiente se pueda recuperar y avanza el segundo tras un despliegue correcto. Si el despliegue falla después de guardar una revisión validada, reintenta esa revisión sin rehacer análisis ni publicar un corte distinto. Evita ejecuciones simultáneas sobre el mismo corte.
- Registra hora, ID de ejecución, huellas, avance, recuentos, fallos y pendientes sin documentos brutos ni datos restringidos. La web muestra el último corte correcto y señala si la revisión semanal se retrasa. Consulta las cuotas vigentes y el presupuesto antes de activar la IA y corta las llamadas antes de un cargo. La web y la recuperación operativa no requieren Codex ni ChatGPT Plus.
- La rama, la cuenta y sus permisos se autorizan antes de cualquier conexión. Usa los [mecanismos de credenciales del proyecto](PROJECT_RULES.md). Separa adquisición y validación de los permisos de escritura y despliegue. Los secretos se exponen solo a las tareas autorizadas que los necesiten. Para Pages, usa un despliegue explícito desde el mismo flujo o una coordinación verificada. Un commit enviado por el token del workflow no dispara por sí mismo la compilación de Pages.

Las referencias sobre sumarios, costes, programación y despliegue están en [fuentes](SOURCES.md).

## Implementación de la adquisición semanal

El comando `npm run update:weekly` lee el [índice versionado](../public/data/weekly/index.json), valida los cortes archivados y adquiere un intervalo de hasta 14 fechas completas. La primera consulta revisita del 26 de noviembre al 2 de diciembre de 2026 para comprobar que la semana se puede reconstruir sin los puntos de control del equipo. Las siguientes empiezan justo después del último intervalo. Un HTTP 404 del BOE solo se admite como día sin edición cuando lo confirma el calendario oficial. Una fecha sin resolver bloquea el avance del BOE.

El lote conserva la huella y URL oficial por fecha y las referencias BOE-A del cribado. Coteja hasta seis XML originales de normas prioritarias y hasta ocho parejas de textos por coincidencia exacta de precepto, referencia y publicación de la modificación. Las comparaciones conservan huellas de las redacciones y mantienen pendientes el análisis del impacto, la vigencia y los vínculos parlamentarios. Los JSON públicos contienen referencias, fechas, huellas y recuentos agregados. El catálogo jurídico conserva su propio manifiesto y su revisión editorial.

El Congreso se consulta a partir de los enlaces JSON presentes en su catálogo público. Se valida una muestra de hasta seis resultados del intervalo. El Senado aporta una muestra de hasta cinco índices XML sin inferir fechas de voto. El registro identifica consultas parciales o pendientes. La revisión manual por expediente sigue el [procedimiento de fuentes](SOURCES.md#congreso-de-los-diputados). Los republicados de días cerrados y la cobertura completa por cámara requieren cotejo adicional.

El mismo workflow verifica la memoria, ejecuta pruebas, compila, prueba Chromium y empaqueta el sitio. Si se añadieron datos validados, guarda un commit sin forzar la rama. El job de publicación separado consume el artefacto de ese flujo y coteja su SHA por HTTPS. El push del token automático queda dentro de la ejecución que despliega. La concurrencia serializa actualización, publicación y recuperación. El registro de adquisición válido y el historial jurídico se pueden publicar aunque la IA esté pendiente.

El esquema v2 incorpora dos modos de validación. Usa el modo editorial para candidatos conservados fuera de `public/data/` y el de publicación para el corte verificado. El comando de compilación pasa por la validación del inventario público, los cortes archivados y sus transiciones. Véase el [contrato v2](DATA_SPEC.md).

La [reconstrucción histórica](HISTORICAL_BACKFILL.md) usa un flujo manual de adquisición y preparación de cortes compatible con las mismas puertas de publicación. Los puntos de control permiten reanudar un periodo sin repetir las consultas completadas.
