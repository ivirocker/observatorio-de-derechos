# Reglas del proyecto

## Trabajo con la memoria

- Antes de trabajar, sigue la ruta de [AGENTS.md](../AGENTS.md). Analiza el comportamiento vigente, el alcance, el diff y los puntos de entrada afectados antes de editar. Consulta el historial pertinente e integra el trabajo previo. Usa búsquedas acotadas y vuelve a leer un archivo cuando haya cambiado o debas resolver una duda concreta.
- Usa el documento que ya mantiene cada hecho y añade referencias relativas desde otros documentos. Consulta el [archivo de prompts](../prompts/README.md) para recuperar instrucciones originales. Si una instrucción cambia, registra la fuente y el cambio en el documento vigente.
- Incorpora requisitos únicamente a partir de una fuente autorizada. Identifica dudas y pendientes como tales. Justifica las decisiones de arquitectura en el [registro de decisiones](DECISIONS.md).
- Al cerrar una fase, revisa el estado, las decisiones, los problemas y los próximos pasos según el [procedimiento de cierre](../.agents/skills/cierre-de-fase/SKILL.md). Registra cambios coherentes en commits descriptivos. Conserva el historial y coordina cualquier reconciliación de ramas.
- Usa `origin/main` en GitHub como referencia al sincronizar. Comprueba el remoto y el estado de ambas ramas antes de publicar cambios. La operación habitual y la recuperación siguen el [manual](OPERATIONS.md).

## Desarrollo

- Respeta la [arquitectura](ARCHITECTURE.md) y los contratos vigentes. Reutiliza sus módulos y haz cambios pequeños y comprobables. Una reescritura completa exige una necesidad demostrada. Documenta el alcance, las alternativas y las consecuencias antes de plantearla.
- Consulta el [catálogo de skills](SKILLS.md) según la tarea. Antes de añadir una dependencia, justifica qué resuelve, qué alternativas existentes evaluaste y su impacto en mantenimiento, seguridad, compatibilidad o costes. Aplica la [política de costes](COST_POLICY.md).
- Mantén ejecutables los flujos de desarrollo habituales en Windows desde la terminal integrada de Visual Studio Code con PowerShell. Usa rutas relativas o resueltas de forma portable. Si una instrucción requiere otro shell, documenta un equivalente viable en Windows y comprueba el recorrido afectado.

## Evidencia jurídica y datos

- Toda afirmación jurídica o parlamentaria presentada como hecho requiere evidencia oficial y fecha de referencia. Justifica por separado las interpretaciones con sus fuentes y razonamiento. Marca como pendiente lo que no puedas verificar. Consulta el [procedimiento de validación jurídica](../.agents/skills/legal-data-validator/SKILL.md).
- Usa datos simulados únicamente en pruebas o demostraciones aisladas. Los datos de producción deben conservar su procedencia verificable. Si una fuente falla o falta información, muestra el estado real y evita sustituirlo por datos simulados o resultados de éxito.

## Verificación y transparencia

- Después de cada modificación, ejecuta las comprobaciones pertinentes al componente y al riesgo. Para cambios documentales usa el [validador de memoria](../README.md). En código, comprueba los tipos y la compilación cuando correspondan y verifica el comportamiento desde su punto de entrada habitual. Cubre los casos de error y las integraciones afectados por el cambio.
- Una compilación correcta acredita que el código compila. La aceptación funcional requiere comprobar el resultado observable de los flujos afectados. Registra el entorno, los comandos o pasos, los resultados y los criterios pendientes. Haz visibles los errores y las funcionalidades incompletas en el estado del proyecto y, cuando afecten al usuario, en la interfaz correspondiente sin exponer información sensible.

## Autonomía y autorización

- Resuelve sin confirmación las decisiones técnicas menores y reversibles dentro del alcance autorizado. Ante un bloqueo, identifica la causa y prueba alternativas compatibles con los requisitos. Si persiste, documenta el impacto y los intentos y solicita solo la intervención imprescindible.
- Solicita autorización expresa para obtener o usar credenciales fuera de los permisos vigentes, publicar o transferir contenido fuera del entorno autorizado, crear o vincular un remoto, contratar servicios, ejecutar operaciones destructivas o introducir cambios importantes de alcance. Comprueba el destino, su visibilidad y los permisos aplicables.

## Credenciales y datos restringidos

- Excluye del repositorio contraseñas, tokens, claves API, claves privadas y datos personales, incluidos los presentes en adjuntos, ejemplos, prompts o metadatos de autoría. Usa una identidad Git de proyecto o una identidad seudónima de autoría aprobada. Revisa el contenido que vas a confirmar, incluidos los archivos de ejemplo permitidos por [la configuración de exclusiones](../.gitignore).
- Inyecta las credenciales mediante variables de entorno en los procesos autorizados. Para GitHub Actions, conserva los valores en [GitHub Secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) e inyéctalos solo en los pasos que los necesiten. Mantén fuera de Git los archivos locales con valores. Si se usa `.env.example`, incluye solo nombres y valores vacíos para las credenciales. Evita exponer los valores en código cliente, logs o chat.
- Si un encargo incluye información prohibida, conserva solo una copia autorizada con las secciones retiradas explícitamente marcadas. Registra la limitación en [fuentes](SOURCES.md) sin incluir los valores ni una ruta privada. Si encuentras una exposición en Git, detén la sincronización y notifícala por un canal autorizado para coordinar su revocación y retirada.

## Fichas nuevas de votación

Toda ficha debe explicar qué acto concreto se vota, distinguir su fase de una ley vigente, conservar el resultado y sus fuentes oficiales, y ofrecer acceso a la sesión del Congreso (y al acta o expediente específico cuando se hayan localizado). Los apartados o enmiendas cuyo texto no esté acreditado quedan expresamente pendientes de revisión documental. Mantener el identificador de acto y no deduplicar por título.

## Enlaces públicos de fuentes

Las fichas y cualquier interfaz ciudadana solo ofrecen documentos oficiales legibles vinculados al acto, expediente, norma o artículo pertinente. Toda fuente dinámica pasa por `readableSourceUrl`/`readableSourceUrls` o `PublicSourceLink`/`EvidenceLink`. No enlazar JSON, XML, APIs, manifiestos, archivos de cortes, índices técnicos ni portadas genéricas como prueba de una ficha. Una equivalencia humana solo se genera si conserva la identidad documental (sesión/fecha/legislatura o norma/artículo); no se inventan PDF. Si no existe destino legible se omite el enlace y se conserva la evidencia interna y el localizador. Los historiales se leen dentro de la aplicación. Mantener los datos de máquina para ingestión, validación y PWA.

## Representación parlamentaria en las fichas

Ordenar de mayor a menor con el registro nominal del acto, incluyendo «No vota». Nunca usar la suma de votos, ni la composición de una fecha distinta. Las nuevas adquisiciones conservan los escaños agregados solo si el registro nominal y los totales permiten comprobarlo. No versionar nombres de diputados para este fin. Para el corte anterior, [revisión de composiciones por acto](../shared/data/reviewed-congress-seats.ts). Empates alfabéticos; filas sin representación identificada al final. Sin composición acreditada, mostrar orden alfabético con aviso explícito.

## Devolución de proyectos de ley (2026-12-05)

Conservar el resultado formal y los recuentos sin alteración. La clasificación ciudadana de una devolución explícita aprobada es «Proyecto rechazado» (art. 112.4 del [Reglamento del Congreso](https://www.congreso.es/es/cem/tit5)); una devolución rechazada se clasifica separadamente como trámite, sin inferir aprobación definitiva ni vigencia. No aplicar esta inversión a enmiendas al articulado ni a enmiendas de totalidad con texto alternativo. No inferir el resultado formal a partir de mayorías. Aplicar el mismo criterio en tarjetas, ficha, comparador, cronología y filtro Resultado, y preservar las fuentes y el resultado del acto. Auditar el catálogo reconciliado completo en cada ejecución.

## Autorización permanente del auditor bajo demanda

El [encargo 032](../prompts/032-auditor-del-congreso.md) autorizó inicialmente al [Auditor del Congreso](../.agents/skills/auditor-del-congreso/SKILL.md) a revisar, corregir y publicar. El [encargo 034](../prompts/034-publicacion-manual-auditor.md) sustituye únicamente la autorización de publicación: auditar, corregir y probar autónomamente; conservar cambios en PR y no integrar ni desplegar sin orden expresa posterior del propietario para la revisión preparada. Las instrucciones antiguas de inicio o reanudación no autorizan publicación. La adquisición automática diaria no se modifica. No se eliminan los límites anteriores, la revisión documental independiente ni las aprobaciones técnicas obligatorias del proveedor. No se autoriza el gasto adicional ni cambios de credenciales. El 100 % es objetivo de cobertura de campos aplicables, nunca una declaración de certeza sin evidencia.

## Descanso de fichas sin novedades

El [encargo 033](../prompts/033-descanso-auditoria-fichas.md) añade al [Auditor del Congreso](../.agents/skills/auditor-del-congreso/SKILL.md) tres revisiones válidas consecutivas sin novedades (máximo una por día de Madrid) y descanso de 90 días por identidad estable. El descanso no certifica la ficha ni altera datos públicos; las carencias y los contadores quedan en GitHub. Una novedad material acreditada ya adquirida permite reabrir antes del plazo. Los bloqueos de fuentes se registran aparte y se aplazan sin contarlos como revisiones válidas. Las demás fichas elegibles continúan.

## Fichas esenciales (2026-12-06)

La [política común](FICHA_POLICY.md) reemplaza la obligatoriedad indiscriminada de apartados complementarios en todas las fichas y en los tres circuitos de trabajo. No borrar archivos, fuentes ni estados históricos; no confundir prioridad operativa con verificación factual.


## Alcance y reglas de producto

- Aplicación ciudadana: Congreso desde 2020, sin votaciones del Senado. Usar la selección pública única por identidad, con distinción entre incluidas, pendientes y excluidas. Requiere relevancia material acreditada; preservar el registro de origen. El título, acto, recuento y evidencia no se alteran para clasificar o resumir.
- Distinguir voto, texto propuesto, efecto documentado y vigencia; un resultado no acredita ley vigente. Mantener campos esenciales y fechas independientes. Relaciones visibles solo si aportan contexto acreditado; no relacionar automáticamente por tema. No exigir reciprocidad cuando el documento no justifica la dirección inversa.
- Clasificar con el modelo compartido, por tema principal y secundarios. El explorador «Explora por temas» agrupa todos los temas con iconos. Mantener semántica y eliminación de filtros antiguos sin mutar preferencias. En Comparar, indicar los límites y contar solo actos con datos comunes válidos; no extrapolar ni imputar abstenciones.
- En Novedades, separar celebración, incorporación acreditada y cambios documentales. No inventar primera publicación ni marcar como nueva una ficha solo corregida. Los periodos son días naturales de Madrid; los indicadores de no consultadas usan identidades únicas y estado local.
- Mi espacio y las preferencias son locales; no cuentas, analítica, avisos automáticos ni sincronización remota. Buzón editorial privado desactivado hasta orden nueva y prueba de recepción. Mantener consentimientos explícitos de exportación, reemplazo y comunicación externa.
- Conservar límites de [coste](COST_POLICY.md), rutas compartidas, accesibilidad, PWA sin conexión y arquitectura vigente. Avisar de cortes incompletos sin equipararlos con ausencia de actividad. No perder un último corte validado por una adquisición incompleta.
- La auditoría integral autoriza corrección y pruebas en PR, nunca integración ni despliegue. Cualquier publicación requiere autorización posterior sobre el head exacto ya verificado. La aprobación anterior no se traslada si cambia el contenido, el head o el alcance.

Historial íntegro a 2026-12-08: [versión archivada](HISTORY_PROJECT_RULES_2026-12-08.md). Sus cifras y estados corresponden a su propio corte.
