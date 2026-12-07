# Auditoría multidispositivo ampliada

Estado: **preparada, resultados pendientes, NO PUBLICAR**. Base ea6de3cb829874b2d2de12e9dc8de8d149172681. La última versión pública verificada por Actions (47800355637) superó 237 Vitest y 125 Playwright en Chromium, con 48 fichas. No se altera el despliegue ni la adquisición.

Matriz independiente de CI ordinaria: Chromium, Firefox y WebKit de Playwright en runners Ubuntu estándar; 11 tamaños entre 320 y 1920 px, ambos temas, 100 % y ampliaciones 150/200 % en ocho anchuras relevantes. Se emula el tamaño de letra raíz, no se afirma zoom nativo del navegador o del sistema. Plegable simulado mediante cambio de viewport 344→720→344 conservando filtro y ficha; no emula bisagra física. Se comprueba cada sección activa (Votaciones, Novedades, Comparar, Mi espacio, ficha, avisos y páginas de información), con estados de filtros, diálogos, detalle ampliado, resultados de comparación, favorito y borrador local sin envío. Se miden desbordamientos del documento y controles, texto que sale de su control, navegación, espacio de lectura, pie accesible, tema y blancos táctiles. Tablas con desplazamiento interno deliberado no se confunden con desbordamiento de página.

Workflow de solo lectura y sin despliegue, por cambios de esta batería o despacho manual. No añade descargas ni navegadores al cron diario. Tres trabajos acotados a 20 minutos; runners públicos estándar, sin contratación ni cambio de cuotas. Trazas/capturas solo ante fallos, retención tres días. Ejecución local opcional: npm ci, npm run deploy:prepare, npx playwright install chromium firefox webkit, npx playwright test --config playwright.responsive.config.ts. En Windows usar npx.cmd si procede.

Limitaciones: WebKit de Linux no equivale a Safari real de iOS/macOS; no hay dispositivo físico, zoom OS, segmentos de bisagra ni lector de pantalla. El clon local no pudo resolverse por DNS; las pruebas se ejecutan en GitHub. Las pruebas no certifican contenido jurídico ni todas las combinaciones posibles de datos. Registrar resultados y fallos reales antes de corregir, repetir matriz y CI integral tras cualquier cambio de CSS. No fusionar hasta autorización expresa.

Durante la preparación se integró de forma independiente PR 63 (9b59665e9709737369354444fd994c6bb2787731). Se reconcilia la rama con ese main, conservando la búsqueda, los efectos y el seguimiento recién incorporados. No se integra PR 64. La batería debe comprobar también los componentes nuevos de ficha, búsqueda y seguimiento.

## Corrección inicial por análisis geométrico

A 320 px y raíz 32 px (200 %), el ancho de shell es 256 px, pero tres botones con min-width 2.75rem requieren 264 px sin logo ni gaps: incompatibilidad geométrica demostrable en CSS. Acotar iconos a 44–52 px manteniendo mínimo táctil, acotar marca y márgenes en pantallas estrechas, poner el contador de noticias en flujo para no tapar el icono al aumentar letra, permitir salto de controles y encabezados largos. Sin reducir font-size de lectura ni ocultar información nueva. Añadidas aserciones de solapamiento y recorrido de seguimiento de PR 63. No se declaran resueltos los fallos hasta obtener nueva ejecución de los tres motores.

Primer CI integral 47804119990: 248 Vitest y 129 Playwright, 48/48 fichas. Memoria 47804120010 correcta. Primera matriz 47804120088 en ejecución cuando se identificó la geometría; la política de cancelar ejecuciones PR obsoletas puede interrumpirla al actualizar el head. No inventar resultados de esa ejecución. Volver a medir sobre la corrección. NO PUBLICAR.

## Diagnóstico real recuperado y corrección específica

[Primera matriz 47804120088](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47804120088), head 9985c59ea0dc1b8ea9f3f6f2023bfd285bb1ce74, cancelada por revisión más nueva. Logs de jobs 146577470425 Chromium, 146577469797 Firefox y 146577470431 WebKit: cada motor alcanzó 14 recorridos completos (42 en total, no todos correctos); 18/22/16 registros de incidencias por vista respectivamente. No extrapolar al resto de 180 escenarios.

- 320 px, 150 %: Avisos desborda a 347 px en Chromium y 349 en Firefox; en WebKit el título excede su caja.
- 320 px, 200 %: Avisos llega a 466/468/421 px respectivamente; Acerca 377/377/351 px; Metodología 365/367/344 px; Fuentes presenta texto fuera de su título. Ambos temas afectados. La regla de salto de palabras del commit anterior aborda esos títulos.
- 344 y 390 px al 200 %: los tres motores miden espacio de lectura negativo (aprox. -40 y -78 px), con recorridos agotando timeout. La corrección de cabecera y contador anterior aborda el problema geométrico.
- Firefox, 320 al 200 %: etiquetas de grupos con desbordamiento interno; permitir encogimiento del span y cuadrícula auto-fit basada en rem. Añadir comprobación con selector abierto y excluir únicamente descendientes realmente ocultos de details cerrado (Firefox puede devolver geometría). No ocultar problemas de controles visibles.
- WebKit, 320 al 200 %: etiqueta de importación de Mi espacio desborda; limitar pista de grid y selector de archivo nativo con ancho de contenedor y botón adaptable.
- Limitar acciones bloqueadas a 10 s para que un fallo no consuma todo el tiempo del escenario; mantener los 180 s de recorrido y controles de geometría. Segunda ejecución 47805210491 puede cancelarse por este head; no certificar resultados hasta nueva matriz completa.

Sin cambios de datos, reglas, acceso a archivos del usuario ni publicación. Pendiente comprobar todas las resoluciones, ambos temas y tres motores.
