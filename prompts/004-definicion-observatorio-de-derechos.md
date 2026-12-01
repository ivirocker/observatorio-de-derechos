Actúa como arquitecto de software, desarrollador full stack senior, diseñador UX/UI, especialista en automatización, analista de datos públicos y responsable de calidad.

Desarrolla desde cero una aplicación web completamente funcional denominada Observatorio de Derechos.

Lee primero AGENTS.md, las reglas, las skills disponibles y la memoria persistente del repositorio.

## OBJETIVO

Crear una plataforma pública, gratuita, independiente y accesible que permita a cualquier ciudadano conocer cómo han evolucionado sus derechos en España mediante el análisis de legislación y actividad parlamentaria.

La aplicación debe cubrir el periodo comprendido entre el 1 de enero de 2020 y la actualidad, ampliándose automáticamente en el futuro.

Debe permitir conocer qué derechos se han ganado, perdido, ampliado, restringido o modificado y qué decisiones políticas y legislativas están relacionadas con esos cambios.

## REQUISITOS GENERALES

- Ámbito territorial inicial: España.
- Acceso público.
- Sin registro obligatorio.
- Sin publicidad.
- Sin suscripciones.
- Adaptada a ordenadores, móviles y tabletas.
- Idioma español.
- Diseño profesional.
- Modo claro y oscuro.
- Accesibilidad.
- Objetivo de coste recurrente: 0 euros mensuales.

## TECNOLOGÍAS

- React.
- TypeScript estricto.
- Vite.
- GitHub.
- GitHub Pages.
- GitHub Actions.
- Datos JSON estructurados y versionados.
- Cloudflare Workers AI, sujeto a disponibilidad y límites gratuitos.
- Vitest.
- Playwright.
- PWA como fase adicional.

Evita servidores permanentes y bases de datos de pago cuando no sean necesarios.

## FUENTES DE INFORMACIÓN

Utiliza prioritariamente fuentes oficiales:

- Boletín Oficial del Estado.
- Congreso de los Diputados.
- Documentación legislativa oficial.
- Registros oficiales de votaciones.
- Textos consolidados y versiones históricas de las normas cuando estén disponibles.

Podrán incorporarse otras fuentes institucionales cuando estén justificadas.

Cada afirmación relevante debe estar vinculada a evidencias verificables.

## DERECHOS ANALIZADOS

Incluye inicialmente:

- Derechos laborales.
- Derechos familiares.
- Derechos sociales.
- Derechos colectivos.
- Derechos económicos relacionados con la protección social.
- Igualdad y no discriminación.
- Conciliación laboral y familiar.
- Permisos laborales.
- Prestaciones y protección social.
- Pensiones.
- Vivienda, cuando exista una modificación normativa relevante.
- Otros derechos ciudadanos relacionados con el alcance del proyecto.

## INFORMACIÓN DE CADA CAMBIO

Cada registro deberá incluir, cuando exista información verificable:

- Identificador estable.
- Título.
- Descripción comprensible.
- Categoría.
- Norma jurídica.
- Referencia oficial.
- Artículos afectados.
- Fecha de aprobación.
- Fecha de publicación.
- Fecha de entrada en vigor.
- Estado de vigencia.
- Organismo responsable.
- Gobierno correspondiente.
- Grupos parlamentarios implicados.
- Votos a favor.
- Votos en contra.
- Abstenciones.
- Situación anterior.
- Situación posterior.
- Colectivos afectados.
- Impacto sobre los derechos.
- Evidencias.
- Nivel de verificación.
- Fecha de última revisión.

## CLASIFICACIÓN

Clasifica los cambios mediante criterios documentados:

- Ganancia de derechos.
- Pérdida de derechos.
- Cambio mixto.
- Pendiente de evaluación.

Diferencia entre cambios objetivos cuantificables e interpretaciones jurídicas.

No atribuyas automáticamente un mérito o perjuicio a un partido político sin evidencias.

No confundas propuestas, anuncios, proyectos legislativos y leyes vigentes.

## FUNCIONALIDADES

Implementa:

- Dashboard general.
- Indicadores y estadísticas.
- Evolución histórica.
- Buscador avanzado.
- Filtros por categorías, fechas, colectivos y partidos.
- Filtros por ganancias, pérdidas y cambios mixtos.
- Fichas detalladas de cambios normativos.
- Comparador antes y después.
- Cronología interactiva.
- Gráficos comprensibles.
- Tablón de novedades semanales.
- Radar parlamentario.
- Consulta de votaciones.
- Sección de metodología.
- Indicadores de cobertura y fiabilidad.
- Historial de actualizaciones.
- Sistema público de comunicación de errores.
- Asistente informativo ¿Cómo me afecta esta ley?
- Seguimiento temático sin necesidad de registro.

## DISEÑO

Crea una identidad visual propia, moderna, editorial e institucional.

Evita el aspecto de plantilla genérica generada por inteligencia artificial.

Prioriza legibilidad, jerarquía visual, facilidad de navegación, transparencia y accesibilidad.

## AUTOMATIZACIÓN

Codex será responsable de construir, probar y entregar toda la aplicación.

Una vez terminada, las actualizaciones ordinarias deberán realizarse semanalmente mediante GitHub Actions y una inteligencia artificial con modalidad gratuita, inicialmente Cloudflare Workers AI.

Las actualizaciones no deberán depender de Codex ni de ChatGPT Plus.

El sistema debe:

- Consultar fuentes oficiales.
- Detectar cambios.
- Comparar versiones.
- Extraer información relevante.
- Analizar impactos.
- Verificar evidencias.
- Actualizar registros.
- Conservar el histórico.
- Registrar errores.
- Publicar automáticamente únicamente los datos que superen las validaciones.
- Marcar como pendientes los casos ambiguos.

Si falla la IA o se agota su cuota gratuita, conserva los datos anteriores y registra los elementos pendientes.

Nunca generes información ficticia para completar registros.

## PUBLICACIÓN

Prepara el despliegue en GitHub Pages.

Solicita autorización antes de conectar cuentas externas, configurar credenciales o publicar la aplicación.

## CALIDAD

Implementa pruebas unitarias, de integración y de navegación.

Comprueba accesibilidad, seguridad, rendimiento, enlaces, filtros, consistencia de datos y funcionamiento móvil.

Documenta todas las limitaciones reales.

No consideres finalizada la aplicación mientras existan funcionalidades esenciales simuladas o incompletas.

## MEMORIA PERSISTENTE

Conserva requisitos, prompts, decisiones, arquitectura, documentación, skills y estado del proyecto en GitHub.

Actualiza estos archivos después de cada fase.

En esta primera ejecución, convierte todos estos requisitos en especificaciones verificables y un plan de implementación.

No intentes desarrollar todo el proyecto en una única ejecución. Prepara la hoja de ruta para los siguientes prompts y realiza un commit.