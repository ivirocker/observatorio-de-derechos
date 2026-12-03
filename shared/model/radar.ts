import { date, text } from '../validation/fields.ts';
import { arrayOf, distinct, objectOf, oneOf } from '../validation/schema.ts';

export const radarPath = 'radar.json';

const parse = objectOf({
  schemaVersion: oneOf(1), reviewedOn: date, proposals: arrayOf(objectOf({
    legislature: text, dossier: text, title: text, phase: text, phaseOn: date, url: text,
  })),
});

export function parseRadar(value: unknown) {
  const radar = parse(value, 'radar parlamentario');
  distinct(radar.proposals, ({ legislature, dossier }) => legislature + '/' + dossier, 'expedientes del radar');
  for (const row of radar.proposals) {
    const url = new URL(row.url);
    if (url.protocol !== 'https:' || url.host !== 'www.congreso.es' || url.username || url.password ||
        !['/es/proyectos-de-ley', '/es/busqueda-de-iniciativas'].includes(url.pathname) ||
        url.searchParams.get('_iniciativas_id') !== row.dossier ||
        url.searchParams.get('_iniciativas_legislatura') !== row.legislature ||
        url.searchParams.get('_iniciativas_mode') !== 'mostrarDetalle' ||
        !/^\d{3}\/\d{6}$/.test(row.dossier) || !/^[IVXLCDM]+$/.test(row.legislature) || row.phaseOn > radar.reviewedOn) {
      throw new Error('El expediente del radar necesita procedencia oficial, identidad y fecha de fase coherentes.');
    }
  }
  return radar;
}

export type Radar = ReturnType<typeof parseRadar>;
