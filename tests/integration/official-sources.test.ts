import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { inspectHistoricalParliament } from '../../automation/history/evidence.ts';
import { createBoeConnector } from '../../automation/sources/boe.ts';
import { createSenateConnector } from '../../automation/sources/senate.ts';
import { createCongressConnector, parseCongressActivity } from '../../automation/sources/congress.ts';
import { createSourceClient, referenceFor } from '../../automation/sources/http.ts';

const constitution = 'BOE-A-1978-31229';
const reform = 'BOE-A-2024-3099';
const consolidated = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada';
const diary = 'https://www.boe.es/datosabiertos/api/boe/sumario/20240217';
const publishedXml = 'https://www.boe.es/diario_boe/xml.php?id=BOE-A-2024-3099';
const act = 'https://www.congreso.es/docu/tramit/LegXV/AT/ATCD_15_PL_20240118.pdf#page=42';
const voteUrl = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion152/20251209/Votacion001/VOT_20251209205650.json';
const initiativesUrl = 'https://www.congreso.es/webpublica/opendata/iniciativas/ProyectosDeLey__20261201050025.json';
const json = { accept: 'application/json' };

function timedClient(request: typeof fetch, options: { maxRequests?: number; cacheDirectory?: string } = {}) {
  let now = Date.parse('2026-12-01T10:00:00Z');
  const wait = vi.fn(async (ms: number) => { now += ms; });
  const client = createSourceClient({ ...options, request, wait, now: () => now });
  return { client, wait, advance: (ms: number) => { now += ms; } };
}

function boeJson(data: unknown) {
  return Response.json({ status: { code: '200', text: 'ok' }, data });
}

function xml(body: string) {
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

it('deduplica peticiones simultáneas, reutiliza respuestas frescas y renueva las caducadas', async () => {
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ ok: true }));
  const { client, advance } = timedClient(request);
  const options = { ...json, ttlMs: 2000 };
  const [first, concurrent] = await Promise.all([client.get(diary, options), client.get(diary, options)]);
  expect(first.source).toEqual(concurrent.source);
  expect(await client.get(diary, options)).toEqual(first);
  expect(request).toHaveBeenCalledTimes(1);
  advance(2001);
  const refreshed = await client.get(diary, options);
  expect(refreshed.source.sha256).toBe(first.source.sha256);
  expect(refreshed.source.consultedAt).not.toBe(first.source.consultedAt);
  expect(request).toHaveBeenCalledTimes(2);
});

it('acota los bytes retenidos y preserva la entrada reciente del conector', async () => {
  const body = 'a'.repeat(6 * 1024 * 1024);
  const request = vi.fn<typeof fetch>().mockImplementation(async () => new Response(body, { headers: { 'Content-Type': 'text/plain' } }));
  const { client } = timedClient(request);
  const options = { accept: 'text/plain' };
  await client.get(diary, options);
  await client.get(publishedXml, options);
  await client.get(diary, options);
  await client.get(consolidated, options);
  await client.get(diary, options);
  expect(request).toHaveBeenCalledTimes(3);
  await client.get(publishedXml, options);
  expect(request).toHaveBeenCalledTimes(4);
});

it('usa la caché BOE entre ejecuciones y sustituye una entrada corrupta', async () => {
  const cacheDirectory = await mkdtemp(join(tmpdir(), 'observatorio-source-'));
  try {
    const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ ok: true }));
    const options = { ...json, persistent: true };
    const first = await timedClient(request, { cacheDirectory }).client.get(diary, options);
    expect(await timedClient(request, { cacheDirectory }).client.get(diary, options)).toEqual(first);
    expect(request).toHaveBeenCalledTimes(1);
    const [file] = await readdir(cacheDirectory);
    if (!file) throw new Error('Falta la entrada de caché.');
    await writeFile(join(cacheDirectory, file), 'corrupto');
    await timedClient(request, { cacheDirectory }).client.get(diary, options);
    expect(request).toHaveBeenCalledTimes(2);
  } finally {
    await rm(cacheDirectory, { recursive: true, force: true });
  }
});

it('acota los reintentos, respeta Retry-After y limita la cadencia y el total de peticiones', async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '2' } }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  const { client, wait } = timedClient(request, { maxRequests: 3 });
  await expect(client.get(diary, json)).resolves.toMatchObject({ source: { url: diary } });
  await expect(client.get(publishedXml, json)).rejects.toMatchObject({ category: 'http', status: 403 });
  expect(wait.mock.calls).toEqual([[2000], [1000]]);
  await expect(client.get(consolidated, json)).rejects.toMatchObject({ category: 'limit' });
  expect(request).toHaveBeenCalledTimes(3);
});

it('difiere una fuente que pide una espera larga y no sigue redirecciones ni formatos inesperados', async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503, headers: { 'Retry-After': '61' } }))
    .mockResolvedValueOnce(new Response(null, { status: 302, headers: { Location: 'https://example.com' } }))
    .mockResolvedValueOnce(new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } }))
    .mockResolvedValueOnce(Response.json({ oversized: true }));
  const { client } = timedClient(request);
  await expect(client.get(diary, json)).rejects.toMatchObject({ status: 503 });
  await expect(client.get(consolidated, json)).rejects.toThrow('posponer');
  await expect(client.get(voteUrl, json)).rejects.toMatchObject({ category: 'http', status: 302 });
  await expect(client.get(voteUrl, json)).rejects.toMatchObject({ category: 'format' });
  await expect(client.get(voteUrl, { ...json, maxBytes: 4 })).rejects.toMatchObject({ category: 'limit' });
  await expect(client.get('https://www.boe.es.example.com/', json)).rejects.toMatchObject({ category: 'format' });
  expect(request).toHaveBeenCalledTimes(4);
});

it('enlaza el original desde el sumario, deduplica referencias y conserva las fechas oficiales', async () => {
  const entry = {
    identificador: reform,
    titulo: 'Reforma del artículo 49 de la Constitución Española, de 15 de febrero de 2024.',
    url_pdf: { texto: 'https://www.boe.es/boe/dias/2024/02/17/pdfs/BOE-A-2024-3099.pdf' },
    url_html: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-3099',
    url_xml: publishedXml,
  };
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(boeJson({ sumario: { metadatos: { publicacion: 'BOE', fecha_publicacion: '20240217' }, diario: [{ seccion: { departamento: { epigrafe: {
      item: [entry, entry, { identificador: 'BOE-B-2024-100', titulo: 'Anuncio' }],
    } } } }] } }))
    .mockResolvedValueOnce(xml(`<documento><metadatos><identificador>${reform}</identificador><titulo>Reforma del artículo 49</titulo>
      <fecha_disposicion>20240215</fecha_disposicion><fecha_publicacion>20240217</fecha_publicacion>
      <fecha_vigencia>20240217</fecha_vigencia><estatus_derogacion>N</estatus_derogacion></metadatos>
      <texto><p>Artículo único.</p></texto></documento>`));
  const { client } = timedClient(request);
  const connector = createBoeConnector(client);
  const summary = await connector.summary('2024-02-17');
  expect(summary.data.map((item) => item.id)).toEqual([reform]);
  const result = await connector.original('2024-02-17', reform);
  expect(result).toMatchObject({
    source: { url: publishedXml },
    data: { metadata: { id: reform, dispositionDate: '2024-02-15', publicationDate: '2024-02-17',
      effectiveDate: '2024-02-17', repealDate: null }, text: 'Artículo único.', summarySource: { url: diary } },
  });
  expect(request).toHaveBeenCalledTimes(2);
  expect(request.mock.calls.map(([url]) => url)).toEqual([diary, publishedXml]);
});

it('distingue redacciones del artículo 49, notas editoriales y normas modificadoras', async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(boeJson(''))
    .mockResolvedValueOnce(boeJson([{ referencias: { posteriores: [{ posterior: [
      { id_norma: reform, relacion: { codigo: '270', texto: 'SE MODIFICA' }, texto: 'el art. 49' },
      { id_norma: 'BOE-T-2005-111', relacion: { codigo: '693', texto: 'SE DICTA' } },
    ] }] } }]))
    .mockResolvedValueOnce(xml(`<response><status><code>200</code></status><data><bloque id="a49" titulo="Artículo 49">
      <version id_norma="${constitution}" fecha_publicacion="19781229" fecha_vigencia="19781229"><p>Redacción de 1978</p></version>
      <version id_norma="${reform}" fecha_publicacion="20240217" fecha_vigencia="20240217"><p>Redacción de 2024</p>
        <blockquote><p class="nota_pie">Se modifica por <a>Reforma de 15 de febrero de 2024</a>.</p></blockquote></version>
      </bloque></data></response>`));
  const connector = createBoeConnector(timedClient(request).client);
  expect((await connector.list('2024-02-17', '2024-02-17')).data).toEqual([]);
  expect((await connector.analysis(constitution)).data.following.map((item) => item.id)).toEqual([reform, 'BOE-T-2005-111']);
  const result = await connector.block(constitution, 'a49');
  expect(result.data.block?.versions).toMatchObject([
    { modifyingId: constitution, effectiveDate: '1978-12-29', text: 'Redacción de 1978', notes: [] },
    { modifyingId: reform, effectiveDate: '2024-02-17', text: 'Redacción de 2024', notes: ['Se modifica por Reforma de 15 de febrero de 2024.'] },
  ]);
});

it('rechaza respuestas del BOE contradictorias, XML con declaraciones externas y metadatos de otra norma', async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(boeJson([
      { identificador: constitution, titulo: 'Constitución Española' },
      { identificador: constitution, titulo: 'Título distinto' },
    ]))
    .mockResolvedValueOnce(xml('<!DOCTYPE response SYSTEM "https://example.com/file"><response/>'))
    .mockResolvedValueOnce(boeJson([{ identificador: reform, titulo: 'Reforma' }]));
  const connector = createBoeConnector(timedClient(request).client);
  await expect(connector.list('2024-02-16', '2024-02-17')).rejects.toThrow('registros contradictorios');
  await expect(connector.block(constitution, 'a49')).rejects.toMatchObject({ category: 'format' });
  await expect(connector.metadata(constitution)).rejects.toThrow('no coincide');
  await expect(connector.list('2024-02-18', '2024-02-17')).rejects.toThrow('intervalo');
  expect(request).toHaveBeenCalledTimes(3);
});

it('acepta los totales del formato del Congreso y excluye los votos nominales de la salida', async () => {
  // Campos y totales de la sesión 152, voto 1. Se incluye un dato nominal ficticio para probar su exclusión.
  const input = {
    data: {
      informacion: { fecha: '9/12/2025', sesion: 152, numeroVotacion: 1, titulo: 'Toma en consideración' },
      totales: { presentes: 344, afavor: 155, enContra: 33, abstenciones: 156, noVotan: 6 },
      votaciones: [{ diputado: 'Dato de prueba que debe descartarse' }],
    },
  };
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json(input))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  const connector = createCongressConnector(timedClient(request).client);
  const result = await connector.vote(voteUrl);
  expect(result).toMatchObject({ method: 'official-download', originalUrl: voteUrl, data: {
    id: 'congreso-15-s152-v1', kind: 'vote', date: '2025-12-09', totals: { present: 344, cast: null, yes: 155, against: 33, abstentions: 156, notVoting: 6 },
  } });
  expect(JSON.stringify(result)).not.toContain('debe descartarse');
  await expect(connector.vote(voteUrl.replace('Votacion001', 'Votacion002'))).rejects.toMatchObject({ status: 403 });
});

it('admite importación local con URL original, verifica su correspondencia y conserva la página del acta', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'observatorio-congress-'));
  try {
    const path = join(folder, 'votacion.json');
    await writeFile(path, JSON.stringify({
      informacion: { fecha: '09/12/2025', sesion: 152, numeroVotacion: 1, titulo: 'Pleno' },
      totales: { asentimiento: 'Sí' },
    }));
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('%PDF-1.6 prueba', { headers: { 'Content-Type': 'application/pdf' } }));
    const connector = createCongressConnector(timedClient(request).client);
    await expect(connector.vote(voteUrl, path)).resolves.toMatchObject({ method: 'local-import', originalUrl: voteUrl, data: { totals: null } });
    await expect(connector.vote(voteUrl.replace('Votacion001', 'Votacion002'), path)).rejects.toThrow('no coincide');
    expect(request).not.toHaveBeenCalled();
    await expect(connector.document(act)).resolves.toMatchObject({
      method: 'official-download', originalUrl: act, source: { url: act.split('#')[0], sha256: expect.stringMatching(/^[a-f0-9]{64}$/) },
    });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

it('reproduce el dato transcrito del acta oficial, conserva omisiones y rechaza duplicados discrepantes', () => {
  const row = {
    kind: 'vote', reference: 'pleno-reforma-articulo-49', date: '2024-01-18', legislature: 15,
    title: 'Votación de la propuesta de reforma del artículo 49 de la Constitución',
    evidence: { url: act, locator: 'Página PDF 42, anuncio del resultado de la votación', consultedOn: '2026-12-01' },
    totals: { cast: 344, yes: 312, against: 32 },
  };
  const input = { entries: [row, row] };
  expect(parseCongressActivity(input)).toMatchObject([{
    kind: 'vote', totals: { cast: 344, yes: 312, against: 32, abstentions: null, notVoting: null },
    status: 'pending-review', evidence: row.evidence,
  }]);
  expect(() => parseCongressActivity({ entries: [row, { ...row, title: 'Otro acto' }] })).toThrow('contradictorios');
  expect(() => parseCongressActivity({ entries: [{ ...row, totals: { ...row.totals, yes: 313 } }] })).toThrow('no concuerda');
});

it('conserva fases, expediente y localizador de la exportación de actividad parlamentaria', async () => {
  const bulletin = 'https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-1-1.PDF#page=1';
  const initiative = {
    LEGISLATURA: 'Leg.15', NUMEXPEDIENTE: '121/000001/0000',
    TIPO: 'Proyecto de ley', OBJETO: 'Proyecto de ley',
    FECHAPRESENTACION: '07/12/2023', FECHACALIFICACION: '12/12/2023',
    SITUACIONACTUAL: 'Cerrado', TRAMITACIONSEGUIDA: 'Publicación',
    ENLACESBOCG: bulletin + '\n' + bulletin,
    PONENTES: 'Dato de prueba que debe descartarse',
  };
  const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json([initiative, initiative]));
  const connector = createCongressConnector(timedClient(request).client);
  const output = await connector.initiatives(initiativesUrl);
  expect(output.data).toMatchObject([{
    id: 'congreso-15-121-000001-0000', dossier: '121/000001/0000', filedOn: '2023-12-07',
    qualifiedOn: '2023-12-12', proceedings: 'Publicación', references: { bocg: [bulletin] },
  }]);
  expect(JSON.stringify(output)).not.toContain('debe descartarse');
  await expect(connector.initiatives('https://www.congreso.es/es/opendata/iniciativas')).rejects.toThrow('enlace JSON');
  expect(request).toHaveBeenCalledTimes(1);
});

it('coteja la huella de un expediente, mantiene la revisión pendiente y detecta cambios en el PDF', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'observatorio-activity-'));
  try {
    const path = join(folder, 'actividad.json');
    const pdf = new TextEncoder().encode('%PDF-1.6 prueba');
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } }));
    const connector = createCongressConnector(timedClient(request).client);
    const sha256 = referenceFor(act, 'application/pdf', pdf).sha256;
    const record = {
      kind: 'session', reference: 'pleno-20240118', date: '2024-01-18', legislature: 15,
      title: 'Sesión plenaria', evidence: { url: act, locator: 'Página PDF 42', consultedOn: '2026-12-01', sha256 },
    };
    await writeFile(path, JSON.stringify({ entries: [record] }));
    await expect(connector.activity(path, true)).resolves.toMatchObject({
      data: [{ kind: 'session', status: 'pending-review' }],
      matchedDocuments: [{ originalUrl: act, source: { sha256 } }],
    });
    record.evidence.sha256 = 'f'.repeat(64);
    await writeFile(path, JSON.stringify({ entries: [record] }));
    await expect(connector.activity(path, true)).rejects.toThrow('difiere de la huella');
    expect(request).toHaveBeenCalledTimes(1);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

it('relaciona una publicación y una votación histórica con el expediente oficial y deja pendiente el cotejo editorial', async () => {
  const dossierUrl = 'https://www.congreso.es/es/busqueda-de-iniciativas?_iniciativas_id=124%2F000001&_iniciativas_mode=mostrarDetalle';
  const base = {
    day: '2024-02-17', law: reform, dossier: '124/000001', dossierUrl,
    voteUrl: 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion001/20240118/Votacion001/VOT_20240118120000.json',
  };
  const title = 'Reforma del artículo 49 de la Constitución';
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ status: { code: '200' }, data: { sumario: {
      metadatos: { publicacion: 'BOE', fecha_publicacion: '20240217' },
      diario: { item: { identificador: reform, titulo: title, url_xml: publishedXml } },
    } } }))
    .mockResolvedValueOnce(xml('<documento><metadatos><identificador>' + reform + '</identificador><titulo>' + title +
      '</titulo><fecha_publicacion>20240217</fecha_publicacion></metadatos><texto><p>Texto de prueba.</p></texto></documento>'))
    .mockResolvedValueOnce(new Response('<ul class="boes"><li>' + title + '</li></ul><a href="' + base.voteUrl + '">Votación</a>', {
      headers: { 'Content-Type': 'text/html' },
    }))
    .mockResolvedValueOnce(Response.json({
      informacion: { sesion: 1, numeroVotacion: 1, fecha: '18/01/2024', titulo: 'Votación' },
      totales: { afavor: 312, enContra: 32, presentes: 344 },
    }));
  const { client } = timedClient(request);
  const boe = createBoeConnector(client);
  const congress = createCongressConnector(client);
  await expect(inspectHistoricalParliament(boe, congress, client, base)).resolves.toMatchObject({
    status: 'editorial-review-pending',
    initiative: { publicationFound: true, voteFound: true, dossier: base.dossier },
    vote: { data: { totals: { yes: 312 } } },
  });
  await expect(inspectHistoricalParliament(boe, congress, client, { ...base, dossier: '123/000001' })).rejects.toThrow('expediente indicado');
});

it('conserva los enlaces oficiales del Senado por expediente y comprueba su identidad', async () => {
  const request = vi.fn<typeof fetch>().mockImplementation(async () => xml(
    '<iniciativaVotaciones><tipoExpediente>622</tipoExpediente><numeroExpediente>000002</numeroExpediente>' +
    '<titulo>Proposición de ley orgánica</titulo><urlPagina>/web/actividadparlamentaria/iniciativas</urlPagina>' +
    '<votaciones><votacion><tituloVotacion>Votación final</tituloVotacion>' +
    '<urlVotacion><![CDATA[/web/votacion?legis=14&id1=21&id2=198]]></urlVotacion><fichGenVotacion>' +
    '<fichUrlVotacion>https://www.senado.es/legis14/votaciones/ses_21_198.xml</fichUrlVotacion>' +
    '</fichGenVotacion></votacion></votaciones></iniciativaVotaciones>',
  ));
  const { client } = timedClient(request);
  const senate = createSenateConnector(client);
  const address = 'https://www.senado.es/web/ficopendataservlet?legis=14&numEx=000002&tipoEx=622&tipoFich=12';
  await expect(senate.votesForDossier(address)).resolves.toMatchObject({
    source: { url: address },
    data: { dossier: '622/000002', legislature: '14', status: 'awaiting-record-review',
      votes: [{ title: 'Votación final', url: 'https://www.senado.es/web/votacion?legis=14&id1=21&id2=198',
        files: ['https://www.senado.es/legis14/votaciones/ses_21_198.xml'] }] },
  });
  const unrelated = address.replace('numEx=000002', 'numEx=000089');
  await expect(senate.votesForDossier(unrelated)).rejects.toThrow('no corresponde a la iniciativa');
});

it('cuenta los expedientes distintos con índice XML de la legislatura solicitada', async () => {
  const index = '/web/ficopendataservlet?legis=14&amp;numEx=000002&amp;tipoEx=622&amp;tipoFich=12';
  const page = [index, index, index.replace('legis=14', 'legis=15'), index.replace('tipoFich=12', 'tipoFich=7')]
    .map((href) => '<a href="' + href + '">XML</a>').join('');
  const request = vi.fn<typeof fetch>().mockImplementation(async () =>
    new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  const { client } = timedClient(request);
  const senate = createSenateConnector(client);
  await expect(senate.catalog('14')).resolves.toMatchObject({
    data: { legislature: '14', dossiers: [{ dossier: '622/000002', url: 'https://www.senado.es' + index.replaceAll('&amp;', '&') }] },
  });
  await expect(senate.catalog('9')).rejects.toThrow('no ofrece índices XML');
});
