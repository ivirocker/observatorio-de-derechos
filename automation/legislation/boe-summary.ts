import { object } from '../../shared/validation/fields.ts';
import { optionalText, records } from '../sources/records.ts';

interface Candidate {
  id: string;
  title: string;
}

export interface BoeSummaryEntry extends Candidate {
  original: { html: string | null; xml: string | null; pdf: string | null };
}

function nodes(value: unknown): unknown[] {
  if (value === undefined || value === null || value === '') return [];
  return Array.isArray(value) ? value : [value];
}

export function extractBoeEntries(value: unknown): BoeSummaryEntry[] {
  const response = object(value, 'respuesta del BOE');
  const sumario = object(object(response.data, 'datos del BOE').sumario, 'sumario del BOE');
  if (!('diario' in sumario)) throw new Error('El sumario no contiene un diario.');
  const found: BoeSummaryEntry[] = [];

  function visit(entries: unknown[]) {
    for (const record of entries) {
      const row = object(record, 'entrada del diario');
      for (const item of nodes(row.item)) {
        const entry = object(item, 'disposición del diario');
        const id = optionalText(entry.identificador);
        const title = optionalText(entry.titulo);
        if (!id || !/^BOE-A-\d{4}-\d+$/.test(id) || !title) continue;
        const pdf = entry.url_pdf ? object(entry.url_pdf, 'PDF de la disposición') : null;
        found.push({ id, title, original: {
          html: optionalText(entry.url_html), xml: optionalText(entry.url_xml), pdf: optionalText(pdf?.texto),
        } });
      }
      if (row.texto && typeof row.texto === 'object') visit(nodes(row.texto));
      for (const key of ['seccion', 'departamento', 'epigrafe']) visit(nodes(row[key]));
    }
  }

  visit(nodes(sumario.diario));
  return records(found, (entry) => entry.id);
}
