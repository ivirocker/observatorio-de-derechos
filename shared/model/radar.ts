import { date, text } from '../validation/fields.ts';
import { arrayOf, distinct, objectOf, oneOf, optional } from '../validation/schema.ts';

export const radarPath = 'radar.json';

const parse = objectOf({
  schemaVersion: oneOf(1), reviewedOn: date, proposals: arrayOf(objectOf({
    legislature: text, dossier: text, title: text, phase: text, phaseOn: date, url: text,
    phaseUrl: optional(text),
    dissolution: optional(objectOf({ date, decreeUrl: text, ruleUrl: text })),
  })),
});

function officialUrl(value: string, host: string, paths: readonly string[]): URL | null {
  const url = URL.parse(value);
  return url?.protocol === 'https:' && url.host === host && !url.username && !url.password && paths.includes(url.pathname) ? url : null;
}

export function parseRadar(value: unknown) {
  const radar = parse(value, 'radar parlamentario');
  distinct(radar.proposals, ({ legislature, dossier }) => legislature + '/' + dossier, 'expedientes del radar');
  for (const row of radar.proposals) {
    const url = officialUrl(row.url, 'www.congreso.es', ['/es/proyectos-de-ley', '/es/busqueda-de-iniciativas']);
    if (!url ||
        url.searchParams.get('_iniciativas_id') !== row.dossier ||
        url.searchParams.get('_iniciativas_legislatura') !== row.legislature ||
        url.searchParams.get('_iniciativas_mode') !== 'mostrarDetalle' ||
        !/^\d{3}\/\d{6}$/.test(row.dossier) || !/^[IVXLCDM]+$/.test(row.legislature) || row.phaseOn > radar.reviewedOn) {
      throw new Error('El expediente del radar necesita procedencia oficial, identidad y fecha de fase coherentes.');
    }
    if (row.phaseUrl && !officialUrl(row.phaseUrl, 'www.congreso.es', ['/es/notas-de-prensa'])) {
      throw new Error('La fase del expediente requiere un enlace oficial del Congreso.');
    }
    if (row.dissolution && (row.dissolution.date < row.phaseOn || row.dissolution.date > radar.reviewedOn ||
        !officialUrl(row.dissolution.decreeUrl, 'www.boe.es', ['/buscar/doc.php']) ||
        !officialUrl(row.dissolution.ruleUrl, 'www.boe.es', ['/buscar/act.php']))) {
      throw new Error('La caducidad exige una fecha coherente y las fuentes oficiales de disolución y de la regla aplicable.');
    }
  }
  return radar;
}

export type Radar = ReturnType<typeof parseRadar>;
