# Observatorio de Derechos

Sitio en español para consultar cambios de derechos en España desde 2020 con legislación y actividad parlamentaria documentadas. El catálogo distingue hechos acreditados, interpretaciones y aspectos pendientes. La cobertura pública corresponde a las fichas del corte y a los periodos declarados.

Abre el [Observatorio de Derechos](https://ivirocker.github.io/observatorio-de-derechos/) como sitio estático o [PWA instalable](docs/PWA.md). La actualización se ejecuta en GitHub Actions y el catálogo está disponible con Workers AI desactivado. Consulta el [estado de entrega](INFORME_FINAL.md).

## Ejecutar la aplicación en Windows

Instala Git, Node.js 24 LTS con npm y Python 3 para validar la memoria. Abre la raíz del proyecto en Visual Studio Code o PowerShell. Si tienes acceso al repositorio, clona la revisión indicada en el informe. En otro shell puedes usar `npm` donde los ejemplos usan `npm.cmd`.

```powershell
git clone https://github.com/ivirocker/observatorio-de-derechos.git
Set-Location observatorio-de-derechos
npm.cmd ci
npm.cmd run dev
```

Abre la URL que imprime Vite. El sitio funciona con los JSON versionados y no requiere credenciales en el navegador. El archivo [.env.example](.env.example) documenta la ruta base local, el buzón público opcional y las variables de automatización. Para probar una instalación PWA local, usa la compilación de producción y la vista previa, en el equipo que la sirve.

```powershell
npm.cmd run deploy:prepare
npm.cmd run preview:pages
```

## Pruebas y comandos

```powershell
npm.cmd run e2e:install
npm.cmd test
npm.cmd run test:e2e
```

`e2e:install` instala Chromium para las pruebas. `test:e2e` valida lint, tipos y datos, construye para Pages, comprueba el artefacto y ejecuta la navegación. Consulta el [informe de pruebas](INFORME_FINAL.md#informe-final-de-pruebas).

| Comando npm | Acción |
| --- | --- |
| `run validate` | Ejecuta lint, TypeScript estricto y validación del catálogo. Los comandos individuales son `lint`, `typecheck` y `validate:data`. |
| `test -- tests/integration/history.test.ts` | Ejecuta las pruebas de historial durante un cambio focalizado. |
| `run test:e2e:prepared -- pwa.spec.ts` | Ejecuta el recorrido PWA sobre el `dist/` ya compilado. Recompila tras editar código o datos. |
| `run build` y `run preview` | Compilan y sirven el artefacto con la ruta base local. |
| `run update:check` | Comprueba localmente el corte y el estado de configuración de IA. |
| `run update:weekly` | Adquiere fuentes y prepara los JSON del tablón. Sigue la [actualización manual](docs/UPDATE_PIPELINE.md#actualización-manual). |

## Guías

| Tarea | Documento |
| --- | --- |
| Consultar, comparar, guardar temas o comunicar un error | [Manual de usuario](docs/USER_GUIDE.md) |
| Instalar en Android o Windows y consultar sin red | [Guía PWA](docs/PWA.md) |
| Administrar GitHub y publicar | [Manual de administración](docs/OPERATIONS.md) |
| Mantener datos, código, permisos y presupuesto | [Guía de mantenimiento](docs/MAINTENANCE.md) |
| Operar la actualización semanal o manual | [GitHub Actions y actualización](docs/UPDATE_PIPELINE.md) |
| Recuperar un corte o un despliegue | [Guía de recuperación](docs/RECOVERY.md) |
| Activar Workers AI o evaluar otro proveedor | [Workers AI](docs/WORKERS_AI.md) · [Sustitución del proveedor](docs/AI_PROVIDER.md) |
| Consultar las fuentes y decisiones editoriales | [Fuentes oficiales](docs/SOURCES.md#fuentes-jurídicas-primarias) · [Metodología](docs/ANALYSIS_METHOD.md) · [Reconstrucción histórica](docs/HISTORICAL_BACKFILL.md) |
| Revisar la arquitectura y el plan | [Arquitectura](docs/ARCHITECTURE.md) · [Costes](docs/COST_POLICY.md) · [Hoja de ruta](docs/ROADMAP.md) · [Limitaciones](INFORME_FINAL.md#informe-de-limitaciones) |

## Recuperar el contexto

Abre [AGENTS.md](AGENTS.md) en un clon autorizado o en una copia aprobada por el propietario. Identifica el commit, comprueba [estado](docs/PROJECT_STATUS.md) y [relevo](docs/SESSION_HANDOFF.md), y consulta los documentos de la tarea. Los [prompts originales](prompts/README.md), las [decisiones](docs/DECISIONS.md), las [skills](docs/SKILLS.md) y el [historial](CHANGELOG.md) viajan con Git. Si un agente carece de acceso al repositorio, comparte la revisión autorizada y esas rutas de entrada.

## Comprobar la memoria

```powershell
python -X utf8 .github/workflows/check_memory.py
```

El validador parte del índice de Git y lee los archivos de trabajo. Revisa y añade al índice los documentos nuevos antes de ejecutarlo. [Workflow de memoria](.github/workflows/check-memory.yml)

## Ampliación F11

La [ampliación F11](docs/PROJECT_STATUS.md#f11--ampliación-integral-rama-de-trabajo-sin-integrar) incorpora un corte parlamentario independiente y dos operaciones de adquisición acotadas. Consulta el [manual de reconstrucción](docs/HISTORICAL_BACKFILL.md) para reanudar los lotes.
