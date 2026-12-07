# MEJ-002 · ID 40 separado: cola de adquisición

Borrador desde main `232f7d6d0c152d8386beac87bd5b5b38749463ed`, que incluye la publicación del ID 32. Extrae solo la cola implementada en la [PR 72](https://github.com/ivirocker/observatorio-de-derechos/pull/72). No incluye la ficha histórica propuesta para el ID 38 ni modifica el catálogo de 48 fichas ni cambia el resultado de una votación. No publicar, integrar ni desplegar sin autorización del nuevo head comprobado.

En «Novedades → Estado de las fuentes y actualizaciones» se distingue el subconjunto reciente de sesiones/votos del resto de trabajos, errores del día de errores anteriores y trabajos aplazados de consultas aún no intentadas. Se reutiliza el desglose de la PR 69 para separar votaciones localizadas, recuperadas, fichas clasificadas, resultados cotejados y fichas publicadas. El corte no es un monitor en vivo; no incluye porcentajes calculados sobre un total desconocido.

El último corte registrado muestra 40 trabajos intentados, los 40 con éxito; siguen tres errores previos aplazados. Quedan 437 trabajos pendientes en el año en curso, 600 históricos y 2 comunes. Estos trabajos no equivalen a votaciones faltantes. Se conserva la ventana reciente de 14 días anteriores más la fecha de corte y no se cambian prioridades, horarios, límites, esperas, reglas del Auditor ni la adquisición prevista del 8 de diciembre de 2026 a las 08:00 de Madrid. La ampliación del JSON agregado es de 280 bytes sin comprimir; ninguna petición de navegador adicional ni nueva adquisición oficial.

Pruebas específicas: resumen de errores/esperas, lectura del corte anterior, conmutación por año y presentación móvil a 320 px en Novedades. Se vuelven a ejecutar los controles de la rama nueva, no la adquisición ni la medición del ID 32. Véase el [informe de la primera entrega](https://github.com/ivirocker/observatorio-de-derechos/blob/7e11894397b4a0b6050ca63fd0aa933556b730ae/docs/MEJ_002_REPORT.md).

## Publicación posterior autorizada

La PR #74 se publicó exclusivamente en la revisión `fbd9a333fe4954fdc7cfc5cd0b16271e03f7d9c9` ([despliegue 47860595644](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47860595644)), tras autorización expresa del head `e0e90ed16a283e30bf89ae455ae4a058c96757ca`. Se comprobaron por HTTPS el marcador de revisión y la cola a 320 px. Las 48 fichas públicas siguen sin cambios. No se publicó la ampliación histórica.
