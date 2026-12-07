# MEJ-001 · Evidencia, cobertura y seguimiento

**Borrador. NO INTEGRAR, NO PUBLICAR, NO DESPLEGAR.** Orden del 7 de diciembre de 2026: exclusivamente IDs **10, 11, 20, 21, 26, 28 y 35**, con coste adicional cero. [PR 68](https://github.com/ivirocker/observatorio-de-derechos/pull/68). SHA exacto de implementación: `df08fea9cf809ea3092fb06b1106d584b6b7ae55`. El head de entrega incluye además esta documentación y consta en GitHub. No se toca ninguna otra PR.

## Partida y trabajo efectuado

Main era `6f5f83db0d81c569351e17fad93685f43f6f4fed`, posterior a la referencia `fcd65d81bb118ce1b87c3e8dc17397f0244b3533` de la PR 67 únicamente por el cierre documental verificado; el marcador HTTPS del Observatorio seguía en esa revisión pública. Se consultaron las reglas y memoria del repositorio y las PR abiertas 43, 44, 45, 46 y 62. Se recuperó el archivo inicial del Centro de control con sus **40 identificadores** y se conservaron títulos, orden, prioridades y estados heredados por separado. El [registro versionado](IMPROVEMENTS_CONTROL.json) anota el alcance, los estados y las pruebas.

| ID | Ya existía | Resultado del encargo |
| --- | --- | --- |
| 10 | Política común y avisos separados. | «Comprobación de la ficha» muestra la carencia esencial y el motivo. Separa verificado, no aplicable y complementario no disponible, sin confundir cero con ausencia. Se retiran avisos generales redundantes. |
| 11 | Resultados, notas y ficheros oficiales; persistían faltantes del texto exacto. | Cotejo acotado: tres enmiendas de devolución de la jornada y ejemplo documentado de la enmienda 245 de eutanasia. El resto de enmiendas y actos sin respaldo suficiente sigue pendiente. |
| 20 | Misma muestra y separación de datos ausentes, ceros y votos divididos. | Advierte sobre exclusiones; muestra catálogo, muestra común y subconjunto de discrepancias. Diferencia coberturas anuales sin tratar la muestra como todo el Congreso. |
| 21 | Seguimiento local y búsqueda de hechos por identidad y expediente acreditado. | Orden por fecha del último hecho oficial posterior; tipo y fecha visibles; empates conservan el orden guardado, sin atribuirles una hora. |
| 26 | Recuentos y fechas generales de adquisición y publicación. | Desglose Congreso 2020–actualidad por etapas y tema principal, con lagunas explícitas. El corte localizó 1.039 votaciones y recuperó 234: 805 sin resultado recuperado en ese corte. No equivale al número de expedientes o consultas pendientes. |
| 28 | Fechas en apartados diferentes. | Unificado con ID 10. Fecha de voto, publicación del documento, revisión y actualización de ficha no son intercambiables. Si la actualización individual no está registrada, no se toma la descarga como sustituto. |
| 35 | Filtro de enlaces legibles, cotejos de red anteriores y clasificador de errores. | Localizadores oficiales del texto y el resultado de jornada y alternativa en HTML exacta para el BOCG 46-8, sin retirar el PDF. Verificación sin red externa de los destinos renderizados en las 48 fichas. Disponibilidad externa no certificada para todo el catálogo. |

## Cotejos, aplazamientos y límites

- Jornada: expediente XV 121/000058, sesión 130, voto 10. [BOCG A-58-2](https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-58-2.PDF#page=1) y [Diario del resultado](https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-135.PDF#page=158). El voto era sobre tres enmiendas de devolución conjuntas, no sobre el articulado ni sobre la entrada en vigor de un nuevo límite.
- Eutanasia: expediente XIV 122/000020, sesión 85, voto 1. [BOCG B-46-8](https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=1), art. 6.4, y [Diario del voto en bloque](https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=22). El voto en bloque no es la aprobación final de conjunto. No se cierra el cotejo del resto del bloque.
- HTTP directo del Congreso para BOCG A-58-2 PDF, A-58-3 HTML, B-46-8 PDF y B-46-8 HTML: 403 desde este entorno. Se cruzó el contenido de documentos oficiales indexados; un 403 no se clasifica como enlace definitivamente inválido ni se reintentó indiscriminadamente. Se mantienen los aplazamientos y resultados anteriores, sin reclasificar fallos temporales. [KI-012](KNOWN_ISSUES.md#ampliación-f11) permanece abierto.
- El informe de adquisición no desglosa por materia ni conoce el universo de votaciones relevantes. Solo se clasifican por tema las fichas del catálogo; el cotejo de un resultado formal no certifica el resto de la ficha ni la vigencia de una ley.
- No se ejecutó una auditoría histórica ni una adquisición. No cambian el corte de datos, los votos, los totales, los horarios, la actualización automática ni el Auditor. No se hicieron inferencias de partido, se preservó el alcance del Congreso y no se introdujeron dependencias externas.

## Controles y coste

Controles locales: TypeScript estricto, lint, validación de datos, compilación y presupuesto Pages, **258 pruebas unitarias/de integración**, **148 recorridos Playwright Chromium**, incluidas 48 fichas, regresiones de navegación y PWA, fuentes legibles, teclado y reflujo. Los nuevos casos cubren ambas apariencias en la vista anual a 320/390 px; las pruebas existentes verifican varias resoluciones y texto ampliado. No se recertifican lectores de pantalla físicos, Android físico ni una nueva matriz específica Firefox/WebKit. Los controles alojados corresponden al head exacto disponible en la PR.

Cero servicios nuevos y cero peticiones de red añadidas a la aplicación. La vista anual reutiliza los informes ya descargados bajo demanda; el orden de Mi espacio es local. JavaScript inicial medido: **103.590 bytes gzip** (referencia PR 67: 103.589; +1 byte), dentro del presupuesto. Corte activo intacto: **1.064.940 bytes**. Artefacto local **7.097.191 bytes**. Estas cifras son tamaño de artefacto, no una nueva medición de latencia real ni de cuotas de producción. Sin despliegue.
