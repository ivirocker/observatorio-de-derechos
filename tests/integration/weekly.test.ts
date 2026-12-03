import { describe, expect, it } from 'vitest';
import { collectBoe, nextWindow } from '../../automation/weekly/acquire.ts';
import { collectCongress, congressVoteLinks } from '../../automation/weekly/parliament.ts';
import { createSourceClient } from '../../automation/sources/http.ts';
import { parseWeeklyBatch, type WeeklyBatch } from '../../shared/model/weekly.ts';

const day = '2026-11-26';
const id = 'BOE-A-2026-1234';
const baseId = 'BOE-A-1995-25444';
const sha256 = 'a'.repeat(64);
const stamp = '2026-12-03T08:30:00.000Z';
const sumario = 'https://www.boe.es/datosabiertos/api/boe/sumario/20261126';
const vote = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion152/20261126/Votacion001/VOT_20261126102600.json';
const original = 'https://www.boe.es/diario_boe/xml.php?id=' + id;

const source = { url: sumario, sha256, consultedAt: stamp, mediaType: 'application/json' as const };
const emptyBatch = (): WeeklyBatch => ({
  schemaVersion: 1, from: day, to: day,
  days: [{ day, outcome: 'edition', source, documents: 1, candidates: [id] }],
  sampled: [], comparisons: [], congress: { status: 'pending', links: 0, votes: [] },
  senate: { status: 'pending', entries: 0, sources: [] },
});

function client(response: (url: string) => Response) {
  const request: typeof fetch = async (input) => response(String(input));
  return createSourceClient({ request, now: () => Date.parse(stamp), minIntervalMs: 0, attempts: 1 });
}

describe('actualización semanal versionada', () => {
  it('reanuda en la fecha siguiente, limita el lote y deja el día de hoy pendiente', () => {
    expect(nextWindow([], '2026-12-03')).toEqual({ from: day, to: '2026-12-02' });
    expect(nextWindow(['2026-12-02'], '2026-12-03')).toBeNull();
    expect(nextWindow(['2026-12-02'], '2027-01-03')).toEqual({ from: '2026-12-03', to: '2026-12-16' });
  });

  it('rechaza huecos, identificadores repetidos y procedencia ajena', () => {
    expect(parseWeeklyBatch(emptyBatch(), day, day).days[0]?.candidates).toEqual([id]);
    expect(() => parseWeeklyBatch(emptyBatch(), day, '2026-11-27')).toThrow('Intervalo');
    const invalid = emptyBatch();
    invalid.days[0]!.source = { ...source, url: 'https://example.test/boe' };
    expect(() => parseWeeklyBatch(invalid, day)).toThrow('Procedencia');
    const duplicate = emptyBatch();
    duplicate.days[0]!.documents = 2;
    duplicate.days[0]!.candidates.push(id);
    expect(() => parseWeeklyBatch(duplicate, day)).toThrow('duplicado');
  });

  it('bloquea un fallo de sumario y un 404 sin acreditación oficial de ausencia', async () => {
    await expect(collectBoe(client(() => new Response(null, { status: 503 })), day, day)).rejects.toThrow('HTTP 503');
    await expect(collectBoe(client(() => new Response(null, { status: 404 })), day, day)).rejects.toThrow('404');
  });

  it('coteja una modificación con el XML original y dos redacciones atribuidas por el BOE', async () => {
    const json = (data: unknown) => Response.json({ status: { code: 200 }, data });
    const xml = (body: string) => new Response(body, { headers: { 'content-type': 'application/xml' } });
    const boe = client((url) => {
      if (url === sumario) return json({ sumario: { metadatos: { fecha_publicacion: '20261126' }, diario: {
        item: { identificador: id, titulo: 'Ley que modifica la protección por desempleo', url_xml: original },
      } } });
      if (url === original) return xml('<documento><metadatos><identificador>' + id + '</identificador><titulo>Ley</titulo>' +
        '<fecha_publicacion>20261126</fecha_publicacion></metadatos><texto><p>Texto oficial.</p></texto></documento>');
      if (url.endsWith('/' + id + '/analisis')) return json([{ referencias: { anteriores: [{ anterior: [
        { id_norma: baseId, texto: 'el art. 6 de la ley anterior' },
      ] }] } }]);
      if (url.endsWith('/' + baseId + '/texto/bloque/a6')) return xml('<response><status><code>200</code></status><data>' +
        '<bloque id="a6"><version id_norma="' + baseId + '" fecha_publicacion="19951124"><p>Tres meses.</p></version>' +
        '<version id_norma="' + id + '" fecha_publicacion="20261126"><p>Cuatro meses.</p></version></bloque></data></response>');
      return new Response(null, { status: 404 });
    });
    const collected = await collectBoe(boe, day, day);
    expect(collected.sampled.map((item) => item.id)).toEqual([id]);
    const parsed = parseWeeklyBatch({ ...emptyBatch(), ...collected }, day);
    expect(parsed.comparisons).toHaveLength(1);
    expect(parsed.comparisons[0]).toMatchObject({ block: 'a6', previousLaw: baseId, previousVersion: baseId });
    expect(parsed.comparisons[0]?.beforeSha256).not.toBe(parsed.comparisons[0]?.afterSha256);
  });

  it('conserva únicamente los recuentos públicos de los JSON enlazados dentro del periodo', async () => {
    const html = '<a href="' + vote + '">JSON</a><a href="' + vote + '">Repetido</a>' +
      '<a href="' + vote.replace('www.congreso.es', 'example.test') + '">Enlace ajeno</a>';
    expect(congressVoteLinks(html)).toEqual([vote]);
    const congress = client((url) => url === vote ?
      Response.json({ informacion: { fecha: '26/11/2026', sesion: 152, numeroVotacion: 1, titulo: 'Votación' },
        totales: { presentes: 20, afavor: 12, enContra: 7, abstenciones: 1 }, detalle: ['Dato omitido en la proyección'] }) :
      new Response(html, { headers: { 'content-type': 'text/html' } }));
    const status = await collectCongress(congress, day, day);
    expect(status).toMatchObject({ status: 'checked', links: 1, votes: [{ present: 20, for: 12, against: 7, abstentions: 1 }] });
    expect(JSON.stringify(status)).not.toContain('Dato omitido');
    expect(await collectCongress(client(() => new Response(null, { status: 403 })), day, day))
      .toEqual({ status: 'pending', links: 0, votes: [] });
  });
});
