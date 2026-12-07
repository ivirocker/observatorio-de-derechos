# ID 15 · Novedades desde la última visita

Fecha de selección: 2026-12-07. Autorizadas implementación y pruebas, no integración, publicación ni despliegue. Base: main `f2d4f5e654a6b3e5cd60d22fb696ded9bee57616`. La revisión pública de partida es `fbd9a333fe4954fdc7cfc5cd0b16271e03f7d9c9` (PR 74). La sección conserva el diseño, periodos, filtros y enlaces fechados de la PR 59, y el detalle de actividad de la PR 74.

## Contrato de lectura local

- El primer arranque completo en línea toma como referencia las identidades del catálogo visible. No se marca el archivo existente como nuevo. No se elige una referencia inicial a partir de una copia parcial.
- Nuevas identidades desde esa referencia permanecen sin consultar hasta abrir la ficha, desde cualquier sección o enlace directo, o usar «Marcar todas como consultadas». Entrar en Novedades, cambiar filtros o consultar un hito no las descuenta por sí solo. La acción masiva alcanza todas las fichas visibles al navegador, incluso fuera del periodo y filtros activos. Los datos no disponibles en ese momento no se dan por consultados.
- Solo se cuenta el catálogo público reconciliado, no sus eventos. Las correcciones de una identidad conocida no incrementan el recuento. Los alias preservan el reconocimiento. Con cero pendientes, el botón inferior no muestra un número; por encima de 99 se muestra «99+», y el nombre accesible conserva el número exacto. El asterisco y el texto accesible diferencian el recuento parcial.
- «Solo novedades sin consultar» no aplica límite temporal y conserva el resto de filtros. Prefiere la incorporación histórica registrada cuando existe; si no está acreditada, muestra la fecha real de votación y no la convierte en fecha de publicación ni fabrica un evento compartible. Los cambios legales, el registro parlamentario y la revisión documental conservan su propio significado.
- Guarda identificadores en el navegador, sin cuentas, telemetría ni nuevas peticiones de red. Con una copia sin conexión el recuento es parcial; si el navegador no permite guardar, se informa de que el estado es temporal en esa visita. Borrar los datos del sitio reinicia la referencia. No se cambian datos del catálogo, el funcionamiento de la adquisición, los horarios, los presupuestos ni el Auditor.

## Pruebas y estado

- Compilación y validación de Pages, lint, TypeScript, validación de datos: correctos. Artefacto del candidato: 7.102.188 bytes, JavaScript inicial: 104.585 bytes gzip en el validador.
- 262 pruebas de unidad/integración (incluyen referencia, alias, duplicados, correcciones, datos dañados y el límite 99+), 156 recorridos Chromium (incluyen seis casos del ID 15, PWA sin conexión y reconexión) y 6 pruebas de herramientas CI.
- Los seis casos específicos pasan también en Firefox 159.0 y WebKit 27.2 en Linux. Contraste del número de 10,55:1 en claro y 10,78:1 en oscuro, calculado para los colores de texto y fondo del indicador. La matriz ampliada de GitHub se consulta en los controles de la PR.
- Pruebas de navegador del ID 15: lector de pantalla vía nombre/descripción accesible, tema claro y oscuro, reflujo al 200 % a 320/390/1024 px, portada, filtro, recarga, primer corte, archivo, persistencia, marcado masivo y almacenamiento restringido. No son pruebas en dispositivos físicos ni con lector de pantalla real.
- Evidencias finales de CI y SHA de entrega en la conversación de la PR. No autorizar publicación si hay controles requeridos fallidos o pendientes.

## Publicación exclusiva de la PR 77 · 2026-12-07

Iván autorizó solo la [PR 77](https://github.com/ivirocker/observatorio-de-derechos/pull/77), head `f7abe21177221d99b8dedfb3b872b61385bb85f6`. El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47881234446) sirvió la revisión exacta `98d6212a9b59b331e33b5e438e21ae4c24e8cb25` a las `2026-12-07T17:41:59Z`. La aplicación, la memoria y la matriz Chromium/Firefox/WebKit pasaron sobre el head autorizado (runs 47878316093, 47878316288, 47878316335). Verificación HTTPS independiente en Chromium emulado a 320 px, tema oscuro y texto al 200 %: primera visita sin contador; en un perfil de prueba, 48 pendientes, 47 tras abrir la primera ficha, cero tras marcar todas, y estado persistente tras recargar. El catálogo conserva 48 fichas. Sin nueva adquisición, cambios en datos, cuotas ni Auditor; no se integraron otras PR.
