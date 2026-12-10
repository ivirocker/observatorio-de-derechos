// Notas documentales por identidad oficial. Los localizadores identifican el material y no acreditan por sí solos su redacción completa.
export type CongressNote = { summary: string; detailPending?: boolean; sources?: string[]; dossier?: string; locator?: string; detailReason?: string };
export const reviewedCongressNotes: Record<string, CongressNote> = {
  "congreso-14-20201015-s50-v16": {
    "summary": "Se votó la reforma penal para eliminar la excepción que permitía autorizar la esterilización de personas con discapacidad sin su consentimiento."
  },
  "congreso-14-20200204-s5-v1": {
    "summary": "Se decidió si iniciar el estudio de una reforma del Reglamento del Congreso sobre la organización de las comisiones."
  },
  "congreso-14-20200204-s5-v2": {
    "summary": "Se decidió si esa reforma del Reglamento podía tramitarse directamente en una sola lectura en vez de seguir el procedimiento ordinario."
  },
  "congreso-14-20200204-s5-v3": {
    "summary": "Se decidió mantener el decreto que elevaba las pensiones y determinadas prestaciones públicas un 0,9 % desde enero de 2020.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501"
    ]
  },
  "congreso-14-20200204-s5-v4": {
    "summary": "Se decidió mantener el decreto sobre retribuciones públicas en 2020, que fijaba un incremento general del 2 % y contemplaba incrementos adicionales condicionados.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-909"
    ]
  },
  "congreso-14-20210318-s85-v1": {
    "summary": "Se votó el bloque de cambios que el Senado había introducido en la proposición de eutanasia. Entre ellos, precisiones sobre el acceso del médico a las instrucciones previas del paciente y los plazos de denegación y consulta. El bloque fue aprobado, por separado de la votación final de conjunto.",
    "detailPending": true,
    "dossier": "122/000020",
    "locator": "BOCG 46-8, enmiendas del Senado; Diario de Sesiones 89, votación en bloque.",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-B-46-8.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=1",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=2",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-9.PDF#page=7"
    ],
    "detailReason": "Se acredita la aprobación del bloque y se han contrastado los artículos 6.4, 7.2 y 8.3; no se ha cotejado individualmente toda la redacción de las demás enmiendas."
  },
  "congreso-14-20210318-s85-v2": {
    "summary": "Se votó una propuesta transaccional para considerar el medio rural en las políticas públicas. El Diario de Sesiones corregido declara aprobada la propuesta, pero el número de abstenciones difiere del registro agregado.",
    "detailPending": true,
    "dossier": "162/000552",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=30"
    ],
    "locator": "Diario de Sesiones 89-C1, página 30.",
    "detailReason": "El registro indica 197 votos a favor, 0 en contra y 149 abstenciones. El Diario corregido indica 197 a favor, 0 en contra y 150 abstenciones. Se mantienen los recuentos del fichero oficial y queda pendiente reconciliar el desglose; el resultado formal del acta es aprobación."
  },
  "congreso-14-20210318-s85-v3": {
    "summary": "Se propuso fomentar en la enseñanza la libertad de pensamiento y la capacidad del alumnado para formarse su propio criterio, mediante un texto acordado entre varios grupos."
  },
  "congreso-14-20210318-s85-v4": {
    "summary": "El Congreso votó y rechazó el texto transaccional de Ciudadanos y VOX sobre traslados de presos condenados por delitos de ETA y transferencia de competencias penitenciarias al País Vasco (153 a favor, 193 en contra y una abstención). No se votaba directamente la ejecución de un traslado individual.",
    "detailPending": true,
    "locator": "Diario de Sesiones 89, páginas 4 y 31; BOCG 246, mociones.",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "detailReason": "Consta el resultado y la identificación de la transaccional; falta cotejar su redacción completa."
  },
  "congreso-14-20210318-s85-v5": {
    "summary": "Punto 1: ampliar la oferta de alquiler mediante incentivos fiscales y seguros, favorecer las mejoras de las viviendas arrendadas y permitir fraccionar el IVA de la primera vivienda. El punto fue rechazado.",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-D-246.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-89-C1.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20210318-s85-v6": {
    "summary": "Punto 2: modificar las normas urbanísticas para acelerar licencias, facilitar cambios de uso y mejorar la seguridad jurídica del planeamiento. El punto fue rechazado.",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-D-246.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-89-C1.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20210318-s85-v7": {
    "summary": "Punto 3: simplificar los permisos de construcción, movilizar suelo público para vivienda social y promover acuerdos público-privados para aumentar el alquiler asequible. El punto fue rechazado.",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-D-246.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-89-C1.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20210318-s85-v8": {
    "summary": "Punto 4: desarrollar reglamentariamente las compensaciones a propietarios y arrendadores previstas en el Real Decreto-ley 37/2020, utilizando recursos del Plan Estatal de Vivienda. El punto fue rechazado.",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-D-246.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-89-C1.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20210318-s85-v9": {
    "summary": "Se votó una moción que solicitaba actuaciones del Gobierno respecto del trato a las víctimas del terrorismo de ETA. Se trataba de una petición política, no de un cambio automático de las indemnizaciones ni de otros derechos legales. El pleno rechazó la moción.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF",
      "https://www.congreso.es/es/web/guest/busqueda-de-iniciativas?_iniciativas_id=173%2F000059&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "locator": "Diario de Sesiones 89 y BOCG 246, apartado de mociones.",
    "detailReason": "La petición concreta debe cotejarse en el texto íntegro de la moción y sus enmiendas.",
    "dossier": "173/000059"
  },
  "congreso-14-20210318-s85-v10": {
    "summary": "Se sometió a votación el texto preparado por la comisión para adaptar la legislación judicial y penal a la reforma del Registro Civil."
  },
  "congreso-14-20210318-s85-v11": {
    "summary": "Se votó el conjunto de la reforma orgánica que complementaba los cambios del Registro Civil y de la legislación judicial y penal."
  },
  "congreso-14-20210318-s85-v12": {
    "summary": "Se votó el conjunto de la ley orgánica que regulaba la ayuda médica para morir bajo determinadas condiciones y garantías."
  },
  "congreso-14-20220825-s196-v2": {
    "summary": "Se decidió si mantener el decreto que reformaba las cotizaciones de los autónomos en función de sus rendimientos y la protección por cese de actividad."
  },
  "congreso-14-20220825-s196-v3": {
    "summary": "Se votó si abrir la tramitación urgente como proyecto de ley de la reforma de cotización y cese de actividad de los autónomos. No era una segunda convalidación del decreto."
  },
  "congreso-14-20220609-s186-v68": {
    "summary": "Se votó el conjunto de la reforma electoral destinada a facilitar que los españoles residentes en el extranjero ejercieran el derecho de voto."
  },
  "congreso-14-20220203-s149-v1": {
    "summary": "La enmienda 7 del Grupo Vasco proponía añadir una disposición final a la reforma penal sobre acoso en clínicas de interrupción del embarazo. Se votó esa disposición, no la totalidad del nuevo delito.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=15",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=28"
    ],
    "dossier": "122/000143",
    "locator": "BOCG B 167-4, páginas 15 y 28, enmienda 7.",
    "detailReason": "Identificada la disposición final nueva; el alcance de su redacción íntegra requiere cotejo."
  },
  "congreso-14-20220203-s149-v2": {
    "summary": "Se votó en bloque las modificaciones del Grupo Popular a la reforma penal sobre acoso en clínicas de interrupción del embarazo. El índice oficial identifica propuestas sobre la exposición de motivos (8), el artículo que creaba el nuevo delito (9) y las disposiciones finales (10 y 11). No era una aprobación de toda la ley.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=28"
    ],
    "dossier": "122/000143",
    "locator": "BOCG B 167-4, índice de enmiendas al articulado, página 28.",
    "detailReason": "El índice permite localizar las propuestas; falta confirmar cuáles quedaron vivas y cotejar su texto exacto."
  },
  "congreso-14-20220201-s147-v1": {
    "summary": "Se decidió si iniciar la tramitación de la propuesta asturiana para reconocer como estratégica la industria española que consume grandes cantidades de electricidad."
  },
  "congreso-14-20220201-s147-v2": {
    "summary": "Se decidió si iniciar una reforma de transparencia para disponer de estadísticas sobre la participación de pequeñas y medianas empresas en los contratos públicos."
  },
  "congreso-14-20220201-s147-v3": {
    "summary": "Se decidió mantener o derogar el decreto de prevención de la COVID-19 que regulaba, entre otras medidas, el uso de mascarillas también en exteriores con excepciones.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307"
    ]
  },
  "congreso-14-20220201-s147-v4": {
    "summary": "Se decidió si tramitar como proyecto de ley urgente el decreto de prevención de la COVID-19, abriendo la posibilidad de introducir enmiendas.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307"
    ]
  },
  "congreso-14-20220125-s146-v1": {
    "summary": "Se decidió mantener o derogar la adaptación de incentivos fiscales canarios y la ampliación del plazo para renunciar o revocar determinados regímenes tributarios hasta finales de enero de 2022.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654"
    ]
  },
  "congreso-14-20220125-s146-v2": {
    "summary": "Se decidió si tramitar urgentemente como ley el decreto de incentivos fiscales canarios y plazos tributarios.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654"
    ]
  },
  "congreso-14-20220125-s146-v3": {
    "summary": "Se decidió mantener o derogar las medidas adicionales para reparar daños del volcán de La Palma y apoyar a hogares, trabajadores y la recuperación económica de la isla.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877"
    ]
  },
  "congreso-14-20220125-s146-v4": {
    "summary": "Se decidió si el decreto de ayudas y recuperación de La Palma debía tramitarse como proyecto de ley urgente.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877"
    ]
  },
  "congreso-14-20220125-s146-v5": {
    "summary": "Se decidió mantener o derogar las medidas para facilitar la recarga de vehículos eléctricos, el autoconsumo y las renovables; incluían reducir ciertas cargas administrativas de instalaciones pequeñas.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096"
    ]
  },
  "congreso-14-20220125-s146-v6": {
    "summary": "Se decidió si tramitar como proyecto de ley urgente el decreto de movilidad eléctrica, autoconsumo y energías renovables.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096"
    ]
  },
  "congreso-14-20230518-s262-v1": {
    "summary": "Se sometieron a votación las enmiendas 85 del Grupo Vasco al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 85: apartado 5 del artículo 35.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 1.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v2": {
    "summary": "Se sometieron a votación las enmiendas 86 del Grupo Vasco al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 86: artículo 42.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 2.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v3": {
    "summary": "Se sometieron a votación las enmiendas 117 y 142 de Ciudadanos al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 117 y 142: artículos 2 y 44. En la enmienda 142 se proponía recabar previamente la opinión del supervisor financiero competente al establecer un criterio común para resolver reclamaciones. El texto exacto de la 117 no se ha cotejado.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 3.",
    "detailReason": "Está documentada la enmienda 142; la 117 solo está localizada en el artículo 2."
  },
  "congreso-14-20230518-s262-v4": {
    "summary": "Se sometieron a votación las enmiendas 119 de Ciudadanos al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 119: artículo 2.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 4.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v5": {
    "summary": "Se sometieron a votación las enmiendas 125 y 134 de Ciudadanos al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 125 y 134: artículos 5 y 38.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 5.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v6": {
    "summary": "Se sometieron a votación las enmiendas 133 de Ciudadanos al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 133: artículo 20.5.b.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 6.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v7": {
    "summary": "La enmienda 151 de Ciudadanos proponía incorporar automáticamente a la nueva autoridad de defensa del cliente financiero al personal de los servicios de reclamaciones de los supervisores. Podría solicitar permanecer en su organismo anterior en un plazo de quince días hábiles, sujeto a aceptación. También preveía compatibilizar funciones para tramitar reclamaciones ya iniciadas. Se votó esa disposición transitoria, no el conjunto del proyecto.",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF#page=107",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5, páginas 106-107, enmienda 151; Diario de Sesiones 271, votación 7."
  },
  "congreso-14-20230518-s262-v8": {
    "summary": "Se sometieron a votación las enmiendas restantes de Ciudadanos al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: restantes: artículos 13, 42, 43, 53 y apartados IV y V de la exposición de motivos, según el listado de enmiendas mantenidas, excluidas las votadas por separado.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 8.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-14-20230518-s262-v9": {
    "summary": "Se sometieron a votación las enmiendas 18, 19 y 26 del Grupo Plural al proyecto para crear un organismo independiente que resolviera reclamaciones de clientes frente a entidades financieras por vía extrajudicial. No se votaba el proyecto completo. Localización de la propuesta: 18, 19 y 26: artículos 3.2.a, 3.2.d y 10.2 (nueva letra).",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF"
    ],
    "dossier": "121/000134",
    "locator": "BOCG A 134-5 (texto e índice de enmiendas), A 134-7 (enmiendas mantenidas) y Diario de Sesiones 271, votación 9.",
    "detailReason": "El artículo o apartado está identificado; no se atribuye a la enmienda una redacción concreta sin cotejar su texto completo."
  },
  "congreso-15-20240620-s49-v19": {
    "summary": "Se votó mantener o derogar la reforma de los subsidios por desempleo y de determinadas medidas de conciliación familiar y laboral."
  },
  "congreso-15-20240110-s15-v3": {
    "summary": "Se votó si mantener el decreto anterior de reforma de la protección asistencial por desempleo y de medidas de conciliación."
  },
  "congreso-15-20250910-s130-v10": {
    "summary": "El Congreso votó juntas tres enmiendas para devolver al Gobierno el proyecto de jornada laboral, registro horario y desconexión digital. Las presentaron Junts per Catalunya, VOX y el Grupo Popular. No se votó el articulado: votar a favor de devolver el proyecto no era votar a favor de reducir la jornada.",
    "locator": "BOCG A-58-2: texto de las tres enmiendas. Expediente 121/000058, sesión 130, voto 10: votación conjunta.",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-58-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20250212-s91-v3": {
    "summary": "Se votó una petición al Gobierno sobre la asistencia sanitaria a las personas migrantes que llegaban a Canarias. No equivalía a aprobar una ley sanitaria."
  },
  "congreso-15-20250212-s91-v12": {
    "summary": "Se votó mantener o derogar un decreto con medidas económicas, de transporte, Seguridad Social y protección frente a la vulnerabilidad."
  },
  "congreso-15-20250122-s89-v1": {
    "summary": "Se votó mantener o derogar un paquete de medidas económicas, fiscales, de transporte, Seguridad Social y protección social."
  },
  "congreso-15-20260930-s202-v1": {
    "summary": "Se votó una petición para que el Gobierno aplicara correctamente en España el marco europeo de migración y asilo."
  },
  "congreso-15-20260930-s202-v2": {
    "summary": "Se propuso promover en Europa un mecanismo excepcional de contribución sobre beneficios extraordinarios de las empresas energéticas."
  },
  "congreso-15-20260930-s202-v3": {
    "summary": "Se votó el punto 1 de una moción sobre las subidas del precio de la energía y sus efectos en la economía familiar. La fuente de resultados no reproduce la medida concreta de ese punto.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV"
    ],
    "dossier": "173/000194",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 3, expediente 173/000194.",
    "detailReason": "La página oficial identifica este apartado y su resultado, pero no se ha podido recuperar el texto íntegro de la moción o de sus enmiendas. No se puede determinar la medida concreta sin ese texto."
  },
  "congreso-15-20260930-s202-v4": {
    "summary": "Se votó el punto 2 de una moción sobre las subidas del precio de la energía y sus efectos en la economía familiar. La fuente de resultados no reproduce la medida concreta de ese punto.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV"
    ],
    "dossier": "173/000194",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 4, expediente 173/000194.",
    "detailReason": "La página oficial identifica este apartado y su resultado, pero no se ha podido recuperar el texto íntegro de la moción o de sus enmiendas. No se puede determinar la medida concreta sin ese texto."
  },
  "congreso-15-20260930-s202-v5": {
    "summary": "Se votó el punto 3 de una moción sobre las subidas del precio de la energía y sus efectos en la economía familiar. La fuente de resultados no reproduce la medida concreta de ese punto.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV"
    ],
    "dossier": "173/000194",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 5, expediente 173/000194.",
    "detailReason": "La página oficial identifica este apartado y su resultado, pero no se ha podido recuperar el texto íntegro de la moción o de sus enmiendas. No se puede determinar la medida concreta sin ese texto."
  },
  "congreso-15-20260930-s202-v6": {
    "summary": "Se votó una moción sobre la actuación gubernamental en relación con la situación de seguridad en Ceuta.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV"
    ],
    "dossier": "173/000195",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 6, expediente 173/000195.",
    "detailReason": "La página oficial identifica este apartado y su resultado, pero no se ha podido recuperar el texto íntegro de la moción o de sus enmiendas. No se puede determinar la medida concreta sin ese texto."
  },
  "congreso-15-20260930-s202-v7": {
    "summary": "Se votaron juntos los puntos 1, 2 y 4 del primer bloque de una moción sobre la gestión de Defensa en Ceuta. No se votaba el resto de la moción. Este bloque fue rechazado. El expediente oficial consta como aprobado con modificaciones.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=173/000196&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "173/000196",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 7, expediente 173/000196.",
    "detailReason": "El expediente y el resultado de este bloque están confirmados; el texto concreto de las medidas no se ha recuperado."
  },
  "congreso-15-20260930-s202-v8": {
    "summary": "Se votó por separado el punto 3 del primer bloque de la moción sobre la gestión de Defensa en Ceuta. Este punto fue aprobado. El expediente oficial consta como aprobado con modificaciones.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=173/000196&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "173/000196",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 8, expediente 173/000196.",
    "detailReason": "El expediente y el resultado de este bloque están confirmados; el texto concreto de las medidas no se ha recuperado."
  },
  "congreso-15-20260930-s202-v9": {
    "summary": "Se votó el segundo bloque de la moción sobre la gestión de Defensa en Ceuta, por separado del primer bloque. Este bloque fue aprobado. El expediente oficial consta como aprobado con modificaciones.",
    "detailPending": true,
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=173/000196&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "173/000196",
    "locator": "XV legislatura, sesión 202 del 30/09/2026, votación 9, expediente 173/000196.",
    "detailReason": "El expediente y el resultado de este bloque están confirmados; el texto concreto de las medidas no se ha recuperado."
  },
  "congreso-15-20260930-s202-v10": {
    "summary": "Se votó si devolver al Gobierno el proyecto de medidas contra la violencia vicaria. Rechazar la devolución permitía que continuara su tramitación, sin aprobar todavía la ley.",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52420&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260930-s202-v11": {
    "summary": "Se votó el dictamen sobre el acuerdo de cooperación técnica y financiera entre España y Ucrania."
  },
  "congreso-15-20260930-s202-v12": {
    "summary": "Se votó el dictamen del convenio para establecer una comisión internacional de reclamaciones para Ucrania."
  },
  "congreso-15-20260930-s202-v13": {
    "summary": "Se votó el acuerdo con Uzbekistán para eliminar recíprocamente el requisito de visado de los titulares de pasaporte diplomático, no de todos los viajeros."
  },
  "congreso-15-20260930-s202-v14": {
    "summary": "Se votó el dictamen sobre el acuerdo bilateral con Brasil en materia de transporte aéreo."
  },
  "congreso-15-20260930-s202-v15": {
    "summary": "Se votó el dictamen sobre el protocolo adicional de la convención iberoamericana de derechos de las personas jóvenes."
  },
  "congreso-15-20260930-s202-v16": {
    "summary": "Se votó el acuerdo con Arabia Saudí de exención recíproca de visado para pasaportes diplomáticos, especiales y de servicio, no para el turismo general."
  },
  "congreso-15-20260930-s202-v17": {
    "summary": "Se decidió si conceder seis meses más a la comisión parlamentaria que investigaba el apagón del 28 de abril de 2025."
  },
  "congreso-15-20260930-s202-v18": {
    "summary": "Se decidió si ampliar seis meses el plazo de los trabajos de la subcomisión sobre discursos de odio."
  },
  "congreso-15-20260930-s202-v19": {
    "summary": "Se decidió si el Pleno, en vez de la comisión, asumiría la deliberación y votación final de un proyecto sobre educación y condiciones de la docencia no universitaria."
  },
  "congreso-15-20260930-s202-v20": {
    "summary": "Se votó un dictamen sobre la declaración de actividades de diputados. No se estaba aprobando una ley general."
  },
  "congreso-15-20260930-s202-v21": {
    "summary": "Se votó un dictamen relativo a una solicitud de autorización parlamentaria para un procedimiento judicial que afectaba a un diputado. No era una declaración de culpabilidad."
  },
  "congreso-15-20260929-s201-v1": {
    "summary": "Se decidió si iniciar la tramitación de una reforma del curso de selección de aspirantes a la carrera judicial."
  },
  "congreso-15-20260929-s201-v2": {
    "summary": "Se decidió si iniciar la tramitación de una propuesta para reducir la tasa máxima de alcohol permitida al conducir. No era todavía la aprobación del nuevo límite."
  },
  "congreso-15-20260127-s156-v1": {
    "summary": "Se votó si mantener el decreto de prórroga de medidas de vulnerabilidad social, tributación y Seguridad Social, que incluía protección frente a ciertos desahucios. El Congreso acordó derogarlo.",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26458",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2024"
    ]
  }
};
