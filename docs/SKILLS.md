# Skills del proyecto

## Instalación y activación

Las skills están instaladas y versionadas en `.agents/skills/`. Abre la raíz del repositorio en Codex para que descubra ese catálogo. El campo `description` de cada skill orienta la selección automática. También puedes mencionar `$nombre-de-la-skill` en la tarea pertinente. En un cliente que carezca de descubrimiento, abre su `SKILL.md` desde este índice.

El catálogo se conserva en cada clon o copia autorizada de la revisión que lo incorpora. Las tareas semanales de producción usan los scripts del repositorio directamente y se ejecutan sin un agente.

Activa una skill cuando la tarea cumpla el criterio de su fila. Lee las referencias internas que necesite el caso. Las funciones de creación visual, revisión de interfaz, pruebas de navegador y revisión de seguridad tienen criterios distintos. La instalación contiene instrucciones y recursos. Las herramientas de ejecución se resuelven cuando una tarea concreta las requiere y conforme a las [reglas de autorización](PROJECT_RULES.md).

## Skills de terceros

Procedencia y licencias verificadas el 2026-12-01. Los enlaces fijan la revisión instalada y la columna de mantenimiento indica la fecha del último cambio en la carpeta consultada o de la versión elegida. Conserva la licencia y los avisos incluidos al actualizar.

| Skill instalada | Procedencia, licencia y mantenimiento | Finalidad y activación | Requisitos al usarla |
| --- | --- | --- | --- |
| [`frontend-design`](../.agents/skills/frontend-design/SKILL.md) | [Anthropic · `44490cc`](https://github.com/anthropics/claude-plugins-official/tree/44490cccaf6d9f82fdeec9416fbf7c9bd72575dc/plugins/frontend-design/skills/frontend-design), Apache-2.0. Carpeta actualizada el 2026-09-01. | Crear o rediseñar una interfaz. Define una identidad propia a partir de la audiencia, el contenido y el propósito, con decisiones deliberadas de tipografía, paleta y composición. | Encargo visual y alcance aprobado. Las instrucciones funcionan sin herramientas adicionales. |
| [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md) | [Vercel Engineering · `5a37a63`](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices), MIT declarado en la skill y en el catálogo. Carpeta actualizada el 2026-04-14. | Implementar, revisar u optimizar código React o Next.js. Cubre carga de datos, tamaño de paquetes y renderizado. | Código del framework correspondiente. Las reglas se leen localmente. |
| [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md) | [Vercel · `5a37a63`](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines), MIT declarado en el catálogo. Carpeta actualizada el 2026-11-09. [Guía MIT incluida · `434b7f9`](https://github.com/vercel-labs/web-interface-guidelines/tree/434b7f91364665f2f733b310ec54809bf8f37937). | Auditar archivos de interfaz por accesibilidad, interacción y experiencia de uso. | Archivos de interfaz. La referencia incluida se puede consultar sin red. |
| [`playwright-cli`](../.agents/skills/playwright-cli/SKILL.md) | [Microsoft Playwright · `v1.65.2`, `be480cb`](https://github.com/microsoft/playwright/tree/be480cb5adbb37990e8c7042025ae2dedfdc330a/packages/playwright-core/src/tools/skills/playwright-cli), Apache-2.0. Versión publicada el 2026-12-01. | Probar o depurar flujos y comportamiento en un navegador real. | Entorno de prueba autorizado, navegador y CLI de Playwright compatible. La [documentación de Microsoft](https://playwright.dev/agent-cli/installation) indica Node.js 20 o posterior. Reutiliza el Playwright del proyecto cuando esté disponible. |
| [`security-best-practices`](../.agents/skills/security-best-practices/SKILL.md) | [Catálogo de OpenAI · `49f948f`](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-best-practices), Apache-2.0. Carpeta actualizada el 2026-02-02. | Revisar prácticas defensivas cuando se solicite una revisión de seguridad o un diseño seguro por defecto para un stack compatible. | Código o diseño de Python, JavaScript/TypeScript o Go. Referencias locales por framework. |
| [`security-threat-model`](../.agents/skills/security-threat-model/SKILL.md) | [Catálogo de OpenAI · `49f948f`](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-threat-model), Apache-2.0. Carpeta actualizada el 2026-02-02. | Elaborar un modelo defensivo de amenazas cuando se solicite. Identifica activos, límites de confianza y mitigaciones basadas en evidencia. | Código o arquitectura con alcance conocido. Plantilla local. |
| [`gh-fix-ci`](../.agents/skills/gh-fix-ci/SKILL.md) | [Catálogo de OpenAI · `49f948f`](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-fix-ci), Apache-2.0. Carpeta actualizada el 2026-02-02. | Diagnosticar y preparar una corrección cuando se solicite resolver comprobaciones fallidas de GitHub Actions en una PR. | Destino autorizado, PR con comprobaciones y acceso de lectura a sus logs. El asistente local usa `gh` y Python 3. |

Las copias de Anthropic, Microsoft, React y `gh-fix-ci` incluyen una nota de adaptación al proyecto. Playwright da prioridad al CLI local y sigue los permisos del cliente. `gh-fix-ci` aplica el acceso mínimo necesario para leer comprobaciones. En React se conservan las reglas individuales para evitar una segunda copia compilada. El catálogo de Vercel declara MIT en su README y carece de un archivo de licencia separado para React. La copia conserva la atribución publicada y adjunta los términos MIT.

Para actualizar una skill de terceros, usa el instalador oficial de Codex con el repositorio, la revisión y la ruta indicados, y descarga primero a un directorio de trabajo mediante su opción `--dest`. Revisa cambios, licencias, referencias y requisitos antes de sustituir archivos. Conserva las adaptaciones del proyecto y registra el nuevo commit de origen aquí.

## Skills propias

Son procedimientos del Observatorio de Derechos. Se distribuyen con la memoria del proyecto y están sujetos a sus reglas.

| Skill instalada | Procedencia | Finalidad y activación | Requisitos al usarla |
| --- | --- | --- | --- |
| [`legal-data-validator`](../.agents/skills/legal-data-validator/SKILL.md) | [Encargo 002](../prompts/002-skills-del-proyecto.md). | Verificar BOE, vigencia normativa, afirmaciones jurídicas y votaciones cuando la tarea necesite evidencias oficiales. | Acceso a las fuentes primarias y fecha de referencia. Se puede aplicar con un navegador. |
| [`resource-optimizer`](../.agents/skills/resource-optimizer/SKILL.md) | [Encargo 002](../prompts/002-skills-del-proyecto.md). | Tomar decisiones concretas sobre consumo de contexto, compilaciones, pruebas, dependencias, cuotas, costes o llamadas a IA. | Estado del proyecto y, cuando corresponda, datos de uso y condiciones oficiales del plan. |
| [`cierre-de-fase`](../.agents/skills/cierre-de-fase/SKILL.md) | [Encargo 001](../prompts/001-memoria-persistente.md). | Actualizar la memoria al cerrar un hito o preparar su relevo. | Copia Git y comprobación local documentada en el [README](../README.md). |

| [`auditor-del-congreso`](../.agents/skills/auditor-del-congreso/SKILL.md) | [Encargo 032](../prompts/032-auditor-del-congreso.md). | Segunda auditoría diaria bajo demanda de nuevas fichas, modificaciones y pendientes; corregir y probar autónomamente; integrar y publicar solo con autorización expresa separada según [encargo 034](../prompts/034-publicacion-manual-auditor.md). | Acceso a GitHub, fuentes primarias y navegador/CI; [registro incremental](DAILY_AUDIT_STATE.json). |
