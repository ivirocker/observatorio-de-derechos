---
name: resource-optimizer
description: Reduce consumo de contexto, compilaciones, pruebas, dependencias, cuotas de infraestructura y llamadas a IA en tareas de optimización o revisión de costes del Observatorio de Derechos. Actívala cuando haya una decisión concreta sobre uso de recursos o presupuesto.
---

# Resource Optimizer

1. Define qué recurso se quiere reducir y qué resultado debe mantenerse. Lee la ruta relevante de [AGENTS.md](../../../AGENTS.md) y la [política de costes](../../../docs/COST_POLICY.md). Parte del diff y del alcance de la tarea. Usa búsquedas dirigidas, fragmentos pertinentes y resultados anteriores cuya revisión siga vigente. Reabre archivos solo cuando haya cambios o una duda concreta.
2. Obtén una línea base proporcional con los datos disponibles. Aplica primero cambios pequeños y reversibles. Reutiliza dependencias y herramientas existentes. Añade una dependencia solo si hay una necesidad comprobada y puedes explicar su beneficio, coste de mantenimiento y efecto en la compilación o el despliegue.
3. Para compilación y pruebas, empieza por las comprobaciones pertinentes al cambio. Reutiliza caché o resultados únicamente con entradas equivalentes y ejecuta la cobertura adicional que justifiquen el riesgo y las instrucciones del repositorio. Usa procesamiento local y determinista si cumple el objetivo. Para llamadas a IA necesarias, reduce el contexto y reutiliza resultados válidos.
4. Antes de proponer infraestructura, consulta las cuotas vigentes de la oferta gratuita en su fuente oficial y comprueba de forma autorizada el uso y la modalidad de la cuenta. Estima uso, margen y comportamiento al alcanzar el límite. Si no puedes comprobarlos, marca el cálculo como pendiente. Si la previsión supera la cuota, reduce el consumo o prepara una decisión de presupuesto. Cualquier servicio de pago, ampliación de plan o cargo requiere autorización expresa.

Registra el cambio, la evidencia anterior y posterior y las verificaciones ejecutadas. Identifica como estimaciones los datos que aún no puedas medir y deja por escrito las condiciones que activarían una revisión de costes.
