import { congressSourceKey,type CongressRegisterVote } from './congress-register.ts';

/** Explicitly checked decisions, never derived from a majority or the status of an entire dossier.
 * The subject and heading are guards against an accidental reassociation of an identity.
 * Publication is historical; only a documented repeal is asserted as a legal status.
 */
export type ReviewedCongressFact = {
  subject:string; heading:string; part?:string; tallies?:readonly [number,number,number];
  outcome:'approved'|'rejected'; resultText:string; proposal:string; affected:string; consequence:string;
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
      "publishedOn": "2021-12-24",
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
