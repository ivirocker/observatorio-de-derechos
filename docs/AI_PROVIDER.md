# Sustituir el proveedor de inteligencia artificial

La IA asiste al proceso editorial. La aplicación pública y la comparación determinista siguen disponibles sin proveedor. La integración vigente, incluidos el modelo y los requisitos de cuenta, está en [Workers AI](WORKERS_AI.md).

## Desactivar o volver al proveedor anterior

Con acceso administrativo autorizado, deja `OBSERVATORIO_AI_ENABLED` sin activar en GitHub Actions. En local, ejecuta `npm.cmd run ai -- batch ID_DE_FICHA` para preparar y validar la entrada sin inferencia. Conserva los registros de cuota y las tareas pendientes. La recuperación de material por identificador está en la [guía de Workers AI](WORKERS_AI.md#ejecución-semanal-alojada).

Si falla una sustitución, mantén desactivada la inferencia mientras revisas el adaptador. Restaura la implementación y la configuración del proveedor anterior desde una revisión validada cuando su plan siga siendo admisible. Autoriza su activación y comprueba una ejecución antes de volver a usarlo en el flujo semanal.

## Integrar otro proveedor

1. Verifica en fuentes oficiales el plan gratuito, el modelo, la retención del material, los límites y la conducta al agotarlos. Con una cuenta autorizada, comprueba que la modalidad evita consumos facturables. Pon un tope interno menor que la asignación del proveedor y registra el comportamiento ante errores. [Política de costes](COST_POLICY.md)
2. Implementa el contrato [AnalysisProvider](../automation/ai/provider.ts) dentro de `automation/ai/`. Define `id`, `model` y `usageScope` estable por cuenta. `checkFreePlan` confirma el plan antes de enviar material. `reserveFor` calcula y acota la reserva del intento. `generate` separa instrucciones, extractos y esquema de salida. Traduce los fallos a los tipos `quota`, `configuration`, `temporary` o `invalid-response` sin incluir valores sensibles.
3. Cablea la selección en [el comando de IA](../automation/ai/command.ts) y revisa las entradas del paso de GitHub en [el workflow](../.github/workflows/deploy-pages.yml). Usa secretos propios del adaptador y permisos mínimos. Conserva el limitador y los validadores de [lotes](../automation/ai/batch.ts) y del [contrato editorial](../automation/ai/editorial-contract.ts). Cambia la identidad del perfil al cambiar de proveedor o modelo para separar cachés. El proceso se ejecuta en Node y los borradores quedan pendientes de revisión.
4. Comprueba con un sustituto local el plan rechazado, cuota agotada, error transitorio, respuestas mal formadas, evidencia inexistente, caché repetida y conservación del corte. Usa como referencia las [pruebas de Workers AI](../tests/integration/workers-ai.test.ts). Ejecuta `npm.cmd test` y `npm.cmd run test:e2e`. Después de la autorización ejecuta un lote real mínimo, revisa su consumo y coteja las citas con sus fuentes oficiales.
5. Registra la decisión, el coste, la fecha, los permisos, las variables y el mecanismo de recuperación. Activa la inferencia semanal cuando el ensayo y el presupuesto estén acreditados. Si es necesario conservar el borrador exacto, usa un destino privado aprobado para su revisión.
