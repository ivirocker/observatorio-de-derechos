# Operación de la memoria

| Qué necesitas | Fuente única de trabajo | Cómo consultarla |
| --- | --- | --- |
| Arranque, corte observado, PR activas | [PROJECT_STATE.json](PROJECT_STATE.json) | Un corte fechado, no garantía de que coincida con main. Contrastar GitHub y el marcador HTTPS. |
| Normas | [PROJECT_RULES.md](PROJECT_RULES.md), [FICHA_POLICY.md](FICHA_POLICY.md) | La política esencial prevalece sobre inventarios y encargos anteriores. El encargo 034 sustituye la autorización de publicación del 032, no su procedimiento. |
| Cola y descanso del Auditor | [DAILY_AUDIT_STATE.json](DAILY_AUDIT_STATE.json) | Consultar claves `reviewStateByIdentity`, `fichaPolicyMigration.activePending`, aplazamientos y revisiones por identidad. No asumir que `pending` histórico sigue activo. |
| Evidencia por ficha y por lote | [FICHA_AUDIT_PROGRESS.json](FICHA_AUDIT_PROGRESS.json) | Abrir solo el lote/identidad; 45, 48, 52 y 62 se refieren a cortes distintos; nunca reescribir los recuentos antiguos. |
| Backlog de producto | [IMPROVEMENTS_CONTROL.json](IMPROVEMENTS_CONTROL.json) | 40 IDs; una publicación de un lote no completa automáticamente un ID de alcance más amplio. |
| Incidencias de esta auditoría | [INTEGRAL_AUDIT.json](INTEGRAL_AUDIT.json) | Referenciar IDs de producto, no abrir duplicados. |
| Productividad | [PERFORMANCE_PHASES_1_2.md](PERFORMANCE_PHASES_1_2.md) | Seleccionar el tramo y la ejecución a comparar; no deducir productividad a partir de duración. |
| Historial | [estado](HISTORY_PROJECT_STATUS_2026-12-08.md), [relevo](HISTORY_SESSION_HANDOFF_2026-12-08.md), [reglas](HISTORY_PROJECT_RULES_2026-12-08.md), [KI](HISTORY_KNOWN_ISSUES_2026-12-08.md), [plan](HISTORY_ROADMAP_2026-12-08.md), [prompts originales](../prompts/README.md) | No cargar todo al iniciar. Las instantáneas son exactas, incluidos los resultados y las instrucciones sustituidas. |

## Reconciliación sin red ni credenciales

- Ejecuta `npm test -- tests/integration/audit-memory.test.ts --silent=false` en la rama que quieras cotejar. Usa el selector de la app sobre los datos versionados, no un listado manual ni los 260 registros brutos como universo de fichas.
- `needsTriage` son identidades visibles sin contador operativo; registrar para triaje al convocar al Auditor, sin afirmar revisión ni activar adquisición. `deferredUnregistered` no debe abrirse mientras siga el aplazamiento de esa fuente. El comando no modifica estados, fechas ni contadores.
- La prueba de aplicación detecta automáticamente identidades duplicadas y conflictos de alias/contadores; el hueco de cobertura se informa sin bloquear la adquisición ni reemplazar la evidencia previa. No equivale a certificar situación jurídica. La sincronización persistente dentro del recolector ordinario se evalúa separadamente después de su primer cron válido posterior a #92.
- Ejecuta `python3 .github/workflows/check_memory.py`. Los errores de contrato, identificadores y autorizaciones bloquean; la desactualización justificable de un corte observado emite aviso; los límites de la comprobación quedan en el registro.
- Usar UTC en los enlaces de ejecuciones y Madrid para las fechas de elegibilidad. Actualizar el corte maestro solo con datos comprobados y evidencia; no guardar credenciales ni resultados simulados.
