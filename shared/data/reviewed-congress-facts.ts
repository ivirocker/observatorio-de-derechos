import { congressSourceKey,type CongressRegisterVote } from './congress-register.ts';

/** Explicitly checked decisions, never derived from a majority or the status of an entire dossier.
 * The subject and heading are guards against an accidental reassociation of an identity.
 * Publication is historical; only a documented repeal is asserted as a legal status.
 */
export type ReviewedCongressFact = {
  subject:string; heading:string; part?:string; tallies?:readonly [number,number,number];
  outcome:'approved'|'rejected'; resultText:string; proposal:string; affected:string; consequence:string;
  contentPending?:boolean; detailReason?:string; dossier?:string;
  resultSource:string; sources:readonly string[];
  law?:{title:string;publishedOn:string;source:string;repealedOn?:string};
};
export const congressFactsReviewedOn='2026-12-05';
export const reviewedCongressFacts:Readonly<Record<string,ReviewedCongressFact>> = {
  "congreso-14-20200204-s5-v3": {
    "subject": "Real Decreto-ley 1/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Revalorizar pensiones y otras prestaciones públicas un 0,9 % en 2020, con efectos económicos desde el 1 de enero.",
    "affected": "Pensionistas y perceptores de las prestaciones públicas comprendidas en el decreto.",
    "consequence": "La convalidación mantuvo las medidas de revalorización del ejercicio 2020. No establece por sí sola el importe de años posteriores.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1936",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1936"
    ],
    "law": {
      "title": "Real Decreto-ley 1/2020",
      "publishedOn": "2020-01-15",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501"
    }
  },
  "congreso-14-20200204-s5-v4": {
    "subject": "Real Decreto-ley 2/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Incrementar las retribuciones públicas con carácter general un 2 % en 2020 y prever incrementos adicionales condicionados.",
    "affected": "Personal del sector público incluido en el ámbito de la norma.",
    "consequence": "Se mantuvo el régimen retributivo de 2020; los incrementos adicionales dependían de los requisitos de la norma.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1935",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-909",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1935"
    ],
    "law": {
      "title": "Real Decreto-ley 2/2020",
      "publishedOn": "2020-01-22",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-909"
    }
  },
  "congreso-14-20200204-s5-v6": {
    "subject": "Real Decreto-ley 18/2019,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Prorrogar determinadas medidas fiscales y de cotización, y actualizar coeficientes catastrales para 2020.",
    "affected": "Contribuyentes afectados por los regímenes tributarios y personas o empresas sujetas a las reglas de cotización prorrogadas.",
    "consequence": "Se mantuvo el decreto, incluidas las medidas transitorias para 2020. No todas sus disposiciones tenían la misma duración.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1934",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18611",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1934"
    ],
    "law": {
      "title": "Real Decreto-ley 18/2019",
      "publishedOn": "2019-12-28",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18611"
    }
  },
  "congreso-14-20210128-s70-v1": {
    "subject": "Real Decreto-ley 38/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Adaptar el marco jurídico español al fin del periodo transitorio del Brexit; contiene medidas en materias como asistencia sanitaria y Seguridad Social.",
    "affected": "Personas, trabajadores y operadores económicos afectados por la nueva situación del Reino Unido, según cada disposición.",
    "consequence": "Se convalidó el régimen de adaptación. La aplicación concreta dependía de las condiciones y plazos de cada medida.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1615",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17266",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1615"
    ],
    "law": {
      "title": "Real Decreto-ley 38/2020",
      "publishedOn": "2020-12-30",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17266"
    }
  },
  "congreso-14-20210128-s70-v3": {
    "subject": "Real Decreto-ley 36/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Adaptar procedimientos administrativos, presupuestarios y de contratación para ejecutar el Plan de Recuperación.",
    "affected": "Administraciones y entidades o beneficiarios que intervienen en los proyectos del Plan de Recuperación.",
    "consequence": "Se mantuvo el marco de ejecución del plan; la convalidación no concede por sí misma una subvención individual.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1613",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17340",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1613"
    ],
    "law": {
      "title": "Real Decreto-ley 36/2020",
      "publishedOn": "2020-12-31",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17340"
    }
  },
  "congreso-14-20220201-s147-v3": {
    "subject": "Real Decreto-ley 30/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Mantener medidas sanitarias urgentes frente a la COVID-19, entre ellas las relativas al uso de mascarillas en el marco original.",
    "affected": "Personas sujetas a las medidas sanitarias y colectivos contemplados en el decreto.",
    "consequence": "Se convalidó el decreto en febrero de 2022. No debe interpretarse como una obligación sanitaria vigente en la actualidad.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1856",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1856"
    ],
    "law": {
      "title": "Real Decreto-ley 30/2021",
      "publishedOn": "2021-12-23",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307"
    }
  },
  "congreso-14-20220125-s146-v1": {
    "subject": "Real Decreto-ley 31/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Modificar el régimen económico y fiscal de Canarias y establecer un nuevo plazo de renuncia o revocación en determinados regímenes tributarios.",
    "affected": "Contribuyentes y operadores económicos incluidos en las disposiciones fiscales afectadas.",
    "consequence": "Se convalidaron esas modificaciones y el nuevo plazo. No implica una reducción fiscal general para todos los contribuyentes.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1421",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1421"
    ],
    "law": {
      "title": "Real Decreto-ley 31/2021",
      "publishedOn": "2021-12-29",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654"
    }
  },
  "congreso-14-20220125-s146-v3": {
    "subject": "Real Decreto-ley 28/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Establecer medidas complementarias de reparación y recuperación por la erupción volcánica de La Palma.",
    "affected": "Personas, actividades económicas y administraciones afectadas por la emergencia, en los términos del decreto.",
    "consequence": "Se mantuvieron las medidas de recuperación previstas. El acceso a cada apoyo dependía de sus requisitos específicos.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1419",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1419"
    ],
    "law": {
      "title": "Real Decreto-ley 28/2021",
      "publishedOn": "2021-12-18",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877"
    }
  },
  "congreso-14-20220125-s146-v5": {
    "subject": "Real Decreto-ley 29/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Impulsar la movilidad eléctrica, el autoconsumo y el despliegue de energías renovables mediante medidas regulatorias y de fomento.",
    "affected": "Usuarios y operadores de los ámbitos energético y de movilidad afectados por las disposiciones.",
    "consequence": "Se convalidó el marco de medidas energéticas; no equivale a conceder automáticamente ayudas o descuentos individuales.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1420",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1420"
    ],
    "law": {
      "title": "Real Decreto-ley 29/2021",
      "publishedOn": "2021-12-22",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096"
    }
  },
  "congreso-14-20230124-s230-v1": {
    "subject": "Real Decreto-ley 20/2022,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Mantener un paquete de respuesta económica y social a la guerra de Ucrania, la recuperación de La Palma y situaciones de vulnerabilidad; incluye medidas para el ingreso mínimo vital en 2023.",
    "affected": "Hogares vulnerables y demás colectivos comprendidos en las distintas medidas económicas y sociales.",
    "consequence": "Se convalidó el paquete. Algunas medidas tenían plazos específicos, por lo que su aplicación actual exige revisar las modificaciones posteriores.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2157",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2157"
    ],
    "law": {
      "title": "Real Decreto-ley 20/2022",
      "publishedOn": "2022-12-28",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685"
    }
  },
  "congreso-15-20260127-s156-v2": {
    "subject": "Real Decreto-ley 17/2025,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Regular las bonificaciones de abonos y títulos multiviaje de transporte público en 2026, con condiciones según servicio y ámbito territorial.",
    "affected": "Personas usuarias de los títulos y servicios de transporte incluidos en la norma y administraciones beneficiarias de las ayudas.",
    "consequence": "Se convalidó el decreto el 27 de enero de 2026. Las condiciones y descuentos concretos dependen del servicio, territorio y vigencia aplicable.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2025",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26459",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2025"
    ],
    "law": {
      "title": "Real Decreto-ley 17/2025",
      "publishedOn": "2025-12-24",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26459"
    }
  },
  "congreso-15-20260127-s156-v1": {
    "subject": "Real Decreto-ley 16/2025,",
    "heading": "Convalidación o derogación",
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la convalidación y acordó derogar el real decreto-ley.",
    "proposal": "Prorrogar medidas de protección ante determinadas situaciones de vulnerabilidad, incluidas medidas de vivienda, tributación y Seguridad Social.",
    "affected": "Hogares y demás personas comprendidas en las medidas de protección y contribuyentes afectados.",
    "consequence": "El Congreso acordó derogar el decreto el 27 de enero de 2026; el BOE indica derogación desde el 28 de enero. No permite concluir que todas las protecciones desaparecieran definitivamente: otras normas pueden regularlas.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2024",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26458",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2024"
    ],
    "law": {
      "title": "Real Decreto-ley 16/2025",
      "publishedOn": "2025-12-24",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26458",
      "repealedOn": "2026-01-28"
    }
  },
  "congreso-14-20200211-s6-v1": {
    "subject": "seguimiento y evaluación de los acuerdos del Pacto de Toledo",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      262,
      50,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear un órgano parlamentario de seguimiento de los acuerdos sobre pensiones.",
    "affected": "Pensionistas y trabajadores, de forma indirecta por el ámbito de seguimiento de la comisión.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v2": {
    "subject": "seguimiento y evaluación de los acuerdos del Pacto de Estado en materia de Violencia de Género",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      263,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión que supervise el Pacto de Estado contra la violencia de género.",
    "affected": "Personas afectadas por la violencia de género, indirectamente a través de la supervisión parlamentaria.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v3": {
    "subject": "auditoría de la calidad democrática",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      263,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear un órgano para estudiar calidad democrática, lucha contra la corrupción y reformas institucionales.",
    "affected": "Ciudadanía e instituciones públicas, por el objeto de control parlamentario.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v4": {
    "subject": "Derechos de la Infancia y Adolescencia",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      262,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión parlamentaria especializada en derechos de la infancia y adolescencia.",
    "affected": "Menores de edad, de forma indirecta.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v5": {
    "subject": "Seguridad Vial",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      263,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión dedicada a la seguridad vial.",
    "affected": "Usuarios de las vías y personas afectadas por las políticas de seguridad vial, indirectamente.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v6": {
    "subject": "Estudio de los Problemas de las Adicciones",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      262,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión mixta para estudiar los problemas relacionados con las adicciones.",
    "affected": "Personas afectadas por adicciones y sus familias, indirectamente.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v7": {
    "subject": "Control Parlamentario de la Corporación RTVE",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      314,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión mixta de control parlamentario de RTVE y sus sociedades.",
    "affected": "Usuarios del servicio público audiovisual y la corporación, por el ámbito de supervisión.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200211-s6-v8": {
    "subject": "Coordinación y Seguimiento de la Estrategia Española",
    "heading": "Propuestas de creación de Comisiones",
    "tallies": [
      263,
      51,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la creación de la comisión propuesta.",
    "proposal": "Crear una comisión mixta para seguir y coordinar la estrategia relativa a los Objetivos de Desarrollo Sostenible.",
    "affected": "Ciudadanía, indirectamente a través del seguimiento parlamentario de la estrategia.",
    "consequence": "Se aprobó la constitución del órgano parlamentario. La decisión no modificó directamente prestaciones, requisitos ni derechos individuales.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-7.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200204-s5-v5": {
    "subject": "Tramitación como Proyecto de Ley",
    "heading": "Convalidación o derogación",
    "tallies": [
      122,
      167,
      55
    ],
    "outcome": "rejected",
    "resultText": "No se aprobó tramitar por urgencia el decreto de retribuciones públicas como proyecto de ley.",
    "proposal": "Abrir una tramitación separada que permitiera modificar el decreto de retribuciones públicas.",
    "affected": "Personal del sector público, por el asunto del decreto.",
    "consequence": "El decreto ya había sido convalidado en una votación anterior; rechazar esta tramitación no revocó aquella convalidación.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200204-s5-v7": {
    "subject": "Tramitación como Proyecto de Ley",
    "heading": "Convalidación o derogación",
    "tallies": [
      125,
      160,
      60
    ],
    "outcome": "rejected",
    "resultText": "No se aprobó tramitar por urgencia el decreto tributario y de Seguridad Social como proyecto de ley.",
    "proposal": "Abrir una tramitación legislativa separada para el Real Decreto-ley 18/2019.",
    "affected": "Colectivos sujetos a las medidas tributarias y de Seguridad Social del decreto.",
    "consequence": "Se rechazó este trámite, sin dejar sin efecto la convalidación anterior.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-14-20200204-s5-v8": {
    "subject": "Proposición de reforma del Reglamento",
    "heading": "Tramitación directa y en lectura única",
    "tallies": [
      51,
      281,
      9
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda número 1 de VOX.",
    "proposal": "Modificar la propuesta de reforma del artículo 46.1 del Reglamento mediante la enmienda 1.",
    "affected": "Organización de las comisiones del Congreso.",
    "consequence": "La enmienda no se incorporó mediante esta votación; el texto de conjunto se votó por separado.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "part": "Enmienda 1."
  },
  "congreso-14-20200204-s5-v9": {
    "subject": "Proposición de reforma del Reglamento",
    "heading": "Tramitación directa y en lectura única",
    "tallies": [
      294,
      52,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la reforma del Reglamento en la votación de conjunto.",
    "proposal": "Modificar el artículo 46.1 del Reglamento del Congreso sobre comisiones.",
    "affected": "Organización interna del Congreso y sus comisiones.",
    "consequence": "Se aprobó el texto de conjunto. No es una modificación directa de una prestación ciudadana.",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-6.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "part": "Votación de conjunto"
  },
  "congreso-14-20210318-s85-v1": {
    "subject": "Proposición de Ley Orgánica de regulación de la eutanasia",
    "heading": "Enmiendas del Senado",
    "tallies": [
      198,
      142,
      2
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Modificar la iniciativa de eutanasia mediante las enmiendas llegadas al Congreso, entre ellas la precisión del acceso a las instrucciones previas del paciente.",
    "affected": "Pacientes y profesionales sanitarios.",
    "consequence": "Se aprobó el bloque de cambios. La aprobación del texto de conjunto fue otra votación de la sesión.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=22",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=22",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF"
    ],
    "part": "Votación en bloque de las enmiendas",
    "dossier": "122/000020",
    "contentPending": true,
    "detailReason": "Falta cotejar por separado la redacción y el alcance de todas las enmiendas."
  },
  "congreso-14-20210318-s85-v3": {
    "subject": "sobre el cumplimiento del artículo 27.1 y 27.2",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      181,
      161,
      5
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Promover la libertad de pensamiento y la capacidad crítica del alumnado conforme al derecho constitucional a la educación, mediante un texto transaccional.",
    "affected": "Alumnado y comunidad educativa.",
    "consequence": "Petición parlamentaria no vinculante: esta votación no modificó directamente una ley ni acredita la ejecución de la medida.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31"
    ],
    "dossier": "162/000074",
    "contentPending": true,
    "detailReason": "El acta acredita la aprobación; falta contrastar el texto íntegro del acuerdo."
  },
  "congreso-14-20210318-s85-v4": {
    "subject": "sobre la política del Gobierno en materia de acercamiento de presos",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      153,
      193,
      1
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el acto sometido a votación.",
    "proposal": "Solicitar actuaciones sobre los traslados penitenciarios de presos de ETA y el traspaso de competencias al País Vasco, según la transaccional de VOX y Ciudadanos.",
    "affected": "Personas privadas de libertad, víctimas del terrorismo y administraciones competentes.",
    "consequence": "Petición parlamentaria no vinculante: esta votación no modificó directamente una ley ni acredita la ejecución de la medida.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "dossier": "173/000057",
    "contentPending": true,
    "detailReason": "El acta confirma el rechazo; falta el cotejo íntegro de la transaccional."
  },
  "congreso-14-20210318-s85-v5": {
    "subject": "sus consecuencias en la futura Ley de Vivienda",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      158,
      187,
      2
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el punto 1 de la moción.",
    "proposal": "Incentivos fiscales y seguros para aumentar la oferta de alquiler, mejoras de viviendas arrendadas y fraccionamiento del IVA de primera vivienda.",
    "affected": "Arrendatarios, arrendadores y compradores de primera vivienda.",
    "consequence": "El punto de la moción fue rechazado; no modificó por sí solo las normas de vivienda.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "part": "Punto 1.",
    "dossier": "173/000058"
  },
  "congreso-14-20210318-s85-v6": {
    "subject": "sus consecuencias en la futura Ley de Vivienda",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      145,
      187,
      14
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el punto 2 de la moción.",
    "proposal": "Agilizar licencias urbanísticas, facilitar cambios de uso y mejorar la seguridad jurídica del planeamiento.",
    "affected": "Solicitantes de licencias y administraciones locales.",
    "consequence": "El punto de la moción fue rechazado; no modificó por sí solo las normas de vivienda.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=31",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "part": "Punto 2.",
    "dossier": "173/000058"
  },
  "congreso-14-20210318-s85-v7": {
    "subject": "sus consecuencias en la futura Ley de Vivienda",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      155,
      186,
      5
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el punto 3 de la moción.",
    "proposal": "Simplificar permisos, movilizar suelo público para vivienda social y promover colaboración público-privada para alquiler asequible.",
    "affected": "Demandantes de vivienda asequible, administraciones y promotores.",
    "consequence": "El punto de la moción fue rechazado; no modificó por sí solo las normas de vivienda.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "part": "Punto 3.",
    "dossier": "173/000058"
  },
  "congreso-14-20210318-s85-v8": {
    "subject": "sus consecuencias en la futura Ley de Vivienda",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      161,
      185,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el punto 4 de la moción.",
    "proposal": "Desarrollar las compensaciones a propietarios y arrendadores previstas en el Real Decreto-ley 37/2020 con recursos del Plan Estatal de Vivienda.",
    "affected": "Propietarios y arrendadores incluidos en el régimen de compensación.",
    "consequence": "El punto de la moción fue rechazado; no modificó por sí solo las normas de vivienda.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "part": "Punto 4.",
    "dossier": "173/000058"
  },
  "congreso-14-20210318-s85-v9": {
    "subject": "víctimas del terrorismo de ETA",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      153,
      192,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el acto sometido a votación.",
    "proposal": "Solicitar actuaciones gubernamentales sobre el trato a las víctimas del terrorismo de ETA.",
    "affected": "Víctimas del terrorismo y sus familias.",
    "consequence": "Petición parlamentaria no vinculante: esta votación no modificó directamente una ley ni acredita la ejecución de la medida.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-246.PDF"
    ],
    "dossier": "173/000059",
    "contentPending": true,
    "detailReason": "Falta contrastar el contenido íntegro de la moción."
  },
  "congreso-14-20210318-s85-v10": {
    "subject": "Proposición de Ley Orgánica complementaria de la Ley por la que se modifica la Ley 20/2011",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      293,
      52,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Adaptar la organización judicial al nuevo modelo de Registro Civil y modificar disposiciones penales relativas al blanqueo de capitales.",
    "affected": "Usuarios del Registro Civil, personal de Justicia y sujetos afectados por la regulación penal del blanqueo.",
    "consequence": "Se aprobó el dictamen de la comisión. La votación de conjunto, exigida por el carácter orgánico, se celebró separadamente.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6944"
    ],
    "part": "Votación del Dictamen",
    "dossier": "122/000131"
  },
  "congreso-14-20210318-s85-v11": {
    "subject": "Proposición de Ley Orgánica complementaria de la Ley por la que se modifica la Ley 20/2011",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      294,
      52,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Adaptar la organización judicial al nuevo modelo de Registro Civil y modificar disposiciones penales relativas al blanqueo de capitales.",
    "affected": "Usuarios del Registro Civil, personal de Justicia y sujetos afectados por la regulación penal del blanqueo.",
    "consequence": "El Congreso aprobó el conjunto. La reforma se publicó como Ley Orgánica 6/2021, distinta de la Ley 6/2021 ordinaria.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6944"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000131",
    "law": {
      "title": "Ley Orgánica 6/2021",
      "publishedOn": "2021-04-29",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6944"
    }
  },
  "congreso-14-20210318-s85-v12": {
    "subject": "Proposición de Ley Orgánica de regulación de la eutanasia",
    "heading": "Enmiendas del Senado",
    "tallies": [
      202,
      141,
      2
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Regular la prestación de ayuda para morir, voluntaria y sometida a requisitos, comprobaciones y garantías sanitarias.",
    "affected": "Personas adultas que reúnan los requisitos legales y profesionales sanitarios.",
    "consequence": "La Ley Orgánica 3/2021 se publicó el 25 de marzo de 2021; la entrada en vigor general fue el 25 de junio, excepto el artículo 17, al día siguiente de la publicación. No era una autorización incondicional.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=33",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=33",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000020",
    "law": {
      "title": "Ley Orgánica 3/2021",
      "publishedOn": "2021-03-25",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
    }
  },
  "congreso-14-20201015-s50-v16": {
    "subject": "Proposición de Ley Orgánica de modificación del Código Penal para la erradicación",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      348,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Suprimir la excepción del artículo 156 del Código Penal que permitía autorizar judicialmente la esterilización no consentida en determinados supuestos.",
    "affected": "Personas con discapacidad, especialmente quienes necesitan apoyos para adoptar decisiones sanitarias.",
    "consequence": "La Ley Orgánica 2/2020 eliminó esa excepción y previó reforzar la información accesible y la autonomía del paciente.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-53.PDF#page=128",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-53.PDF#page=128",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345"
    ],
    "part": "Votación de conjunto",
    "dossier": "124/000001",
    "law": {
      "title": "Ley Orgánica 2/2020",
      "publishedOn": "2020-12-17",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345"
    }
  },
  "congreso-14-20220609-s186-v68": {
    "subject": "Proposición de Ley Orgánica de reforma de la Ley Orgánica 5/1985",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      339,
      1,
      2
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Reformar el voto de españoles residentes en el extranjero para eliminar la obligación de solicitarlo previamente.",
    "affected": "Electores españoles residentes en el extranjero inscritos en el censo correspondiente.",
    "consequence": "El Congreso aprobó el texto de conjunto en junio. La reforma culminó con la Ley Orgánica 12/2022, que suprimió el voto rogado y modificó plazos y mecanismos de votación exterior.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-193.PDF#page=104",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-193.PDF#page=104",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-16018"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000122",
    "law": {
      "title": "Ley Orgánica 12/2022",
      "publishedOn": "2022-10-03",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-16018"
    }
  },
  "congreso-14-20210128-s70-v2": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 38/2020",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      249,
      94,
      5
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de adaptación al Brexit.",
    "affected": "Personas y operadores afectados por la adaptación al nuevo marco jurídico del Reino Unido.",
    "consequence": "Se abrió un procedimiento legislativo separado, con posibilidad de enmiendas. No fue una segunda convalidación ni acredita una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-74.PDF#page=100",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-74.PDF#page=100",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17266"
    ]
  },
  "congreso-14-20220201-s147-v4": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 30/2021",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      331,
      4,
      8
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de medidas sanitarias frente a la COVID-19.",
    "affected": "Personas afectadas por las medidas sanitarias de aquel momento.",
    "consequence": "Se abrió un procedimiento legislativo separado, con posibilidad de enmiendas. No fue una segunda convalidación ni acredita una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307"
    ]
  },
  "congreso-14-20220125-s146-v2": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 31/2021",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      151,
      171,
      18
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de fiscalidad de Canarias y plazos tributarios.",
    "affected": "Contribuyentes incluidos en las disposiciones fiscales.",
    "consequence": "No se abrió esa tramitación; la decisión anterior de convalidación no quedó revocada.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=44",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=44",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654"
    ]
  },
  "congreso-14-20220125-s146-v4": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 28/2021",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      144,
      188,
      14
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de recuperación de La Palma.",
    "affected": "Personas y actividades económicas afectadas por la erupción.",
    "consequence": "No se abrió esa tramitación; la decisión anterior de convalidación no quedó revocada.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=45",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=45",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877"
    ]
  },
  "congreso-14-20220125-s146-v6": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 29/2021",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      341,
      4,
      2
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de movilidad eléctrica, autoconsumo y energías renovables.",
    "affected": "Usuarios y operadores de energía y movilidad.",
    "consequence": "Se abrió un procedimiento legislativo separado, con posibilidad de enmiendas. No fue una segunda convalidación ni acredita una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=45",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-153.PDF#page=45",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096"
    ]
  },
  "congreso-14-20230124-s230-v2": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 20/2022",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      345,
      0,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de respuesta económica y social y vulnerabilidad.",
    "affected": "Colectivos incluidos en las medidas económicas y sociales.",
    "consequence": "Se abrió un procedimiento legislativo separado, con posibilidad de enmiendas. No fue una segunda convalidación ni acredita una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-239.PDF#page=3",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-239.PDF#page=3",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685"
    ]
  },
  "congreso-14-20230124-s230-v4": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 1/2023",
    "heading": "Convalidación o derogación de Reales Decretos-leyes",
    "tallies": [
      344,
      1,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Tramitar como ley por urgencia el decreto de incentivos a la contratación y protección social de artistas.",
    "affected": "Trabajadores, empleadores y artistas comprendidos en el decreto.",
    "consequence": "Se abrió un procedimiento legislativo separado, con posibilidad de enmiendas. No fue una segunda convalidación ni acredita una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-239.PDF#page=3",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-239.PDF#page=3",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-625"
    ]
  },
  "congreso-14-20220201-s147-v1": {
    "subject": "industria de muy alto consumo de energía eléctrica",
    "heading": "Toma en consideración de Proposiciones de Ley de Comunidades",
    "tallies": [
      274,
      0,
      67
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la toma en consideración.",
    "proposal": "Reconocer el carácter estratégico de la industria española de elevado consumo eléctrico.",
    "affected": "Empresas electrointensivas, trabajadores del sector y territorios industriales.",
    "consequence": "La Cámara aceptó iniciar la tramitación, sin crear por sí misma los derechos o condiciones propuestos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67"
    ]
  },
  "congreso-14-20220201-s147-v2": {
    "subject": "microempresas, pequeñas y medianas empresas",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      288,
      0,
      55
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la toma en consideración.",
    "proposal": "Obtener estadísticas sobre participación de microempresas y pymes en contratación pública mediante una reforma de transparencia.",
    "affected": "Pymes, microempresas y administraciones contratantes.",
    "consequence": "La Cámara aceptó iniciar la tramitación, sin crear por sí misma los derechos o condiciones propuestos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-154.PDF#page=67"
    ]
  },
  "congreso-14-20200211-s6-v10": {
    "subject": "Orgánica de regulación de la eutanasia",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      203,
      140,
      2
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la toma en consideración.",
    "proposal": "Iniciar el debate legislativo de una proposición de ley orgánica para regular la ayuda para morir.",
    "affected": "Pacientes y profesionales sanitarios afectados por la futura regulación.",
    "consequence": "La Cámara aceptó iniciar la tramitación, sin crear por sí misma los derechos o condiciones propuestos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6"
    ]
  },
  "congreso-14-20200211-s6-v9": {
    "subject": "Estatuto de Autonomía de la Región de Murcia",
    "heading": "Debate de totalidad",
    "tallies": [
      320,
      0,
      20
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Continuar la tramitación de la propuesta de reforma del Estatuto de Autonomía de Murcia.",
    "affected": "Ciudadanía e instituciones de la Región de Murcia.",
    "consequence": "La propuesta superó el debate de totalidad. No equivalía a publicar un nuevo Estatuto.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6"
    ],
    "contentPending": true,
    "detailReason": "Falta contrastar el articulado concreto y su tramitación posterior."
  },
  "congreso-14-20200220-s10-v1": {
    "subject": "Real Decreto-ley 3/2020",
    "heading": "Convalidación o derogación",
    "tallies": [
      185,
      136,
      18
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Incorporar directivas europeas sobre contratación pública sectorial, seguros privados, planes de pensiones y materias tributarias y fiscales.",
    "affected": "Operadores de contratación sectorial, asegurados, participantes en planes de pensiones y contribuyentes comprendidos.",
    "consequence": "Se convalidó el decreto publicado el 5 de febrero de 2020; cada ámbito tenía disposiciones y plazos propios.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-2897",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-2897",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1651"
    ],
    "law": {
      "title": "Real Decreto-ley 3/2020",
      "publishedOn": "2020-02-05",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1651"
    }
  },
  "congreso-14-20230124-s230-v3": {
    "subject": "Real Decreto-ley 1/2023",
    "heading": "Convalidación o derogación",
    "tallies": [
      200,
      0,
      146
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el acto sometido a votación.",
    "proposal": "Reordenar incentivos a la contratación estable mediante bonificaciones y mejorar la protección social de las personas artistas.",
    "affected": "Empleadores, trabajadores y artistas comprendidos en el decreto.",
    "consequence": "Se convalidó el decreto, con fechas de entrada en vigor y condiciones distintas según medida; no todas las bonificaciones se aplican a cualquier contrato.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2156",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2156",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-625"
    ],
    "law": {
      "title": "Real Decreto-ley 1/2023",
      "publishedOn": "2023-01-11",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-625"
    }
  },
  "congreso-14-20230518-s262-v1": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      147,
      163,
      9
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmienda 85: precisar el deber de conservar documentación contractual y precontractual de servicios financieros durante un mínimo de seis años.",
    "affected": "Clientes y entidades financieras.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmienda 85.",
    "dossier": "121/000134"
  },
  "congreso-14-20230518-s262-v2": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      147,
      171,
      1
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmienda 86: modificar el artículo 42 sobre las reclamaciones que darían lugar a resolución vinculante de la Autoridad, incluido el umbral económico.",
    "affected": "Clientes con reclamaciones y entidades financieras.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmienda 86.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "El extracto mezcla las cifras de la redacción y de la propuesta; falta verificar el umbral exacto."
  },
  "congreso-14-20230518-s262-v3": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      144,
      172,
      3
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmiendas 117 y 142 (artículos 2 y 44). La 142 proponía consultar al supervisor financiero competente antes de establecer un criterio común de resolución.",
    "affected": "Clientes, supervisores y entidades financieras.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmiendas 117 y 142.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "La redacción de la enmienda 117 no está cotejada íntegramente."
  },
  "congreso-14-20230518-s262-v4": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      9,
      304,
      6
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmienda 119: delimitar cuándo una cláusula podía considerarse abusiva a efectos del proyecto, mediante determinados precedentes judiciales.",
    "affected": "Clientes con contratos financieros y entidades financieras.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmienda 119.",
    "dossier": "121/000134"
  },
  "congreso-14-20230518-s262-v5": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      95,
      222,
      2
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmiendas 125 y 134: propuestas relativas a los artículos 5 y 38 del proyecto.",
    "affected": "Clientes y entidades afectados por las disposiciones del proyecto.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmiendas 125 y 134.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "Falta el contenido íntegro de las dos enmiendas."
  },
  "congreso-14-20230518-s262-v6": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      92,
      219,
      7
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmienda 133: delimitar los supuestos de informe preceptivo del Comité Consultivo respecto a normas de conducta financiera y otros órganos supervisores.",
    "affected": "Órganos consultivos, supervisores financieros y usuarios afectados por la regulación.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmienda 133.",
    "dossier": "121/000134"
  },
  "congreso-14-20230518-s262-v7": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      12,
      304,
      3
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmienda 151: incorporar el personal de los servicios de reclamaciones a la nueva Autoridad, posibilidad de pedir permanecer en el organismo anterior en quince días hábiles y compatibilizar funciones para reclamaciones pendientes.",
    "affected": "Personal de los servicios de reclamaciones.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmienda 151.",
    "dossier": "121/000134"
  },
  "congreso-14-20230518-s262-v8": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      145,
      173,
      1
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Resto de enmiendas mantenidas de Ciudadanos: artículos 13, 42, 43 y 53 y apartados de exposición de motivos, excluidos los cambios votados por separado.",
    "affected": "Clientes y entidades financieras.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Resto de las enmiendas.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "Falta cotejar individualmente el texto del bloque."
  },
  "congreso-14-20230518-s262-v9": {
    "subject": "Proyecto de Ley por la que se crea la Autoridad Administrativa Independiente de Defensa del Cliente Financiero",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "tallies": [
      22,
      296,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda o el bloque votado.",
    "proposal": "Enmiendas 18, 19 y 26 del Grupo Plural: artículos 3.2.a, 3.2.d y nueva letra del artículo 10.2.",
    "affected": "Colectivos y entidades comprendidos en esos artículos.",
    "consequence": "El cambio o bloque fue rechazado. No se incorporó mediante este acto; no equivale al rechazo del proyecto completo ni acredita un cambio vigente de derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF"
    ],
    "part": "Enmiendas 18, 19 y 26.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "Falta el contenido íntegro de las tres enmiendas."
  }
};
const normalize=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
export function reviewedCongressFact(row:CongressRegisterVote):ReviewedCongressFact|undefined {
  const identity=congressSourceKey(row.url);
  const fact=identity&&reviewedCongressFacts[identity.id];
  if(!fact||identity.date!==row.date||!normalize(row.subject??row.title).includes(normalize(fact.subject))||!normalize(row.heading??'').includes(normalize(fact.heading)))return;
  // RDL resolutions refer only to the convalidation itself, never a later procedural vote.
  if(fact.law&&!normalize(row.subject??row.title).startsWith(normalize(fact.subject)))return;
  if(fact.part&&!normalize(row.subsection.join(' ')).includes(normalize(fact.part)))return;
  if(fact.tallies&&[row.tallies.for,row.tallies.against,row.tallies.abstentions].some((value,index)=>value!==fact.tallies![index]))return;
  return fact;
}
