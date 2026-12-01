import { object } from '../../shared/validation/fields.ts';

interface Candidate {
  id: string;
  title: string;
}

function nodes(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

export function extractBoeCandidates(value: unknown): Candidate[] {
  const response = object(value, 'respuesta del BOE');
  const sumario = object(object(response.data, 'datos del BOE').sumario, 'sumario del BOE');
  if (!('diario' in sumario)) throw new Error('El sumario no contiene un diario.');
  const found = new Map<string, Candidate>();

  function visit(records: unknown[]) {
    for (const record of records) {
      const row = object(record, 'entrada del diario');
      for (const item of nodes(row.item)) {
        const { identificador, titulo } = object(item, 'disposición del diario');
        if (typeof identificador === 'string' && /^BOE-A-\d{4}-\d+$/.test(identificador) && typeof titulo === 'string' && titulo.trim()) {
          found.set(identificador, { id: identificador, title: titulo });
        }
      }
      if (row.texto && typeof row.texto === 'object') visit(nodes(row.texto));
      for (const key of ['seccion', 'departamento', 'epigrafe']) {
        visit(nodes(row[key]));
      }
    }
  }

  visit(nodes(sumario.diario));
  return [...found.values()];
}
