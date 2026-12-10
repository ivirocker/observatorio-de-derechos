import { congressSourceKey,type CongressRegisterVote } from './congress-register.ts';

/** Explicitly checked decisions, never derived from a majority or the status of an entire dossier.
 * The subject and heading are guards against an accidental reassociation of an identity.
 * Publication is historical; only a documented repeal is asserted as a legal status.
 */
export type ReviewedCongressFact = {
  subject:string; heading:string; part?:string; tallies?:readonly [number,number,number];
  outcome:'approved'|'rejected'; resultText:string; proposal:string; affected:string; consequence:string;
  reviewedOn?:string; contentPending?:boolean; detailReason?:string; dossier?:string;
  resultSource:string; sources:readonly string[];
  boeDocumentLabels?:Readonly<Record<string,string>>;
  law?:{title:string;publishedOn:string;source:string;repealedOn?:string};
};
export const congressFactsReviewedOn='2026-12-05';
export const reviewedCongressFacts:Readonly<Record<string,ReviewedCongressFact>> = {
  "congreso-15-20260916-s198-v16": {
    "subject": "Real Decreto-ley 21/2026, de 25 de agosto, de transparencia e integridad de las actividades de los grupos de interés.",
    "heading": "Convalidación o derogación de Reales Decretos-leyes.",
    "tallies": [
      155,
      179,
      12
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la convalidación del decreto.",
    "proposal": "Regular la actividad de influencia ante la Administración General del Estado mediante un registro público y obligaciones de información e integridad.",
    "affected": "Ciudadanía, grupos de interés y responsables públicos estatales.",
    "consequence": "El Congreso rechazó la convalidación y acordó derogar el decreto el 16 de septiembre; la resolución se publicó el 18 de septiembre. No se afirma que otras normas de transparencia quedaran derogadas.",
    "reviewedOn": "2026-12-08",
    "dossier": "130/000052",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000052&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2026-18148",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19419"
    ],
    "law": {
      "title": "Real Decreto-ley 21/2026, de 25 de agosto",
      "publishedOn": "2026-08-26",
      "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2026-18148",
      "repealedOn": "2026-09-16"
    }
  },
  "congreso-15-20260916-s198-v37": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo segundo cuarenta y seis bis.",
    "tallies": [
      162,
      179,
      6
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda.",
    "proposal": "Reforzar recursos públicos y concertados para personas dependientes menores de 65 años, incluidos servicios sanitarios, terapéuticos y de ocio.",
    "affected": "Personas menores de 65 años en situación de dependencia y sus familias.",
    "consequence": "Se rechazó la enmienda al artículo segundo cuarenta y seis bis; no se incorporó esa obligación específica mediante este voto. No elimina las demás prestaciones de dependencia.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v38": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo segundo cuarenta y seis ter.",
    "tallies": [
      338,
      2,
      6
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Coordinar los sistemas de información estatales, autonómicos y locales de dependencia e impulsar procedimientos telemáticos con garantías de protección de datos.",
    "affected": "Solicitantes y beneficiarios de dependencia y administraciones gestoras.",
    "consequence": "La Ley 4/2026 incorporó la medida en la disposición adicional vigesimosegunda de la Ley 39/2006. No acredita que todos los sistemas estén ya conectados.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v39": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo segundo cuarenta y ocho.",
    "tallies": [
      195,
      150,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Establecer criterios mínimos comunes para servicios de apoyo a familiares y convivientes que cuidan en el hogar, como orientación, apoyo psicológico, respiro y formación.",
    "affected": "Personas cuidadoras no profesionales y personas dependientes atendidas en casa.",
    "consequence": "La Ley 4/2026 incorpora el mandato en la disposición final cuarta bis de la Ley 39/2006, con seis meses para acordar criterios. No garantiza una prestación individual inmediata.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v41": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición adicional vigesimosegunda (nueva).",
    "tallies": [
      174,
      157,
      15
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Fijar un plazo máximo de seis meses para que comunidades autónomas e IMSERSO adapten los sistemas de gestión de dependencia al nuevo marco legal.",
    "affected": "Solicitantes y beneficiarios de dependencia y organismos gestores.",
    "consequence": "La medida figura en la disposición adicional vigesimoprimera de la Ley 4/2026. El plazo no implica que la adaptación ya esté concluida.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v43": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición adicional vigesimocuarta (nueva).",
    "tallies": [
      197,
      149,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Dar prioridad en las políticas de empleo a cuidadores que figuran en un Programa Individual de Atención y dejaron su actividad por atender a una persona dependiente.",
    "affected": "Personas cuidadoras que cumplen ambos requisitos.",
    "consequence": "La disposición adicional vigesimotercera de la Ley 4/2026 recoge la prioridad. No concede automáticamente un empleo ni una nueva prestación económica.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v44": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición adicional vigesimoquinta (nueva).",
    "tallies": [
      345,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Reducir cargas documentales y agilizar el reconocimiento, la prórroga y el mantenimiento de la prestación por cuidado de menores con cáncer u otra enfermedad grave (CUME).",
    "affected": "Familias solicitantes y beneficiarias de CUME.",
    "consequence": "La disposición adicional vigesimocuarta de la Ley 4/2026 encarga la simplificación y mecanismos de tramitación especializada. No fija un plazo individual de resolución ni acredita su implantación.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v45": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición adicional vigesimosexta (nueva).",
    "tallies": [
      345,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Revisar las reglas de cotización de autónomos beneficiarios de CUME para evitar pérdidas injustificadas de protección cuando disminuyan ingresos por los cuidados.",
    "affected": "Autónomos beneficiarios de CUME que reducen actividad por cuidados.",
    "consequence": "La disposición adicional vigesimoquinta de la Ley 4/2026 ordena revisar el régimen en seis meses y adoptar cambios reglamentarios. No equivale a una nueva cuantía ya aplicable.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v52": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición final vigésimo tercera (nueva).",
    "tallies": [
      201,
      144,
      1
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda.",
    "proposal": "Excluir del cálculo de carencia de rentas determinadas indemnizaciones por responsabilidad civil por daños personales, sin excluir rentas salariales, prestacionales ni rendimientos de las indemnizaciones.",
    "affected": "Solicitantes y perceptores de prestaciones no contributivas que reciben indemnizaciones por daños personales.",
    "consequence": "La Ley 4/2026 modificó el artículo 363.1.d de la Ley General de la Seguridad Social. La exclusión se limita a las indemnizaciones y cuantías legal o judicialmente reconocidas.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260916-s198-v53": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda a la disposición final vigesimoséptima (nueva).",
    "tallies": [
      164,
      182,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda.",
    "proposal": "Añadir al Estatuto de los Trabajadores una disposición sobre regulación de una relación laboral especial de asistencia personal.",
    "affected": "Profesionales de asistencia personal y personas que contratan sus apoyos.",
    "consequence": "El Congreso rechazó la enmienda a la disposición final vigesimoséptima. No se incorporó esa regulación específica por este voto; se mantienen las demás previsiones de asistencia personal.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528"
    ]
  },
  "congreso-15-20260930-s202-v12": {
    "subject": "Convenio por el que se establece una Comisión Internacional de Reclamaciones para Ucrania, hecho en La Haya el 16 de diciembre de 2025.",
    "heading": "Dictámenes de la Comisión de Asuntos Exteriores sobre Convenios internacionales.",
    "tallies": [
      272,
      4,
      63
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la autorización parlamentaria del convenio.",
    "proposal": "Crear una comisión internacional que examine reclamaciones por daños, pérdidas y perjuicios, determine su fundamento y cuantifique las indemnizaciones.",
    "affected": "Personas físicas y jurídicas afectadas y el Estado de Ucrania, dentro del ámbito del convenio.",
    "consequence": "El Congreso autorizó el convenio; este voto no acredita su entrada en vigor, la disponibilidad de fondos ni una indemnización individual.",
    "reviewedOn": "2026-12-08",
    "dossier": "110/000082",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=110%2F000082&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-CG-A-254.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260930-s202-v15": {
    "subject": "Protocolo Adicional a la Convención Iberoamericana de Derechos de los Jóvenes, hecho ad referendum en Cartagena de Indias el 25 de octubre de 2016.",
    "heading": "Dictámenes de la Comisión de Asuntos Exteriores sobre Convenios internacionales.",
    "tallies": [
      301,
      33,
      12
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la autorización parlamentaria del protocolo.",
    "proposal": "Extender la protección de la convención a jóvenes migrantes y refugiados y actualizar garantías de participación, información ambiental y privación de libertad de menores.",
    "affected": "Personas jóvenes comprendidas en el protocolo, incluidas migrantes y refugiadas.",
    "consequence": "El Congreso autorizó el protocolo; el voto no acredita su ratificación, entrada en vigor ni exigibilidad actual.",
    "reviewedOn": "2026-12-08",
    "dossier": "110/000085",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=110%2F000085&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/ca/busqueda-de-publicaciones?_publicaciones_id_texto=BOCG-15-CG-A-264.CODI.&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260916-s198-v17": {
    "subject": "Real Decreto-ley 22/2026, de 1 de septiembre, por el que se aprueban medidas urgentes de carácter social y económico de apoyo a la ciudad de Ceuta.",
    "heading": "Convalidación o derogación de Reales Decretos-leyes.",
    "tallies": [
      304,
      33,
      7
    ],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 22/2026.",
    "proposal": "Aumentar al 75 % las bonificaciones de cotización de determinados sectores en Ceuta y Melilla y establecer una prestación extraordinaria de cese de actividad para autónomos de Ceuta que cumplan los requisitos.",
    "affected": "Autónomos, empresas y trabajadores de Ceuta y, para las bonificaciones de cotización previstas en los artículos 36 y 37, también de Melilla.",
    "consequence": "El Congreso convalidó el decreto el 16 de septiembre. La resolución se publicó en el BOE; no acredita que todas las ayudas estén abiertas hoy ni el derecho de una persona concreta.",
    "reviewedOn": "2026-12-08",
    "dossier": "130/000053",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000053&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19420",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18429"
    ],
    "law": {
      "title": "Real Decreto-ley 22/2026, de 1 de septiembre",
      "publishedOn": "2026-09-02",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18429"
    }
  },
  "congreso-15-20260916-s198-v20": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo primero uno.",
    "tallies": [
      164,
      150,
      33
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda al artículo primero, apartado uno.",
    "proposal": "Incorporar al artículo 2 una definición específica de sordoceguera que reconoce las necesidades de apoyo en comunicación, movilidad, orientación y acceso a información.",
    "affected": "Personas con sordoceguera y profesionales responsables de apoyos y accesibilidad.",
    "consequence": "La enmienda se aceptó y la Ley 4/2026 incorporó la definición en el artículo primero, apartado uno. Se publicó el 3 de octubre y entró en vigor el 23 de octubre de 2026.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52333&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260916-s198-v21": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo primero dos, en lo que afecta a la adición de un nuevo apartado 7 al Texto Refundido de la Ley General de Derechos de Personas con Discapacidad y de su inclusión social.",
    "tallies": [
      143,
      157,
      47
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda relativa al nuevo apartado 7 del artículo 4.",
    "proposal": "Añadir al artículo 4 un apartado 7 para adaptar las pruebas de acceso libre al empleo público a personas que acrediten necesidad de apoyos sin reconocimiento oficial suficiente de discapacidad.",
    "affected": "Aspirantes a empleo público que necesitan adaptaciones y no alcanzan el porcentaje de discapacidad exigido.",
    "consequence": "Se rechazó esa enmienda específica (111). La Ley 4/2026 no incorporó ese apartado 7; esto no suprime otras garantías de accesibilidad en procesos selectivos.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52333&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260916-s198-v23": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo primero quince bis.",
    "tallies": [
      138,
      169,
      40
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda al artículo primero, apartado quince bis.",
    "proposal": "Crear un artículo 18 bis sobre itinerarios educativos y formativos, con valoración individualizada y apoyos, mediante la enmienda 113.",
    "affected": "Estudiantes y personas con discapacidad en itinerarios educativos y formativos.",
    "consequence": "Se rechazó el artículo adicional. La Ley 4/2026 se publicó el 3 de octubre sin ese artículo 18 bis; no desaparecen por ello otras garantías de inclusión educativa.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52333&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260916-s198-v24": {
    "subject": "Proyecto de Ley por la que se modifican el Texto Refundido de la Ley General de derechos de las personas con discapacidad y de su inclusión social, aprobado por el Real Decreto Legislativo 1/2013, de 29 de noviembre, y la Ley 39/2006, de 14 de diciembre, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia, para la extensión y refuerzo de los derechos de las personas con discapacidad a la inclusión, la autonomía y la accesibilidad universal conforme al artículo 49 de la Constitución Española.",
    "heading": "Enmiendas del Senado.",
    "part": "Votación separada de las enmiendas. Enmienda al artículo primero dieciocho bis.",
    "tallies": [
      196,
      145,
      6
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la enmienda al artículo primero, apartado dieciocho bis.",
    "proposal": "Añadir al artículo 27 una garantía de baños adaptados para personas con ostomía en infraestructuras de transporte de uso público.",
    "affected": "Personas con ostomía usuarias de estaciones, aeropuertos, puertos y demás infraestructuras de transporte público.",
    "consequence": "La Ley 4/2026 incorporó esta garantía en el artículo 27.3. Se aplica a obras nuevas, reformas o rehabilitaciones de especial entidad desde la entrada en vigor el 23 de octubre de 2026; no exige que todas las instalaciones existentes estén ya adaptadas.",
    "reviewedOn": "2026-12-08",
    "dossier": "121/000064",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000064&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-64-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52333&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260915-s197-v2": {
    "subject": "Proposición de Ley del Grupo Parlamentario Plurinacional SUMAR, para la modificación de la Ley 12/2023, de 24 de mayo, por el derecho a la vivienda.",
    "heading": "Toma en consideración de Proposiciones de Ley.",
    "tallies": [
      44,
      175,
      127
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la toma en consideración de la proposición.",
    "proposal": "Modificar el artículo 10 de la Ley 12/2023 y establecer reglas y excepciones para la adquisición y transmisión de viviendas por personas jurídicas.",
    "affected": "Personas físicas y jurídicas que adquieren o transmiten viviendas y personas que buscan acceder a una vivienda.",
    "consequence": "La propuesta no continuó su tramitación por este acto; no modificó la ley de vivienda.",
    "reviewedOn": "2026-12-08",
    "dossier": "122/000251",
    "resultSource": "https://www.congreso.es/es/opendata/votaciones?targetDate=15%2F09%2F2026&targetLegislatura=XV",
    "sources": [
      "https://www.congreso.es/es/opendata/votaciones?targetDate=15%2F09%2F2026&targetLegislatura=XV",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000251&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/eu/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-300-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/gl/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-300-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ]
  },
  "congreso-15-20260910-s196-v3": {
    "subject": "Votación del dictamen de la Proposición de Ley sobre concesión de nacionalidad española a las y los saharauis nacidos bajo la administración española.",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas.",
    "tallies": [
      168,
      31,
      145
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó el dictamen de la proposición de ley.",
    "proposal": "Crear una vía de solicitud de nacionalidad por carta de naturaleza para personas nacidas en el Sáhara Occidental antes del 29 de septiembre de 1977, con requisitos probatorios.",
    "affected": "Personas saharauis comprendidas en los requisitos de la propuesta.",
    "consequence": "El Congreso aprobó el dictamen y remitió la propuesta al Senado. No concedió nacionalidad individual. No se acredita aquí la promulgación o vigencia posterior.",
    "reviewedOn": "2026-12-08",
    "dossier": "122/000072",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52273&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52273&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000072&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/en/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-84-9.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/opendata/votaciones?targetDate=10%2F09%2F2026&targetLegislatura=XV"
    ]
  },
  "congreso-15-20260910-s196-v16": {
    "subject": "Proposición de Ley del Grupo Parlamentario Socialista, sobre el reconocimiento de la profesión de biólogo y trabajador social como profesión sanitaria.",
    "heading": "Toma en consideración de Proposiciones de Ley.",
    "tallies": [
      165,
      32,
      148
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó la toma en consideración de la proposición.",
    "proposal": "Reconocer como profesiones sanitarias tituladas y reguladas la biología y el trabajo social ejercidos en el ámbito sanitario, con requisitos a desarrollar reglamentariamente.",
    "affected": "Profesionales de biología y trabajo social del ámbito sanitario y usuarios de sus servicios.",
    "consequence": "Se inició la tramitación; este voto no modificó por sí solo la regulación de las profesiones sanitarias.",
    "reviewedOn": "2026-12-08",
    "dossier": "122/000297",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52258&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52258&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000297&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/en/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-352-6.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/opendata/votaciones?targetDate=10%2F09%2F2026&targetLegislatura=XV"
    ]
  },
  "congreso-15-20240130-s18-v1": {
    "subject": "Proposición de Ley Orgánica de amnistía para la normalización institucional, política y social en Cataluña",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "part": "Enmiendas 26 y 34.",
    "tallies": [7, 305, 38],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó conjuntamente las enmiendas 26 y 34.",
    "proposal": "La enmienda 26 proponía cambiar qué actos y personas quedarían comprendidos por el artículo 1.1.a. La 34 proponía mantener efectos de la ley cuando un procedimiento se suspendiera por una cuestión prejudicial ante el Tribunal de Justicia de la UE, con reglas para determinadas medidas restrictivas.",
    "affected": "Personas en procedimientos que pudieran quedar cubiertos por el ámbito de la propuesta de amnistía.",
    "consequence": "Las dos enmiendas no se incorporaron por este voto. Otra votación resolvió el texto de conjunto. Este acto no aprobó la ley ni determina si se aplica a una persona concreta.",
    "dossier": "122/000019",
    "resultSource": "https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-20.PDF#page=21",
    "sources": [
      "https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-20.PDF#page=21",
      "https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-32-5.PDF#page=30",
      "https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-32-5.PDF#page=41"
    ],
    "reviewedOn": "2026-12-07"
  },
  "congreso-14-20210128-s70-v9": {
    "subject": "Real Decreto-ley 39/2020,",
    "heading": "Convalidación o derogación",
    "tallies": [314, 17, 16],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 39/2020.",
    "proposal": "Entre las medidas del decreto, el artículo 1 declaró exentos de IRPF el ingreso mínimo vital y determinadas ayudas de inclusión y emergencia hasta un máximo anual conjunto de 1,5 veces el IPREM.",
    "affected": "Personas que percibían el ingreso mínimo vital, rentas mínimas autonómicas o las ayudas de inclusión y emergencia definidas por la ley.",
    "consequence": "Se mantuvo el decreto, ya publicado. La exención tenía un límite común para las ayudas comprendidas; no equivalía a quedar dispensado de presentar la declaración. La ficha explica esa reforma histórica, no calcula el IRPF aplicable hoy.",
    "dossier": "130/000039",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1616",
    "sources": [
      "https://www.boe.es/eli/es/rdl/2020/12/29/39",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1616"
    ],
    "law": {"title":"Real Decreto-ley 39/2020","publishedOn":"2020-12-30","source":"https://www.boe.es/eli/es/rdl/2020/12/29/39"},
    "reviewedOn": "2026-12-07"
  },
  "congreso-14-20230214-s234-v2": {
    "subject": "sobre concesión de nacionalidad española a los saharauis",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [168, 118, 53],
    "outcome": "approved",
    "resultText": "El Congreso acordó iniciar la tramitación de la proposición.",
    "proposal": "La proposición planteó una vía de nacionalidad española por carta de naturaleza para personas saharauis nacidas en el Sáhara Occidental antes del 26 de febrero de 1976, aunque no residieran legalmente en España, con requisitos de acreditación. También preveía una opción para los hijos en primer grado y, para una vía distinta, un plazo de dos años de residencia legal.",
    "affected": "Personas saharauis que hubieran nacido en el Sáhara Occidental antes de esa fecha y que reunieran las condiciones de la proposición.",
    "consequence": "Se abrió la tramitación; el voto no concedió la nacionalidad ni cambió sus requisitos. El expediente caducó al disolverse las Cortes. Esta ficha solo acredita el resultado de ese expediente, no el estado de iniciativas posteriores.",
    "dossier": "122/000215",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-243.PDF#page=58",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-243.PDF#page=58",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-637.PDF#page=57",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-237-1.PDF#page=3",
      "https://www.congreso.es/es/web/guest/proposiciones-de-ley?_iniciativas_id=122%2F000215&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "reviewedOn": "2026-12-07"
  },
  "congreso-14-20210128-s70-v7": {
    "subject": "Real Decreto-ley 37/2020,",
    "heading": "Convalidación o derogación",
    "tallies": [198, 146, 4],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 37/2020.",
    "proposal": "El decreto permitía solicitar la suspensión temporal de determinados desahucios ante el juzgado por vulnerabilidad económica y falta de alternativa habitacional. También contemplaba medidas sobre suministros básicos, compensaciones y contratos de transporte regular por carretera.",
    "affected": "Personas vulnerables sin alternativa habitacional en los procedimientos previstos, consumidores vulnerables de suministros, propietarios y arrendadores que reunieran requisitos de compensación, y operadores de los contratos de transporte afectados.",
    "consequence": "Se mantuvo el decreto, que ya se había publicado el 23 de diciembre de 2020. La suspensión no era automática ni general: dependía del procedimiento, las circunstancias y la decisión judicial. El texto original preveía medidas temporales vinculadas al estado de alarma; esta ficha no determina si se pueden solicitar hoy. El trámite posterior como proyecto de ley fue otra votación.",
    "dossier": "130/000037",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1614",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16824",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1614",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-74.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "law": {"title":"Real Decreto-ley 37/2020","publishedOn":"2020-12-23","source":"https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16824"},
    "reviewedOn": "2026-12-07"
  },
  "congreso-14-20210128-s70-v5": {
    "subject": "Real Decreto-ley 35/2020,",
    "heading": "Convalidación o derogación",
    "tallies": [
      288,
      5,
      54
    ],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 35/2020.",
    "proposal": "Medidas temporales de apoyo a actividades económicas durante la pandemia. Los artículos 1 a 4 regulaban solicitudes de reducción de renta del 50 % o moratoria de locales e industrias, según el tipo de arrendador y los requisitos de actividad. El artículo 7 establecía exoneraciones de cotización para determinados ERTE; los artículos 9 a 13 incorporaban medidas fiscales para actividades económicas y arrendadores elegibles.",
    "affected": "Autónomos, pymes y arrendadores de locales de negocio e industrias; empresas y trabajadores de las actividades comprendidas en las medidas de empleo.",
    "consequence": "En ausencia de acuerdo, frente a empresas, entidades públicas o grandes tenedores, el artículo 1 preveía reducción del 50 % o moratoria durante el estado de alarma y hasta cuatro meses adicionales. La solicitud debía formularse antes del 31 de enero de 2021; la suspensión de actividad o una caída de facturación de al menos el 75 % eran condiciones del artículo 3, junto con otros requisitos. Para otros arrendadores el artículo 2 preveía solicitar aplazamiento, no una rebaja obligatoria general. El arrendador disponía de siete días hábiles para elegir entre reducción y moratoria; si no respondía, se aplicaba la solicitada. La moratoria no generaba intereses ni penalización y podía devolverse en dos años dentro de la vigencia del contrato. El artículo 6 excluía determinados supuestos de insolvencia del arrendador. El artículo 7 fijó exoneraciones empresariales del 85 % (menos de 50 trabajadores en alta el 29/02/2020) o 75 % (50 o más) para diciembre de 2020 y enero de 2021, con requisitos de actividad y ERTE. En materia fiscal, el artículo 9 elevó la reducción general del rendimiento neto por módulos del IRPF de 2020, que era del 5 % antes del decreto, al 20 % o 35 % según actividad; también redujo las cuotas de IVA devengadas por operaciones corrientes del régimen simplificado en esos porcentajes según sus propios epígrafes. Se aplicaron asimismo al cálculo de los pagos a cuenta del primer trimestre de 2021 en los términos del artículo. No eran rebajas generales de tipos impositivos. El artículo 10 permitió retornar a módulos en 2021 o 2022 tras la renuncia de 2020, o en 2022 tras la renuncia de 2021, cumpliendo requisitos. El artículo 11 excluyó del cómputo de actividad de 2020 los días del primer estado de alarma y los de suspensión obligatoria del segundo semestre. El artículo 13 permitió a determinados arrendadores particulares deducir en el IRPF de 2021 la rebaja voluntaria de alquiler de enero a marzo, con condiciones y exclusiones por vinculación, parentesco o compensación posterior. Son medidas históricas, no una ayuda abierta actualmente. El artículo 8 fue derogado por el RDL 5/2021.",
    "dossier": "130/000036",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1612",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16823",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a9",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a1-2",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a1-3",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16823#a1-5",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-17252",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1612",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-3946",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-74.PDF#page=38"
    ],
    "law": {
      "title": "Real Decreto-ley 35/2020",
      "publishedOn": "2020-12-23",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16823"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20230207-s231-v2": {
    "subject": "de Parques Nacionales, sobre las medidas precisas",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      148,
      190,
      4
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó tomar en consideración la proposición de ley.",
    "proposal": "Modificar el apartado primero de la disposición adicional séptima de la Ley 30/2014, sustituyendo el plazo de seis años desde la entrada en vigor de la ley por un plazo anterior a diciembre de 2023 y extendiendo la redacción a todos los parques nacionales. Los acuerdos voluntarios, la expropiación o el rescate subsidiarios y la conservación de acuerdos anteriores ya estaban previstos en la ley.",
    "affected": "Titulares de derechos y propietarios afectados por la adaptación de parques nacionales, así como personas que practicaban actividades recreativas reguladas en ellos.",
    "consequence": "La propuesta fue rechazada el 7 de febrero de 2023, por lo que este acto no amplió el plazo ni autorizó la caza o pesca recreativas. La disposición adicional séptima.1 mantenía un plazo máximo de seis años desde el 5 de diciembre de 2014, es decir, hasta el 5 de diciembre de 2020. El texto consolidado consultado conserva esa redacción. No se atribuye al rechazo un cambio jurídico ni se deduce de él la situación administrativa de cada parque.",
    "dossier": "122/000110",
    "resultSource": "https://www.congreso.es/en/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-240.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/en/busqueda-de-publicaciones?_publicaciones_id_texto=DSCD-14-PL-240.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-138-1.PDF#page=2",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-138-2.PDF#page=1",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2014-12588",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2014-12588#daseptima"
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20240110-s15-v1": {
    "subject": "Real Decreto-ley 6/2023,",
    "heading": "Convalidación o derogación",
    "tallies": [
      172,
      171,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 6/2023.",
    "proposal": "Mantener las medidas de digitalización de la justicia y reformas procesales, junto con disposiciones de función pública, régimen local y mecenazgo. El artículo 59 contemplaba atención telemática a la ciudadanía cuando la solicitase y fuera posible por la naturaleza del trámite, con protección de datos y acceso seguro.",
    "affected": "Personas usuarias de la justicia, profesionales, empleados públicos, contribuyentes que realizan donativos fiscalmente elegibles y entidades beneficiarias del mecenazgo, incluidas las empresas donantes.",
    "consequence": "El decreto ya estaba publicado y la convalidación lo mantuvo. La disposición final novena fijó fechas diferentes: entrada general el 21 de diciembre de 2023, libro cuarto el 1 de enero de 2024, libro primero (incluido el artículo 59) el 9 de enero de 2024 y título VIII de ese libro el 20 de marzo de 2024. La atención telemática del artículo 59 no equivalía a un derecho incondicional a celebrar cualquier juicio por videoconferencia. El artículo 59 conserva su redacción en el texto consolidado consultado: exige acceso seguro y citas con comunicaciones cifradas. Desde el 3 de abril de 2025, la LO 1/2025 modificó los artículos 69, 72 y 93 y la disposición adicional sexta, pero no el artículo 59. Por separado, el libro cuarto modificó la deducción por donativos del artículo 19 de la Ley 49/2002 desde el 1 de enero de 2024: 80 % hasta 250 euros y 40 % sobre el exceso, o 45 % sobre el exceso si se cumplen las condiciones de reiteración de donaciones a la misma entidad. En el IRPF de 2023, el 80 % solo alcanzaba los primeros 150 euros, el exceso se deducía al 35 % y el porcentaje por reiteración era del 40 %. La reforma redujo de cuatro a tres ejercicios el requisito de recurrencia: donaciones a la misma entidad durante el ejercicio actual y los dos anteriores, manteniendo o aumentando su importe. Por ejemplo, una primera donación elegible de 250 euros daba una deducción de 155 euros en 2023 y de 200 euros en 2024, si se cumplen los restantes requisitos y límites de cuota y base. No se aplica a cualquier donación. En el Impuesto sobre Sociedades, para ejercicios iniciados desde 2024, el artículo 20 de la Ley 49/2002 eleva la deducción general del 35 % al 40 %, la de donaciones recurrentes del 40 % al 50 % y el límite de base deducible del 10 % al 15 % de la base imponible; se mantienen los requisitos legales. Falta cotejar la vigencia de los restantes bloques y las incidencias constitucionales; no se certifica el decreto entero.",
    "contentPending": true,
    "detailReason": "Pendiente comparación completa de los distintos libros y reformas posteriores; no certificar vigencia global.",
    "dossier": "130/000001",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-665",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-25758",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2023-25758#a5-11",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2023-25758#df-9",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2025-76#df-29",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039#a19",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039#a20",
      "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2023/diciembre/20/regimen-fiscal-entidades-sin-fines-mecenazgo.html",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039&p=20200506&tn=1#a19",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-665",
      "https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-16.PDF#page=8"
    ],
    "law": {
      "title": "Real Decreto-ley 6/2023",
      "publishedOn": "2023-12-20",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-25758"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20230214-s234-v1": {
    "subject": "para incluir como inelegibles a los prófugos de la justicia",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      149,
      188,
      2
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó tomar en consideración la proposición de ley.",
    "proposal": "Añadir una causa de inelegibilidad electoral para las personas prófugas de la justicia mediante una reforma de la Ley Orgánica del Régimen Electoral General.",
    "affected": "Personas que se encuentren en esa situación y pretendan concurrir como candidatas a unas elecciones.",
    "consequence": "La iniciativa no inició la tramitación parlamentaria. Esta votación no cambió las condiciones legales de elegibilidad.",
    "dossier": "122/000266",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-243.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-243.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-291-1.PDF#page=1",
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion234/20230214/Votacion001/VOT_20230302125905.pdf"
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260922-s199-v2": {
    "subject": "de jubilación sin penalización",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      178,
      33,
      136
    ],
    "outcome": "approved",
    "resultText": "El Congreso aceptó tramitar la proposición de ley.",
    "proposal": "Suprimir las reducciones de la pensión de jubilación para personas con cuarenta años cotizados y recalcular las pensiones de quienes ya se habían jubilado en las condiciones previstas por la propuesta.",
    "affected": "Trabajadores con carreras de cotización de cuarenta años y pensionistas afectados por coeficientes reductores, sujetos a los requisitos que finalmente se aprueben.",
    "consequence": "Se inició la tramitación legislativa; este voto no eliminó las penalizaciones ni reconoció por sí mismo el derecho al recálculo. Los artículos 207.2 y 208.2 de la Ley General de la Seguridad Social, en la versión consolidada de 3 de octubre de 2026, mantienen coeficientes reductores por cada mes o fracción de anticipación, según el período cotizado y los meses de adelanto. La propuesta de eliminar penalizaciones para carreras de cuarenta años no equivale a una exención general ya vigente. No se ha podido confirmar directamente la fase posterior del expediente.",
    "dossier": "122/000105",
    "resultSource": "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-117-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724&lang=es&p=20261003&tn=0",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-117-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/proposiciones-de-ley?_iniciativas_id=122%2F000105&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52354&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-117-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260922-s199-v1": {
    "subject": "en cuanto a los procesos de familia con personas menores de edad",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      340,
      7,
      0
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó iniciar la tramitación de la propuesta.",
    "proposal": "Reformar los artículos 5.3 y 7 de la LO 1/2025 y la regla tercera del artículo 770 de la Ley de Enjuiciamiento Civil. La propuesta exceptúa la negociación previa en demandas de familia que soliciten medidas sobre derechos de menores; permite considerar el inicio de la negociación como inicio del procedimiento si se admite la demanda, y exige celebrar vista.",
    "affected": "Menores y familias que intervengan en los procedimientos judiciales incluidos en la propuesta.",
    "consequence": "Se abrió la tramitación de la reforma; la votación no modificó por sí sola las reglas procesales vigentes. El artículo 5 de la LO 1/2025, en el texto consolidado consultado, mantiene como regla general la negociación previa en los procesos civiles declarativos y especiales, con excepciones ya previstas, entre ellas las medidas del artículo 158 del Código Civil, la filiación y determinados procedimientos de protección de menores. La propuesta pretende ampliar las excepciones en procesos de familia, no instaurar por primera vez todas esas excepciones. El boletín de 28 de septiembre de 2026 acredita la toma en consideración; no se ha podido confirmar directamente la fase posterior del expediente.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52354&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "dossier": "122/000247",
    "sources": [
      "https://www.congreso.es/gl/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-297-2.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/eli/es/lo/2025/01/02/1/con",
      "https://www.congreso.es/gl/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-297-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/proposiciones-de-ley?_iniciativas_id=122%2F000247&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52354&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20200204-s5-v3": {
    "subject": "Real Decreto-ley 1/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Mantener la revalorización general del 0,9 % de las pensiones contributivas, no contributivas y de Clases Pasivas incluidas en el decreto, con efectos económicos desde el 1 de enero de 2020. El artículo 1 establece excepciones y el artículo 2 prevé una compensación condicionada a la inflación de referencia.",
    "affected": "Pensionistas de la Seguridad Social y de Clases Pasivas y perceptores de las prestaciones específicas del artículo 1, con las excepciones previstas.",
    "consequence": "La convalidación mantuvo el régimen de 2020 ya publicado el 15 de enero. La disposición adicional única suspendió exclusivamente para 2020 la aplicación de las reglas ordinarias de revalorización del artículo 58 de la Ley General de la Seguridad Social y del artículo 27 de la Ley de Clases Pasivas; no fue una derogación permanente. El anexo fija cuantías mínimas y límites de ingresos; la compensación dependía de que el IPC medio interanual de referencia superase el 0,9 %. No fija la subida ni las cuantías de ejercicios posteriores. Como referencia histórica, la cuantía íntegra anual de la pensión no contributiva se fijó en 5.538,40 euros y el límite general de percepción de pensiones públicas en 2.683,34 euros mensuales (37.566,76 anuales), con las excepciones legales. El artículo 2 contemplaba una compensación antes del 1 de abril de 2021 si la inflación media superaba el 0,9 %. Las doce tasas interanuales del IPC general publicadas por el INE para diciembre de 2019 a noviembre de 2020 dan una media aproximada del −0,2 % (tasas redondeadas a una décima): no se cumplió esa condición. No debe confundirse con la compensación del ejercicio 2021.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1936",
    "sources": [
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion005/20200204/Votacion003/VOT_20201204110005.pdf",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1936",
      "https://www.congreso.es/es/opendata/votaciones?targetDate=04%2F02%2F2020&targetLegislatura=XIV",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501&lang=es",
      "https://www.ine.es/daco/daco42/daco421/ipc1220.pdf#page=3"
    ],
    "law": {
      "title": "Real Decreto-ley 1/2020",
      "publishedOn": "2020-01-15",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-501"
    },
    "tallies": [
      289,
      0,
      49
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20200204-s5-v4": {
    "subject": "Real Decreto-ley 2/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Convalidar las retribuciones públicas de 2020: incremento general del 2 % respecto a diciembre de 2019 y posibles incrementos adicionales según el PIB de 2019 y la autorización de masa salarial.",
    "affected": "Personal del sector público incluido en el ámbito de la norma.",
    "consequence": "El artículo 3.Dos fijó un límite general del 2 % en términos homogéneos, con efectos desde el 1 de enero. Preveía hasta un 1 % adicional ligado al PIB y la posibilidad de autorizar un 0,30 % adicional de masa salarial para objetivos específicos. Esas previsiones no acreditan un incremento automático idéntico para cada empleado ni se aplican al sector privado. El tramo variable se refería a la estimación avance del PIB de 2019 publicada por el INE: la escala legal iba del 2,20 % global para un PIB del 2,1 % hasta el 3 % para un PIB de al menos el 2,5 %. Requería, en su caso, acuerdo del Consejo de Ministros con efectos del 1 de julio de 2020. La previsión del 0,30 % adicional afectaba a la masa salarial para fines específicos, no a cada nómina. El avance del INE publicado el 31 de enero de 2020 situó el crecimiento anual de 2019 en el 2,0 %, inferior al primer escalón de la norma (2,1 %). Por tanto, con ese dato de referencia no se activaba el incremento adicional ligado al PIB; ello no excluye otros ajustes permitidos por el decreto.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1935",
    "sources": [
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion005/20200204/Votacion004/VOT_20201204110006.pdf",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-909",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1935",
      "https://www.congreso.es/es/opendata/votaciones?targetDate=04%2F02%2F2020&targetLegislatura=XIV",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=34570&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://ine.es/daco/daco42/daco4214/cntr0419a.pdf#page=1"
    ],
    "law": {
      "title": "Real Decreto-ley 2/2020",
      "publishedOn": "2020-01-22",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-909"
    },
    "tallies": [
      291,
      0,
      52
    ],
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20200204-s5-v6": {
    "subject": "Real Decreto-ley 18/2019,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Prorrogar determinadas medidas fiscales y de cotización, y actualizar coeficientes catastrales para 2020.",
    "affected": "Contribuyentes afectados por los regímenes tributarios y personas o empresas sujetas a las reglas de cotización prorrogadas.",
    "consequence": "La disposición adicional quinta prorrogó temporalmente el salario mínimo de 2019 hasta que se aprobara el de 2020; no aprobó una nueva cuantía. El RD 231/2020, publicado el 5 de febrero, fijó después 950 euros mensuales con efectos desde el 1 de enero de 2020. Para jornada completa, el RD 231/2020 estableció un mínimo anual de 13.300 euros. Los artículos 2 y 4 del decreto convalidado mantuvieron para 2020 determinados límites de acceso a módulos: en IRPF, 250.000 y 125.000 euros en las magnitudes de ingresos correspondientes y 250.000 euros en compras; en IVA, 250.000 euros para las magnitudes de los regímenes especiales afectados. Son umbrales de acceso sujetos a otros requisitos, no cantidades exentas de impuestos. La disposición transitoria primera estableció un mes desde el día siguiente a la publicación para renuncias y revocaciones de esos regímenes en 2020. Son medidas históricas, no umbrales o salarios actuales.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1934",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18611",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1934",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1652"
    ],
    "law": {
      "title": "Real Decreto-ley 18/2019",
      "publishedOn": "2019-12-28",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18611"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20210128-s70-v1": {
    "subject": "Real Decreto-ley 38/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Adaptar el marco jurídico español al fin del periodo transitorio del Brexit; contiene medidas en materias como asistencia sanitaria y Seguridad Social.",
    "affected": "Personas, trabajadores y operadores económicos afectados por la nueva situación del Reino Unido, según cada disposición.",
    "consequence": "El texto original del artículo 10 permitió computar determinados periodos de cotización británicos hasta el 31 de diciembre de 2020, bajo los requisitos de nacionalidad, residencia y última cotización aplicables; previó una regla específica para trabajadores fronterizos de Gibraltar. El artículo 11 reguló inicialmente la continuidad sanitaria hasta el 30 de junio de 2021 con reciprocidad y reembolso. No describe el régimen actual, que requiere revisar los acuerdos y modificaciones posteriores. Las órdenes posteriores prorrogaron la medida sanitaria del artículo 11 hasta el 30 de junio de 2022 y la específica de desempleo para trabajadores fronterizos de Gibraltar del artículo 10.3 hasta el 31 de diciembre de 2026 (Orden PJC/1474/2024). La excepción del artículo 10.3 se refiere a ciudadanos de la UE residentes en España que trabajan desplazándose diariamente a Gibraltar y no están cubiertos por el Acuerdo de Retirada: permite computar periodos de seguro en Gibraltar anteriores y posteriores al fin del periodo transitorio sin exigir última cotización en España. La orden de 2024 fijó su plazo hasta el 31 de diciembre de 2026; no se presupone una extensión posterior. Son plazos de medidas distintas, no una prórroga íntegra del decreto.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1615",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-17266",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17266",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1615",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21792",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-27146"
    ],
    "law": {
      "title": "Real Decreto-ley 38/2020",
      "publishedOn": "2020-12-30",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17266"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20210128-s70-v3": {
    "subject": "Real Decreto-ley 36/2020,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Se votó mantener el Real Decreto-ley 36/2020 en su conjunto, no el artículo 63 por separado. Entre sus medidas, el artículo 63 estableció reglas específicas de justificación de subvenciones vinculadas a fondos europeos en la Administración General del Estado y el sector público institucional estatal: elevó a 100.000 euros el umbral de la cuenta justificativa simplificada y a 10.000 euros el umbral para acreditar el cumplimiento de obligaciones tributarias y con la Seguridad Social.",
    "affected": "Personas y entidades beneficiarias de subvenciones vinculadas a fondos europeos en el ámbito estatal del artículo 63.",
    "consequence": "El decreto se publicó el 31 de diciembre de 2020, entró en vigor el 1 de enero de 2021 y fue convalidado el 28 de enero de 2021; el acuerdo se publicó el 4 de febrero. No concede por sí mismo una subvención individual ni exime del cumplimiento de obligaciones tributarias o de Seguridad Social. Los umbrales descritos corresponden al artículo 63 en su redacción originaria; su letra e) se añadió en noviembre de 2022, no por esta votación. La aplicación concreta depende de los requisitos de las ayudas y del ámbito estatal. No se certifica aquí la vigencia de todas las medidas del decreto.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1613",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17340",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-1613",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-17340#a6-5",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-19403",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28DSCD-14-PL-74.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "law": {
      "title": "Real Decreto-ley 36/2020",
      "publishedOn": "2020-12-31",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17340"
    },
    "tallies": [
      170,
      126,
      52
    ],
    "dossier": "130/000040",
    "reviewedOn": "2026-12-10",
    "contentPending": false,
    "detailReason": "Está documentada la medida original del artículo 63, no la vigencia actual ni la aplicación individual de todos los artículos del decreto. La comparación histórica completa no está acreditada."
  },
  "congreso-14-20220201-s147-v3": {
    "subject": "Real Decreto-ley 30/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Mantener medidas sanitarias urgentes frente a la COVID-19, entre ellas las relativas al uso de mascarillas en el marco original.",
    "affected": "Personas sujetas a las medidas sanitarias y colectivos contemplados en el decreto.",
    "consequence": "La convalidación mantuvo la obligación de mascarilla para personas desde seis años, incluso en exteriores, con las excepciones del artículo 6 de la Ley 2/2021. Desde el 10 de febrero de 2022 el RD 115/2022 redujo la obligación exterior a ciertos eventos multitudinarios; desde el 20 de abril de 2022 el RD 286/2022 limitó la obligación a determinados centros sanitarios, zonas compartidas de centros sociosanitarios para trabajadores y visitantes, y medios de transporte incluidos en la norma, con excepciones. El RD 65/2023 suprimió la obligación general en el transporte desde el 8 de febrero de 2023, manteniéndola en los supuestos sanitarios y sociosanitarios previstos. El acuerdo publicado el 5 de julio de 2023 por Orden SND/726/2023 puso fin a las obligaciones de mascarilla de aquel régimen de crisis sanitaria. Estas fechas no excluyen medidas sanitarias posteriores adoptadas bajo otros fundamentos.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1856",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-3292",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1856",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-2062",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-6449",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-15552"
    ],
    "law": {
      "title": "Real Decreto-ley 30/2021",
      "publishedOn": "2021-12-23",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21307"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20220125-s146-v1": {
    "subject": "Real Decreto-ley 31/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Modificar el régimen económico y fiscal de Canarias y establecer un nuevo plazo de renuncia o revocación en determinados regímenes tributarios.",
    "affected": "Contribuyentes y operadores económicos incluidos en las disposiciones fiscales afectadas.",
    "consequence": "La disposición adicional segunda amplió hasta el 31 de enero de 2022 el plazo para renunciar o revocar la opción por módulos del IRPF y determinados regímenes especiales de IVA; las opciones anteriores de diciembre de 2021 también se consideraban presentadas en plazo. El artículo único modificó el régimen canario con efectos desde el 1 de enero de 2022 y condicionantes expresos. No era una rebaja fiscal universal ni un plazo actual. El RDL 8/2023 derogó la disposición adicional primera (condición de autorización del mapa de ayudas regionales) y modificó de nuevo los artículos 27.11 y 29 de la Ley 19/1994 con efectos desde el 1 de enero de 2024. No derogó por ese motivo todo el decreto de 2021.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1421",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1421",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-26452"
    ],
    "law": {
      "title": "Real Decreto-ley 31/2021",
      "publishedOn": "2021-12-29",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21654"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20220125-s146-v3": {
    "subject": "Real Decreto-ley 28/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Establecer medidas complementarias de reparación y recuperación por la erupción volcánica de La Palma.",
    "affected": "Personas, actividades económicas y administraciones afectadas por la emergencia, en los términos del decreto.",
    "consequence": "El decreto mantuvo medidas específicas de recuperación. Su artículo 5 permitió exonerar de cotización a autónomos del Régimen Especial de Trabajadores del Mar que acreditasen recibir ayudas por paralización de la flota, en las condiciones del RDL 18/2021; esas ayudas eran incompatibles con la prestación por cese de actividad en el supuesto descrito. No era una exención general ni se acredita su aplicación actual.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1419",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1419"
    ],
    "law": {
      "title": "Real Decreto-ley 28/2021",
      "publishedOn": "2021-12-18",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-20877"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20220125-s146-v5": {
    "subject": "Real Decreto-ley 29/2021,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Impulsar la movilidad eléctrica, el autoconsumo y el despliegue de energías renovables mediante medidas regulatorias y de fomento.",
    "affected": "Usuarios y operadores de los ámbitos energético y de movilidad afectados por las disposiciones.",
    "consequence": "El artículo 3 introdujo el apartado 5 del artículo 48 de la Ley del Sector Eléctrico: sustituyó determinadas licencias previas de puntos de recarga por declaración responsable, salvo en edificios del patrimonio histórico-artístico declarados bien de interés cultural. El artículo 48.5 de la Ley 24/2013 conserva esta medida en la versión consolidada de 21 de noviembre de 2026: la declaración permite instalar e iniciar el servicio desde su presentación, siempre que se cumplan los requisitos exigibles, se disponga de la documentación acreditativa y, cuando proceda, del justificante del tributo. La administración mantiene sus facultades de comprobación e inspección. No implica concesión automática de ayudas. La disposición transitoria segunda mantuvo la normativa anterior para los procedimientos de autorización de puntos de recarga ya iniciados antes de la entrada en vigor.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1420",
    "sources": [
      "https://boe.es/buscar/act.php?id=BOE-A-2013-13645&p=20261121&tn=0",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-1420"
    ],
    "law": {
      "title": "Real Decreto-ley 29/2021",
      "publishedOn": "2021-12-22",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21096"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20230124-s230-v1": {
    "subject": "Real Decreto-ley 20/2022,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Mantener un paquete de respuesta económica y social a la guerra de Ucrania, la recuperación de La Palma y situaciones de vulnerabilidad; incluye medidas para el ingreso mínimo vital en 2023.",
    "affected": "Hogares vulnerables y demás colectivos comprendidos en las distintas medidas económicas y sociales.",
    "consequence": "Se convalidó el paquete. El artículo 79 mantuvo durante 2023 el incremento extraordinario del ingreso mínimo vital, vinculado al aumento total del 15 % de las pensiones no contributivas respecto de enero de 2022. No es una subida adicional del 15 % sobre diciembre de 2022 ni una cuantía vigente para años posteriores. Además, el artículo 72 original redujo temporalmente el IVA de los alimentos básicos enumerados del 4 % al 0 % y el de los aceites de oliva y semillas y las pastas alimenticias del 10 % al 5 %, inicialmente entre enero y junio de 2023, con una condición de revisión en mayo ligada a la inflación subyacente. Exigía trasladar toda la rebaja fiscal al consumidor. La redacción fue modificada posteriormente: estos tipos y fechas describen el decreto original, no el IVA actual.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2157",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2157",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2022-22685&p=20230509&tn=1#a79"
    ],
    "law": {
      "title": "Real Decreto-ley 20/2022",
      "publishedOn": "2022-12-28",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-22685"
    },
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260127-s156-v2": {
    "subject": "Real Decreto-ley 17/2025,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Regular las bonificaciones de transporte en 2026. El artículo 3.2.a establece, en los núcleos de Cercanías y Rodalies sujetos a tarifa zonal, un abono mensual nominativo de 20 euros, otro de 10 euros para jóvenes nacidos entre 2000 y 2011 y abono infantil gratuito para nacidos entre 2012 y 2026; en los dos últimos casos se exige nacionalidad española o residencia legal en España.",
    "affected": "Personas usuarias de los títulos y servicios de transporte incluidos en la norma y administraciones beneficiarias de las ayudas.",
    "consequence": "Se convalidó el decreto el 27 de enero de 2026. Los abonos citados corresponden a 2026; la cobertura de otros servicios y territorios tiene sus propias condiciones. El artículo 8 regula ayudas a administraciones para descuentos en sus títulos, no una tarifa universal.",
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
    "consequence": "El Congreso acordó derogar el decreto el 27 de enero de 2026; el BOE indica derogación desde el 28 de enero. El RDL 2/2026 recuperó la suspensión de desahucios para los supuestos previstos desde el 5 de febrero de 2026, pero también fue derogado: el Congreso lo acordó el 26 de febrero y el BOE fecha la derogación el 28 de febrero de 2026. La prórroga hasta final de año dejó de estar amparada por ese decreto. Por separado, el RDL 3/2026 recuperó la revalorización general de las pensiones contributivas y de Clases Pasivas del 2,7 % para 2026, con las excepciones legales y efectos desde el 1 de enero de 2026. El Congreso convalidó ese decreto el 26 de febrero de 2026. Por tanto, la derogación del decreto de diciembre no eliminó definitivamente esa revalorización. La convalidación del RDL 3/2026 no restablece por sí misma todas las medidas de vivienda del decreto derogado. Sigue pendiente el contraste de la situación jurídica posterior de cada protección de vivienda.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2024",
    "boeDocumentLabels": {
      "BOE-A-2025-26458": "Real Decreto-ley 16/2025 · Medidas de protección",
      "BOE-A-2026-2024": "Resolución de derogación del Real Decreto-ley 16/2025",
      "BOE-A-2026-2547": "Real Decreto-ley 2/2026 · Protección frente a desahucios y otras medidas",
      "BOE-A-2026-4667": "Resolución de derogación del Real Decreto-ley 2/2026",
      "BOE-A-2026-2548": "Real Decreto-ley 3/2026 · Revalorización de las pensiones",
      "BOE-A-2026-4668": "Resolución de convalidación del Real Decreto-ley 3/2026"
    },
    "sources": [
      "https://boe.es/diario_boe/txt.php?id=BOE-A-2026-4668",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2547",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-4667",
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
    "proposal": "Se votó el bloque de enmiendas del Senado a la proposición de eutanasia. Entre los cambios documentados, el artículo 6.4 precisó el acceso a las instrucciones previas por los cauces previstos cuando el médico que trata al paciente presenta la solicitud en los supuestos legales. El artículo 7.2 estableció un máximo de diez días naturales desde la primera solicitud para la denegación. El artículo 8.3 precisó los plazos del médico consultor: diez días naturales desde la segunda solicitud y comunicación al paciente de sus conclusiones en un máximo de 24 horas.",
    "affected": "Pacientes y profesionales sanitarios.",
    "consequence": "Se aprobó el bloque de cambios, pero la aprobación final de conjunto fue otra votación de la sesión. La posterior LO 3/2021 entró en vigor con carácter general el 25 de junio de 2021, salvo el artículo 17. Sigue pendiente el cotejo individual de las enmiendas: no atribuir a este bloque por sí solo todos los efectos de la ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=22",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=22",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-B-46-8.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=1",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-8.PDF#page=2",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-46-9.PDF#page=7"
    ],
    "part": "Votación en bloque de las enmiendas",
    "dossier": "122/000020",
    "contentPending": true,
    "detailReason": "Se han contrastado los artículos 6.4, 7.2 y 8.3; falta cotejar individualmente la redacción y el alcance de las demás enmiendas del bloque.",
    "reviewedOn": "2026-12-10"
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
    "consequence": "El conjunto se aprobó y culminó en la LO 6/2021, vigente desde el 30 de abril de 2021. Introdujo el artículo 439 bis de la LOPJ, separando las oficinas del Registro Civil de las oficinas judiciales, y modificó normas de personal. Su artículo segundo agravó determinados supuestos de blanqueo de capitales. Es distinta de la Ley 6/2021 ordinaria del Registro Civil. El artículo 439 bis de la Ley Orgánica del Poder Judicial fue modificado posteriormente por el artículo 1.87 de la LO 1/2025, con efectos desde el 23 de enero de 2025. El texto consolidado conserva la separación organizativa de la oficina del Registro Civil respecto de la oficina judicial y prevé la colaboración de las Oficinas de Justicia en los municipios, según la ley y su reglamento. No equivale a afirmar que cualquier trámite esté disponible en todos los municipios ni a certificar toda la ley de 2021.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-76",
      "https://www.boe.es/buscar/act.php?id=BOE-A-1985-12666#ac-4",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=32",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6944",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6945"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000131",
    "law": {
      "title": "Ley Orgánica 6/2021",
      "publishedOn": "2021-04-29",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-6944"
    },
    "reviewedOn": "2026-12-06"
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
    "resultText": "El Congreso aprobó definitivamente la ley orgánica en votación de conjunto, con 202 votos favorables, 141 contrarios y 2 abstenciones.",
    "proposal": "Regular la prestación de ayuda para morir bajo requisitos legales de edad, vinculación con España, situación clínica y voluntad libre e informada, con comprobación médica y control de la Comisión de Garantía y Evaluación.",
    "affected": "Personas mayores de edad que cumplan los requisitos del artículo 5 y profesionales sanitarios que intervienen conforme a la ley.",
    "consequence": "La ley incorporó la prestación a la cartera común del Sistema Nacional de Salud con financiación pública (art. 13). La entrada en vigor general fue el 25 de junio de 2021, salvo el artículo 17, desde el 26 de marzo. Exige los requisitos y garantías legales; no reconoce un acceso incondicional.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=33",
    "sources": [
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion085/20210318/Votacion012/VOT_20210318133123.pdf",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-89-C1.PDF#page=33",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628",
      "https://www.congreso.es/es/web/guest/busqueda-de-iniciativas?_iniciativas_id=122%2F000020&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/eli/es/lo/2021/03/24/3/con"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000020",
    "law": {
      "title": "Ley Orgánica 3/2021",
      "publishedOn": "2021-03-25",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
    },
    "reviewedOn": "2026-12-06"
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
    "resultText": "El Congreso aprobó la proposición de ley orgánica en la votación de conjunto, con 348 votos favorables.",
    "proposal": "Suprimir la excepción del artículo 156 del Código Penal que permitía autorizar judicialmente la esterilización no consentida en determinados supuestos.",
    "affected": "Personas con discapacidad, especialmente quienes necesitan apoyos para adoptar decisiones sanitarias.",
    "consequence": "La Ley Orgánica 2/2020 suprimió el segundo párrafo del artículo 156 del Código Penal. Desde el 18 de diciembre de 2020 quedaron sin efecto los procedimientos de autorización pendientes o ya tramitados pero no ejecutados; la decisión sanitaria volvió a corresponder a la persona. Las previsiones de información accesible no equivalen a una nueva prestación económica.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-53.PDF#page=128",
    "sources": [
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion050/20201015/Votacion016/VOT_20201120105230.pdf",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-53.PDF#page=128",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=124%2F000001&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16345#au"
    ],
    "part": "Votación de conjunto",
    "dossier": "124/000001",
    "law": {
      "title": "Ley Orgánica 2/2020",
      "publishedOn": "2020-12-17",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345"
    },
    "reviewedOn": "2026-12-06"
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
    "consequence": "La aprobación del texto de conjunto en junio no fue la promulgación. La LO 12/2022, publicada el 3 de octubre, reformó posteriormente el artículo 75 de la LOREG: la documentación electoral pasa a remitirse de oficio a quienes están inscritos en el censo de residentes ausentes, y se suprime la solicitud previa. La ley entró en vigor el 4 de octubre de 2022, según su disposición final. Antes de la reforma, los inscritos en el CERA debían solicitar la documentación electoral dentro de los 25 días posteriores a la convocatoria. La LO 12/2022 eliminó ese requisito, estableció dos envíos de oficio y la descarga opcional del juego completo de papeletas; amplió el período legal de depósito presencial de tres a seis días (artículo 75.4), y desplazó el escrutinio general del tercer al quinto día posterior a la elección. La descarga de papeletas no equivale a voto electrónico. El RD 189/2023 adaptó los ficheros censales y la Instrucción 1/2023 de la JEC actualizó el procedimiento. La redacción consolidada del artículo 75 conserva la reforma; no constituye instrucciones para una convocatoria concreta.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-193.PDF#page=104",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-193.PDF#page=104",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-16018",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2011-1639",
      "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-7413",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2023-8463"
    ],
    "part": "Votación de conjunto",
    "dossier": "122/000122",
    "law": {
      "title": "Ley Orgánica 12/2022",
      "publishedOn": "2022-10-03",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-16018"
    },
    "reviewedOn": "2026-12-06"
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
    "consequence": "La toma en consideración abrió el trámite legislativo, sin crear por sí sola el derecho. El texto posterior culminó en la LO 3/2021, publicada el 25 de marzo de 2021 y con entrada en vigor general el 25 de junio de 2021 (artículo 17 desde el 26 de marzo). La ley establece requisitos y garantías; la aprobación inicial no equivale a la votación final.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=6",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
    ],
    "reviewedOn": "2026-12-06",
    "dossier": "122/000020"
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
    "consequence": "Se convalidó el decreto. Entre las medidas del texto original, el artículo 175 exigió a los distribuidores de seguros identificar las necesidades del cliente y ofrecer información comprensible antes del contrato; el artículo 176 reguló un documento informativo para seguros distintos del seguro de vida. Los artículos 175 a 177 del texto consolidado consultado mantienen esas obligaciones: si se presta asesoramiento, debe explicarse de forma personalizada la adecuación del producto a las necesidades del cliente; la información comprensible es exigible también sin asesoramiento. Para seguros distintos de vida, el documento previo se facilita en papel u otro soporte duradero e incluye, entre otros datos, coberturas y exclusiones. El artículo 177 exime de estas obligaciones de información a la distribución de seguros de grandes riesgos. La votación abarcó también otros sectores; no acredita el régimen vigente de todos ellos.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-2897",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-1651#a1-89",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-1651#a1-88",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-1651#a1-87",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-2897",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1651"
    ],
    "law": {
      "title": "Real Decreto-ley 3/2020",
      "publishedOn": "2020-02-05",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1651"
    },
    "reviewedOn": "2026-12-06"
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
    "affected": "Empleadores, personas desempleadas, artistas y personal técnico y auxiliar de la actividad artística comprendidos en el decreto.",
    "consequence": "Se convalidó el decreto. En su texto original, el artículo 21 previó bonificaciones empresariales por contratación indefinida de desempleados de larga duración de 110 euros mensuales durante tres años, o 128 euros si eran mujeres o personas de 45 o más años. El artículo 9 exige con carácter general mantener el alta durante tres años, con excepciones. La disposición final 13 fijó la entrada en vigor general el 1 de septiembre de 2023, con otras fechas para medidas específicas. El artículo 21 del texto consolidado consultado mantiene esas cuantías y exige inscripción como demandante de empleo durante al menos 12 de los 18 meses previos al contrato. La disposición transitoria primera mantiene el régimen anterior para incentivos derivados de contratos anteriores a la entrada en vigor. Por otra parte, desde el 1 de julio de 2023, la disposición adicional 51 de la LGSS establece una prestación especial por desempleo para artistas y personal técnico y auxiliar comprendidos en la relación laboral especial: 120 días de prestación, con 60 días de actividad artística en los 18 meses previos o 180 días de cotización artística en los seis años previos, no utilizados para un derecho anterior, además de los requisitos legales. La cuantía es el 80 % del IPREM mensual, o el 100 % cuando la base diaria media de los últimos 60 días de actividad artística supera los 60 euros. La opción por la prestación especial puede extinguir una prestación contributiva suspendida. Estos requisitos y cuantías figuran en el texto consolidado consultado; no certifican todos los incentivos del decreto ni el derecho de una persona concreta.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2156",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-2156",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-625",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2023-625#a2-3",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2023-625#dt-1",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724"
    ],
    "law": {
      "title": "Real Decreto-ley 1/2023",
      "publishedOn": "2023-01-11",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-625"
    },
    "reviewedOn": "2026-12-06"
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
    "consequence": "La enmienda fue rechazada y no se incorporó mediante este acto. El expediente 121/000134 de la XIV Legislatura caducó posteriormente, según el Congreso: este proyecto no llegó a convertirse en ley. En la XV Legislatura se publicó otro proyecto con el mismo objeto (expediente 121/000018, BOCG A-18-1, de 5 de abril de 2024). Es un expediente distinto: este voto de 2023 no determina su resultado ni la normativa vigente.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/es/proyectos-de-ley?_iniciativas_id=121%2F000134&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-18-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "part": "Enmienda 85.",
    "dossier": "121/000134",
    "reviewedOn": "2026-12-06"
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
    "consequence": "La enmienda fue rechazada y no se incorporó mediante este acto. El expediente 121/000134 de la XIV Legislatura caducó posteriormente, según el Congreso: este proyecto no llegó a convertirse en ley. En la XV Legislatura se publicó otro proyecto con el mismo objeto (expediente 121/000018, BOCG A-18-1, de 5 de abril de 2024). Es un expediente distinto: este voto de 2023 no determina su resultado ni la normativa vigente. Como contexto posterior, la disposición transitoria séptima del RDL 44/2026 prevé que el Banco de España atienda determinadas reclamaciones de crédito hasta que funcione la autoridad independiente. El decreto se publicó el 25 de noviembre de 2026 y su entrada en vigor general está prevista para el 25 de enero de 2027; esta medida no está aún en vigor a 6 de diciembre de 2026 ni acredita el umbral de la enmienda rechazada.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/es/proyectos-de-ley?_iniciativas_id=121%2F000134&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-18-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-24702"
    ],
    "part": "Enmienda 86.",
    "dossier": "121/000134",
    "contentPending": true,
    "detailReason": "El extracto mezcla las cifras de la redacción y de la propuesta; falta verificar el umbral exacto.",
    "reviewedOn": "2026-12-06"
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
    "consequence": "La enmienda fue rechazada y no se incorporó mediante este acto. El expediente 121/000134 de la XIV Legislatura caducó posteriormente, según el Congreso: este proyecto no llegó a convertirse en ley. En la XV Legislatura se publicó otro proyecto con el mismo objeto (expediente 121/000018, BOCG A-18-1, de 5 de abril de 2024). Es un expediente distinto: este voto de 2023 no determina su resultado ni la normativa vigente.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/es/proyectos-de-ley?_iniciativas_id=121%2F000134&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-18-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "part": "Enmienda 119.",
    "dossier": "121/000134",
    "reviewedOn": "2026-12-06"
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
    "consequence": "La enmienda fue rechazada y no se incorporó mediante este acto. El expediente 121/000134 de la XIV Legislatura caducó posteriormente, según el Congreso: este proyecto no llegó a convertirse en ley. En la XV Legislatura se publicó otro proyecto con el mismo objeto (expediente 121/000018, BOCG A-18-1, de 5 de abril de 2024). Es un expediente distinto: este voto de 2023 no determina su resultado ni la normativa vigente.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-271.PDF#page=17",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-7.PDF",
      "https://www.congreso.es/es/proyectos-de-ley?_iniciativas_id=121%2F000134&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-18-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "part": "Enmienda 151.",
    "dossier": "121/000134",
    "reviewedOn": "2026-12-06"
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
  },
  "congreso-14-20220825-s196-v2": {
    "subject": "Real Decreto-ley 13/2022,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Establecer desde 2023 un sistema de cotización de autónomos basado en tramos de rendimientos netos, con bases provisionales y regularización posterior (artículo 308 de la Ley General de la Seguridad Social), y reformar la protección por cese de actividad.",
    "affected": "Personas trabajadoras por cuenta propia comprendidas en el régimen y beneficiarios de la protección por cese que cumplan los requisitos.",
    "consequence": "Se mantuvo la reforma. El texto original introdujo, para calcular los rendimientos computables, una deducción por gastos genéricos del 7 %, o del 3 % en los supuestos societarios previstos. El nuevo artículo 45 del reglamento de cotización permitió modificar la base hasta seis veces al año dentro de los límites aplicables. No son descuentos directos en la cuota ni acreditan las tablas actuales. La reforma entró en vigor el 1 de enero de 2023. La disposición transitoria tercera conservó las bonificaciones anteriores hasta agotar sus plazos. La quinta, modificada por el RDL 14/2022 con efectos desde esa fecha, fijó la cuota reducida ordinaria en 80 euros mensuales durante 2023–2025; para los supuestos especiales del artículo 38 ter.10, estableció 80 euros los primeros 24 meses completos y 160 a partir del mes 25 dentro del período indicado. Para 2026, el artículo 3 del RDL 3/2026 mantuvo los tramos de rendimientos y bases de 2025, con actualización de la base máxima de los tramos 11 y 12. El artículo 18 de la Orden PJC/297/2026 concretó, entre otras, la base mínima mensual de 653,59 euros para el tramo de rendimientos netos de hasta 670 euros mensuales y la base máxima general de 5.101,20 euros. Son bases de cotización, no cuotas mensuales. El artículo 38 ter del Estatuto del trabajo autónomo conserva la reducción por inicio de actividad y sus requisitos, incluida la posible ampliación de doce meses para rendimientos inferiores al SMI anual. Las cuantías reducidas de 2023–2025 no prueban por sí solas el importe aplicable en 2026.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-14220",
    "sources": [
      "https://boe.es/buscar/act.php?id=BOE-A-2007-13409&p=20260902&tn=1",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296&p=20260331&tn=1",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12482",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-14220",
      "https://www.boe.es/eli/es/rdl/2022/07/26/13/con/20220727",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12925",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482#dt-5"
    ],
    "law": {
      "title": "Real Decreto-ley 13/2022",
      "publishedOn": "2022-07-27",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12482"
    },
    "contentPending": true,
    "detailReason": "Se han cotejado las medidas descritas y el acuerdo parlamentario; queda por revisar el resto de artículos, sus regímenes transitorios y modificaciones posteriores.",
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20240620-s49-v19": {
    "subject": "Real Decreto-ley 2/2024,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Reformar el subsidio por desempleo: con carácter general, 95 % del IPREM durante los primeros 180 días, 90 % durante los siguientes 180 y 80 % después (art. 278 LGSS); el subsidio para mayores de 52 años mantiene el 80 %. El artículo 1 modifica el art. 37.4 ET para permitir acumular el permiso de lactancia sin depender de un acuerdo previo.",
    "affected": "Personas desempleadas que reúnan las condiciones del subsidio y personas trabajadoras titulares del permiso de lactancia.",
    "consequence": "La convalidación mantuvo el decreto. La reforma del nivel asistencial se aplica con carácter general desde el 1 de noviembre de 2024: elimina el mes de espera y cambia las cuantías. La disposición transitoria tercera conserva la regulación anterior hasta la extinción del derecho en los casos previstos, incluidos hechos causantes anteriores a esa fecha. No todas las personas desempleadas perciben el mismo subsidio. El artículo 282.3 LGSS introdujo la compatibilidad del subsidio con trabajo por cuenta ajena mediante el complemento de apoyo al empleo, con límites y exclusiones y un máximo de 180 días. La disposición transitoria cuarta mantiene el régimen anterior de compatibilidad para los subsidios que ya estuvieran sujetos a él, hasta el fin de la relación laboral o, en su caso, del subsidio.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-12945",
    "sources": [
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-10235",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-12945",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2024-10235#dt-4"
    ],
    "law": {
      "title": "Real Decreto-ley 2/2024",
      "publishedOn": "2024-05-22",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-10235"
    },
    "contentPending": true,
    "detailReason": "Se han cotejado las medidas descritas y el acuerdo parlamentario; queda por revisar el resto de artículos, sus regímenes transitorios y modificaciones posteriores."
  },
  "congreso-15-20240110-s15-v3": {
    "subject": "Real Decreto-ley 7/2023,",
    "heading": "Convalidación o derogación",
    "outcome": "rejected",
    "resultText": "El Congreso acordó derogar el real decreto-ley.",
    "proposal": "El Congreso votó si mantener el decreto-ley en su conjunto. El texto incluía medidas sobre subsidios por desempleo y conciliación; la acumulación del permiso de lactancia era una de ellas y no se votó por separado.",
    "affected": "Personas desempleadas y trabajadoras con derechos de conciliación, en los supuestos previstos.",
    "consequence": "El decreto entró en vigor con carácter general el 21 de diciembre de 2023 y fue derogado el 12 de enero de 2024. Según su disposición final novena, la mayor parte del artículo segundo (reforma del subsidio) debía aplicarse desde el 1 de junio de 2024, fecha posterior a la derogación. El RDL 2/2024 recuperó parte de las medidas. Desde el 23 de mayo de 2024, su artículo primero.Uno restableció la posibilidad de acumular el permiso de cuidado del lactante en jornadas completas por decisión de la persona trabajadora, sin depender de un acuerdo previo. Se mantiene en el artículo 37.4 del Estatuto de los Trabajadores: una hora de ausencia hasta los nueve meses, con las alternativas y condiciones legales; no fija un número universal de días acumulados. Es un derecho individual, y la limitación del disfrute simultáneo en la misma empresa requiere razones objetivas motivadas por escrito y un plan alternativo. La recuperación corresponde a la norma posterior, no al decreto derogado.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-664",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2024-10235#df-14",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2024-10235#ap",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-25759",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-664",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-10235",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-12945",
      "https://www.congreso.es/public_oficiales/L15/CONG/DS/PL/DSCD-15-PL-16.PDF#page=111",
      "https://www.congreso.es/es/publicaciones-organo?_publicaciones_id_texto=DSCD-15-PL-16.CODI.&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&_publicaciones_texto=&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "law": {
      "title": "Real Decreto-ley 7/2023",
      "publishedOn": "2023-12-20",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-25759",
      "repealedOn": "2024-01-12"
    },
    "contentPending": true,
    "detailReason": "Se han cotejado las medidas descritas y el acuerdo parlamentario; queda por revisar el resto de artículos, sus regímenes transitorios y modificaciones posteriores."
  },
  "congreso-15-20250212-s91-v12": {
    "subject": "Real Decreto-ley 1/2025,",
    "heading": "Convalidación o derogación",
    "outcome": "approved",
    "resultText": "El Congreso acordó convalidar el real decreto-ley.",
    "proposal": "Recuperar medidas de protección social y transporte. El artículo 65 del RDL 1/2025 fijó para 2025 una subida general del 2,8 % respecto de la cuantía a 31 de diciembre de 2024, con excepciones; las pensiones no contributivas de jubilación e invalidez se fijaron en 7.905,80 euros anuales.",
    "affected": "Pensionistas, usuarios de transporte y hogares que cumplan las condiciones de las medidas de vulnerabilidad.",
    "consequence": "El Congreso mantuvo el decreto. Los artículos 64 a 66 produjeron efectos económicos desde el 1 de enero de 2025 (disposición final novena), aunque el decreto entró en vigor el 30 de enero. El porcentaje del 2,8 % se refiere a 2025, no a ejercicios posteriores. En transporte colectivo autonómico y local, el artículo 7 estableció para julio-diciembre de 2025 ayudas para gratuidad infantil hasta los catorce años, 50 % para títulos joven y 20 % estatal para abonos y multiviaje ordinarios, condicionado este último a otro descuento autonómico o local de al menos el 20 %. Se aplicaba a servicios de administraciones beneficiarias y títulos elegibles, no a cualquier billete. Estos porcentajes corresponden a aquel período, no a tarifas de 2026.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-2867",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2025-1560#a7",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1560",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-2867"
    ],
    "law": {
      "title": "Real Decreto-ley 1/2025",
      "publishedOn": "2025-01-29",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1560"
    },
    "contentPending": true,
    "detailReason": "Se han cotejado las medidas descritas y el acuerdo parlamentario; queda por revisar el resto de artículos, sus regímenes transitorios y modificaciones posteriores."
  },
  "congreso-15-20250122-s89-v1": {
    "subject": "Real Decreto-ley 9/2024,",
    "heading": "Convalidación o derogación",
    "outcome": "rejected",
    "resultText": "El Congreso acordó derogar el real decreto-ley.",
    "proposal": "Prorrogar medidas de vulnerabilidad social, transporte y tributación. El artículo 79 del RDL 9/2024 fijó la revalorización general de las pensiones contributivas y de Clases Pasivas de 2025 en el 2,8 % sobre la cuantía a 31 de diciembre de 2024, con excepciones.",
    "affected": "Pensionistas, usuarios de transporte, contribuyentes y hogares incluidos en las medidas.",
    "consequence": "El Congreso derogó este decreto el 22 de enero; el acuerdo se publicó el 23 de enero de 2025. El artículo 65 del RDL 1/2025 recuperó la revalorización general del 2,8 %, con efectos económicos desde el 1 de enero de 2025. También se recuperó en el artículo 7 del RDL 1/2025 el esquema previsto en el artículo 21 del decreto derogado para julio-diciembre de 2025: ayudas a la gratuidad infantil hasta los catorce años, 50 % para títulos joven y 20 % estatal para abonos y multiviaje ordinarios, con otro descuento local o autonómico de al menos el 20 % en este último caso. No fue una pérdida definitiva de esas medidas ni una garantía de gratuidad de cualquier transporte durante el intervalo entre normas.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1136",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2025-1560#a7",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-26915",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1136",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1560",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-2867"
    ],
    "law": {
      "title": "Real Decreto-ley 9/2024",
      "publishedOn": "2024-12-24",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-26915",
      "repealedOn": "2025-01-23"
    },
    "contentPending": true,
    "detailReason": "Se han cotejado las medidas descritas y el acuerdo parlamentario; queda por revisar el resto de artículos, sus regímenes transitorios y modificaciones posteriores."
  },
  "congreso-14-20200211-s6-v11": {
    "subject": "relativa a paliar los daños producidos por catástrofes naturales",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      343,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Pleno aprobó la proposición no de ley por unanimidad.",
    "proposal": "Impulsar medidas para paliar los daños de los temporales Amelie, Bernardo, Cecile, Daniel, Elsa, Fabián y Gloria; se votó con tres enmiendas incorporadas de los grupos Plural y Republicano.",
    "affected": "Personas, actividades y territorios afectados por los temporales.",
    "consequence": "La Cámara respaldó una iniciativa de impulso político; no concedió por sí sola indemnizaciones ni aprobó una nueva ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=71",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=71"
    ],
    "dossier": "162/000078",
    "contentPending": true,
    "detailReason": "El Diario acredita el objeto y el resultado del acto; falta cotejar íntegramente el texto definitivo y las enmiendas incorporadas."
  },
  "congreso-14-20200211-s6-v12": {
    "subject": "revisión del sistema de financiación de las Comunidades Autónomas",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      104,
      180,
      52
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la proposición no de ley.",
    "proposal": "Instar a revisar la financiación de las comunidades autónomas de régimen común y las haciendas locales; se votó la propuesta en sus propios términos.",
    "affected": "Administraciones autonómicas y locales; indirectamente, usuarios de los servicios financiados.",
    "consequence": "La iniciativa no prosperó; la votación no modificó las reglas de financiación por sí sola.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=71",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-7.PDF#page=71"
    ],
    "dossier": "162/000050",
    "contentPending": true,
    "detailReason": "El Diario acredita el objeto y el resultado del acto; falta cotejar íntegramente el texto definitivo y las enmiendas incorporadas."
  },
  "congreso-14-20200218-s8-v2": {
    "subject": "derogación del plazo máximo previsto para la instrucción",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      251,
      1,
      90
    ],
    "outcome": "approved",
    "resultText": "El Pleno tomó en consideración la proposición de ley.",
    "proposal": "La propuesta inicial de Unidas Podemos pretendía eliminar el plazo general de seis meses y el especial de dieciocho meses para causas complejas del artículo 324 de la Ley de Enjuiciamiento Criminal. El Pleno votó únicamente si comenzaba su tramitación.",
    "affected": "Personas investigadas, víctimas y partes de los procesos penales.",
    "consequence": "La toma en consideración no modificó los plazos. El mismo expediente 122/000024 terminó en la Ley 2/2020, que no eliminó todo límite: fijó doce meses desde la incoación y prórrogas judiciales motivadas de hasta seis meses cada una. Desde el 29 de julio de 2020 se aplicó también a los procesos pendientes, reiniciando el cómputo en esa fecha.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=75",
    "sources": [
      "https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion008/20200218/Votacion002/VOT_20201204105908.pdf",
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=75",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-8633",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=34809&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-14-B-49-5.CODI.%29&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-8633#au"
    ],
    "contentPending": false,
    "dossier": "122/000024",
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20200218-s8-v4": {
    "subject": "modificación del Real Decreto Legislativo 2/2011",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      191,
      148,
      1
    ],
    "outcome": "approved",
    "resultText": "El Pleno aprobó la proposición no de ley.",
    "proposal": "Instar a modificar el texto refundido de la Ley de Puertos del Estado y de la Marina Mercante; se votó con una enmienda conjunta de los grupos Socialista y Confederal incorporada.",
    "affected": "Personas y entidades relacionadas con el ámbito portuario y marítimo; el alcance preciso depende del texto.",
    "consequence": "El acuerdo parlamentario de impulso no modifica por sí mismo el Real Decreto Legislativo 2/2011.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=76",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=76"
    ],
    "contentPending": true,
    "detailReason": "El Diario acredita el objeto y el resultado del acto; falta cotejar íntegramente el texto definitivo y las enmiendas incorporadas."
  },
  "congreso-14-20200218-s8-v5": {
    "subject": "reunión con Delcy Rodríguez",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      148,
      190,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la moción.",
    "proposal": "Debatir y someter a decisión las peticiones del Grupo Popular relativas a la reunión del ministro de Transportes con Delcy Rodríguez y a las relaciones exteriores, con la enmienda del propio grupo incorporada.",
    "affected": "Instituciones responsables de la actuación exterior; no se acredita un colectivo titular de un nuevo derecho individual.",
    "consequence": "No se aprobó la petición parlamentaria. La votación no establece por sí sola hechos controvertidos ni modifica derechos.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=77",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=77"
    ],
    "contentPending": true,
    "detailReason": "El Diario acredita el objeto y el resultado del acto; falta cotejar íntegramente el texto definitivo y las enmiendas incorporadas."
  },
  "congreso-14-20200218-s8-v6": {
    "subject": "situación que atraviesa el sector frutícola",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      340,
      0,
      0
    ],
    "outcome": "approved",
    "resultText": "El Pleno aprobó la moción por unanimidad.",
    "proposal": "Impulsar medidas relativas a la situación del sector frutícola mediante una enmienda transaccional de varios grupos.",
    "affected": "Productores y otras personas vinculadas al sector frutícola; las condiciones concretas requieren revisar el acuerdo.",
    "consequence": "La moción fue aprobada como iniciativa de impulso; no crea por sí sola una prestación económica exigible.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=77",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=77"
    ],
    "contentPending": true,
    "detailReason": "El Diario acredita el objeto y el resultado del acto; falta cotejar íntegramente el texto definitivo y las enmiendas incorporadas."
  },
  "congreso-14-20200218-s8-v1": {
    "subject": "forma en que se ha de prestar el juramento o promesa de acatamiento a la Constitución",
    "heading": "Toma en consideración de Proposición de reforma del Reglamento",
    "tallies": [
      148,
      194,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó tomar en consideración la propuesta.",
    "proposal": "Reformar el Reglamento respecto a la forma de prestar juramento o promesa de acatamiento a la Constitución.",
    "affected": "Diputados y funcionamiento de la Cámara.",
    "consequence": "No se inició la tramitación de esta propuesta; no cambió por este acto la regulación del juramento o promesa.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=5",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=5"
    ],
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-14-20200218-s8-v3": {
    "subject": "fomentar la natalidad y proteger la familia",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      138,
      191,
      11
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la proposición no de ley.",
    "proposal": "Impulsar medidas contra el descenso demográfico y de apoyo a la natalidad y las familias, con una enmienda transaccional.",
    "affected": "Familias y personas potencialmente destinatarias de las medidas.",
    "consequence": "No se aprobó esta iniciativa de impulso político; no equivale a derogar ayudas existentes ni a rechazar una ley.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=5",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-9.PDF#page=5"
    ],
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-14-20220825-s196-v3": {
    "subject": "Tramitación como Proyecto de Ley por el procedimiento de urgencia del Real Decreto-ley 13/2022",
    "heading": "Convalidación o derogación",
    "tallies": [
      348,
      1,
      0
    ],
    "outcome": "approved",
    "resultText": "El Pleno aprobó tramitar el decreto como proyecto de ley por urgencia.",
    "proposal": "Abrir la tramitación legislativa del decreto sobre cotización por rendimientos y protección por cese de actividad.",
    "affected": "Personas trabajadoras autónomas.",
    "consequence": "El acuerdo permite tramitar y enmendar el proyecto; no constituye por sí mismo una nueva modificación de las cotizaciones.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-204.PDF#page=4",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-204.PDF#page=4",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000085&_iniciativas_legislatura=XIV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "130/000085",
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-15-20260210-s157-v2": {
    "subject": "garantizar el cumplimiento de la Ley 47/2003",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      172,
      162,
      13
    ],
    "outcome": "approved",
    "resultText": "El Pleno acordó tomar en consideración la proposición de ley.",
    "proposal": "Iniciar la tramitación de la propuesta sobre el cumplimiento de la Ley General Presupuestaria.",
    "affected": "Administraciones y ciudadanía destinataria de los presupuestos públicos.",
    "consequence": "La toma en consideración abre la tramitación; no acredita la aprobación definitiva de una reforma.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=50892&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=50892&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000241&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "122/000241",
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-15-20260930-s202-v10": {
    "subject": "enmienda a la totalidad de devolución al Proyecto de Ley Orgánica de medidas en materia de violencia vicaria",
    "heading": "Debates de totalidad",
    "tallies": [
      34,
      312,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la enmienda de devolución.",
    "proposal": "Se votó una enmienda a la totalidad de devolución del proyecto de ley orgánica sobre violencia vicaria (expediente 121/000106), cuyo texto inicial se publicó el 27 de julio de 2026. No se votó por separado cada medida de protección.",
    "affected": "Mujeres y menores afectados por la violencia vicaria.",
    "consequence": "El rechazo de la devolución permite que el proyecto continúe su tramitación. No supone por sí solo la entrada en vigor de las medidas.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52420&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52420&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=121%2F000106&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-A-107-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "121/000106",
    "contentPending": true,
    "detailReason": "Identificado el texto inicial BOCG 107-1; falta acceder al texto íntegro de la enmienda de devolución y cotejarlo con el proyecto y los hitos posteriores.",
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260923-s200-v1": {
    "subject": "Variante sur Ferroviaria",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      270,
      70,
      8
    ],
    "outcome": "approved",
    "resultText": "El Pleno aprobó la proposición no de ley.",
    "proposal": "Impulsar actuaciones ferroviarias relacionadas con el corredor atlántico, la Y vasca y medidas de mitigación.",
    "affected": "Usuarios del ferrocarril, residentes y sectores vinculados al transporte de mercancías.",
    "consequence": "El acuerdo de impulso político no equivale a la ejecución ni a la financiación automática de las actuaciones.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-15-20260923-s200-v2": {
    "subject": "aprobación de la Ley de Familias",
    "heading": "Proposiciones no de Ley",
    "tallies": [
      19,
      177,
      147
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la proposición no de ley.",
    "proposal": "Instar a la aprobación de la Ley de Familias.",
    "affected": "Familias y personas destinatarias de las políticas de apoyo familiar.",
    "consequence": "Se rechazó la iniciativa de impulso, no una votación final del articulado de una ley; no se modificaron directamente las prestaciones.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=162%2F000260&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "162/000260",
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-15-20260923-s200-v3": {
    "subject": "reforma del Estatuto Marco del personal estatutario",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      15,
      39,
      294
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la moción.",
    "proposal": "Impulsar actuaciones relativas a la reforma del Estatuto Marco del personal estatutario sanitario.",
    "affected": "Personal estatutario de los servicios de salud.",
    "consequence": "El rechazo de la moción no modifica por sí solo las condiciones laborales ni impide futuras reformas.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-15-20260923-s200-v4": {
    "subject": "revertir los pésimos resultados",
    "heading": "Mociones consecuencia de interpelaciones urgentes",
    "tallies": [
      33,
      178,
      137
    ],
    "outcome": "rejected",
    "resultText": "El Pleno rechazó la moción.",
    "proposal": "Someter a decisión las propuestas del grupo proponente sobre los resultados educativos.",
    "affected": "Alumnado, familias y comunidad educativa.",
    "consequence": "No prosperó la moción; no equivale a una modificación de la legislación educativa.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52414&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "contentPending": true,
    "detailReason": "Resultado contrastado; queda pendiente la revisión completa del texto definitivo y de las enmiendas."
  },
  "congreso-14-20220203-s149-v1": {
    "subject": "Proposición de Ley Orgánica por la que se modifica la Ley Orgánica 10/1995",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "part": "Votación de la enmienda 7 del Grupo Parlamentario Vasco",
    "tallies": [
      39,
      308,
      2
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó la enmienda 7.",
    "proposal": "Introducir una infracción administrativa muy grave por participar en concentraciones a menos de 150 metros de centros habilitados para la interrupción voluntaria del embarazo, cuando los hechos no constituyeran delito.",
    "affected": "Mujeres que acuden a centros acreditados para interrumpir un embarazo y personas que participan en concentraciones en su entorno.",
    "consequence": "La enmienda fue rechazada; la zona administrativa de 150 metros no se incorporó mediante ese voto. La posterior LO 4/2022 introdujo el artículo 172 quater del Código Penal: tipificó determinados actos de acoso destinados a obstaculizar la interrupción voluntaria del embarazo o el trabajo de profesionales sanitarios. El texto aprobado previó prisión de tres meses a un año o trabajos comunitarios de 31 a 80 días. No equivale a prohibir toda concentración en un radio fijo.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=15",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=16",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-6044"
    ],
    "dossier": "122/000143",
    "reviewedOn": "2026-12-06"
  },
  "congreso-14-20220203-s149-v2": {
    "subject": "Proposición de Ley Orgánica por la que se modifica la Ley Orgánica 10/1995",
    "heading": "Dictámenes de Comisiones sobre iniciativas legislativas",
    "part": "Votación en bloque de las enmiendas presentadas por el Grupo Parlamentario Popular",
    "tallies": [
      144,
      205,
      0
    ],
    "outcome": "rejected",
    "resultText": "El Congreso rechazó el bloque de enmiendas del Grupo Popular.",
    "proposal": "El Congreso votó un bloque de enmiendas. En el boletín, la número 9 proponía suprimir el artículo único sobre el nuevo delito de acoso y las números 8, 10 y 11, otras partes del texto. El boletín acredita que se presentaron, no que todas se incluyeran en el bloque votado.",
    "affected": "Mujeres que acuden a centros de interrupción voluntaria del embarazo, profesionales sanitarios y personas sujetas a la regulación penal propuesta.",
    "consequence": "El bloque fue rechazado; no se suprimió el artículo mediante esta votación. Posteriormente la LO 4/2022 incorporó el artículo 172 quater al Código Penal, con penas para los supuestos de acoso que define. El voto del bloque no equivale a la aprobación final de la ley; sigue pendiente identificar todas las enmiendas vivas en ese momento.",
    "resultSource": "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/DS/PL/DSCD-14-PL-156.PDF#page=89",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=16",
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-167-4.PDF#page=17",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-6044"
    ],
    "dossier": "122/000143",
    "contentPending": true,
    "detailReason": "El Diario acredita el rechazo del bloque en el Pleno. La lista publicada de enmiendas presentadas no confirma cuáles se mantuvieron para esa votación; la composición exacta del bloque sigue pendiente.",
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260923-s200-v10": {
    "subject": "Real Decreto-ley 23/2026",
    "heading": "Convalidación o derogación",
    "tallies": [
      300,
      38,
      10
    ],
    "outcome": "approved",
    "resultText": "El Congreso convalidó el Real Decreto-ley 23/2026.",
    "proposal": "Facilitar la recuperación económica de La Palma: entre otras medidas, extender al ejercicio 2026 la deducción de IRPF para residentes habituales y efectivos en la isla. El artículo 4 prevé una nueva suspensión de pagos de determinados préstamos agrícolas; el artículo 5 modifica requisitos de la prestación extraordinaria por cese de actividad de autónomos afectados.",
    "affected": "Agricultores y autónomos afectados por la erupción y contribuyentes comprendidos en las medidas; también comunidades autónomas en las disposiciones de inversión.",
    "consequence": "El decreto se mantuvo tras la convalidación del 23 de septiembre. La suspensión de pagos prevista en el artículo 4 comprende, con sus requisitos, octubre de 2026 a marzo de 2027; el plazo de solicitud era hasta el 15 de octubre de 2026. No es una moratoria universal.",
    "resultSource": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19845",
    "dossier": "130/000054",
    "sources": [
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=130%2F000054&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18828",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19845"
    ],
    "law": {
      "title": "Real Decreto-ley 23/2026",
      "publishedOn": "2026-09-09",
      "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-18828"
    }
  },
  "congreso-15-20260210-s157-v1": {
    "subject": "Proposición del Parlamento de las Illes Balears, de Ley para la reforma del artículo 69.3",
    "heading": "Toma en consideración de Proposición de reforma constitucional",
    "tallies": [
      176,
      33,
      138
    ],
    "outcome": "approved",
    "resultText": "El Congreso tomó en consideración la reforma constitucional.",
    "proposal": "Permitir que Ibiza y Formentera sean circunscripciones separadas y que cada isla elija un senador propio.",
    "affected": "Electores de Ibiza y Formentera.",
    "consequence": "El acto inició la tramitación. Antes, Ibiza y Formentera compartían circunscripción; la reforma posterior del artículo 69.3 entró en vigor el 20 de mayo de 2026. La LO 2/2026 adaptó los artículos 161.2 y 165.2 de la LOREG desde el 3 de julio de 2026. La separación electoral surtirá efecto en la primera convocatoria de elecciones al Senado posterior a la reforma.",
    "resultSource": "https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-6-2.PDF#page=1",
    "sources": [
      "https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-6-2.PDF#page=1",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-10881",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-14329"
    ]
  },
  "congreso-15-20260929-s201-v1": {
    "subject": "de modificación del artículo 307 de la Ley Orgánica 6/1985",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      295,
      36,
      15
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó iniciar la tramitación de la propuesta de reforma del curso de selección.",
    "proposal": "Reformar el artículo 307 de la LOPJ: programa teórico-práctico de al menos nueve meses y prácticas tuteladas de al menos cuatro meses, que podrían desarrollarse simultáneamente; se elimina la fase de sustitución y refuerzo y se mantiene la evaluación continua. No fija nueve meses como duración máxima.",
    "affected": "Aspirantes a ingresar en la carrera judicial mediante el curso selectivo de la Escuela Judicial.",
    "consequence": "Se inició la tramitación de la propuesta. El acto no modifica por sí solo el artículo 307 de la Ley Orgánica del Poder Judicial ni acredita que el curso de nueve meses sea ya aplicable.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52453&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52453&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52420&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=BOCG-15-B-340-1.CODI.&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/proposiciones-de-ley?_iniciativas_id=122%2F000287&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "122/000287",
    "reviewedOn": "2026-12-06"
  },
  "congreso-15-20260929-s201-v2": {
    "subject": "relativa a la reducción de la tasa máxima de alcohol en la conducción",
    "heading": "Toma en consideración de Proposiciones de Ley",
    "tallies": [
      173,
      168,
      5
    ],
    "outcome": "approved",
    "resultText": "El Congreso aprobó iniciar la tramitación de la reforma de la Ley de Tráfico.",
    "proposal": "Establecer para todos los conductores una tasa máxima de alcohol de 0,1 mg/l de aire espirado (0,2 g/l en sangre), mediante la modificación de la Ley de Tráfico.",
    "affected": "Conductores de vehículos sujetos a los límites legales de alcoholemia.",
    "consequence": "La toma en consideración no hizo exigible el nuevo límite. Como referencia histórica, el artículo 20 del Reglamento General de Circulación en su versión de 26 de junio de 2026 fijaba 0,25 mg/l en aire para el régimen general y 0,15 mg/l para determinados profesionales y noveles; el artículo 14 de la Ley de Tráfico establecía tasa cero para menores. No se afirma la vigencia actual ni la modificación de estas excepciones sin comprobar los hitos posteriores.",
    "resultSource": "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52454&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
    "sources": [
      "https://www.congreso.es/es/notas-de-prensa?_notasprensa_mvcPath=detalle&_notasprensa_notaId=52454&p_p_id=notasprensa&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=%28BOCG-15-B-358-1.CODI.%29&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514&p=20260626&tn=0#a20",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722&p=20251204&tn=0#a14",
      "https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=122%2F000300&_iniciativas_legislatura=XV&_iniciativas_mode=mostrarDetalle&p_p_id=iniciativas&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal"
    ],
    "dossier": "122/000300",
    "reviewedOn": "2026-12-06"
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
