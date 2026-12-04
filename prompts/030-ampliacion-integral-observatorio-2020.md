# AMPLIACIÓN INTEGRAL DEL OBSERVATORIO DE DERECHOS

> Registro de requisitos del encargo recibido el 4 de diciembre de 2026. Resumen estructurado, no transcripción literal. Se utiliza el número 030 porque el 029 ya está ocupado por la configuración asistida de Cloudflare. El original íntegro debe archivarse al recuperar el encargo de la conversación.

## 1. Misión

Ampliar de principio a fin la aplicación existente, sin crear otra, desde 2020-01-01 hasta la última fecha oficial disponible. Incluir todas las votaciones relevantes, aprobadas y rechazadas, modificaciones, restricciones, derogaciones, prórrogas y propuestas no materializadas. Implementar, probar y verificar, no limitarse a planificar. Repositorio oficial https://github.com/ivirocker/observatorio-de-derechos y aplicación https://ivirocker.github.io/observatorio-de-derechos/.

## 2. Contexto y reglas permanentes

Leer AGENTS.md, README.md, docs/PROJECT_CONTEXT.md, PROJECT_STATUS.md, PROJECT_RULES.md, ARCHITECTURE.md, DATA_SPEC.md, HISTORICAL_BACKFILL.md, UPDATE_PIPELINE.md, WORKERS_AI.md, ANALYSIS_METHOD.md, NEUTRALITY_AUDIT.md, KNOWN_ISSUES.md, SESSION_HANDOFF.md. Comprobar GitHub, workflows y manifiesto publicado. Conservar React, TypeScript estricto, Vite, Pages, Actions, PWA, seguridad, coste, neutralidad y persistencia. No introducir dependencias o servicios externos y de pago innecesarios.

## 3. Skills

Cargar según cada fase: legal-data-validator, frontend-design, web-design-guidelines, vercel-react-best-practices, playwright-cli, security-best-practices, resource-optimizer, gh-fix-ci y cierre-de-fase. No cargarlas simultáneamente.

## 4. Alcance histórico

Todas las legislaturas con actividad desde 2020. Ámbito estatal Congreso y Senado, conservar datos europeos y autonómicos. Proyectos y proposiciones de ley, leyes orgánicas y ordinarias, reformas constitucionales, reales decretos-leyes, convalidaciones, derogaciones, enmiendas sustantivas y a la totalidad, vetos, proposiciones no de ley, mociones, prórrogas, iniciativas rechazadas, caducadas, retiradas y pendientes, votaciones parciales sustantivas. Distinguir vinculantes, no vinculantes y procedimentales. Registrar exclusiones y motivos, sin exclusión por partido, rechazo o ausencia de BOE.

## 5. Taxonomía

16 categorías centralizadas, documentadas, múltiples por medida y compatibles con datos anteriores:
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
14. Infancia: protección, bienestar, prestaciones y derechos de menores.
15. Digitales: datos personales, privacidad, accesibilidad y desconexión digital.
16. Medioambientales: salud ambiental, información y protección frente a riesgos ambientales.

## 6. Colectivos

Ciudadanía general; trabajadores por cuenta ajena, autónomos, empleados públicos, temporales, indefinidos, a tiempo parcial, empleados del hogar, desempleados; pensionistas; familias, monoparentales, numerosas, padres y madres; menores, jóvenes, estudiantes, mayores; personas con discapacidad o dependencia, cuidadores, inquilinos, propietarios, consumidores, personas vulnerables y pequeñas empresas cuando afecte a derechos de las personas. Múltiples colectivos sin generalizar.

## 7. Modelo

Ampliar shared/model/dataset.ts, catalog.ts, comparison.ts, radar.ts, weekly.ts, shared/validation/, shared/data/, src/data/catalog.ts y views.ts. Entidad parlamentaria independiente de normas. Relacionar derechos, iniciativas, expedientes, votaciones, normas, artículos, versiones, colectivos, partidos, grupos, representantes cuando sea admisible, fuentes, impactos y cronologías.
Iniciativa: ID, títulos oficial y ciudadano, resumen y descripción, categorías/subcategorías/colectivos, cámara, legislatura, expediente, tipo, presentación, proponente y grupos, estado y resultado, votos, normas y artículos, antes/propuesta/resultado, consecuencias por colectivo, aprobación, publicación, entrada en vigor, caducidad/derogación, vigencia, ámbito, fuentes, verificación, incertidumbre, revisión y correcciones.
Votación: ID oficial, cámara, legislatura, sesión, fecha, número, expediente, objeto exacto, fase, resultado, emitidos, a favor, en contra, abstenciones, otros, no emitidos cuando acreditados, grupo y partido con evidencia histórica, voto individual solo admisible, fuente, recuperación y huella. Nulos explícitos, no confundir cero y desconocido. Migración versionada si procede; preservar IDs, URLs y cortes.

## 8. Impacto

Dimensiones independientes: resultado parlamentario (aprobado, rechazado, pendiente, retirado, caducado, derogado u otro documentado); efecto jurídico material (ampliación, reducción, mantenimiento, mixto, indeterminado o sin efecto directo); resultado de propuesta (ampliación aprobada/rechazada, restricción aprobada/rechazada, mixta, pendiente o no vinculante). Evaluación por colectivo, artículo, condición y periodo. Aprobación de fase no equivale a vigencia. Ampliación rechazada no es pérdida de un derecho vigente; restricción rechazada no crea derecho nuevo; caducidad no es derogación expresa. No rankings ni puntuaciones políticas. Comparación y evidencia.

## 9. Reconstrucción

Reutilizar automation/history/, sources/boe.ts, congress.ts, senate.ts, legislation/, data/history/. Dos direcciones: BOE a Cortes (original, versiones, artículos, expedientes y votos) y Cortes a BOE (inventario, relevancia, aprobaciones/rechazos, norma si existe). Fuentes primarias: BOE, API oficial, Congreso y datos abiertos, Senado, boletines y diarios parlamentarios. Descubrir endpoints reales; no inventar resultados. Reutilizar 2.528 días ya resueltos salvo comprobación justificada. Lotes reanudables de candidatos e inventario parlamentario independiente. Combinar metadatos, texto, expedientes, artículos y clasificación; no solo títulos. Checkpoints, errores, adquisición/cribado/análisis/verificación/publicación separados. No declarar completo con pendientes.

## 10. Casos prioritarios

2020: despido por faltas, IMV, protección laboral/autónomos pandemia, teletrabajo, prórrogas. 2021: eutanasia, infancia, plataformas digitales, autónomos, poder adquisitivo pensiones, consolidación IMV. 2022: reforma laboral, cotización autónomos ingresos reales, desempleo hogar, igualdad de trato, libertad sexual. 2023: vivienda, pensiones, permisos hospitalización, fuerza mayor y parental, derechos trans/LGTBI, sexuales/reproductivos, propuestas laborales rechazadas. 2024: subsidio desempleo rechazado y posterior aprobado, reforma constitucional discapacidad. 2025: decreto pensiones/protección rechazado y posterior aprobado, incapacidad permanente/extinción, permisos nacimiento/cuidado, jornada 37,5 rechazada, atención al cliente. 2026 y posteriores: pensiones, vivienda, protección social, dependencia, laboral, transparencia de condiciones, igualdad retributiva y demás medidas relevantes. Contrastar fechas, resultado, ámbito y vigencia. Lista no exhaustiva.

## 11. Fichas

ChangeCard, DetailPage, BeforeAfter, VoteBreakdown, ImpactAssessment, DataBars y styles.css. Identidad editorial, tarjetas compactas con categoría, título, fecha, resumen de ~40 palabras, colectivos, resultado, efecto, vigencia, verificación y acceso. Ficha en orden: encabezado; resumen; antes/propuesta/resultado; qué significa para mí; colectivos; condiciones/excepciones; gráficos y cifras de votos; tabla grupos/partidos; nominal desplegable cuando admisible; cronología; normas/artículos/fuentes; vigencia; verificación; correcciones; compartir/seguir/comparar/exportar/comunicar errores. Paleta neutral para votos y semántica para estados jurídicos. Explicar el sentido de votos de devolución, veto o derogación. No contenido ficticio.

## 12. Aceptación: jornada 37,5 horas

Proyecto rechazado en 2025; antes 40 horas semanales en promedio anual, propuesta 37,5 sin reducción salarial, resultado no incorporado por este proyecto; ampliación propuesta no aprobada. Votación de devolución, explicar cada sentido. Trabajadores por cuenta ajena en ámbito de propuesta. Desglose, proponentes, expediente, cronología y fuentes oficiales. No fecha BOE ni entrada en vigor para proyecto no promulgado.

## 13. Explorador

CatalogPage: filtros combinables texto, fechas, año, categoría/subcategoría, colectivo, partido, grupo, proponente, sentido de voto, cámara, legislatura, tipo, resultado, impacto, vigencia, verificación y fuentes. Accesos rápidos aprobados, rechazados, vigentes, derogados, pendientes, ampliaciones, restricciones, autónomos y cuenta ajena. URL, paginación/carga progresiva, recuento real, limpieza y búsqueda tolerante a tildes/plurales/términos habituales.

## 14. Parlamento

ParliamentPage debe consultar inventario independiente además de conservar votos existentes sin duplicados. URL por votación, resultado, objeto, fecha, cámara, legislatura, expediente, proponente, totales, grupos, partido acreditado, nominal cuando disponible/admisible, fuentes, iniciativas y efectos. Historial por grupo/partido/representante cuando proceda; recuentos objetivos, denominadores, periodos y cobertura; sin rankings ni recomendaciones electorales.

## 15. Comparador

ComparePage: antes y después, propuesta versus vigente, efecto real de voto, dos versiones históricas, requisitos, importes/porcentajes/días/horas/plazos/coberturas, efectos por colectivo. Diferencias solo con unidades comparables; fuente/artículo/fechas/ámbito/condiciones. Separar propuestas no aprobadas.

## 16. Cronología

TimelinePage: general desde 2020 e individual por derecho; presentación, tramitación, votación, aprobación, publicación, entrada en vigor, modificación, prórroga, suspensión y derogación. Filtros fechas, categoría, colectivo, resultado. Relacionar versiones entre normas.

## 17. Portada y panorama

HomePage y DashboardPage: propósito, buscador, 16 categorías, accesos laborales/autónomos, cambios verificados, rechazos, próximas vigencias acreditadas, votos, gráficos, fecha y cobertura. Recuentos por tipo, categoría y periodo sin duplicar iniciativas/votos/normas/derechos.

## 18. Novedades y radar

NewsPage, RadarPage, WeeklyNews: distinguir nueva iniciativa, debate/votación, aprobación, rechazo, BOE, vigencia, derogación, modificación, prórroga, corrección; vincular ficha y fuente; evento separado de detección; no titular periodístico como hecho. Radar de pendientes documentados sin predicción.

## 19. IA gratuita

Reutilizar automation/ai/, weekly/, history/ y deploy-pages.yml. Cloudflare Workers AI solo plan gratuito y controles vigentes de cuota, suscripción, seguridad, presupuesto y archivo editorial. Codex no actualiza periódicamente. IA clasifica, detecta, prepara explicaciones/comparaciones/resúmenes y señala incertidumbre, no inventa datos; votos y hechos oficiales deterministas. Publicación solo con puertas existentes; ambiguos a revisión. Comprobar disponibilidad de CLOUDFLARE_ACCOUNT_ID y CLOUDFLARE_API_TOKEN sin valores; respetar activación y clave editorial. No simular autenticación ni habilitar pagos.

## 20. Cola histórica

Persistente, reanudable, lotes limitados, prioridad de verificables y novedades sin abandonar históricos, deduplicación por ID/huella, cuotas y errores recuperables, datos derivados permitidos en Git, detener IA antes de límites, sin ampliación de facturación. Operación manual de backfill en Actions con bloqueo vigente. Calendario gratuito; mantener lunes 07:23 Europe/Madrid. Ordenador apagado.

## 21. Transparencia

Vista con periodo, días BOE adquiridos y sin edición acreditados, sesiones localizadas/procesadas, votos inventariados/clasificados/verificados, iniciativas pendientes, normas candidatas/revisadas, fichas, errores, revisión pendiente, último intento y éxito. Desglose por año/cámara/categoría/fuente; porcentajes solo con denominador; adquisición distinta de análisis.

## 22. Exportación, seguimiento y compartición

CSV y JSON de filtros; ficha imprimible/guardar PDF; fuentes, fechas, versión, filtros y verificación. Mantener seguimiento, preferencias y errores. URLs de fichas, votos, iniciativas, comparaciones y búsquedas. Sin cuentas ni servicios innecesarios.

## 23. Diseño y accesibilidad

Identidad editorial profesional periodística, mobile-first, jerarquía, tipografía, iconos, tarjetas, gráficos comprensibles, tablas móvil, desplegables, claro/oscuro, teclado, foco, contraste WCAG 2.2 AA, alternativas textuales, táctil, estados carga/error/vacío, sin scroll horizontal general. Lenguaje sencillo, no saturación. Playwright a 320/360/390/800/1440 px.

## 24. Rendimiento y PWA

Fragmentar por años y entidades, índices compactos, carga bajo demanda/paginación/caché versionada/descarga selectiva/deduplicación/integridad/compresión compatible. Mantener instalable y offline para datos previos con fecha y disponibilidad, no descargar todo el histórico. Enlaces profundos, navegación directa, recuperación y caducidad.

## 25. Seguridad y neutralidad

Sin credenciales frontend, JSON, logs, commits, capturas, documentación ni artefactos. Documentos e IA no confiables, validar esquemas/enlaces/tamaños/integridad/referencias. Condiciones de reutilización y datos nominales. Criterios idénticos por proponente; hechos, explicación jurídica, interpretación y efectos sociales/económicos separados.

## 26. Pruebas

Conservar existentes. Ejecutar npm ci, npm run lint, npm run typecheck, npm run validate:data, npm test, npm run build, npm run build:pages, npm run test:e2e, memoria, workflows, accesibilidad y seguridad. Probar migración/enlaces, aprobada, rechazada sin BOE, RDL derogado, no vinculante, pendiente, mixto, ampliación y restricción rechazadas, temporal caducada, devolución, grupos/partidos, nominal incompleto, recuentos, filtros, tres estados, CSV/JSON, cronología, reanudación, duplicados, caída de fuentes, cuota, credenciales ausentes, último corte válido, semana, Pages y PWA online/offline. Fixtures sintéticos solo pruebas.

## 27. Aceptación

16 categorías y filtros autónomos; iniciativas rechazadas independientes; fichas todos estados; datos anteriores; votos consultables/filtrables; tres estados; fuentes; backfill reanudable en GitHub; autonomía; cobertura incompleta pública; sin regresiones; pruebas y publicación real comprobadas. Separar software terminado de histórico terminado; si histórico pendiente, mecanismo autónomo funcional y verificable. No declarar lo no acreditado.

## 28. Persistencia

Guardar encargo (original solicitado 029-ampliacion-integral-observatorio-2020.md, número ocupado: 030 reservado). Actualizar índice y memoria, AGENTS.md si procede, README, CHANGELOG, PROJECT_CONTEXT, PROJECT_STATUS, ROADMAP, REQUIREMENTS, DATA_SPEC, ARCHITECTURE, HISTORICAL_BACKFILL, ANALYSIS_METHOD, DESIGN_SYSTEM, UPDATE_PIPELINE, OPERATIONS, NEUTRALITY_AUDIT, USER_GUIDE, KNOWN_ISSUES, SESSION_HANDOFF. Decisiones, comandos, resultados y límites reproducibles en GitHub.

## 29. Fases

F11.1 auditoría; F11.2 modelo, migración, clasificación; F11.3 importador y conectores; F11.4 fichas; F11.5 buscador/Parlamento/comparador/cronología; F11.6 portada/panorama/novedades/exportación/transparencia; F11.7 automatización; F11.8 rendimiento/seguridad/accesibilidad/PWA; F11.9 pruebas/correcciones/docs; F11.10 publicación y verificación. Commits por fase, rama y PR con comprobaciones antes de main, conservar trabajo y reanudar sin repetición.

## 30. Entrega

Cambios, archivos, funcionalidades, capturas, pruebas y resultados, recuentos reales de iniciativas/votos/fichas, cobertura por año/fuente, pendientes histórico, Workers AI, Actions, PWA, coste observado, errores, commit/PR y URL pública comprobada. Autonomía dentro de permisos, solicitar intervención solo por bloqueos reales de autenticación, permisos, seguridad, reutilización o coste. Empezar desde el estado real y preservar avances.
