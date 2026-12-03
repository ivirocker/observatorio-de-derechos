Actúa como arquitecto de software senior y especialista en GitHub, DevOps, automatización y despliegue de aplicaciones web.

Quiero trasladar completamente el proyecto Observatorio de Derechos a GitHub para eliminar cualquier dependencia de mi ordenador personal.

Analiza primero el estado real del proyecto, su arquitectura, archivos, configuración, AGENTS.md, documentación, skills y funcionalidades existentes.

Ejecuta todas las acciones necesarias para alcanzar los siguientes objetivos.

1. Centralización completa en GitHub

Crea o reutiliza el repositorio observatorio-de-derechos en mi cuenta de GitHub.

Almacena en él:

- Código fuente completo.
- Base de datos y registros históricos.
- Configuración de la aplicación.
- Dependencias y archivos de bloqueo de versiones.
- Prompts originales y posteriores.
- Skills del proyecto.
- AGENTS.md.
- Reglas de desarrollo.
- Memoria persistente.
- Documentación técnica.
- Decisiones arquitectónicas.
- Estado actual del proyecto.
- Tareas pendientes.
- Pruebas automatizadas.
- Scripts de mantenimiento.
- Configuración de automatizaciones.
- Historial de modificaciones.
- Manuales de usuario y administración.

No almacenes contraseñas, tokens, claves API ni credenciales. Utiliza GitHub Secrets para la información confidencial.

Comprueba que el repositorio contiene todo lo necesario para reconstruir, ejecutar, modificar y desplegar la aplicación desde cualquier ordenador o entorno compatible.

2. GitHub como fuente principal del proyecto

Establece GitHub como fuente única de referencia del proyecto.

La copia de mi ordenador debe convertirse únicamente en una copia de trabajo, no en un requisito para el funcionamiento de la aplicación.

Configura correctamente Git, las ramas, los commits y la sincronización remota.

Antes de realizar modificaciones, comprueba el estado del repositorio remoto para evitar conflictos o pérdidas de información.

No sobrescribas cambios existentes ni utilices operaciones destructivas sin autorización.

3. Alojamiento autónomo de la aplicación

Publica Observatorio de Derechos mediante GitHub Pages, siempre que sea compatible con la arquitectura existente.

Configura:

- Despliegue automático.
- Compilación en la nube.
- Acceso público mediante HTTPS.
- Compatibilidad con móviles y ordenadores.
- Rutas y recursos estáticos.
- Funcionamiento PWA, si está implementado.
- Actualización automática de versiones.
- Recuperación de versiones anteriores.

La aplicación debe permanecer accesible aunque mi ordenador esté apagado, desconectado de Internet o incluso deje de existir.

No utilices servidores locales, Tailscale, túneles, direcciones IP privadas ni procesos que dependan de mi equipo.

4. Actualización semanal completamente autónoma

Configura GitHub Actions para ejecutar automáticamente las actualizaciones semanales del Observatorio de Derechos.

El proceso deberá:

1. Consultar el BOE y las fuentes parlamentarias oficiales.
2. Detectar nuevas normas y modificaciones legislativas.
3. Recuperar y comparar las versiones correspondientes.
4. Analizar los posibles cambios en los derechos.
5. Utilizar una inteligencia artificial con modalidad gratuita, preferentemente Cloudflare Workers AI, previa comprobación de sus condiciones.
6. Validar los resultados mediante evidencias oficiales.
7. Actualizar los archivos de datos del repositorio.
8. Conservar el histórico de modificaciones.
9. Actualizar el tablón de novedades.
10. Ejecutar las pruebas necesarias.
11. Generar un commit automático cuando existan cambios válidos.
12. Compilar y desplegar la nueva versión de la aplicación.

Las actualizaciones ordinarias no deben depender de Codex, ChatGPT Plus, Visual Studio Code ni de mi ordenador.

Configura también la posibilidad de ejecutar manualmente una actualización desde GitHub.

Asegúrate de que los permisos y los mecanismos de activación de los workflows permiten completar todo el proceso, incluido el despliegue posterior a una actualización automática.

5. Seguridad y fiabilidad

Implementa mecanismos para:

- Evitar publicaciones con datos incorrectos.
- Detectar errores en las fuentes oficiales.
- Controlar las cuotas gratuitas de inteligencia artificial.
- Evitar costes inesperados.
- Impedir ejecuciones simultáneas incompatibles.
- Evitar bucles de automatización.
- Conservar la última versión válida ante cualquier fallo.
- Registrar errores y ejecuciones.
- Recuperar versiones anteriores.
- Notificar fallos mediante los mecanismos disponibles de GitHub.
- Identificar información pendiente de verificación.

La inteligencia artificial no podrá publicar conclusiones jurídicas sin evidencias suficientes.

No contrates servicios de pago ni habilites facturación automática.

El objetivo de coste recurrente es de 0 euros mensuales.

6. Memoria persistente y continuidad del desarrollo

Garantiza que cualquier agente autorizado pueda continuar el desarrollo desde GitHub sin acceder a mi ordenador ni a conversaciones anteriores.

Mantén actualizados:

- AGENTS.md
- README.md
- CHANGELOG.md
- docs/PROJECT_CONTEXT.md
- docs/PROJECT_RULES.md
- docs/REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/ROADMAP.md
- docs/PROJECT_STATUS.md
- docs/DECISIONS.md
- docs/SESSION_HANDOFF.md
- docs/SOURCES.md
- docs/KNOWN_ISSUES.md
- docs/COST_POLICY.md
- docs/SKILLS.md
- prompts/
- .agents/skills/
- .github/workflows/

Adapta esta estructura a la existente sin duplicar archivos innecesariamente.

Documenta las dependencias externas y los secretos necesarios, pero nunca sus valores.

7. Verificación de independencia del ordenador

Realiza una auditoría específica para detectar cualquier dependencia local, incluyendo:

- Rutas absolutas.
- Archivos fuera del repositorio.
- Bases de datos locales.
- Servidores locales.
- Variables de entorno no documentadas.
- Dependencias instaladas manualmente.
- Tareas programadas de Windows.
- Procesos en segundo plano.
- Credenciales locales.
- Recursos no versionados.

Corrige todas las dependencias que puedan impedir el funcionamiento autónomo.

Comprueba que una ejecución limpia de GitHub Actions puede descargar el repositorio, instalar las dependencias, ejecutar las pruebas, compilar y desplegar la aplicación sin utilizar mi ordenador.

Realiza una prueba completa del sistema de actualización automática en la nube.

8. Informe final

Genera un archivo denominado GITHUB_MIGRATION_REPORT.md que incluya:

- URL real del repositorio.
- URL pública de la aplicación.
- Estado de la migración.
- Estado del despliegue.
- Estado de las automatizaciones.
- Fecha de la última ejecución correcta.
- Resultado de las pruebas.
- Servicios externos utilizados.
- Límites gratuitos verificados.
- Coste recurrente previsto.
- Dependencias externas.
- Acciones manuales pendientes.
- Procedimiento de recuperación.
- Instrucciones para continuar el desarrollo desde otro ordenador.

INSTRUCCIONES DE EJECUCIÓN

No te limites a explicarme cómo hacerlo. Ejecuta directamente todas las acciones que permitan tus herramientas y permisos.

Trabaja de manera autónoma y conserva todas las funcionalidades existentes.

Solicita mi intervención únicamente cuando sea imprescindible autorizar GitHub, conectar un servicio externo, configurar una credencial, hacer público el repositorio o aprobar una operación irreversible.

No des por completada la migración hasta haber verificado realmente el funcionamiento en la nube.

Si alguna operación no puede realizarse, indica exactamente cuál es el bloqueo y proporciona los mínimos pasos necesarios para resolverlo.

El criterio final de éxito es que pueda apagar definitivamente mi ordenador y Observatorio de Derechos continúe funcionando, publicándose y actualizándose semanalmente sin depender de él ni de una suscripción a ChatGPT Plus.
