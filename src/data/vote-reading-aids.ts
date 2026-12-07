import type { CongressVote } from './congress-votes';
import { readableSourceUrls } from './readable-sources';
import type { LegalStatusItem } from './vote-legal-status';

export type ReadingAid={headline:string;point:string;limit:string;metric?:{value:string;label:string};milestones?:readonly {date:string;label:string;title:string;source:string}[]};
// Aids are an editorial reading of the exact act and its already documented linked measure.
// They do not certify legal currency or change the official result.
export const reviewedReadingAids:Readonly<Record<string,ReadingAid>>={
  "congreso-14-20210128-s70-v5": {
    "headline": "Alquiler de locales durante la pandemia",
    "point": "Los artículos 1 a 4 permitían solicitar medidas temporales sobre la renta de locales e industrias con requisitos concretos.",
    "limit": "El plazo terminó en enero de 2021; no era una rebaja universal ni una ayuda abierta en la actualidad.",
    "metric": {
      "value": "50 %",
      "label": "Reducción histórica de renta en los supuestos del artículo 1"
    }
  },
  "congreso-14-20230207-s231-v2": {
    "headline": "Adaptación de parques nacionales",
    "point": "Se proponía sustituir el plazo de seis años, vencido en diciembre de 2020, por otro anterior a diciembre de 2023. Los acuerdos con titulares de derechos ya estaban previstos.",
    "limit": "La toma en consideración fue rechazada; este voto no amplió el plazo ni autorizó actividades prohibidas."
  },
  "congreso-15-20240110-s15-v1": {
    "headline": "Acceso telemático a la justicia",
    "point": "El decreto contemplaba atención no presencial cuando la persona la solicitase y el trámite lo permitiera.",
    "limit": "No garantiza celebrar cualquier juicio por videoconferencia; la vigencia de cada artículo requiere cotejo."
  },
  "congreso-14-20201015-s50-v16": {
    "headline": "Consentimiento y autonomía",
    "point": "Se elimina la excepción penal que permitía autorizar determinadas esterilizaciones sin consentimiento.",
    "limit": "No elimina la necesidad de apoyos accesibles para decidir sobre la propia salud."
  },
  "congreso-14-20200220-s10-v1": {
    "headline": "Seguros, pensiones y fiscalidad",
    "point": "El decreto reúne reglas distintas de protección y regulación en varios sectores.",
    "limit": "No es una única subida de pensiones ni un beneficio automático para todos los asegurados."
  },
  "congreso-14-20200218-s8-v2": {
    "headline": "Plazos de investigación penal",
    "point": "La decisión permitía tramitar una reforma que afecta al tiempo disponible para investigar delitos.",
    "limit": "La toma en consideración no cambió inmediatamente el plazo; la reforma posterior del artículo 324 se documenta por separado."
  },
  "congreso-14-20200211-s6-v10": {
    "headline": "Inicio de la regulación",
    "point": "Se abrió la vía parlamentaria para regular la ayuda para morir.",
    "limit": "No fue todavía el reconocimiento legal de la prestación; hubo una votación de conjunto posterior."
  },
  "congreso-14-20200204-s5-v3": {
    "headline": "0,9 % en 2020",
    "point": "La subida se refería a las pensiones y prestaciones incluidas, con efectos económicos desde enero.",
    "limit": "No equivale a una subida del 0,9 % en años sucesivos.",
    "metric": {
      "value": "0,9 %",
      "label": "Revalorización de 2020"
    }
  },
  "congreso-14-20200204-s5-v4": {
    "headline": "2 % general en 2020",
    "point": "La medida se refería a las retribuciones públicas y contemplaba incrementos adicionales condicionados.",
    "limit": "No era una subida del salario mínimo ni una subida general del sector privado.",
    "metric": {
      "value": "2 %",
      "label": "Incremento retributivo general de 2020"
    }
  },
  "congreso-14-20200204-s5-v6": {
    "headline": "Fiscalidad y cotizaciones",
    "point": "El paquete prorrogaba reglas tributarias y de cotización para colectivos comprendidos en cada medida.",
    "limit": "No todas las prórrogas tenían la misma fecha ni se aplicaban a todos los contribuyentes."
  },
  "congreso-14-20210318-s85-v1": {
    "headline": "Garantías de la prestación",
    "point": "El bloque abordaba cambios en el texto, incluida la consulta de instrucciones previas.",
    "limit": "No fue la votación final y sigue pendiente el cotejo de todas las enmiendas."
  },
  "congreso-14-20210318-s85-v11": {
    "headline": "Registro Civil y garantías penales",
    "point": "La reforma orgánica adaptaba la organización judicial al modelo de Registro Civil y modificaba disposiciones penales.",
    "limit": "No confundir la ley orgánica complementaria con la ley ordinaria del Registro Civil."
  },
  "congreso-14-20210318-s85-v12": {
    "headline": "Prestación de ayuda para morir",
    "point": "La ley estableció una prestación sometida a condiciones y garantías. Entrada en vigor general el 25 de junio de 2021.",
    "limit": "No era un derecho sin requisitos ni un acto que se realizara sin evaluación.",
    "milestones": [
      {
        "date": "2021-03-26",
        "label": "Entrada en vigor del artículo 17",
        "title": "Ley Orgánica 3/2021 · excepción a la fecha general",
        "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
      },
      {
        "date": "2021-06-25",
        "label": "Entrada en vigor general",
        "title": "Ley Orgánica 3/2021",
        "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2021-4628"
      }
    ]
  },
  "congreso-14-20210128-s70-v1": {
    "headline": "Adaptación al Brexit",
    "point": "Contemplaba medidas de asistencia sanitaria y Seguridad Social ligadas al cambio de relación con Reino Unido.",
    "limit": "La aplicabilidad dependía de cada disposición y de sus plazos."
  },
  "congreso-14-20220825-s196-v2": {
    "headline": "Cotización por rendimientos",
    "point": "En 2026 se mantuvieron los tramos de rendimientos de 2025 y se actualizó la base máxima de los dos últimos. La base sirve para calcular la cuota: no es lo que se paga cada mes.",
    "limit": "Los 80 euros mensuales de la cuota reducida ordinaria se fijaron para 2023–2025. Esa cifra histórica no confirma cuánto se paga en 2026."
  },
  "congreso-14-20220609-s186-v68": {
    "headline": "Voto sin solicitud previa",
    "point": "La reforma eliminó la solicitud previa del voto exterior y amplió de tres a seis días el período legal de depósito presencial.",
    "limit": "La inscripción censal y los plazos electorales siguen siendo requisitos; descargar papeletas no equivale a votar por internet."
  },
  "congreso-14-20220203-s149-v1": {
    "headline": "150 metros · propuesta rechazada",
    "point": "Se propuso sancionar administrativamente determinadas concentraciones dentro de esa distancia a los centros.",
    "limit": "El rechazo de esa enmienda no es el rechazo de la reforma penal completa.",
    "metric": {
      "value": "150 m",
      "label": "Distancia propuesta · enmienda rechazada"
    }
  },
  "congreso-14-20220203-s149-v2": {
    "headline": "Supresión del nuevo delito · propuesta",
    "point": "Entre las propuestas publicadas estaba eliminar el artículo que creaba el tipo penal.",
    "limit": "El rechazo del bloque no equivale a una aprobación definitiva; la relación exacta de enmiendas vivas requiere comprobación."
  },
  "congreso-14-20220201-s147-v3": {
    "headline": "Medidas sanitarias de 2021–2022",
    "point": "El decreto incluyó medidas sobre el uso de mascarillas durante la crisis sanitaria.",
    "limit": "La convalidación histórica no prueba que exista esa obligación actualmente."
  },
  "congreso-14-20220125-s146-v1": {
    "headline": "Regímenes fiscales de Canarias",
    "point": "Se modificaron reglas fiscales y plazos de renuncia o revocación en determinados regímenes.",
    "limit": "No era una rebaja de impuestos para todos los residentes de Canarias."
  },
  "congreso-14-20220125-s146-v3": {
    "headline": "Recuperación tras la erupción",
    "point": "Medidas complementarias para reparar daños y apoyar actividades y personas afectadas.",
    "limit": "La condición de residente, por sí sola, no garantiza el acceso a todas las ayudas."
  },
  "congreso-14-20220125-s146-v5": {
    "headline": "Movilidad eléctrica y autoconsumo",
    "point": "Se establecieron medidas regulatorias y de fomento en energía y transporte.",
    "limit": "No constituye una concesión automática de subvenciones a todo usuario."
  },
  "congreso-14-20230518-s262-v1": {
    "headline": "6 años · conservación documental",
    "point": "La enmienda 85 precisaba el periodo de conservación de documentos financieros.",
    "limit": "La enmienda rechazada no estableció por sí sola esa obligación.",
    "metric": {
      "value": "6 años",
      "label": "Conservación propuesta · enmienda rechazada"
    }
  },
  "congreso-14-20230518-s262-v2": {
    "headline": "Reclamaciones vinculantes",
    "point": "La enmienda 86 afectaba al umbral económico de las resoluciones de la Autoridad.",
    "limit": "No se afirma una cantidad exacta: el cotejo de las cifras sigue pendiente."
  },
  "congreso-14-20230518-s262-v4": {
    "headline": "Cláusulas abusivas",
    "point": "La enmienda 119 trataba de delimitar el uso de precedentes judiciales al calificar cláusulas.",
    "limit": "Su rechazo no elimina las protecciones existentes de los clientes financieros."
  },
  "congreso-14-20230518-s262-v7": {
    "headline": "15 días hábiles · propuesta",
    "point": "La enmienda 151 contemplaba opciones del personal de reclamaciones para permanecer en su organismo anterior.",
    "limit": "El rechazo no acredita que se extinguieran derechos laborales ya existentes.",
    "metric": {
      "value": "15 días hábiles",
      "label": "Plazo propuesto · enmienda rechazada"
    }
  },
  "congreso-14-20230124-s230-v1": {
    "headline": "Protección económica y social",
    "point": "El paquete incluyó medidas frente a la vulnerabilidad y disposiciones sobre el ingreso mínimo vital de 2023.",
    "limit": "Las medidas temporales deben distinguirse del régimen ordinario y de sus prórrogas."
  },
  "congreso-14-20230124-s230-v3": {
    "headline": "Empleo estable y artistas",
    "point": "El decreto reordenó incentivos a la contratación y protección social de artistas.",
    "limit": "No todos los contratos generan una bonificación ni todas las medidas entraron en vigor el mismo día."
  },
  "congreso-15-20240620-s49-v19": {
    "headline": "Reforma del subsidio",
    "point": "El decreto convalidado reformó la protección asistencial por desempleo; la eliminación del mes de espera se aplica desde noviembre de 2024.",
    "limit": "No implica acceso automático. Los subsidios anteriores y determinados hechos causantes previos al 1 de noviembre de 2024 conservan el régimen anterior hasta la extinción del derecho."
  },
  "congreso-15-20240110-s15-v3": {
    "headline": "Primer decreto de desempleo",
    "point": "El Congreso rechazó mantener el decreto entero. La medida sobre el permiso de lactancia no se votó por separado.",
    "limit": "No confundir el decreto derogado con la reforma posterior que sí se aprobó."
  },
  "congreso-15-20250910-s130-v10": {
    "headline": "40 → 37,5 horas · propuesta",
    "point": "Se votaron juntas las tres enmiendas de devolución, de Junts per Catalunya, VOX y el Grupo Popular.",
    "limit": "No se aprobó la reducción mediante esta votación; tampoco se votó por separado cada artículo.",
    "metric": {
      "value": "40 → 37,5 h",
      "label": "Jornada semanal propuesta · proyecto devuelto"
    }
  },
  "congreso-15-20250212-s91-v12": {
    "headline": "2,8 % · pensiones de 2025",
    "point": "El segundo decreto recuperó medidas de revalorización con efectos económicos desde el 1 de enero.",
    "limit": "El porcentaje corresponde a la revalorización general de 2025, no a todas las pensiones ni a años posteriores.",
    "metric": {
      "value": "2,8 %",
      "label": "Revalorización general de 2025"
    }
  },
  "congreso-15-20250122-s89-v1": {
    "headline": "Primer decreto de pensiones de 2025",
    "point": "El primer decreto no fue convalidado; un instrumento posterior recuperó medidas.",
    "limit": "No interpretar el rechazo de este paquete como una supresión definitiva de todas las medidas."
  },
  "congreso-15-20260922-s199-v1": {
    "headline": "Procesos de familia con menores · propuesta",
    "point": "La propuesta exceptúa la negociación previa en determinados procesos que afectan a derechos de menores y prevé la celebración obligatoria de vista.",
    "limit": "El voto abrió la tramitación; no cambió por sí solo las reglas procesales ni la custodia de ningún menor."
  },
  "congreso-15-20260922-s199-v2": {
    "headline": "Jubilación anticipada sin penalización · propuesta",
    "point": "La iniciativa pretende suprimir coeficientes reductores para carreras largas de cotización y permitir el recálculo de pensiones en los supuestos previstos.",
    "limit": "La toma en consideración no concede la eliminación de penalizaciones ni el recálculo."
  },
  "congreso-15-20260930-s202-v10": {
    "headline": "Continuidad de la reforma",
    "point": "Rechazar la devolución permitió continuar la tramitación del proyecto sobre violencia vicaria.",
    "limit": "No acredita la entrada en vigor ni la aprobación de cada medida de protección."
  },
  "congreso-15-20260929-s201-v1": {
    "headline": "Curso de acceso de nueve meses · propuesta",
    "point": "Se aprobó iniciar la tramitación del modelo intensivo que combinaría formación y prácticas tuteladas y suprimiría la fase de sustitución y refuerzo.",
    "limit": "La toma en consideración no modifica por sí sola el artículo 307 ni acredita que la duración propuesta sea ya aplicable.",
    "metric": {
      "value": "9 meses",
      "label": "Duración propuesta · inicio de tramitación"
    }
  },
  "congreso-15-20260929-s201-v2": {
    "headline": "Reducción del límite de alcohol · propuesta",
    "point": "Se aprobó iniciar la tramitación de un límite común de 0,1 mg/l de aire espirado o 0,2 g/l en sangre para todos los conductores.",
    "limit": "No se debe aplicar el nuevo límite por el mero inicio de tramitación. La aprobación definitiva y la fecha de aplicación requieren documentación propia.",
    "metric": {
      "value": "0,1 mg/l",
      "label": "Aire espirado · propuesta, no límite vigente acreditado"
    }
  },
  "congreso-15-20260923-s200-v10": {
    "headline": "Recuperación de La Palma",
    "point": "Medidas específicas para préstamos agrícolas y acceso a la prestación extraordinaria por cese de actividad.",
    "limit": "La solicitud de la suspensión del artículo 4 tenía plazo hasta el 15 de octubre de 2026 y requisitos propios.",
    "metric": {
      "value": "6 meses",
      "label": "Suspensión de pagos prevista · condiciones del art. 4"
    }
  },
  "congreso-15-20260210-s157-v1": {
    "headline": "Representación electoral propia",
    "point": "La reforma posterior reconoció circunscripciones separadas para Ibiza y Formentera.",
    "limit": "La efectividad electoral se aplazó hasta las primeras elecciones senatoriales posteriores a la entrada en vigor.",
    "milestones": [
      {
        "date": "2026-05-20",
        "label": "Publicación y entrada en vigor de la reforma posterior",
        "title": "Reforma del artículo 69.3 · efecto electoral diferido",
        "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-10881"
      },
      {
        "date": "2026-07-02",
        "label": "Adaptación de la ley electoral",
        "title": "Ley Orgánica 2/2026",
        "source": "https://www.boe.es/buscar/doc.php?id=BOE-A-2026-14329"
      }
    ]
  },
  "congreso-15-20260127-s156-v1": {
    "headline": "Decreto de vulnerabilidad derogado",
    "point": "La falta de convalidación dejó sin efecto el instrumento desde el 28 de enero de 2026.",
    "limit": "No demuestra que todas las protecciones fueran suprimidas definitivamente por no revisar normas posteriores."
  },
  "congreso-15-20260127-s156-v2": {
    "headline": "Bonificación del transporte",
    "point": "El decreto convalidado regula ayudas a abonos y títulos multiviaje.",
    "limit": "La cuantía y elegibilidad varían según servicio, territorio y condiciones."
  },
  "congreso-14-20230214-s234-v1": {
    "headline": "Nueva causa de inelegibilidad · propuesta rechazada",
    "point": "La Cámara rechazó iniciar la tramitación de la propuesta para incluir a los prófugos de la justicia entre las causas de inelegibilidad.",
    "limit": "Este voto no modificó la Ley Orgánica del Régimen Electoral General ni acredita la elegibilidad de una persona concreta."
  },
  "congreso-xiv-imv-convalidacion-2020": {
    "headline": "Ingreso mínimo vital",
    "point": "El RDL 20/2020 creó la prestación para hogares en vulnerabilidad económica; la Ley 19/2021 estableció su regulación posterior.",
    "limit": "No es una renta incondicional. La Ley 19/2021 contempla procedimientos pendientes y complementos; las cuantías de 2020 no deben presentarse como actuales."
  },
  "congreso-xiv-rdl-32-2021-convalidacion": {
    "headline": "Contratación temporal",
    "point": "La reforma del artículo 15 del Estatuto de los Trabajadores limita la contratación temporal a circunstancias de la producción o sustitución.",
    "limit": "Los contratos anteriores tienen régimen transitorio; determinados contratos celebrados entre el 31 de diciembre de 2021 y el 30 de marzo de 2022 tenían un máximo de seis meses. No convierte automáticamente todo contrato en indefinido."
  },
  "voto-congreso-2024-01-18-articulo-49": {
    "headline": "Derechos de las personas con discapacidad",
    "point": "La reforma constitucional, vigente desde el 17 de febrero de 2024, reconoce el ejercicio de derechos en igualdad real y efectiva, autonomía e inclusión en entornos accesibles.",
    "limit": "No fija por sí sola la cuantía de prestaciones. Prevé especial atención a las necesidades de mujeres y menores con discapacidad."
  },
  "congreso-xv-eficiencia-justicia-exp-121-000016": {
    "headline": "Residencia por inversión",
    "point": "Desde el 3 de abril de 2025 quedaron sin contenido los artículos 63 a 67 de la Ley 14/2013 relativos a inversores.",
    "limit": "Las solicitudes anteriores, autorizaciones válidas y renovaciones tienen reglas transitorias. El acto parlamentario levantó un veto sobre el proyecto completo."
  },
  "congreso-xv-s148-v006-dependencia": {
    "headline": "Dependencia extrema",
    "point": "El RDL 11/2025 regula el grado III+ para personas con grado III y ELA avanzada u otras enfermedades incluidas, con prestaciones vinculadas a ayuda a domicilio o asistencia personal.",
    "limit": "El máximo previsto de 9.859 euros no es un pago automático; el nivel mínimo estatal de 4.930 euros mensuales tampoco equivale a una cuantía individual garantizada."
  }
};
export function voteReadingAid(vote:CongressVote,legal:readonly LegalStatusItem[]) {
  const aid=[vote.identity??'',vote.id,...vote.aliases].map(id=>reviewedReadingAids[id]).find(Boolean);
  if(!aid)return undefined;
  const sources=readableSourceUrls([vote.explanation?.fact?.resultSource,...(vote.explanation?.fact?.sources??[]),...legal.flatMap(item=>item.sources),...vote.sourceUrls,vote.sessionUrl]).filter(url=>!new URL(url).hostname.endsWith('senado.es'));
  return sources.length?{...aid,sources}:undefined;
}
