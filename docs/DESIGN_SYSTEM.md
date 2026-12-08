# Sistema de diseño

La portada presenta un registro de la cobertura junto al titular y enlaza cada año con las fichas que lo componen. Los datos se sitúan en columnas, tablas y listas según la comparación necesaria. La interfaz usa papel mineral, tinta pizarra, verde profundo y barras de tono líquen. Las categorías de impacto y los resultados parlamentarios se identifican con texto y recuentos.

Los controles de «Más filtros» conservan sus ayudas adyacentes y vinculadas a cada control. La casilla de explicación queda en una fila con espacio para pulsar la etiqueta completa.

En Votaciones, los filtros activos se muestran sobre el listado y también cuando no hay coincidencias. Cada etiqueta es un botón que quita solo ese filtro, vuelve al primer resultado y conserva el resto de criterios. Los filtros de enlaces antiguos también se pueden retirar, sin reintroducir sus selectores.

## Tema claro: papel neutro y contraste de apoyo

El fondo es gris azulado suave y las tarjetas son casi blancas; la tinta y el texto secundario son azul pizarra. Se refuerzan el borde de campo, el foco, los filtros y la pestaña activa sin modificar geometría, tipografía, logotipo ni el significado de los colores. Las barras mantienen azul, terracota y gris, con más contraste frente al papel; el resultado sigue rotulado y acompañado de cifras. El verde de las acciones y enlaces se conserva. El tema oscuro no cambia.

Pruebas: pares de texto, estados y gráficos del sistema con WCAG 2.2 como referencia, sin declarar certificación integral. Comparación de Votaciones, Novedades, Comparar, Mi espacio y una ficha en Chromium; reflujo probado a 320, 390, 768 y 1440 px. La captura de la ficha en tema oscuro permaneció idéntica en la comparativa anterior a la preparación. El cambio no altera datos, preferencias o formato de la PWA.

Publicación exclusiva: [PR 79](https://github.com/ivirocker/observatorio-de-derechos/pull/79), head autorizado `9842fc6d1e52c4178882d760512c81d516602f99`. Revisada la aplicación y la memoria (263 Vitest, 158 recorridos Playwright). El [despliegue de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47891684537) sirvió la revisión exacta `f546fe0678d6fd601ab86a0630e4c2cb1c95ad9b` a las `2026-12-07T18:35:08Z`. Comprobación HTTPS independiente en móvil emulado a 390 px: cuatro secciones y una ficha en claro y oscuro, sin desbordamientos ni cambios en el catálogo de 52 fichas. Sin adquisición nueva, cambios en el Auditor, ni otras PR integradas.

En Votaciones, el panel nativo «Explora por temas» contiene nueve atajos con icono seguidos por el resto de temas, sin duplicar opciones. Un único filtro se conserva en las URL y se combina con los filtros de año, búsqueda, resultado y situación jurídica. La cabecera muestra la selección sin cifras entre paréntesis. Las cifras de los botones cuentan las votaciones que coinciden con cada tema y con los demás filtros. No se añade texto explicativo visible; el nombre accesible de cada botón sigue indicando la unidad. Los paneles de filtros e información comparten borde, flecha que señala la apertura, realce de estado y foco visible en ambos temas. Conservan semántica y teclado nativos; los selectores de año, resultado y situación jurídica siguen siendo nativos.

## Tarjetas de Votaciones y Novedades

Abrir con el título y una frase sobre el hecho, luego mostrar el resultado parlamentario cuando corresponda. Fecha, tipo y tema tienen menos peso visual. Las novedades de BOE conservan la fecha de su propio hito y no heredan el resultado de una votación relacionada. Se mantienen los recuentos, la situación jurídica, las fuentes y las acciones. Un toque abre la ficha; un gesto de desplazamiento no la abre.

En el detalle de una votación, el recuento empieza con lo que se sometió a voto. Una barra horizontal y tres cifras rotuladas distinguen los sentidos sin depender del color. El azul identifica «A favor», el terracota «En contra» y el gris «Abstenciones», con variantes contrastadas para ambos temas. Una línea separa los tramos anchos sin tapar segmentos pequeños. En las enmiendas de devolución, las tarjetas también indican que el recuento se refiere a devolver el proyecto. Si faltan cifras, no se dibuja una proporción.

## Navegación, comparación y fuentes

Al volver desde una ficha al mismo listado de Votaciones se recupera la tarjeta desde la que se abrió, con sus filtros y página. En Comparar, las pantallas estrechas muestran una tarjeta por votación con una fila por grupo; en escritorio se mantiene la tabla. Los enlaces oficiales se nombran según el documento cuando hay una identificación contrastada; si no, se conserva su tipo o referencia oficial.

## Logotipo oficial

La identidad es una O inspirada en el hemiciclo del Congreso, sin ojo en ninguna variante. La cabecera, el pie, la página 404 y la carga comparten la misma marca que la PWA, el favicon y la vista previa social. En modo oscuro, un contorno sutil delimita el fondo azul marino. La cabecera conserva el nombre accesible en pantallas estrechas.

La geometría vive en [el módulo de marca](../config/brand-mark.ts). Se regenera con `node automation/brand/generate.ts` y el Chromium de Playwright. Los iconos de instalación reducen el símbolo un 22 % sin reducir el fondo; Android mantiene así un margen adicional dentro de la zona segura de recorte. El icono para iOS usa fondo opaco. El favicon no cambia al alternar tema. Se conserva el [original anterior](../design/brand/original.jpg) sin modificar.

## Tipografía y componentes

- **Newsreader** se usa en titulares y cifras destacadas. **Instrument Sans** se usa en navegación, controles y texto de lectura. Las dos fuentes se sirven localmente, con sustitución del sistema y carga `swap`. Sus licencias acompañan el artefacto. [Licencia Newsreader](../public/licenses/newsreader.txt) · [Licencia Instrument Sans](../public/licenses/instrument-sans.txt)
- Los colores, espaciados y medidas de lectura se centralizan en [la hoja de estilos](../src/design-system/styles.css). Las variantes de tema conservan el mismo significado. La preferencia inicial proviene del sistema y la elección explícita se conserva en el navegador cuando está disponible.
- Los botones y enlaces principales tienen una zona mínima de 44 × 44 píxeles CSS en los recorridos comprobados. Los controles nativos etiquetados facilitan el uso de teclado y tecnologías de asistencia. El enlace de salto evita recorrer la cabecera. Los estados de carga, error, vacío y revisión pendiente indican qué se puede consultar o intentar.
- Las tablas muestran fecha, cámara o fuente con sus encabezados. En pantallas estrechas los resultados parlamentarios y los indicadores de cobertura se apilan dentro de cada fila y mantienen su semántica. Los gráficos de frecuencias ofrecen valores exactos y una tabla equivalente. El ámbito de cada gráfico se limita a las fichas del corte.

## Navegación

La portada muestra las fichas de votación del Congreso bajo el lema aprobado «Lo que votan. Lo que te afecta.». El lema es protagonista visual, sin sustituir el h1 funcional «Votaciones del Congreso», la explicación ni el aviso de cobertura parcial. Los filtros usan parámetros del fragmento de URL para que la búsqueda se pueda recargar y compartir bajo el prefijo de Pages. Cada votación conserva su enlace directo. Las rutas históricas de normas e iniciativas llevan a sus votaciones vinculadas. El contexto, las fuentes y las correcciones editoriales se abren dentro de la ficha.

La navegación principal es una barra fija inferior de cuatro enlaces con icono y texto (Votaciones, Novedades, Comparar y Mi espacio) en todas las rutas. Reutiliza el índigo del sistema en el estado actual y el papel de cada tema, mantiene los blancos táctiles y reserva espacio inferior para no ocultar el contenido ni interferir con impresión. En móvil dispone los iconos sobre las etiquetas y en escritorio en horizontal. Mi espacio muestra los contenidos guardados en el dispositivo. Las fichas conservan los retornos documentados y la sección de procedencia; la última URL del listado se conserva durante la sesión de navegación, sin almacenarla en servidor. En el listado, Novedades conserva el recuento semanal documentado y marca si es parcial. El comparador recibe tema y año del listado. Sin nuevas dependencias.

## Comprobaciones

Ejecuta `npm.cmd run test:e2e` según el [README](../README.md#ejecutar-la-aplicación-en-windows). Los [recorridos de diseño](../tests/e2e/design.spec.ts) cargan la lista y las fichas, comprueban navegación, teclado, foco, contraste y blancos táctiles, y generan capturas en los resultados locales de Playwright. Cada evidencia se refiere a Chromium y a los componentes verificados. Los criterios de contraste y tamaño de objetivos provienen de WCAG 2.2. [Contraste](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Tamaño de objetivos](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

La matriz de marca captura la cabecera en claro y oscuro a 320, 390, 768, 800, 1024, 1280 y 1920 px. Comprueba la proporción del símbolo, la alineación, el nombre accesible, el cambio de tema sin recargar, la persistencia de la elección y el ancho total de la página.

La auditoría puntual de axe-core se ejecutó sobre el artefacto con las reglas WCAG A y AA aplicables, en escritorio claro y móvil oscuro. Su resultado y la revisión manual pendiente figuran en el [estado](PROJECT_STATUS.md). [Reglas de axe-core](https://github.com/dequelabs/axe-core#the-accessibility-rules)

## Ampliación F11

La ficha parlamentaria mantiene Newsreader, Instrument Sans y los tokens del tema. Organiza antes, propuesta y resultado en paneles alineados y muestra cifras junto a barras neutrales. Las tablas de desglose tienen un contenedor desplazable y las fuentes y cautelas se consultan en las secciones de evidencia.

## Fichas detalladas de derechos

Las normas y las iniciativas comparten una cabecera con categoría, estado y efecto, un resumen, la comparación de tres etapas y la explicación por colectivo. Los tres paneles se apilan en pantallas estrechas. Cada etiqueta conserva su significado en claro y oscuro. El color acompaña al texto de estado o impacto. Los gráficos de votos usan la misma tinta neutra para todos los sentidos y las cifras indican su valor exacto.

Las condiciones, los desgloses, la cronología, las fuentes y las correcciones usan desplegables nativos. Los cuatro hitos normativos tienen campos propios y las fechas sin acreditar conservan el motivo que figura en el corte, cuando existe. El registro de correcciones de una norma consulta el archivo de cortes al abrirse y muestra las rectificaciones vinculadas a la ficha. Las acciones conservan las rutas del comparador, la cronología y los avisos, guardan los temas que se siguen en el navegador y exportan el registro en JSON con sus fuentes y la versión del corte.

El buscador de votaciones usa el mismo patrón de filtros, foco y navegación por teclado que el explorador. La paginación bilateral queda junto al recuento y conserva los filtros en la URL.

## Legibilidad de votaciones en móvil

Las fichas y tarjetas usan una escala de lectura independiente de los titulares de portada. La ficha conserva el título oficial completo, sin truncar: 1,375–1,625 rem en móvil y máximo 2,25 rem en escritorio, interlineado 1,23. Las tarjetas utilizan 1,125–1,4 rem y muestran el apartado concreto cuando consta. Los encabezados de sección usan Instrument Sans. Qué se votó, significado del voto y cautela documental preceden al resultado y desglose; el registro original, extracto de enmienda y contexto legislativo se consultan mediante detalles nativos. Los recuentos se mantienen visibles, con tabla semántica y explicación de cero frente a dato ausente. Mantener contraste, navegación y reflujo de 320 px, sin ocultar títulos ni fuentes. La prueba de todas las fichas comprueba tamaño, orden, ausencia de recorte y desbordamiento en móvil; la matriz de título largo cubre ambos temas y ampliación de texto.

## Accesos rápidos por tema

Retícula compacta de tres columnas en móvil, cinco en tableta y nueve en escritorio ancho, con pictogramas monocromos, recuentos y etiquetas breves. El estado seleccionado utiliza el panel índigo existente con borde reforzado y aria-pressed; ninguna categoría indica una valoración política. El desplegable completo es la alternativa accesible y exhaustiva. Se reutilizan las variables de ambos temas, sin imágenes externas ni nuevas dependencias.

## Distribuciones de voto (fase 3)

Barra SVG proporcional compacta, con orden estable a favor / en contra / abstenciones. Azul, violeta y ámbar con contrastes en ambos temas; etiquetas y cifras constituyen la alternativa textual. Los resultados formales mantienen texto explícito en tono neutro. En la tabla por grupo, la barra ocupa la celda del nombre y utiliza el total del grupo; se mantienen columnas de cifras exactas, cero y dato ausente. No dibujar distribuciones incompletas ni confundirlas con participación sobre escaños.

## Comparación parlamentaria

La entrada de portada usa una acción índigo discreta; vista separada con selección por tema, periodo y grupos. Resumen común con barras horizontales y cinco categorías explícitas, sin ranking. Tabla de recuentos exactos en orden de fecha, con región de desplazamiento horizontal confinada al componente en móvil, encabezados semánticos y enlaces a fichas. Sin nuevas dependencias y con variables de ambos temas.

El bloque de comparación incorpora una casilla de discrepancias con criterio explícito, campo de enlace de solo lectura y botón de copia; en móvil el botón ocupa el ancho disponible. El estado de selección no utiliza tachados.

## Situación jurídica

Bloque independiente con etiqueta neutral, alcance de expediente/norma y fecha de revisión, fechas acreditadas y fuentes desplegables. Estado pendiente en tono discreto; los estados no comparten colores de sentido de voto. Resumen compacto en listado; varios instrumentos vinculados se desglosan en ficha. Evitar confundir aprobación con vigencia y no ocultar incertidumbres.

## Noticias y novedades

Tablón cronológico sobrio, con accesos por tipo y recuentos, periodo de 7/30/90 días, fuentes desplegables y estados vacíos honestos. Reutiliza tipografía y paleta existentes, carga diferida y enlaces de retorno.

El acceso a novedades incluye contador compacto de siete días; el resumen semanal desglosa las cuatro categorías con fechas y enlaces, independiente de filtros. Reutiliza el cálculo documental, sin imágenes decorativas ni ranking de relevancia.

## Mi espacio

Marcador compacto con estado accesible en tarjetas, acciones de ficha agrupadas con foco visible y biblioteca de favoritos y búsquedas. Los enlaces de compartir y aportar evidencia son acciones, no fuentes documentales. Mantener botones táctiles y diseño adaptable.

Seguimiento temático con controles táctiles y recuentos; copia local con selector de archivo, resumen y confirmación de sustitución. Aviso explícito de privacidad para canal público.

## Ficha visual de lectura rápida

Iconografía SVG propia y ligera por tema; recorrido interno por botones accesibles (router por hash), resumen de cuatro dimensiones y lectura individual por acto; límite interpretativo con fuentes. Hitos en orden de fecha, sin completar fechas inexistentes. En móvil, tabla de grupos visualmente reorganizada en tarjetas conservando encabezados, cifras y semántica. No usar rojo/verde para juzgar posiciones políticas ni fotografía decorativa.

La cabecera de marca y tema permanece fija arriba durante el desplazamiento (sticky, en el flujo del documento), y la barra principal permanece abajo. La altura efectiva de la cabecera se mide para reservar el margen de desplazamiento de los destinos y no ocultar el foco ni el índice de ficha. Se retiran los enlaces genéricos de regreso en las vistas públicas, incluidas las fichas y los avisos; la navegación inferior conserva la procedencia y los filtros. Se conservan las acciones de contexto, como la ficha asociada a un aviso y el enlace a todas las votaciones desde un expediente. La página 404 estática independiente conserva su enlace de recuperación.

## Portada editorial (2026-12-05)

Se aplica la propuesta visual aprobada: lema a dos líneas en Instrument Sans, contraste índigo, degradado mineral claro o azul profundo oscuro, fachada parlamentaria vectorial decorativa (SVG local sin interacción ni significado político), línea de acento, título funcional semántico y descripción. Los indicadores muestran el total real del catálogo reconciliado, independiente de filtros, y el inicio de la ventana de alcance (2020), sin afirmar exhaustividad. Se conserva fecha de consulta cuando consta y el aviso de cobertura parcial. El SVG es pequeño en móvil y se dispone en columna en escritorio, sin animación ni dependencias. Las fichas, rutas relacionadas, filtros, cabecera y barra inferior no se rediseñan. Prueba de contraste de texto sobre ambos extremos del degradado, reflujo y captura en 320, 390, 800 y 1440 px, ambos temas.

A 480 px o menos, la portada utiliza una composición más compacta: SVG reducido, interlineado y espaciado ajustados, texto funcional breve y métricas legibles. Se mantienen todos los datos y la fecha, sin altura fija ni recorte; la prueba exige menos de 400 px de alto a 320 y 390 px en la escala normal.

## Cabecera de utilidades y autoría (2026-12-05)

Se mantienen altura, símbolo oficial y cuatro destinos inferiores. La cabecera incorpora búsqueda global (abre el catálogo con el parámetro q, sin heredar filtros), alternancia claro/oscuro y diálogo nativo de opciones. El menú contiene información del proyecto, criterios, fuentes, fechas de consulta y revisión independientes, compartir mediante API nativa o copia/enlace, e instalación mediante el evento PWA o instrucciones de navegador si no está disponible. Apariencia: claro, oscuro y automático (elimina la preferencia explícita y sigue el sistema). El progreso de desplazamiento es decorativo, solo en fichas, sin anuncios continuos ni animación. Diálogos accesibles con Escape y retorno de foco, controles de 44 px y reflujo móvil. La autoría aprobada se muestra discretamente en el pie y en Acerca del Observatorio, con el relato de origen y lema secundario. Las vistas informativas no requieren cargar el catálogo para explicar su finalidad. No se añaden fotografías, datos personales adicionales ni nuevas dependencias.


## Márgenes y tarjetas pulsables (2026-12-05)

Los bloques de lectura de la ficha conservan márgenes interiores de al menos 12 px CSS en pantallas estrechas (escala normal), incluida la síntesis `.vote-brief`; los recuentos compactos tienen su propio espaciado y permiten reflujo. No se oculta texto ni se fuerza desplazamiento horizontal de la página. En el listado, toda la superficie de la tarjeta es un acceso directo por puntero al enlace nativo del título, sin añadir un segundo destino de teclado. El favorito mantiene su propia acción. Un desplazamiento superior a 8 px CSS, cancelación del puntero, arrastre o selección de texto no activa la tarjeta; no se bloquea el desplazamiento nativo ni el zoom. Verificar con la matriz de fichas y gestos de Playwright.

En Votaciones, los filtros siguen directamente al encabezado y conservan la alineación con el acceso al listado. La cabecera mantiene el título y las dos métricas. El panel «Cobertura y calidad de los datos» queda en Acerca del Observatorio → Fuentes: conserva qué cubre el catálogo, qué falta, la última votación incluida, las fechas de revisión y los desgloses por año y tema. Solo Fuentes solicita los informes al abrir el panel; el reintento conserva el informe que se cargó correctamente. Debajo de todos los filtros, el botón de ancho completo «Ver fichas de votación» señala el listado con una flecha y lleva el foco al inicio del listado sin cambiar la URL ni los criterios. Cuando no hay filtros, el listado se presenta como «Votaciones» sin repetir el total de la cabecera; al filtrar se anuncia el número de resultados. Se oculta cuando no hay coincidencias y respeta la preferencia de movimiento reducido.

## Enlaces editoriales de las fichas (2026-12-05)

Los títulos de las tarjetas se presentan sin subrayado permanente, con flecha discreta y color de interacción, manteniendo el foco y enlace nativo. Los accesos principales a fuentes utilizan filas con pictograma de documento y flecha; las votaciones relacionadas tienen flecha de navegación. Los enlaces en texto corrido conservan el subrayado para distinguirlos sin depender solo del color. Se mantienen los destinos y las señales de foco, ambos temas y reflujo en móvil.

## Tarjetas de novedades (2026-12-05)

El listado de Novedades reutiliza `VoteCard` y `.vote-list`, con los mismos tokens, jerarquía, recuentos, márgenes y comportamiento de Votaciones. La etiqueta superior identifica el tipo de hecho y la fecha se refiere al hecho; si no es una votación celebrada se explicita la fecha del acto vinculado y a qué corresponde su recuento. La descripción y fuentes de cada novedad se conservan; el desplegable no activa la tarjeta. El resumen semanal permanece compacto para no duplicar el listado. Sin nuevos colores políticos ni dependencias.

## Novedades: propuesta de rediseño fase 1

En la rama de revisión, el encabezado breve precede a los botones de periodo. El resumen del intervalo distingue Actualidad (votaciones y hitos de normas) de Archivo y mejoras (altas históricas y correcciones), y sus indicadores actúan como filtros. La ficha comparte superficie, tipografía y gestos con Votaciones, pero prioriza el título y el hecho fechado. Los recuentos parlamentarios solo se muestran en las tarjetas de votaciones recientes; el resto remite a la ficha relacionada. Las fuentes y la metodología se mantienen accesibles en desplegables. Los recuentos son de hechos, no de leyes ni derechos ganados. La aprobación y pruebas de navegador están pendientes.

## Novedades: síntesis ciudadana

La fase 2 propone explicar la propuesta, colectivos y consecuencia de cada votación con la síntesis ya utilizada en su detalle. Los hitos legales muestran su tipo específico y, cuando hay evidencia, contexto de la medida fechado; no se presenta la consecuencia de la votación como efecto del hito. Los avisos de alcance se mantienen visibles y las fuentes de contexto se diferencian de las del hecho. No se truncan las cautelas. Pendiente de validación y publicación.


## 2026-12-05 · Filtros de Novedades (revisión visual)

- Se corrige el ancho ajustado al contenido heredado por los botones: los periodos ocupan su celda completa, las secciones separan título y recuento en pantallas estrechas y los tipos de novedad se organizan en filas de ancho completo en móvil. Selección de alto contraste, textos y márgenes interiores, sin truncar etiquetas.
- Se añaden pruebas de geometría de texto y controles a siete anchos, en temas claro y oscuro y ambas vistas. Validación y publicación pendientes; se integra en la rama de revisión de fase 2.

## 2026-12-05 · Novedades, fase 3 (revisión)

- Búsqueda sin tildes y por todos los términos; filtros combinables de tema, tipo, periodo y temas seguidos. Recuentos de la sección sobre resultados filtrados y contador general semanal independiente, compartido desde App. Selectores nativos etiquetados, cronología por fecha real y carga progresiva; los enlaces antiguos de página se interpretan como número de bloques visibles.
- Retorno con filtros y posición local de sesión; compartir el hecho por su identificador y fecha, con API nativa o copia de enlace. Los enlaces no contienen preferencias. Mi espacio enlaza a las novedades de temas seguidos. Sin nuevos datos, dependencias ni servicios externos.
- Se añaden pruebas unitarias y de navegador. Pendientes CI y autorización de publicación. Fase 2 publicada y verificada por HTTPS en la ejecución 47567721256.

## 2026-12-05 · Novedades, fase 4 (revisión)

- Distribución diaria de los 40 trabajos del Congreso: 16 para el año vigente, 15 para años anteriores (desde 2025 hasta 2020 en 2026, rotación por año), 9 para catálogos y documentación. Las cuotas son preferencias de selección: se presta capacidad no utilizada a otros bloques. El año vigente cambia automáticamente en enero; el año anterior pasa al histórico. Se conserva el registro y sus puntos de control, el límite de llamadas, el ámbito desde 2020, la exclusión del Senado de la adquisición parlamentaria pública y el horario existente. No se aumenta la cuota de IA ni se automatiza la validación jurídica humana. El flujo semanal sigue preparando borradores, no leyes verificadas.
- Informe opcional compatible con cortes anteriores: trabajos distintos intentados, recuperados, con error y pendientes por bloque en el último día registrado. La fecha de consulta no implica éxito ni cobertura completa. La sección Novedades muestra fuentes, últimas fechas y horario programado, bajo demanda.
- Cronología relacionada bajo demanda por vínculos documentados y claves de normas; al consolidar un mismo hito se conservan todos los votos relacionados sin cambiar su identificador compartible. Se distingue fecha del hecho, incorporación, consulta y revisión cuando constan; no se fabrican hitos ni se promete exhaustividad del historial. Indicadores de explicación separados de la evidencia del hecho.
- Pendientes CI y publicación autorizada. Fase 3 publicada y verificada por HTTPS en la ejecución 47571967634. La primera ejecución real del nuevo reparto requiere comprobar el informe tras activar la revisión en main; los ensayos de PR no consultan fuentes reales ni escriben en el registro público.

## 2026-12-05 · Desglose de votos visible en la ficha (revisión)

- Se elimina el desplegable «Ver votos por grupo». El componente `CongressGroups` aparece directamente debajo del resultado general, antes de los accesos documentales. Mantiene el diseño de tabla en escritorio y tarjetas en móvil, cifras, barras, fuentes y el mensaje explícito cuando no hay desglose. «Ver detalles» conserva su comportamiento. Se ajusta la impresión para permitir que la tabla larga pagine por filas.
- Se actualizan las pruebas de todas las fichas, orden de lectura, teclado, recarga sin conexión y adaptación a dispositivos. No se modifican votos ni datos. Pendiente CI y autorización de publicación.

## 2026-12-05 · Apariencia activa y simplificación de filtros (revisión)

- El botón de cabecera muestra sol en claro y luna en oscuro, incluso cuando se sigue el sistema. Conserva el nombre accesible estable «Modo oscuro», `aria-pressed` y un título que indica el estado y la acción. No cambia la persistencia ni el menú de apariencia.
- Se retira el selector Legislatura de Más filtros. Asunto a ancho completo; año y grupo en la primera fila, resultado y situación jurídica en la segunda, dos columnas iguales desde 576 px y una en móvil estrecho. Los enlaces y búsquedas antiguas con legislatura conservan su semántica y muestran un aviso con acción explícita para eliminar ese criterio sin perder los demás; no se ofrecen nuevas selecciones de legislatura. Sin cambio en el registro ni la identidad parlamentaria.
- Pruebas de iconos, cambios de sistema, persistencia, compatibilidad de rutas antiguas y retícula en seis perfiles. Desglose visible de la ficha publicado y verificado por HTTPS en la ejecución 47575813722. Pendientes CI y autorización de publicación de estos dos ajustes.

## 2026-12-05 · Simplificación de Más filtros (revisión)

- Votaciones conserva Tema como selector principal y solo Asunto o expediente, Año, Resultado y Situación jurídica como criterios adicionales. Se eliminan los selectores de grupo y la casilla de explicación; Situación jurídica ocupa una fila completa. No se restringe por documentación o grupo en nuevas búsquedas, ni se cambian datos, indicadores documentales, fichas o Comparar.
- Por compatibilidad, enlaces y preferencias anteriores con legislatura, grupo o explicación conservan su semántica. Cada criterio retirado activo aparece explícitamente en Más filtros con acción de eliminación individual. No se alteran silenciosamente las búsquedas guardadas. Se actualizan recorridos de enlaces antiguos, reflujo en seis perfiles y ausencia de controles retirados. Pendientes CI y autorización de publicación. La revisión de icono de apariencia y legislatura anterior quedó publicada en 47578907393.

## 2026-12-06 · Lenguaje ciudadano en Cobertura y calidad de los datos (revisión)

- Se reorganizan todos los textos del desplegable de Votaciones en cinco bloques: qué puedes consultar, qué queda fuera y por qué, cuándo se revisó la información, búsqueda de información en el Congreso y revisión del BOE. Etiquetas y avisos explican la diferencia entre localizar, obtener datos y verificar un cambio de derechos. Las cifras no cambian. Las consultas pendientes no equivalen a votaciones faltantes; latestResolved es la fecha más reciente con adquisición resuelta (incluye días sin edición), no la verificación jurídica de todos los días previos. Se mantiene la carga bajo demanda y la alternativa de reconsulta ante un fallo. Sin cambios en datos, automatización ni otras secciones.
- Se actualizan recorridos de texto, reflujo y error/reintento. Pendiente CI y autorización de publicación. La simplificación de filtros fue publicada con HTTPS en 47581467111; esta revisión parte de main 37bf20a, que ya incorpora el nuevo logo parlamentario.

## Mi espacio

Reutiliza la cabecera editorial de Votaciones y el resultado de sus tarjetas. La primera visita muestra una única invitación a guardar votaciones o elegir temas. Los favoritos aparecen primero y la gestión de datos queda en un desplegable independiente de Participación.

## Cabeceras de las cuatro secciones

Votaciones, Novedades, Comparar y Mi espacio comparten `SectionHero`: fondo editorial de Votaciones, textos a dos tonos, tipografía, espaciado y un dibujo lineal por sección. Cada cabecera conserva su título funcional y sus avisos. Solo se muestran métricas de portada donde ya existen.

## 2026-12-07 · Cronología de Novedades

- «Últimas votaciones» es un desplegable abierto inicialmente. Muestra solo actos celebrados del Congreso, de más reciente a más antiguo. Empieza por cinco fichas y permite cargar más. Un periodo sin fichas se señala sin sustituir sus resultados por incorporaciones, correcciones o actos de fuera del intervalo.
- Dentro del panel, «Últimos 7 días», «Últimos 30 días» y «Últimos 90 días» aparecen en una sola fila. Debajo se muestran únicamente las dos fechas del intervalo inclusivo seleccionado. Se abre con 30 días y cambiar el periodo reinicia la página. No se muestran otros filtros ni el texto de zona horaria. Los enlaces antiguos, personalizados y compartidos siguen respetando sus parámetros, incluida la página al volver de una ficha. El registro y la última consulta se explican solo en el panel de actividad, no en la cabecera.
- Las tarjetas de la cronología muestran el tipo y fecha del hecho, un titular breve cuando está cotejado y una sola explicación, con acceso a la ficha y las fuentes del hecho. Los enlaces a vistas especializadas conservan la presentación contextual.
- «Marcar todas como consultadas» solo aparece si hay fichas pendientes de consulta. Cuando no las hay, el estado no ocupa espacio visual y conserva su anuncio accesible. Las fechas y la cobertura documental se consultan en Fuentes; Novedades mantiene su actividad y cola de trabajo, sin duplicar el desglose.
- «Nueva» conserva su significado y el recuento local. «Ya vista» identifica una ficha abierta o marcada como consultada en ese navegador; no se deduce de la referencia inicial ni de las visitas sin detalle de versiones anteriores.

## 2026-12-07 · Otros cambios, sin mezclar con las votaciones

El selector de periodo mantiene los tres botones en una fila, con selección visible y estado accesible. El rango del botón seleccionado queda debajo y admite texto ampliado. Debajo de las votaciones, «Otros cambios» empieza cerrado y respeta el mismo intervalo. Prioriza hitos legales documentados, luego fichas históricas con fecha del acto y de incorporación, y al final correcciones con evidencia del asunto, enmienda o recuento. El historial íntegro sigue disponible. El estado operativo y la cola se consultan en Fuentes; Metodología explica cómo se fechan e identifican las novedades.

## 2026-12-07 · Cómo votan los grupos

- Comparar muestra las siglas elegidas junto a «Compartir». Los selectores completos de grupos, tema y periodo se abren bajo demanda. «Solo discrepancias» y el alcance seleccionado quedan visibles.
- La cifra de discrepancias usa todas las votaciones con recuento completo de los grupos elegidos en el tema y periodo, incluso cuando se filtra la lista. Es la misma muestra de actos para los grupos; las cifras ausentes no equivalen a abstenerse ni a no votar.
- En móvil, cada ficha muestra primero el acto y una línea por grupo con texto y el mismo código cromático que Votaciones. «Ver desglose» abre las tres cifras disponibles; el escritorio conserva una tabla semántica. Las barras y la metodología se consultan en un desplegable.
- Se preservan las rutas y criterios compartidos, y se añade la opción de compartir del dispositivo con copia del enlace como alternativa. No hay cambios en fuentes, recuentos, datos ni automatizaciones.

## Reflujo con letra ampliada (publicado 2026-12-07)

Los controles iconográficos de cabecera conservan blancos táctiles mínimos de 44 px y no duplican su caja al duplicar la letra. La marca y los márgenes estrechos se acotan, y el contador de novedades participa en el flujo de navegación para no cubrir el icono. La lectura puede replegarse sin recortar contenido. [Auditoría y límites](RESPONSIVE_AUDIT.md). Matriz de tres motores validada 180/180 y publicación HTTPS verificada mediante PR 64.

## Otros cambios en filas compactas (2026-12-08)

Usar filas con separadores, icono discreto y título como enlace. Distinguir «Añadida» de «Votada» con fechas semánticas. Mantener el cuerpo principal para votaciones recientes y ofrecer un acceso al bloque secundario sin desplazarlo. Reutiliza superficies y contraste de ambos temas, y se comprueba a 320 px con el texto al 200 %.

## Legibilidad de «Otros cambios» en móvil (2026-12-08)

El cuerpo del desplegable tiene un margen interior común para sus títulos, notas y líneas. Las dos fechas van en líneas propias hasta 460 px; el enlace a todas las correcciones se separa de la acción principal. Se conservan el orden, la etiqueta de lectura y las fuentes.

El acceso «Otros cambios» se alinea con el selector de periodos; muestra su recuento en un distintivo y conserva foco, periodo y apertura. En el listado de votaciones recientes, el contenido y las acciones de fechas y compartir comparten borde y guía interior, sin modificar la navegación ni los datos.
Los encabezados de ambos desplegables conservan su propio borde; no llevan un separador exterior pegado.

## Fichas: contexto visible y detalles breves (2026-12-08)

Después del resultado se muestra «Votaciones relacionadas» solo si hay un vínculo editorial documentado con otra ficha pública; nunca queda dentro de un desplegable, no repite esta votación y no cruza todo un expediente por defecto. En «Ver detalles» se conservan el contenido adicional, fechas relevantes, advertencias esenciales y una lista de fuentes por URL. Se mantiene la fase y el recuento en su lugar original y no se confunde resultado parlamentario con vigencia. Se agrupan las fuentes repetidas sin fusionar referencias con páginas/anclas distintas.

## Separadores de desplegables (2026-12-08)

Si el encabezado del desplegable ya tiene borde, su contenedor no añade una segunda línea. «Ver detalles» mantiene un margen visible después del recuento o de las votaciones relacionadas. Los separadores de las listas marcan la transición entre elementos, no el inicio de la primera fila. El panel interno de «Gestionar mis datos» no encierra su encabezado.
