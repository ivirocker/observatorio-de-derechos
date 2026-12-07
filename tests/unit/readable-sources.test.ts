import { describe, expect, it } from 'vitest';
import { readableSourceUrl, readableSourceUrls, sourceLabel, voteDocumentLabel } from '../../src/data/readable-sources';
describe('fuentes legibles para ciudadanía', () => {
  const session = 'https://www.congreso.es/es/opendata/votaciones?targetDate=30%2F09%2F2026&targetLegislatura=XV';
  const base = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion202/20260930/Votacion010/VOT_20260930153547';
  it('sustituye el JSON del acto por la sesión exacta sin inventar el PDF', () => {
    expect(readableSourceUrl(base + '.json')).toBe(session);
    expect(readableSourceUrl(base + '.pdf#page=2')).toBe(base + '.pdf#page=2');
    expect(readableSourceUrls([base + '.json', session, session])).toEqual([session]);
  });
  it('mantiene los artículos, las fechas de redacción y los documentos concretos', () => {
    const boe = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430&p=20241129&tn=1#a37';
    expect(readableSourceUrl(boe)).toBe(boe);
    expect(readableSourceUrl('https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1995-25444/texto/bloque/a156')).toBe('https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444&tn=1#a156');
  });
  it('enlaza el sumario humano del día, no la portada de hoy', () => {
    const human = 'https://www.boe.es/boe/dias/2026/12/04/';
    expect(readableSourceUrl('https://www.boe.es/datosabiertos/api/boe/sumario/20261204')).toBe(human);
    expect(readableSourceUrl(human)).toBe(human);
  });
  it('permite el texto oficial del procedimiento legislativo sin abrir otras páginas genéricas', () => {
    const rule = 'https://www.congreso.es/es/cem/tit5';
    expect(readableSourceUrl(rule)).toBe(rule);
    expect(readableSourceUrl('https://www.congreso.es/es/cem')).toBeUndefined();
  });
  it('expone solamente las publicaciones estadísticas concretas verificadas', () => {
    const sources = ['https://www.ine.es/daco/daco42/daco421/ipc1220.pdf#page=3', 'https://ine.es/daco/daco42/daco4214/cntr0419a.pdf#page=1'];
    expect(readableSourceUrls(sources)).toEqual(sources);
    expect(sourceLabel(sources[0]!)).toBe('Publicación estadística oficial del INE');
    for (const address of ['https://www.ine.es/', 'https://www.ine.es/daco/daco42/daco421/unknown.pdf', 'https://www.ine.es/daco/daco42/daco421/ipc1220.pdf?format=json', 'https://ine.es.example.com/daco/daco42/daco421/ipc1220.pdf']) expect(readableSourceUrl(address)).toBeUndefined();
  });
  it('oculta archivos técnicos, portadas y buscadores genéricos', () => {
    for (const address of ['/data/manifest.json', 'https://www.boe.es/datosabiertos/api/api.php',
      'https://www.congreso.es/', 'https://www.congreso.es/es/opendata/votaciones',
      'https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html',
      'https://example.com/doc.pdf', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2020-123&format=file.json',
      'javascript:alert(1)']) expect(readableSourceUrl(address)).toBeUndefined();
  });
});

describe('etiquetas de documentos de una votación', () => {
  const original = 'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26458';
  const metadata = {
    law: { title: 'Real Decreto-ley 16/2025', source: original },
    boeDocumentLabels: { 'BOE-A-2026-2024': 'Resolución de derogación del Real Decreto-ley 16/2025' },
  };

  it('solo usa los títulos documentados para la misma referencia del BOE', () => {
    expect(voteDocumentLabel(original, metadata)).toBe('Real Decreto-ley 16/2025');
    expect(voteDocumentLabel('https://boe.es/diario_boe/txt.php?id=BOE-A-2026-2024', metadata))
      .toBe('Resolución de derogación del Real Decreto-ley 16/2025');
    expect(voteDocumentLabel('https://www.boe.es/buscar/act.php?id=BOE-A-2025-26458#art1', metadata))
      .toBe('Real Decreto-ley 16/2025 (texto consolidado)');
  });

  it('identifica las referencias sin atribuirles un tipo de disposición no acreditado', () => {
    expect(voteDocumentLabel('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-1234', metadata))
      .toBe('Documento del BOE · BOE-A-2026-1234');
    expect(voteDocumentLabel('https://www.boe.es/boe/dias/2026/02/28/pdfs/BOE-A-2026-1234.pdf#page=1'))
      .toBe('Documento del BOE · BOE-A-2026-1234');
    expect(voteDocumentLabel('https://www.boe.es/buscar/act.php?id=BOE-A-2026-1234'))
      .toBe('Texto consolidado del BOE · BOE-A-2026-1234');
  });
});
