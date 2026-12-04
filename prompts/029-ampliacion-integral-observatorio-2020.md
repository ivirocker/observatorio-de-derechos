# AMPLIACIÓN INTEGRAL DEL OBSERVATORIO DE DERECHOS

## 1. Misión

Implementa de principio a fin una ampliación integral de la aplicación existente Observatorio de Derechos.

Repositorio oficial:
https://github.com/ivirocker/observatorio-de-derechos

Aplicación pública:
https://ivirocker.github.io/observatorio-de-derechos/

El objetivo es convertir la aplicación en un observatorio ciudadano completo, moderno, comprensible, neutral, automatizado y documentalmente verificable de los derechos de la ciudadanía española desde el 1 de enero de 2020 hasta la actualidad.

Incluye todas las votaciones parlamentarias relevantes relacionadas con derechos ciudadanos, tanto aprobadas como rechazadas, así como modificaciones, restricciones, derogaciones, prórrogas y propuestas no materializadas.

No crees una aplicación nueva. Amplía la existente aprovechando su arquitectura, componentes, conectores, datos, pruebas, documentación, skills y sistema de publicación.

No te limites a redactar un plan. Implementa los cambios, ejecuta las pruebas y verifica su funcionamiento.

## 2. Recuperación del contexto y reglas permanentes

Antes de modificar el código:

- Lee AGENTS.md.
- Lee README.md.
- Lee docs/PROJECT_CONTEXT.md.
- Lee docs/PROJECT_STATUS.md.
- Lee docs/PROJECT_RULES.md.
- Lee docs/ARCHITECTURE.md.
- Lee docs/DATA_SPEC.md.
- Lee docs/HISTORICAL_BACKFILL.md.
- Lee docs/UPDATE_PIPELINE.md.
- Lee docs/WORKERS_AI.md.
- Lee docs/ANALYSIS_METHOD.md.
- Lee docs/NEUTRALITY_AUDIT.md.
- Lee docs/KNOWN_ISSUES.md.
- Lee docs/SESSION_HANDOFF.md.
- Comprueba el estado real de GitHub, los workflows y el manifiesto publicado.

Conserva las reglas existentes de arquitectura, seguridad, coste, neutralidad, persistencia y calidad.

Mantén React, TypeScript estricto, Vite, GitHub Pages, GitHub Actions y la PWA existente.

No introduzcas dependencias, servidores, bases de datos externas ni servicios de pago innecesarios.

## 3. Skills que debes utilizar

Utiliza las skills existentes de `.agents/skills/` según la tarea:

- legal-data-validator: datos, fuentes y validación jurídica.
- frontend-design: rediseño visual de fichas y vistas.
- web-design-guidelines: usabilidad y accesibilidad.
- vercel-react-best-practices: rendimiento de React.
- playwright-cli: pruebas visuales y funcionales.
- security-best-practices: seguridad.
- resource-optimizer: consumo eficiente de recursos.
- gh-fix-ci: resolución de errores de integración continua.
- cierre-de-fase: documentación, persistencia y verificación final.

No cargues todas las skills simultáneamente. Utiliza únicamente las necesarias para cada fase.

## 4. Ampliación del alcance histórico

Establece como fecha inicial el 1 de enero de 2020 y como fecha final dinámica el último día disponible de fuentes oficiales.

Incluye todas las legislaturas españolas que tengan actividad dentro de ese intervalo.

El ámbito principal de esta ampliación será estatal, Congreso y Senado, conservando los datos europeos y autonómicos ya incorporados.

No limites la reconstrucción a medidas de un Gobierno concreto ni a un partido político.

Recupera:

- Proyectos de ley.
- Proposiciones de ley.
- Leyes orgánicas.
- Leyes ordinarias.
- Reformas constitucionales.
- Reales decretos-leyes.
- Convalidaciones.
- Derogaciones.
- Enmiendas relevantes.
- Enmiendas a la totalidad.
- Vetos.
- Proposiciones no de ley.
- Mociones.
- Prórrogas de medidas temporales.
- Iniciativas rechazadas.
- Iniciativas caducadas, retiradas o pendientes de tramitación.
- Votaciones parciales con efecto sustantivo sobre derechos.

Distingue claramente entre iniciativas vinculantes, iniciativas no vinculantes y votaciones exclusivamente procedimentales.

No descartes una iniciativa por el partido que la presenta, por haber sido rechazada o por carecer de publicación posterior en el BOE.

Registra las exclusiones y sus motivos.

## 5. Categorías de derechos

Amplía el catálogo a las siguientes 16 categorías, manteniendo compatibilidad con los registros anteriores:

1. Laborales: salarios, jornada, despidos, contratación, vacaciones, permisos y prevención de riesgos.
2. Autónomos: cotización, cuotas, incapacidad, prestaciones, cese de actividad y protección social.
3. Familiares: conciliación, nacimiento, cuidados, permisos y protección familiar.
4. Pensiones: jubilación, revalorización, acceso y prestaciones contributivas y no contributivas.
5. Sociales: ingreso mínimo vital, dependencia, ayudas y protección frente a la exclusión.
6. Vivienda: alquiler, hipotecas, desahucios, acceso y vivienda pública.
7. Sanitarios: asistencia sanitaria, salud pública y derechos de los pacientes.
8. Educativos: acceso, becas, inclusión y derechos educativos.
9. Consumidores: suministros, servicios, garantías, contratos, banca y comisiones.
10. Igualdad: discriminación, discapacidad, igualdad salarial y accesibilidad.
11. Civiles: libertades públicas, privacidad, expresión, reunión y manifestación.
12. Colectivos: sindicatos, negociación colectiva, representación y huelga.
13. Fiscales y económicos: beneficios fiscales, deducciones, ayudas y obligaciones económicas.
14. Infancia: protección, bienestar, prestaciones y derechos de los menores.
15. Digitales: datos personales, privacidad, accesibilidad y desconexión digital.
16. Medioambientales: salud ambiental, información y protección frente a riesgos ambientales.

Permite que una misma medida pertenezca a varias categorías y subcategorías.

Crea una taxonomía centralizada, documentada y reutilizable.

## 6. Colectivos afectados

Amplía los colectivos y filtros para incluir, como mínimo:

- Ciudadanía general.
- Trabajadores por cuenta ajena.
- Trabajadores autónomos.
- Empleados públicos.
- Trabajadores temporales.
- Trabajadores indefinidos.
- Trabajadores a tiempo parcial.
- Empleados del hogar.
- Personas desempleadas.
- Pensionistas.
- Familias.
- Familias monoparentales.
- Familias numerosas.
- Padres y madres.
- Menores.
- Jóvenes.
- Estudiantes.
- Personas mayores.
- Personas con discapacidad.
- Personas dependientes.
- Cuidadores.
- Inquilinos.
- Propietarios.
- Consumidores.
- Personas en situación de vulnerabilidad.
- Pequeñas empresas cuando la medida repercuta en derechos, obligaciones o protección de las personas.

Permite múltiples colectivos por medida.

No generalices un efecto a toda la población si solo afecta a un colectivo concreto.

## 7. Nuevo modelo de datos

Revisa y amplía:

- shared/model/dataset.ts
- shared/model/catalog.ts
- shared/model/comparison.ts
- shared/model/radar.ts
- shared/model/weekly.ts
- shared/validation/
- shared/data/
- src/data/catalog.ts
- src/data/views.ts

El modelo actual vincula los cambios de derechos con normas jurídicas. Introduce una entidad parlamentaria independiente que permita almacenar propuestas rechazadas aunque nunca exista una ley publicada.

Establece relaciones entre:

- Derechos.
- Iniciativas.
- Expedientes.
- Votaciones.
- Normas.
- Artículos.
- Versiones legislativas.
- Colectivos.
- Partidos.
- Grupos parlamentarios.
- Diputados y senadores cuando exista información oficial reutilizable.
- Fuentes.
- Evaluaciones de impacto.
- Cronologías.

Cada iniciativa deberá incluir:

- Identificador estable.
- Título oficial.
- Título ciudadano simplificado.
- Resumen comprensible.
- Descripción detallada.
- Categorías y subcategorías.
- Colectivos afectados.
- Cámara.
- Legislatura.
- Expediente oficial.
- Tipo de iniciativa.
- Fecha de presentación.
- Proponente.
- Grupo o grupos proponentes, cuando proceda.
- Estado de tramitación.
- Resultado final.
- Votaciones relacionadas.
- Normas y artículos afectados, si existen.
- Situación jurídica anterior.
- Cambio propuesto.
- Situación jurídica resultante.
- Consecuencias por colectivo.
- Fecha de aprobación, cuando exista.
- Fecha de publicación en el BOE, cuando exista.
- Fecha de entrada en vigor, cuando exista.
- Fecha de caducidad o derogación, cuando exista.
- Vigencia actual.
- Ámbito territorial.
- Fuentes oficiales.
- Estado de verificación.
- Incertidumbres.
- Fecha de última revisión.
- Historial de modificaciones y correcciones.

Cada votación deberá contener:

- Identificador oficial.
- Cámara.
- Legislatura.
- Sesión.
- Fecha.
- Número de votación.
- Expediente relacionado.
- Objeto exacto sometido a votación.
- Fase legislativa.
- Resultado oficial.
- Votos emitidos.
- Votos a favor.
- Votos en contra.
- Abstenciones.
- Otros votos cuando proceda.
- Votos no emitidos cuando puedan acreditarse.
- Desglose por grupo parlamentario.
- Desglose por partido cuando pueda determinarse documentalmente.
- Voto individual cuando esté disponible y su reutilización sea admisible.
- Enlace oficial.
- Fecha de recuperación.
- Huella de integridad del documento.

Utiliza valores nulos y estados explícitos para datos desconocidos.

No confundas ausencia de datos con cero votos.

No atribuyas a un partido los votos de un grupo mixto sin evidencia de la afiliación histórica correspondiente.

Aplica una migración versionada desde el esquema actual si resulta necesaria. Conserva los cortes históricos, las URL existentes y los identificadores originales.

## 8. Clasificación jurídica del impacto

Amplía el motor existente de shared/analysis/ sin sustituir sus mecanismos de verificación.

Distingue tres dimensiones independientes:

A. Resultado parlamentario:

- Aprobado.
- Rechazado.
- Pendiente.
- Retirado.
- Caducado.
- Derogado.
- Otro resultado documentado.

B. Efecto jurídico material:

- Ampliación de derechos.
- Reducción de derechos.
- Mantenimiento de derechos.
- Impacto mixto.
- Impacto indeterminado.
- Sin efecto jurídico directo.

C. Resultado de la propuesta:

- Ampliación propuesta y aprobada.
- Ampliación propuesta y rechazada.
- Restricción propuesta y aprobada.
- Restricción propuesta y rechazada.
- Modificación mixta.
- Propuesta pendiente.
- Iniciativa no vinculante.

Evalúa los efectos por colectivo, artículo, condición de acceso y periodo de vigencia.

Diferencia entre una propuesta aprobada en una fase parlamentaria y una medida realmente vigente.

Una ampliación rechazada no debe clasificarse como pérdida de un derecho ya existente.

Una restricción rechazada no debe clasificarse como creación de un derecho nuevo.

Una caducidad de una medida temporal debe diferenciarse de su derogación expresa.

No utilices puntuaciones políticas, rankings de partidos ni índices arbitrarios de calidad democrática.

Cada conclusión debe justificarse con evidencia normativa y una comparación verificable.

## 9. Reconstrucción histórica integral

Reutiliza y amplía:

- automation/history/
- automation/sources/boe.ts
- automation/sources/congress.ts
- automation/sources/senate.ts
- automation/legislation/
- data/history/

La reconstrucción deberá funcionar en dos direcciones.

Primera dirección: desde el BOE hacia las Cortes.

- Identificar normas relacionadas con derechos.
- Recuperar el texto original.
- Recuperar las versiones anterior y posterior.
- Localizar artículos afectados.
- Localizar expedientes parlamentarios relacionados.
- Recuperar las votaciones.

Segunda dirección: desde las Cortes hacia el BOE.

- Inventariar iniciativas y votaciones disponibles desde 2020.
- Clasificar su relevancia para los derechos.
- Recuperar aprobaciones y rechazos.
- Localizar publicaciones normativas cuando existan.
- Conservar las propuestas que no llegaron a convertirse en ley.

Utiliza exclusivamente fuentes primarias para acreditar hechos:

- BOE: https://www.boe.es/
- API de datos abiertos del BOE: https://www.boe.es/datosabiertos/api/api.php
- Congreso: https://www.congreso.es/
- Datos abiertos del Congreso.
- Senado: https://www.senado.es/
- Boletines oficiales parlamentarios.
- Diarios de sesiones.
- Documentos oficiales de tramitación.

Descubre las URL reales y los formatos a partir de sus catálogos oficiales.

No inventes endpoints, expedientes, votaciones ni resultados.

Recupera el inventario histórico existente y evita descargar otra vez los 2.528 días ya resueltos salvo comprobación justificada.

Procesa las referencias candidatas existentes mediante lotes reanudables.

Añade un inventario parlamentario independiente del inventario BOE.

No utilices exclusivamente búsquedas por palabras del título: combina metadatos, texto normativo, expedientes, artículos modificados y clasificación documental.

Conserva los puntos de control, resultados y errores necesarios para continuar el proceso desde otro ordenador o desde GitHub Actions.

Distingue adquisición, cribado, análisis, verificación y publicación.

No declares completado el histórico mientras existan fuentes, sesiones, iniciativas o periodos pendientes.

## 10. Casos prioritarios de reconstrucción

Utiliza estos casos como comprobaciones iniciales del importador y del modelo. No los consideres una lista exhaustiva ni copies resultados numéricos sin contrastarlos.

2020:

- Despido por faltas de asistencia.
- Ingreso mínimo vital.
- Protección del empleo y los autónomos durante la pandemia.
- Teletrabajo.
- Prórrogas de protección laboral.

2021:

- Eutanasia.
- Protección de la infancia.
- Trabajadores de plataformas digitales.
- Protección de autónomos.
- Poder adquisitivo de las pensiones.
- Consolidación del ingreso mínimo vital.

2022:

- Reforma laboral.
- Cotización de autónomos por ingresos reales.
- Protección por desempleo de empleados del hogar.
- Igualdad de trato y no discriminación.
- Libertad sexual.

2023:

- Derecho a la vivienda.
- Reforma de las pensiones.
- Permisos por hospitalización familiar.
- Permisos por fuerza mayor.
- Permiso parental.
- Derechos de personas trans y LGTBI.
- Derechos sexuales y reproductivos.
- Propuestas laborales rechazadas.

2024:

- Reforma rechazada del subsidio por desempleo.
- Reforma posterior aprobada del subsidio.
- Reforma constitucional sobre discapacidad.

2025:

- Decreto de pensiones y protección social rechazado.
- Decreto posterior aprobado.
- Incapacidad permanente y extinción del contrato.
- Permisos por nacimiento y cuidado.
- Proyecto de reducción de jornada a 37,5 horas rechazado.
- Servicios de atención al cliente.

2026 y años posteriores:

- Pensiones.
- Vivienda.
- Protección social.
- Dependencia.
- Protección laboral.
- Transparencia de condiciones de trabajo.
- Igualdad retributiva.
- Cualquier otra medida relevante localizada en fuentes oficiales.

Comprueba las fechas, el alcance exacto, el resultado y la vigencia de cada caso antes de publicarlo.

## 11. Rediseño completo de las fichas

Modifica especialmente:

- src/components/ChangeCard.tsx
- src/pages/DetailPage.tsx
- src/components/BeforeAfter.tsx
- src/components/VoteBreakdown.tsx
- src/components/ImpactAssessment.tsx
- src/components/DataBars.tsx
- src/design-system/styles.css

Utiliza la skill frontend-design.

Conserva la identidad visual existente, pero mejora radicalmente la jerarquía, legibilidad y comprensión ciudadana.

### Ficha resumida del catálogo

Cada tarjeta deberá mostrar:

- Categoría.
- Título comprensible.
- Fecha relevante identificada.
- Resumen de un máximo aproximado de 40 palabras.
- Colectivos afectados.
- Resultado parlamentario.
- Efecto jurídico.
- Vigencia cuando proceda.
- Estado de verificación.
- Acceso a la ficha completa.

Las tarjetas deben ser compactas, visuales, adaptables a móvil y fáciles de explorar.

### Ficha completa

Orden obligatorio de presentación:

1. Encabezado con título comprensible, categoría, fecha, resultado y situación jurídica.
2. Resumen ciudadano: qué se proponía o qué ha cambiado.
3. Comparación visual de tres estados: antes, propuesta y situación resultante.
4. Explicación directa: ¿qué significa para mí?
5. Colectivos afectados y consecuencias específicas.
6. Condiciones, requisitos, excepciones y límites.
7. Resultado de las votaciones mediante gráficos y cifras.
8. Tabla de grupos parlamentarios y partidos.
9. Desglose individual desplegable cuando esté acreditado y sea reutilizable.
10. Cronología legislativa.
11. Normas, artículos y referencias oficiales.
12. Fecha de entrada en vigor y vigencia actual.
13. Estado de verificación e incertidumbres.
14. Historial de correcciones.
15. Compartir, seguir, comparar, exportar y comunicar errores.

Prioriza la información útil para el ciudadano y deja los detalles técnicos en secciones desplegables.

Cuando una votación se refiera a una enmienda de devolución, veto o derogación, muestra exactamente qué significa votar a favor o en contra.

No utilices colores que sugieran que un voto afirmativo es siempre favorable a los derechos.

Usa colores semánticos para los estados jurídicos y una paleta neutral para los votos.

Nunca presentes información ficticia como contenido real.

## 12. Ejemplo obligatorio de ficha rechazada

Utiliza como caso de aceptación el proyecto de reducción de jornada a 37,5 horas de 2025.

La ficha deberá mostrar, una vez acreditados los datos:

Título: Reducción de la jornada laboral a 37,5 horas.

Estado: Proyecto rechazado.

Situación anterior: jornada máxima ordinaria semanal de 40 horas en promedio anual.

Propuesta: reducción a 37,5 horas sin reducción salarial.

Situación resultante: no se incorporó la reducción prevista en este proyecto.

Impacto: ampliación propuesta no aprobada.

Votación: devolución del proyecto, diferenciando el significado de cada sentido del voto.

Colectivos afectados: trabajadores por cuenta ajena comprendidos en el ámbito de la propuesta.

Añade desglose de votos, proponentes, expediente, cronología y fuentes oficiales.

No asignes una fecha de publicación BOE o entrada en vigor a una propuesta que nunca se convirtió en ley.

## 13. Explorador y buscador avanzado

Amplía src/pages/CatalogPage.tsx y sus componentes.

Implementa filtros combinables por:

- Texto libre.
- Fecha inicial y final.
- Año.
- Categoría.
- Subcategoría.
- Colectivo.
- Partido político.
- Grupo parlamentario.
- Proponente.
- Sentido del voto.
- Cámara.
- Legislatura.
- Tipo de iniciativa.
- Resultado parlamentario.
- Impacto jurídico.
- Vigencia.
- Estado de verificación.
- Disponibilidad de fuentes.

Incluye accesos rápidos para:

- Derechos aprobados.
- Propuestas rechazadas.
- Derechos vigentes.
- Medidas derogadas.
- Propuestas pendientes.
- Ampliaciones.
- Restricciones.
- Autónomos.
- Trabajadores por cuenta ajena.

Conserva los filtros en la URL para poder compartir búsquedas.

Implementa paginación o carga progresiva, recuento real de resultados y limpieza sencilla de filtros.

Normaliza las búsquedas para admitir tildes, plurales y términos habituales.

## 14. Actividad parlamentaria y votaciones

Amplía src/pages/ParliamentPage.tsx.

Actualmente esta vista obtiene principalmente las votaciones vinculadas a fichas publicadas. Debe pasar a consultar el inventario parlamentario independiente, incluyendo propuestas rechazadas.

Cada votación deberá tener una ficha propia y una URL compartible.

Muestra:

- Resultado oficial.
- Objeto exacto.
- Fecha.
- Cámara.
- Legislatura.
- Expediente.
- Proponente.
- Desglose global.
- Desglose por grupo.
- Desglose por partido acreditado.
- Desglose individual disponible.
- Fuentes.
- Iniciativas relacionadas.
- Consecuencias jurídicas.

Permite consultar el historial de votaciones de cada partido, grupo y representante cuando la información esté disponible y pueda reutilizarse.

No realices rankings, recomendaciones electorales ni valoraciones globales de los partidos.

Presenta recuentos objetivos, denominadores, periodos y cobertura.

## 15. Comparador de derechos

Amplía src/pages/ComparePage.tsx.

Debe permitir:

- Comparar normativa anterior y posterior.
- Comparar una propuesta con la normativa vigente.
- Consultar el efecto real de una votación.
- Comparar dos versiones históricas de un mismo derecho.
- Comparar requisitos de acceso.
- Comparar importes, porcentajes, días, horas, plazos y coberturas.
- Diferenciar efectos por colectivo.

Calcula diferencias numéricas únicamente cuando los datos y unidades sean comparables.

Cada comparación debe mostrar fuente, artículo, fechas, ámbito y condiciones.

Las propuestas no aprobadas deben diferenciarse de las normas vigentes.

## 16. Cronología histórica

Amplía src/pages/TimelinePage.tsx.

Crea dos niveles:

- Cronología general desde 2020.
- Cronología individual de cada derecho.

Incluye presentación, tramitación, votación, aprobación, publicación, entrada en vigor, modificación, prórroga, suspensión y derogación.

Permite filtrar por fechas, categoría, colectivo y resultado.

Relaciona las sucesivas versiones de un mismo derecho, aunque procedan de normas diferentes.

## 17. Página principal y panorama

Amplía src/pages/HomePage.tsx y src/pages/DashboardPage.tsx.

La portada debe permitir comprender inmediatamente qué es la aplicación y cómo consultar los derechos.

Incluye:

- Buscador principal.
- Accesos a las 16 categorías.
- Acceso directo a derechos laborales y autónomos.
- Últimos cambios verificados.
- Últimas propuestas rechazadas.
- Próximas entradas en vigor documentadas.
- Votaciones recientes.
- Gráficos históricos.
- Fecha de última actualización.
- Estado de cobertura.

En el panorama, muestra recuentos objetivos de iniciativas, votaciones, medidas vigentes, derogaciones, propuestas rechazadas y efectos jurídicos por categoría y periodo.

Diferencia recuentos de iniciativas, votaciones, normas y derechos para evitar duplicidades.

## 18. Tablón de noticias y radar

Amplía:

- src/pages/NewsPage.tsx
- src/pages/RadarPage.tsx
- src/components/WeeklyNews.tsx

Cada noticia deberá distinguir:

- Nueva iniciativa.
- Debate o votación.
- Aprobación.
- Rechazo.
- Publicación en el BOE.
- Entrada en vigor.
- Derogación.
- Modificación.
- Prórroga.
- Corrección.

Vincula cada noticia con su ficha y fuente oficial.

No conviertas titulares periodísticos en hechos jurídicos sin verificación.

Mantén la fecha real del acontecimiento separada de la fecha en que el sistema lo detectó.

El radar mostrará propuestas pendientes y su estado documentado, sin realizar predicciones políticas.

## 19. IA gratuita y automatización autónoma

Reutiliza la infraestructura existente:

- automation/ai/
- automation/weekly/
- automation/history/
- .github/workflows/deploy-pages.yml

Utiliza Cloudflare Workers AI exclusivamente dentro del plan gratuito y respetando los controles existentes de suscripción, cuota, presupuesto, seguridad y archivo editorial.

No utilices Codex para las actualizaciones periódicas una vez implementado el sistema.

La IA se encargará de:

- Ayudar a clasificar iniciativas.
- Detectar posibles derechos afectados.
- Generar borradores de explicaciones comprensibles.
- Extraer posibles cambios por colectivo.
- Preparar comparaciones preliminares.
- Señalar incertidumbres.
- Preparar resúmenes para novedades.

La IA no podrá inventar votos, fechas, referencias, artículos, enlaces ni resultados.

Los votos y datos oficiales deberán obtenerse mediante código determinista y fuentes primarias.

Los borradores de IA no deben confundirse con hechos verificados.

Conserva el sistema de validación y revisión editorial existente. Publica automáticamente únicamente aquello que cumpla las puertas de validación autorizadas. Deja las conclusiones ambiguas en revisión.

Utiliza los secretos de GitHub existentes:

- CLOUDFLARE_ACCOUNT_ID
- CLOUDFLARE_API_TOKEN

Comprueba su disponibilidad sin mostrar sus valores.

Respeta las variables de activación y la clave editorial existentes.

Si faltan credenciales o permisos, completa toda la implementación posible sin autenticación, documenta el bloqueo y no simules una conexión exitosa.

No habilites planes de pago.

## 20. Procesamiento histórico automático

El volumen histórico puede superar la cuota gratuita disponible en un día.

Implementa una cola persistente y reanudable de reconstrucción histórica que:

- Priorice los casos con mayor facilidad de verificación documental.
- Procese lotes limitados.
- Evite reprocesamientos mediante identificadores y huellas.
- Respete las cuotas de fuentes y Workers AI.
- Conserve el progreso en GitHub mediante datos derivados permitidos.
- Continúe en ejecuciones posteriores.
- Priorice novedades recientes sin abandonar el histórico pendiente.
- Registre errores recuperables.
- Pause el uso de IA antes de alcanzar los límites establecidos.
- No permita ampliaciones automáticas de facturación.

Añade una operación manual de backfill al sistema de Actions, o un workflow equivalente que reutilice el bloqueo de publicación existente.

Establece un calendario de reconstrucción histórica compatible con los recursos gratuitos y conserva la actualización semanal del lunes a las 07:23, Europe/Madrid.

Cuando finalice la reconstrucción histórica, la operación ordinaria continuará semanalmente.

Todo el sistema deberá funcionar con el ordenador del usuario apagado.

## 21. Indicadores públicos de cobertura

Crea una vista de transparencia histórica que muestre:

- Periodo cubierto.
- Días del BOE adquiridos.
- Días sin edición acreditados.
- Sesiones parlamentarias localizadas.
- Sesiones procesadas.
- Votaciones inventariadas.
- Votaciones clasificadas.
- Votaciones verificadas.
- Iniciativas pendientes.
- Normas candidatas.
- Normas revisadas.
- Fichas publicadas.
- Errores de adquisición.
- Casos pendientes de revisión.
- Último intento de actualización.
- Última actualización correcta.

Permite desglosar por año, cámara, categoría y fuente.

No muestres porcentajes de cobertura sin un denominador acreditado.

Diferencia cobertura de adquisición documental y cobertura de análisis jurídico.

No presentes una cobertura parcial como completa.

## 22. Exportación, seguimiento y compartición

Implementa exportación de resultados filtrados en CSV y JSON.

Permite exportar una ficha individual en formato imprimible y compatible con guardar como PDF desde el navegador.

Incluye fuentes, fechas, versión del catálogo, filtros y estado de verificación.

Conserva y amplía las funciones existentes de seguimiento, preferencias y aviso de errores.

Permite compartir mediante URL directa:

- Fichas.
- Votaciones.
- Iniciativas.
- Comparaciones.
- Búsquedas filtradas.

No añadas registros de usuario ni servicios externos innecesarios.

## 23. Diseño y accesibilidad

Mantén la identidad editorial actual del Observatorio.

Diseña una interfaz de apariencia profesional, moderna y periodística, no una plantilla administrativa genérica.

Características obligatorias:

- Diseño responsive mobile-first.
- Tipografía legible.
- Jerarquía visual clara.
- Iconografía coherente.
- Tarjetas informativas.
- Gráficos comprensibles.
- Tablas adaptadas al móvil.
- Secciones desplegables.
- Modo claro y oscuro.
- Navegación por teclado.
- Foco visible.
- Contraste WCAG 2.2 AA.
- Alternativas textuales para gráficos.
- Botones táctiles accesibles.
- Estados de carga, error y ausencia de datos.
- Sin desplazamiento horizontal general.

Usa lenguaje sencillo y explica los términos jurídicos especializados.

No satures la portada ni las fichas con información secundaria.

Verifica visualmente las páginas con Playwright a 320, 360, 390, 800 y 1440 píxeles.

## 24. Rendimiento y PWA

La ampliación histórica no debe obligar al navegador a descargar toda la base de datos en cada visita.

Aprovecha y mejora la fragmentación por años del catálogo existente.

Introduce índices de búsqueda compactos y fragmentación adicional por entidad cuando resulte necesaria.

Aplica:

- Carga bajo demanda.
- Paginación.
- Caché versionada.
- Descarga selectiva.
- Deduplicación.
- Validación de integridad.
- Reutilización de recursos.
- Compresión de datos cuando sea compatible.

Conserva el funcionamiento instalable de la PWA.

Permite consultar sin conexión las fichas y datos previamente descargados.

Indica qué información está disponible offline y la fecha de esa copia.

No almacenes automáticamente todo el histórico en el dispositivo.

Conserva enlaces profundos, navegación directa, recuperación ante fallos y política de caducidad.

## 25. Seguridad y neutralidad

Mantén todas las protecciones existentes.

No expongas credenciales en:

- Código frontend.
- JSON públicos.
- Logs.
- Commits.
- Capturas.
- Documentación.
- Artefactos publicados.

Trata los documentos recuperados y las respuestas de IA como datos no confiables.

Valida esquemas, enlaces, tamaños, integridad y referencias.

Respeta las condiciones de reutilización de cada fuente, especialmente para descargas parlamentarias nominales y documentos originales.

No publiques datos personales innecesarios.

Aplica idénticos criterios de clasificación a todas las iniciativas, independientemente de su proponente.

Diferencia hechos oficiales, explicaciones jurídicas, interpretaciones y posibles efectos económicos o sociales.

## 26. Pruebas obligatorias

Conserva todas las pruebas existentes y añade pruebas específicas.

Ejecuta:

- npm ci
- npm run lint
- npm run typecheck
- npm run validate:data
- npm test
- npm run build
- npm run build:pages
- npm run test:e2e
- Validador de memoria existente.
- Validación de workflows.
- Auditoría de accesibilidad y seguridad.

Prueba específicamente:

- Migración de datos anteriores.
- Compatibilidad de enlaces existentes.
- Iniciativa aprobada.
- Iniciativa rechazada sin BOE.
- Real decreto-ley derogado.
- Propuesta no vinculante.
- Propuesta pendiente.
- Impacto mixto.
- Ampliación rechazada.
- Restricción rechazada.
- Medida temporal caducada.
- Votaciones de devolución.
- Desglose por grupos y partidos.
- Datos nominales incompletos.
- Coherencia de recuentos.
- Filtrado combinado.
- Comparador de tres estados.
- Exportación CSV y JSON.
- Cronología.
- Reanudación histórica.
- Detección de duplicados.
- Caída de fuentes oficiales.
- Límite de cuota de IA.
- Ausencia de credenciales.
- Conservación del último corte válido.
- Actualización semanal.
- Publicación en GitHub Pages.
- PWA online y offline.

Utiliza fixtures sintéticos exclusivamente en pruebas y nunca en el catálogo público.

## 27. Criterios de aceptación

La implementación del software solo podrá considerarse terminada cuando:

- La aplicación admita las 16 categorías.
- Los autónomos tengan presencia y filtros propios.
- Las propuestas rechazadas puedan existir independientemente de normas publicadas.
- Las nuevas fichas funcionen en todos los estados.
- Los datos anteriores se conserven.
- Las votaciones sean consultables y filtrables.
- El comparador distinga antes, propuesta y resultado.
- Las fuentes sean trazables.
- El proceso histórico pueda reanudarse desde GitHub.
- La automatización funcione sin depender del ordenador del usuario.
- La cobertura incompleta se muestre públicamente.
- No existan regresiones funcionales.
- Se hayan ejecutado las pruebas de aceptación.
- Se haya verificado la publicación real.

Diferencia el cierre de la implementación del software del cierre de la reconstrucción histórica.

Si la reconstrucción sigue pendiente por volumen, cuota o acceso a fuentes, deja funcionando el mecanismo autónomo, persistente y verificable que permita completarla progresivamente.

No declares completado ningún proceso cuya ejecución real no puedas acreditar.

## 28. Persistencia y documentación

Guarda este encargo como:

prompts/029-ampliacion-integral-observatorio-2020.md

Actualiza el índice de prompts y la memoria persistente.

Actualiza:

- AGENTS.md cuando corresponda.
- README.md.
- CHANGELOG.md.
- docs/PROJECT_CONTEXT.md.
- docs/PROJECT_STATUS.md.
- docs/ROADMAP.md.
- docs/REQUIREMENTS.md.
- docs/DATA_SPEC.md.
- docs/ARCHITECTURE.md.
- docs/HISTORICAL_BACKFILL.md.
- docs/ANALYSIS_METHOD.md.
- docs/DESIGN_SYSTEM.md.
- docs/UPDATE_PIPELINE.md.
- docs/OPERATIONS.md.
- docs/NEUTRALITY_AUDIT.md.
- docs/USER_GUIDE.md.
- docs/KNOWN_ISSUES.md.
- docs/SESSION_HANDOFF.md.

Registra las decisiones técnicas, los comandos reproducibles, los resultados y las limitaciones reales.

Toda la información necesaria para reanudar el proyecto debe permanecer en GitHub.

## 29. Orden de ejecución

Trabaja en fases consecutivas:

F11.1: auditoría del estado actual y ampliación del alcance.

F11.2: modelo de datos, migración y clasificación jurídica.

F11.3: importador histórico parlamentario y ampliación de conectores.

F11.4: rediseño de fichas y componentes visuales.

F11.5: buscador, Parlamento, comparador y cronología.

F11.6: portada, panorama, novedades, exportación y transparencia.

F11.7: automatización histórica y actualización semanal autónoma.

F11.8: rendimiento, seguridad, accesibilidad y PWA.

F11.9: pruebas integrales, correcciones y documentación.

F11.10: publicación y verificación de la aplicación pública.

Cierra y guarda cada fase mediante commits descriptivos.

Utiliza una rama de trabajo y una pull request con comprobaciones antes de integrar los cambios en main.

No sobrescribas trabajo previo ni elimines datos válidos.

Si se interrumpe una sesión de Codex, el siguiente agente debe poder continuar desde el último punto acreditado sin repetir las fases anteriores.

## 30. Entrega final

Entrega un informe que incluya:

- Cambios implementados.
- Archivos modificados.
- Funcionalidades añadidas.
- Capturas de las nuevas fichas.
- Pruebas ejecutadas y resultados.
- Número real de iniciativas y votaciones recuperadas.
- Número real de fichas verificadas.
- Cobertura histórica por año y fuente.
- Estado de la reconstrucción pendiente.
- Estado de Workers AI.
- Estado de GitHub Actions.
- Estado de la PWA.
- Coste y consumo observados.
- Errores o limitaciones pendientes.
- Commit o pull request final.
- URL pública comprobada.

Actúa con autonomía dentro de los permisos existentes.

Resuelve los problemas técnicos sin pedirme decisiones innecesarias.

Solicita intervención únicamente cuando exista un bloqueo real de autenticación, permisos, seguridad, condiciones de reutilización o coste que no puedas resolver legítimamente.

Empieza ahora desde el estado real del repositorio e implementa la ampliación completa, conservando todos los avances existentes.