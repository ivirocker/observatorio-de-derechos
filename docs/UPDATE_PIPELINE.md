# Especificación de actualización semanal

## Entradas y ejecución

GitHub Actions ejecutará un trabajo semanal en la rama predeterminada, con una ejecución manual autorizada para recuperar retrasos o reintentar un corte. Define la hora y el consumo previsto antes de activarlo. El proveedor puede retrasar o dejar de ejecutar una programación, por lo que el control operativo se basa en el último éxito y en el último intento observado. Una ejecución repetida sobre las mismas fuentes, corte y reglas debe producir el mismo catálogo, reutilizando el resultado de análisis que ya se validó.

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

## Base implementada en F3

Los [comandos locales](../README.md#ejecutar-la-aplicación-en-windows) validan el corte versionado. Los [conectores oficiales](SOURCES.md#conectores-y-alternativas) implementados en F4 devuelven referencias y candidatos para el paso de adquisición. Los casos transcritos a partir de actas mantienen el estado de revisión editorial pendiente. La comprobación local de Workers AI comunica si la configuración está presente. La [metodología de análisis](ANALYSIS_METHOD.md) documenta cómo preparar y validar un borrador asistido con alcance acotado. Quedan la programación, las llamadas al proveedor y la publicación automática.

El esquema v2 incorpora dos modos de validación. Usa el modo editorial para candidatos conservados fuera de `public/data/` y el de publicación para el corte verificado. El comando de compilación pasa por la validación del inventario público, los cortes archivados y sus transiciones. Véase el [contrato v2](DATA_SPEC.md).

La [reconstrucción histórica](HISTORICAL_BACKFILL.md) usa un flujo manual de adquisición y preparación de cortes compatible con las mismas puertas de publicación. Los puntos de control permiten reanudar un periodo sin repetir las consultas completadas.
