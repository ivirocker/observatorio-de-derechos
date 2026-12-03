# Observatorio de Derechos

Proyecto de seguimiento de derechos en España con legislación y actividad parlamentaria documentadas. Abre [AGENTS.md](AGENTS.md) para recuperar el contexto y consulta el [informe de migración](GITHUB_MIGRATION_REPORT.md) para ver el estado de GitHub y del sitio.

## Ejecutar la aplicación en Windows

Abre el repositorio en Visual Studio Code y ejecuta estos comandos desde su terminal PowerShell con Node.js 24 LTS y npm. La aplicación muestra el corte vigente, las fichas documentadas y sus indicadores de cobertura. Consulta el [estado](docs/PROJECT_STATUS.md) para conocer el alcance.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre la URL local que imprime Vite. Con otro shell puedes usar `npm` en lugar de `npm.cmd`.

| Comando npm | Acción |
| --- | --- |
| `run lint`, `run typecheck`, `run validate:data` | Revisan reglas de código, TypeScript estricto y el contrato, linaje e inventario de datos por separado. |
| `run validate` | Ejecuta esas tres comprobaciones. |
| `test` | Ejecuta pruebas unitarias y de integración con Vitest. |
| `test:e2e:prepared` | Reutiliza `dist/` para pruebas Playwright durante el desarrollo. Tras editar código o datos, recompila antes de usarlo. |
| `run e2e:install` y `run test:e2e` | Instala el Chromium de prueba una vez. Después valida y compila para Pages, inicia la vista previa y ejecuta Playwright. |
| `run build` y `run preview` | Genera y sirve el artefacto con la ruta base local. |
| `run deploy:prepare` y `run preview:pages` | Genera y sirve `dist/` bajo `/observatorio-de-derechos/` para probar la entrega estática. |
| `run update:check` | Comprueba localmente el corte y el estado de configuración de IA. |
| `run update:weekly` | Adquiere el siguiente intervalo de fuentes y prepara los JSON del tablón. |
| `run sources:boe -- 2024-02-17` | Enumera disposiciones del sumario oficial. También consulta metadatos, publicaciones originales y consolidación. |
| `run sources:congress -- document URL` | Registra la referencia y la huella de un PDF oficial. También consulta expedientes y votaciones e importa actividad documentada. |

Los [comandos de fuentes oficiales](docs/SOURCES.md#conectores-y-alternativas) incluyen ejemplos reproducibles y el procedimiento del Congreso ante un fallo de acceso. La [guía de reconstrucción histórica](docs/HISTORICAL_BACKFILL.md) explica cómo buscar y reanudar los lotes y preparar un corte con sus indicadores.

[.env.example](.env.example) muestra la configuración disponible. El frontend funciona sin credenciales. Para otra ruta base local, usa `OBSERVATORIO_BASE_PATH` con barras inicial y final y vuelve a compilar. El [manual de uso y operación](docs/OPERATIONS.md) explica cómo consultar la web, ejecutar la actualización, publicar y recuperar una versión. La [arquitectura](docs/ARCHITECTURE.md) describe la separación entre el sitio y la actualización.

El [sistema de diseño](docs/DESIGN_SYSTEM.md) describe los estilos, las diez vistas y los recorridos de accesibilidad. Las capturas de Playwright se generan en `test-results/`.

La [guía de funcionalidades avanzadas](docs/ADVANCED_FEATURES.md) explica los filtros, el radar, el asistente y la activación del buzón editorial.

## Recuperar el contexto

En Codex u otro agente con acceso a archivos, abre la carpeta del repositorio. Con el acceso remoto autorizado, también puedes abrir un clon de GitHub. Si usas ChatGPT u otro cliente sin acceso al repositorio, comparte una copia autorizada de la revisión y especifica su identificador de commit. Entrega primero `AGENTS.md` y los documentos que indica para el inicio. Facilita los documentos de la tabla de lectura a medida que la tarea los requiera.

Para iniciar una sesión nueva sin usar un chat anterior, indica al agente que lea `AGENTS.md` y que identifique la revisión, el estado, el próximo paso y las decisiones aplicables antes de actuar.

## Comprobar la memoria

Ejecuta este comando desde la raíz con Git y Python 3.

```sh
python .github/workflows/check_memory.py
```

La comprobación identifica los archivos versionados mediante el índice de Git y lee su contenido en la copia de trabajo. En una modificación local, añade al índice los archivos nuevos después de revisarlos. El [workflow de GitHub Actions](.github/workflows/check-memory.yml) ejecuta la misma comprobación.

## Historial y fuentes

Consulta el [registro de cambios](CHANGELOG.md) para los hitos, el [registro de fuentes](docs/SOURCES.md) para la procedencia y el [archivo de prompts](prompts/README.md) para las instrucciones originales.
