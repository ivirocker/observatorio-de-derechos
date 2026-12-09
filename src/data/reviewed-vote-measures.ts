import type { CongressVote } from './congress-votes';
import type { LegalStatusItem } from './vote-legal-status';

// Cotejo de la medida concreta, no del conjunto de normas vinculadas. Identidad y resultado deben coincidir.
type ReviewedMeasure = { before: string; proposed: string; result: string; basis: string; sources: string[]; legal: Omit<LegalStatusItem, 'sources' | 'reviewedOn'> };
const reviewed: Readonly<Record<string, ReviewedMeasure>> = {
  "congreso-14-20200204-s5-v3": {
    "before": "Cuantías de las pensiones y prestaciones de 2019.",
    "proposed": "Revalorización general del 0,9 % sobre las cuantías de 2019, con las excepciones legales.",
    "result": "Convalidación del decreto; efectos económicos desde el 1 de enero de 2020.",
    "basis": "RDL 1/2020, artículos 1 y 2, anexo y disposiciones transitoria y final tercera",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1936"
    ],
    "legal": {
      "status": "expired",
      "title": "Revalorización de pensiones de 2020",
      "scope": "Medida anual del RDL 1/2020, no todo el instrumento",
      "dates": [
        {
          "label": "Efectos económicos",
          "date": "2020-01-01",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501"
        },
        {
          "label": "Publicación en el BOE",
          "date": "2020-01-15",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501"
        },
        {
          "label": "Entrada en vigor",
          "date": "2020-01-16",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-501"
        }
      ],
      "note": "El porcentaje y las cuantías regulan el ejercicio 2020. No son la regla de revalorización actual ni se afirma una derogación íntegra del decreto. Los importes históricos pueden integrar la base de cálculos posteriores."
    }
  },
  "congreso-14-20200204-s5-v4": {
    "before": "Retribuciones vigentes a 31 de diciembre de 2019, calculadas en términos homogéneos.",
    "proposed": "Límite general de incremento global del 2 % en 2020, más incrementos sujetos a condiciones.",
    "result": "El Congreso convalidó el decreto que fijó el régimen retributivo de 2020.",
    "basis": "RDL 2/2020, artículo 3.Dos y disposición final tercera",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-909#a3",
      "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-1935"
    ],
    "legal": {
      "status": "expired",
      "title": "Incremento retributivo público de 2020",
      "scope": "Medida anual del artículo 3.Dos, no todo el decreto",
      "dates": [
        {
          "label": "Publicación en el BOE",
          "date": "2020-01-22",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-909"
        },
        {
          "label": "Entrada en vigor",
          "date": "2020-01-23",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-909"
        }
      ],
      "note": "El límite general se refería a 2020. No acredita la subida efectiva de cada empleado ni el porcentaje aplicable a ejercicios posteriores; no se afirma una derogación íntegra."
    }
  },
  "congreso-14-20200218-s8-v2": {
    "before": "Plazo ordinario de 6 meses y de 18 meses para causas complejas, con excepciones y prórrogas.",
    "proposed": "Eliminar el límite máximo mediante la proposición inicial.",
    "result": "El voto solo inició la tramitación. La Ley 2/2020 fijó después 12 meses y posibles prórrogas motivadas de hasta 6 meses cada una.",
    "basis": "Expediente 122/000024; Ley 2/2020 y artículo 324 de la Ley de Enjuiciamiento Criminal",
    "sources": [
      "https://www.congreso.es/public_oficiales/L14/CONG/BOCG/B/BOCG-14-B-49-1.PDF#page=1",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-8633",
      "https://www.boe.es/buscar/act.php?id=BOE-A-1882-6036#a324"
    ],
    "legal": {
      "status": "in-force",
      "title": "Artículo 324 de la Ley de Enjuiciamiento Criminal",
      "scope": "Reforma posterior del mismo expediente; no efecto directo de la toma en consideración",
      "dates": [
        {
          "label": "Publicación de la Ley 2/2020",
          "date": "2020-07-28",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-8633"
        },
        {
          "label": "Entrada en vigor",
          "date": "2020-07-29",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-8633"
        }
      ],
      "note": "El texto consolidado consultado mantiene el plazo ordinario de doce meses y las prórrogas judiciales motivadas. La aplicación a procedimientos concretos depende de sus circunstancias."
    }
  },
  "congreso-14-20201015-s50-v16": {
    "before": "El artículo 156 del Código Penal contemplaba una excepción para esterilizaciones autorizadas judicialmente en supuestos excepcionales.",
    "proposed": "Suprimir esa excepción penal y eliminar la vía de autorización judicial específica.",
    "result": "La Ley Orgánica 2/2020 eliminó la excepción y dejó sin efecto los procedimientos pendientes o no ejecutados.",
    "basis": "LO 1/2015; LO 2/2020, artículo único y disposiciones derogatoria y transitoria; Código Penal, artículo 156",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2015-3439",
      "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16345",
      "https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a156"
    ],
    "legal": {
      "status": "in-force",
      "title": "Supresión de la excepción penal de esterilización no consentida",
      "scope": "Artículo 156 del Código Penal y reforma de 2020",
      "dates": [
        {
          "label": "Publicación de la LO 2/2020",
          "date": "2020-12-17",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16345"
        },
        {
          "label": "Entrada en vigor",
          "date": "2020-12-18",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2020-16345"
        }
      ],
      "note": "El artículo 156 consolidado conserva la supresión. La disposición transitoria dejó sin efecto los procedimientos de autorización pendientes o no ejecutados. No implica una revisión exhaustiva de todas las normas sanitarias relacionadas."
    }
  },
  "congreso-14-20210318-s85-v12": {
    "before": "No existía la prestación sanitaria regulada por esta ley; el Código Penal no contenía la excepción específica del artículo 143.5.",
    "proposed": "Establecer una prestación sanitaria legal con requisitos, garantías y control previo.",
    "result": "La LO 3/2021 incorporó la prestación al Sistema Nacional de Salud y modificó el artículo 143 del Código Penal, con acceso sujeto a las condiciones legales.",
    "basis": "LO 3/2021, artículos 4, 5, 13 y disposiciones finales primera y cuarta; Código Penal, artículo 143",
    "sources": [
      "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4628",
      "https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a143"
    ],
    "legal": {
      "status": "in-force",
      "title": "Prestación de ayuda para morir en los supuestos legales",
      "scope": "LO 3/2021 y artículo 143.5 del Código Penal",
      "dates": [
        {
          "label": "Publicación de la LO 3/2021",
          "date": "2021-03-25",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4628"
        },
        {
          "label": "Entrada en vigor del artículo 17",
          "date": "2021-03-26",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4628"
        },
        {
          "label": "Entrada en vigor general",
          "date": "2021-06-25",
          "source": "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4628"
        }
      ],
      "note": "La prestación continúa prevista en la ley consultada y la excepción penal exige su cumplimiento. No constituye una autorización general; las condiciones y garantías se aplican individualmente."
    }
  }
};
export function reviewedVoteMeasure(vote: CongressVote): ReviewedMeasure | undefined {
  if (!vote.identity || vote.outcome !== 'approved' || vote.explanation?.fact?.outcome !== vote.outcome || vote.explanation.detailPending) return undefined;
  return reviewed[vote.identity];
}
export function reviewedMeasureLegalStatus(vote: CongressVote): LegalStatusItem | undefined {
  const measure = reviewedVoteMeasure(vote);
  return measure && { ...measure.legal,
    // These hand-reviewed milestones are documented by the BOE provisions cited alongside each measure.
    dates: measure.legal.dates.map(date => date.label.startsWith('Entrada en vigor') ? { ...date, verifiedInBoe: true } : date),
    sources: measure.sources, reviewedOn: '2026-12-06' };
}
