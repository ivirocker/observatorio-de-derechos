# Decisiones de arquitectura

## ADR-001 · Git como fuente de verdad

**Aceptada el 2026-12-01.**

**Contexto.** Los agentes deben poder retomar el proyecto sin acceso a conversaciones previas.

**Decisión.** Versionar documentos Markdown y prompts en Git y usar `AGENTS.md` como índice operativo. Conservar cada hecho en su documento de referencia.

**Justificación.** Los archivos de texto se pueden revisar, buscar y recuperar por commit en herramientas distintas. La lectura selectiva reduce el contexto que necesita cada tarea.

**Consecuencia.** La continuidad requiere que cada fase deje un relevo y que el commit incluya las referencias necesarias.

## ADR-002 · Verificación local y en GitHub

**Aceptada el 2026-12-01.**

**Contexto.** El sistema debe verificarse incluso con el acceso a GitHub pendiente.

**Decisión.** Usar Git y Python estándar para la comprobación y reutilizar el mismo comando en GitHub Actions. Preparar GitHub como remoto sujeto a autorización. La propuesta inicial de visibilidad es privada y queda por confirmar.

**Justificación.** Se puede recuperar y comprobar el repositorio con dos herramientas comunes. La comprobación compartida evita mantener dos implementaciones y el permiso de lectura basta para inspeccionar el contenido.

**Consecuencia.** Los resultados remotos dependen de la autorización y de las opciones de la cuenta. La revisión humana cubre la procedencia, la calidad de las decisiones y la presencia de datos que un patrón automático no reconoce.

## ADR-003 · Skills versionadas con el proyecto

**Aceptada el 2026-12-01.**

**Contexto.** Los agentes necesitan los mismos procedimientos en cada copia del repositorio y deben cargar solo los necesarios para su tarea.

**Decisión.** Instalar las skills en `.agents/skills/`, fijar las revisiones de terceros con sus licencias y usar descripciones específicas para orientar la activación. Resolver herramientas de ejecución según la tarea y la política de costes.

**Justificación.** Una copia versionada hace reproducible el catálogo y permite revisar cambios antes de incorporarlos. Las referencias locales evitan descargas repetidas y permiten recuperar instrucciones desde Git.

**Consecuencia.** Las actualizaciones de origen requieren una revisión deliberada. El [catálogo](SKILLS.md) conserva los criterios de activación, los requisitos de ejecución y las adaptaciones de cada procedencia.

## ADR-004 · Límites técnicos y aceptación funcional

**Aceptada el 2026-12-01.**

**Contexto.** El encargo de reglas permanentes fija estándares que se aplicarán antes de seleccionar una arquitectura detallada de producto.

**Decisión.** Desarrollar con TypeScript estricto y mantener los [límites de responsabilidad](ARCHITECTURE.md). Toda fase requiere evidencia de los [criterios de aceptación](ROADMAP.md) aplicables.

**Justificación.** Los contratos tipados y las reglas compartidas ayudan a evitar cálculos divergentes. La verificación desde el punto de entrada habitual comprueba resultados que el análisis de tipos y la compilación no cubren.

**Consecuencia.** Los futuros cambios conservan los contratos vigentes. Los cambios de arquitectura se justifican antes de incorporarlos y su aceptación incluye los recorridos afectados.

## ADR-005 · Sitio estático y datos versionados

**Aceptada el 2026-12-01.**

**Contexto.** El encargo fija React, Vite y GitHub Pages y exige acceso anónimo con objetivo de coste recurrente cero.

**Decisión.** Servir un artefacto estático con JSON validados y un manifiesto de corte. Mantener el asistente informativo y las preferencias temáticas en el navegador. Usar ejecución acotada en Actions para actualización y despliegue.

**Justificación.** Una revisión autocontenida facilita reproducir lo que el público consulta con el mismo historial que respalda los datos. Permite conservar funciones de consulta durante indisponibilidades de la IA y evita un servidor permanente para los flujos principales.

**Consecuencia.** El alojamiento, el canal de errores y el acceso a Workers AI quedan sujetos a verificación de cuenta, coste y autorización. La propuesta inicial de repositorio privado de ADR-002 requerirá resolver la [compatibilidad con Pages](COST_POLICY.md) al decidir la visibilidad.

## ADR-006 · Evidencias independientes para publicar

**Aceptada el 2026-12-01.**

**Contexto.** Las fuentes oficiales pueden tener huecos o revisiones. El impacto jurídico puede requerir interpretación y la IA puede fallar o exceder su cuota.

**Decisión.** Aplicar el [contrato de datos](DATA_SPEC.md) y las [puertas de publicación](UPDATE_PIPELINE.md). Mantener el último corte válido cuando un fallo impida validar otro y reservar la revisión humana para los casos ambiguos.

**Justificación.** La separación entre propuesta, evidencia y corte publicado reduce el riesgo de presentar una hipótesis o una tramitación como un derecho vigente. El historial y los pendientes permiten recuperar una ejecución sin alterar los hechos ya publicados.

**Consecuencia.** La cobertura se comunica con límites por fuente y fecha. Las propuestas generadas para los casos dudosos conservan su condición de pendientes hasta contar con evidencia o revisión suficiente.

## ADR-007 · Contrato compartido y navegación estática

**Aceptada el 2026-12-01.**

**Contexto.** F3 necesita comprobar una ficha documentada en local y bajo el subdirectorio previsto en Pages.

**Decisión.** Usar navegación por fragmentos y la ruta base de Vite. Conservar un solo corte JSON versionado en `public/data/` y compartir su validación entre navegador y automatización. Ejecutar TypeScript del proceso de datos con Node y dejar las integraciones fuera del código cliente.

**Justificación.** Los enlaces a fichas cargan con un único documento HTML estático. Un contrato compartido comprueba el mismo dato en origen y destino, y Node puede ejecutar los comandos de datos sin un compilador adicional o un servidor permanente.

**Consecuencia.** El esquema piloto evolucionará con los requisitos históricos y deberá conservar la trazabilidad de sus datos. Los workflows y los scripts están preparados para validación local y para activarse con permisos de despliegue expresamente autorizados.

## ADR-008 · Esquemas cerrados y cortes enlazados

**Aceptada el 2026-12-01.**

**Contexto.** Una ficha puede estar documentada aunque su impacto siga abierto. El catálogo debe crecer por años, conservar el historial y evitar autoridades, recuentos e impactos atribuidos sin respaldo.

**Decisión.** Derivar tipos de esquemas ejecutables, normalizar los datos por ID y separar los cambios por año. Validar todas las piezas antes de utilizarlas. Adoptar el [contrato v2](DATA_SPEC.md) y conservar el corte v1 como antecedente. El navegador proyecta ambos formatos a los mismos enlaces de ficha.

**Justificación.** Los esquemas cerrados evitan que se publiquen campos imprevistos. Los IDs y las referencias eliminan repeticiones de las fuentes y permiten corregir o retirar fichas con evidencia. La separación de verificación documental y análisis preserva la incertidumbre jurídica.

**Consecuencia.** Cada corte enlaza su predecesor y una actualización. La compilación comprueba el historial público. El acopio histórico y los adaptadores parlamentarios continúan en F4.

## ADR-009 · Adquisición trazable por fuente

**Aceptada el 2026-12-01.**

**Contexto.** La AEBOE sirve el texto consolidado en XML. El Congreso ofrece ficheros y documentos por sesión, con disponibilidad diferente según el recurso y el entorno de consulta.

**Decisión.** Consultar el BOE por sus interfaces documentadas y aceptar enlaces de votaciones y expedientes del catálogo parlamentario. Ante un fallo de acceso, admitir la descarga autorizada en el navegador o la transcripción del documento oficial con localizador y huella cuando esté disponible. La adquisición devuelve evidencia para revisión editorial.

**Justificación.** Los identificadores y las huellas hacen reproducible cada comprobación. La separación entre publicación original, versión informativa y voto conserva el significado de cada dato. El análisis de XML utiliza una dependencia de desarrollo porque los endpoints de texto de la AEBOE requieren ese formato.

**Consecuencia.** La caché persistente se limita a las respuestas del BOE en un directorio ignorado por Git. En el Congreso se conservan referencias, campos de actividad y totales, conforme al [procedimiento de adquisición](SOURCES.md#conectores-y-alternativas).

## ADR-010 · Adquisición diaria y revisión histórica

**Aceptada el 2026-12-02.**

**Contexto.** Una consulta por última actualización del consolidado no determina qué se publicó en un día histórico. La fecha de consulta, el periodo cubierto y la suficiencia de la evidencia son conceptos distintos.

**Decisión.** Los [lotes históricos](HISTORICAL_BACKFILL.md) usan el sumario por fecha de publicación y guardan un punto de control local por día. La comprobación de antecedentes combina versiones del consolidado, originales y documentos parlamentarios. Los indicadores del contrato público se calculan a partir de los puntos de control y los cotejos editoriales.

**Justificación.** La granularidad diaria hace reanudable el proceso y permite distinguir consultas exitosas de huecos. El cribado determinista permite revisar primero las disposiciones más relevantes con menos solicitudes y deja trazabilidad de las reglas.

**Consecuencia.** El conjunto de días consultados está medido. El denominador de cambios de derechos queda abierto y las fichas nuevas pasan por validación editorial y de publicación.

## ADR-011 · Calendario del BOE y alcance de la cobertura

**Aceptada el 2026-12-02.**

**Contexto.** Una respuesta HTTP 404 puede corresponder tanto a una fecha sin diario como a un recurso inaccesible. Los sumarios tampoco constituyen un censo de cambios de derechos.

**Decisión.** Verificar las fechas sin diario con las marcas expresas del calendario oficial y conservar el inventario diario por separado. Publicar indicadores anuales y por materia. Distinguir la convalidación del Congreso en la tramitación de un real decreto-ley y el diario originario en un caso autonómico.

**Justificación.** Los calendarios evitan solicitudes repetidas y reconocen ediciones extraordinarias. Un expediente o un sumario solo acredita lo que ofrece. La reconstrucción jurídica sigue requiriendo documentos que respalden cada comparación, fase y resultado.

**Consecuencia.** La página de metodología expone la adquisición del BOE y los límites de la revisión jurídica, parlamentaria y territorial. El [procedimiento](HISTORICAL_BACKFILL.md) explica cómo reproducir cada verificación.

## ADR-012 · Comparación jurídica por colectivo

**Aceptada el 2026-12-02.**

**Contexto.** Los efectos editoriales previos registraban una dirección con evidencia. Hacían falta observaciones explícitas anterior y posterior, reglas para magnitudes comparables y una clasificación reproducible por colectivo.

**Decisión.** Incorporar comparaciones opcionales al contrato v2 y evaluarlas en un motor puro compartido. Agregar por direcciones y conservar la incertidumbre material. Mantener el formato anterior para cortes archivados y los casos aún sin comparaciones estructuradas. Registrar iniciativa y ejecución como actos con evidencia propia. Tratar las salidas asistidas como borradores pendientes.

**Justificación.** La comparación permite reproducir las magnitudes sobre la misma base y ver efectos opuestos sin asignar pesos. Las fuentes y la justificación conservadas permiten revisar una valoración cualitativa y distinguir el papel de cada actor.

**Consecuencia.** El navegador estático y la terminal pueden reproducir el resultado sin servicios externos. La [metodología](ANALYSIS_METHOD.md) describe cómo ampliar el análisis y comprobar un borrador.

## ADR-013 · Inferencia editorial con cuota gratuita

**Aceptada el 2026-12-03.**

**Contexto.** Los borradores pueden acelerar el cribado. Su contenido requiere cotejo y su uso debe respetar el objetivo de coste recurrente de cero euros.

**Decisión.** Usar [Workers AI](WORKERS_AI.md) por REST desde Node tras comprobar las suscripciones de la cuenta. Cada intento reserva cuota en un registro persistente. La respuesta se valida contra el material, se guarda por contenido y queda pendiente de revisión editorial.

**Justificación.** La API directa permite limitar la salida sin desplegar un servicio nuevo. Un modelo con JSON Schema facilita separar citas, comparaciones y dudas. La reserva previa y el bloqueo por cuenta impiden que los reintentos o lotes solapados amplíen el gasto previsto en el mismo directorio.

**Consecuencia.** El catálogo puede consultarse durante fallos o falta de cuota. El cambio de proveedor requiere otro adaptador y revisar sus límites. La primera llamada autenticada queda sujeta a la autorización de [KI-003](KNOWN_ISSUES.md).

## ADR-014 · Adquisición en Git y publicación en una ejecución

**Aceptada el 2026-12-03.**

**Contexto.** Los procesos semanales deben reanudarse en un runner nuevo. Los commits enviados por `GITHUB_TOKEN` no disparan por sí mismos la publicación. El avance de adquisición y el de verificación jurídica tienen distinta evidencia.

**Decisión.** Alojar la referencia en GitHub y versionar un índice semanal y el inventario histórico depurado. Mantener el manifiesto jurídico asociado a la revisión editorial. Ejecutar validación, commit de adquisición y publicación en el mismo workflow, con permisos y trabajos específicos. Incorporar el SHA al artefacto y comprobarlo tras el despliegue.

**Justificación.** Git aporta un punto de reanudación auditable sin almacenar documentos brutos ni introducir una base de datos. El job de publicación recibe el artefacto ensayado aunque el commit lo envíe el propio workflow. El SHA permite comprobar qué revisión está disponible y recuperar otra revisada sin alterar el historial.

**Consecuencia.** La adquisición autónoma puede avanzar cuando una muestra parlamentaria queda pendiente. Una ficha jurídica sigue exigiendo su verificación. El [informe](../GITHUB_MIGRATION_REPORT.md) recoge el estado de la activación y la evidencia en la nube.

## ADR-015 · Identidad editorial y visualización del corte

**Aceptada el 2026-12-03.**

**Contexto.** Las fichas verificadas, las etapas parlamentarias y la cobertura parcial necesitan jerarquía, referencias y acceso desde móvil. Los datos del Observatorio permiten comparar frecuencias por publicación, etapas y efectos con evidencia.

**Decisión.** Aplicar el [sistema de diseño](DESIGN_SYSTEM.md) a diez vistas estáticas. Los gráficos son HTML y CSS, muestran recuentos y ofrecen una tabla equivalente. Las selecciones se guardan en la URL y las fechas y actos conservan su propio localizador oficial.

**Justificación.** La portada organiza la consulta alrededor de la cobertura verificable. Los gráficos y las tablas pueden seguirse hasta sus fichas. La proyección compartida permite reutilizar fuentes y criterios en el explorador, el comparador, la cronología y el Parlamento. Las dos fuentes locales mantienen la distribución estática sin llamadas de tipografía a terceros.

**Consecuencia.** El desglose político y las iniciativas en tramitación se muestran como pendientes cuando el corte no contiene evidencia suficiente. La navegación admite enlaces directos con filtros y adapta el orden de lectura y los controles a pantallas estrechas.

## ADR-016 · Consultas locales y procedencia por tipo de dato

**Aceptada el 2026-12-03.**

**Contexto.** Los usuarios deben poder compartir consultas, entender impactos por colectivo y comunicar errores desde un alojamiento estático. El estado parlamentario, el resultado de un voto y la vigencia legal tienen pruebas distintas.

**Decisión.** Los filtros y el asistente reutilizan la proyección validada y el motor de análisis. El radar conserva el expediente parlamentario en un inventario validado aparte. El historial sigue la secuencia de cortes inmutables. Las preferencias permanecen en el navegador y los avisos se preparan localmente para un buzón autorizado.

**Justificación.** La separación permite comprobar qué evidencia sostiene cada estado. El asistente puede responder con resultados reproducibles y mostrar incertidumbre sin invocar un proveedor externo. El borrador permite revisar el contenido antes de enviarlo desde el propio correo.

**Consecuencia.** La cobertura del radar y de los desgloses se amplía con evidencia oficial. La entrega de avisos queda sujeta al buzón y a una prueba real de recepción. Véase la [guía de funcionalidades](ADVANCED_FEATURES.md).

## ADR-017 · Separación de vigencia, evidencia e incertidumbre

**Aceptada el 2026-12-03.**

**Contexto.** Una ficha puede acreditar cambios de redacción con efectos pendientes. La fecha de un artículo tampoco basta para determinar la vigencia de una norma completa. Un resultado agregado requiere el objeto preciso de la votación.

**Decisión.** Conservar la vigencia registrada al proyectar hitos del cambio, mantener estados documentales e interpretativos independientes y mostrar la fase que acredita cada acta. Versionar las rectificaciones y conservar las referencias de recuento y afiliación por separado.

**Justificación.** La separación permite comprobar qué se conoce de la disposición, qué se ha evaluado y qué acto corresponde a cada institución o grupo. El historial conserva las correcciones y las vincula a su respaldo.

**Consecuencia.** Los cortes anteriores siguen siendo legibles. Las comparaciones y desgloses incompletos muestran su alcance. La [auditoría](NEUTRALITY_AUDIT.md) recoge los casos cotejados y los límites de la muestra.

## ADR-018 · Reanudación semanal y escritura aislada

**Aceptada el 2026-12-03.**

**Contexto.** Un runner nuevo debe recuperar el trabajo pendiente. La fecha de consulta del BOE y la de revisión jurídica describen hitos distintos. Las descargas externas y la inferencia requieren permisos distintos del guardado y del despliegue.

**Decisión.** Conservar los intervalos iniciales y registrar los reintentos y los estados de IA en archivos separados. Identificar las tareas de IA por las huellas de ambas redacciones y conservar solo sus referencias, estados y metadatos estructurados. Transferir el commit de datos validado al trabajo con permiso de escritura. Exigir avance rápido y verificar el SHA tras desplegar.

**Justificación.** La separación permite continuar tras fallos sin perder la última evidencia válida. El trabajo que consulta fuentes y compila opera con permiso de lectura. El trabajo que escribe valida el commit transferido y limita los cambios al registro semanal. Las conclusiones jurídicas conservan su propio proceso de publicación.

**Consecuencia.** `preview` permite ensayar en un repositorio privado con presupuesto autorizado. El sitio muestra frescura y pendientes. El [procedimiento](UPDATE_PIPELINE.md) y el [manual](OPERATIONS.md) detallan la activación y la recuperación.

## ADR-019 · Artefacto estático y URL canónica de Pages

**Aceptada el 2026-12-03.**

**Contexto.** Un sitio de proyecto de Pages se sirve bajo un prefijo. Las fichas y los filtros ya se comparten por fragmento. Los visitantes necesitan una salida accesible cuando la ruta HTTP no existe.

**Decisión.** Mantener los enlaces por fragmento y generar una página 404 estática. Emitir el sitemap y la URL canónica de la portada al compilar para el destino oficial. Deshabilitar la exposición automática de variables de Vite e inyectar solo el buzón editorial público validado. Verificar el inventario del artefacto antes de subirlo y comprobar su revisión por HTTPS tras desplegarlo.

**Justificación.** La navegación por fragmento conserva los enlaces y las recargas en un alojamiento de archivos sin reescrituras del servidor. Una página 404 independiente permite volver al sitio incluso con JavaScript desactivado. El inventario y la configuración explícita reducen las posibilidades de distribuir archivos o valores locales por error.

**Consecuencia.** Los buscadores tienen la portada como dirección canónica. La publicación y el estado de su comprobación están registrados en el [informe de migración](../GITHUB_MIGRATION_REPORT.md).

## ADR-020 · Recursos instalables y caducidad del catálogo

**Aceptada el 2026-12-03.**

**Contexto.** Los recursos de la aplicación cambian por compilación. Los datos normativos pueden actualizarse sin que cambie el código. Una descarga de varios archivos puede fallar después de obtener el manifiesto.

**Decisión.** Precargar los recursos esenciales mediante un Service Worker cuyo ámbito respeta la ruta de Pages. Mantener el catálogo fuera de la caché de recursos y consultarlo primero en red. Guardar una sola copia de sus archivos como transacción de IndexedDB tras validar todo el corte. Cuantificar su antigüedad y aplicar una caducidad de siete días desde la última sincronización correcta.

**Justificación.** Se puede usar la aplicación con el corte coherente guardado aun si una descarga nueva falla. Las fechas permiten distinguir la antigüedad de la revisión jurídica de la disponibilidad de su copia. Los recursos de una nueva versión pueden descargarse mientras se mantiene la navegación de la sesión anterior.

**Consecuencia.** La [guía de la PWA](PWA.md) delimita la consulta disponible sin conexión, los avisos y la comprobación de la instalación.

## ADR-021 · Reutilización por huella y publicación compacta

**Aceptada el 2026-12-03.**

**Contexto.** Los archivos del catálogo ya están separados por años y cortes. El navegador repetía todas las descargas y la portada evaluaba el código de las vistas secundarias.

**Decisión.** Mantener los JSON editoriales y compactar sus copias de distribución. Adjuntar las huellas SHA-256 de los fragmentos activos al manifiesto de distribución. Consultar el manifiesto por red y reutilizar las copias cuya huella coincida, incluso entre cortes. Separar el código de las vistas secundarias y precargarlo en el Service Worker para mantener su consulta sin red.

**Justificación.** La comprobación de huellas desacopla los cambios de contenido de los cambios de ruta. La validación jurídica e integridad referencial se mantienen para el catálogo reconstruido. El ahorro de descargas en las sesiones posteriores compensa los fragmentos de código adicionales en la primera instalación.

**Consecuencia.** El manifiesto de distribución añade metadatos de transporte. La [auditoría de recursos](RESOURCE_OPTIMIZATION.md) conserva las mediciones, los presupuestos y las comprobaciones pendientes en la nube.

## ADR-022 · Política de contenido en el artefacto estático

**Aceptada el 2026-12-03.**

**Decisión.** Declarar la política de contenido en los documentos HTML generados por Vite. Permitir en portada los recursos propios y en la página de error su bloque de estilo identificado por huella. Bloquear el envío directo de formularios, las referencias base y las conexiones desde la portada a servidores externos.

**Justificación.** La aplicación y la PWA cargan todos sus recursos del mismo origen y los avisos se preparan en el navegador. Las fuentes oficiales siguen accesibles por navegación. El alojamiento estático permite distribuir esta protección con cada revisión. Su alcance y la prueba sobre HTTPS se registran en la [auditoría](SOFTWARE_AUDIT.md).

## ADR-023 · Custodia de los borradores de IA

**Aceptada el 2026-12-03.**

**Contexto.** Los runners son efímeros y el repositorio de Pages se prevé público. El equipo editorial necesita recuperar el borrador exacto para cotejar sus citas antes de incorporar información al catálogo.

**Decisión.** Conservar en un artefacto de Actions cifrado con una clave pública editorial los borradores validados estructuralmente. Mantener las huellas y el estado de cada tarea en el registro semanal. Si el archivado falla, mantener la tarea en cola y preservar el corte jurídico.

**Justificación.** La custodia de la clave privada queda fuera del workflow. El artefacto tiene tamaño y caducidad acotados, y permite recuperar el borrador desde otro equipo autorizado sin volver a consumir inferencia. Las funciones criptográficas proceden de Node y la publicación estática sigue usando solo el catálogo validado.

**Consecuencia.** La activación de IA requiere una clave pública válida y una reserva diaria confirmada. La prueba alojada y el procedimiento de recuperación se registran en la [guía](WORKERS_AI.md#archivo-editorial-cifrado).

## Ampliación F11

El corte parlamentario usa un manifiesto propio para conservar la identidad y los cortes jurídicos ya publicados. La ruta de lectura se valida antes de renderizar y vuelve a cotejar la copia local. La automatización solo guarda material derivado e indicadores, con una lista cerrada de archivos autorizados para el traspaso.

## ADR-024 · Aplicación centrada en las votaciones del Congreso

**Aceptada el 2026-12-04 por instrucción del usuario.**

La portada y los enlaces directos usan la misma selección de votaciones del Congreso. La selección combina el inventario parlamentario y el catálogo jurídico. Cuando ambos comparten un identificador, la ficha usa el acta del inventario y conserva las normas vinculadas. Los enlaces históricos de normas e iniciativas abren la lista de votaciones relacionadas.

La ficha reúne el contexto legislativo y el recuento por grupo. Los cortes versionados, sus esquemas y la recopilación de fuentes siguen siendo la base del trabajo editorial. La instrucción se aplica a la interfaz y sus rutas. Los resultados de aceptación figuran en el [estado](HISTORY_PROJECT_STATUS_2026-12-08.md#votaciones-del-congreso).

## Identidad documental compartida de las votaciones (2026-12-05)

La ficha pública se agrupa por legislatura, fecha, sesión y número acreditados; los IDs editoriales previos se conservan como alias. No se usa similitud de títulos ni expediente como identidad. El registro consolida reintentos y la puerta de publicación bloquea recuentos incompatibles y posibles coincidencias sin número acreditado. Alternativa descartada: deduplicar solo en la interfaz por título, que perdería actos distintos y no protegería las actualizaciones. Véase [flujo de actualización](UPDATE_PIPELINE.md#identidad-de-votación-y-prevención-de-duplicados).

## Evidencia accesible y límites de explicación (2026-12-05)

Se muestra el texto original del registro y los localizadores del acto cuando el documento íntegro no es accesible. Los enlaces descubiertos en el expediente oficial se guardan por legislatura, sin generar PDF por sustitución de extensión. Los resúmenes parciales no se convierten en hechos jurídicos verificados por el mero hecho de localizar un boletín.

## Presentación de evidencia al ciudadano (2026-12-05)

Separar URL técnica almacenada de URL documental visible. La interfaz emplea una lista explícita de destinos oficiales identificables; las equivalencias preservan fecha/legislatura o norma/artículo. La ausencia de enlace legible no autoriza eliminar la evidencia original ni inventar documentos.

## Alcance automático y presupuesto (2026-12-05)

La adquisición automática solo consulta el Congreso y el BOE; se conservan los registros históricos del Senado sin invertir nuevas solicitudes. Se aumenta a 40/20 y se habilita preparación editorial diaria, sin eludir revisión ni límites de Workers Free. Un fallo del proceso editorial no debe bloquear la adquisición diaria.

## Consolidación funcional (auditoría fase 1)

Se elige umbral fijo de siete días entre celebración e incorporación, inclusivo, para evitar que cambiar el periodo cambie el tipo de un hecho. La deduplicación jurídica requiere identificador BOE inequívoco del instrumento publicado y coincidencia de hito y fecha; se mantienen registros separados si no consta identidad. Los tres cortes no son una transacción atómica y no se presume sincronía de sus fechas. El filtro documental utiliza el nivel del resumen ciudadano.

## Carga de contenido editorial en paralelo (2026-12-05)

Se carga el módulo de reconciliación de votaciones mediante importación dinámica, en paralelo a los tres cortes oficiales. Así el encabezado y la estructura inicial no esperan a analizar todos los textos editoriales. La vista de votaciones espera al módulo completo, no muestra como desconocidos resultados revisados por una carga incompleta. Si falla ofrece reintento explícito. No se aumenta el presupuesto de 115 kB gzip inicial ni se elimina contenido. La PWA sigue precacheando todos los módulos compilados.

## Alcance material del Observatorio (2026-12-05)

Se separa adquisición de publicación, con decisión por acto y motivo conservado. Se elige un criterio conservador: no basta mencionar un derecho o colectivo, ni tener resultado favorable, ni pertenecer a un expediente relevante; se precisa una decisión material. Las mociones y PNL se excluyen incluso si fueron aprobadas. Los procedimientos auxiliares de decretos quedan fuera de las fichas, sin borrar sus antecedentes. Los nuevos actos ambiguos esperan evidencia; el número público puede crecer más lentamente. Favoritos de actos retirados se preservan localmente y sus rutas explican el alcance. Ver APP-017 y shared/data/congress-scope.ts.

## Rendimiento 1–2: clasificación conservadora y caché documental compartida

Decisión adoptada y publicada con autorización expresa para PR 54 el 2026-12-06: [contrato y evidencias](PERFORMANCE_PHASES_1_2.md). No omitir controles de datos/código; caché opcional, fresca, acotada, de fuentes públicas; fechas y huellas originales preservadas. Alternativa descartada: reutilizar ciegamente CI o persistir catálogos recientes. Se mantiene la autorización manual de futuras correcciones del Auditor y no se amplían costes ni alcance.

## Matriz multidispositivo independiente (2026-12-07)

PR 64 adoptada y publicada con autorización expresa: Playwright en Chromium, Firefox y WebKit, 11 tamaños, dos temas, letra raíz 150/200 % y plegado simulado. Separar auditoría ampliada de la adquisición y del despliegue ordinario, sin añadir dependencias de servicio ni cuotas. Conservar CI habitual; usar la matriz para cambios de su batería y comprobaciones manuales de interfaz. No equiparar simulación a dispositivo físico. [Diagnóstico y evidencia](RESPONSIVE_AUDIT.md).
