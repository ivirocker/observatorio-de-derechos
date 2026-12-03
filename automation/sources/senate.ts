import { createSourceClient, decoded, publicSourceUrl, sourceText, SourceError, type SourceClient } from './http.ts';
import { childValue, children, xmlRoot } from './xml.ts';

function senateUrl(value: string, base?: URL): URL {
  let address: string;
  try {
    address = base ? new URL(value, base).href : value;
  } catch {
    throw new SourceError('format', 'Referencia del Senado inválida.');
  }
  const url = publicSourceUrl(address);
  if (!['www.senado.es', 'senado.es'].includes(url.hostname)) throw new SourceError('format', 'Se requiere una dirección oficial del Senado.');
  return url;
}

function sourceIndex(address: string) {
  const url = senateUrl(address);
  const legislature = url.searchParams.get('legis');
  const kind = url.searchParams.get('tipoEx');
  const number = url.searchParams.get('numEx');
  if (url.pathname !== '/web/ficopendataservlet' || url.searchParams.get('tipoFich') !== '12' ||
    !legislature || !/^\d{1,2}$/.test(legislature) || !/^\d{3}$/.test(kind ?? '') || !/^\d{6}$/.test(number ?? '')) {
    throw new SourceError('format', 'Copia el enlace XML de la iniciativa desde el catálogo de votaciones del Senado.');
  }
  return { url, legislature, dossier: kind + '/' + number };
}

export function createSenateConnector(client: SourceClient = createSourceClient()) {
  return {
    async catalog(legislature?: string) {
      if (legislature && !/^[1-9]\d?$/.test(legislature)) throw new SourceError('format', 'Indica la legislatura del catálogo del Senado.');
      const page = new URL('https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html');
      if (legislature) page.searchParams.set('legis', legislature);
      const response = await client.get(page.href, { accept: 'text/html', maxBytes: 2_000_000 });
      return decoded(response, (bytes) => {
        const html = sourceText(bytes);
        const byLegislature = new Map<string, Map<string, string>>();
        for (const match of html.matchAll(/\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
          const href = match[1] ?? match[2] ?? '';
          if (!href.includes('/web/ficopendataservlet')) continue;
          const link = senateUrl(href.replaceAll('&amp;', '&'), page);
          if (link.searchParams.get('tipoFich') !== '12' || (legislature && link.searchParams.get('legis') !== legislature)) continue;
          const entry = sourceIndex(link.href);
          const dossiers = byLegislature.get(entry.legislature) ?? new Map<string, string>();
          dossiers.set(entry.dossier, link.href);
          byLegislature.set(entry.legislature, dossiers);
        }
        const selected = legislature ?? [...byLegislature.keys()].sort((a, b) => Number(b) - Number(a))[0];
        const dossiers = selected && byLegislature.get(selected);
        if (!selected || !dossiers) throw new SourceError('format', 'El catálogo no ofrece índices XML para esa legislatura.');
        return { legislature: selected, dossiers: [...dossiers].map(([dossier, url]) => ({ dossier, url })) };
      });
    },
    async votesForDossier(address: string) {
      const expected = sourceIndex(address);
      const response = await client.get(expected.url.href, { accept: 'application/xml', mediaTypes: ['text/xml', 'application/xml'], maxBytes: 2_000_000 });
      return decoded(response, (bytes) => {
        const document = xmlRoot(bytes, 'iniciativaVotaciones');
        const dossier = childValue(document, 'tipoExpediente') + '/' + childValue(document, 'numeroExpediente');
        const title = childValue(document, 'titulo');
        const initiative = childValue(document, 'urlPagina');
        const votes = children(document, 'votaciones')[0];
        if (dossier !== expected.dossier || !title || !initiative || !votes) {
          throw new SourceError('format', 'El índice XML no corresponde a la iniciativa solicitada.');
        }
        const byUrl = new Map<string, { title: string; url: string; files: string[] }>();
        for (const vote of children(votes, 'votacion')) {
          const label = childValue(vote, 'tituloVotacion');
          const locator = childValue(vote, 'urlVotacion');
          if (!label || !locator) throw new SourceError('format', 'El índice XML contiene una votación incompleta.');
          const url = senateUrl(locator, expected.url).href;
          const files = children(vote, 'fichGenVotacion')
            .flatMap((file) => childValue(file, 'fichUrlVotacion') ?? [])
            .map((file) => senateUrl(file, expected.url).href);
          const previous = byUrl.get(url);
          if (previous && previous.title !== label) throw new SourceError('format', 'El índice XML ofrece dos títulos para la misma votación.');
          byUrl.set(url, { title: label, url, files: [...new Set([...(previous?.files ?? []), ...files])] });
        }
        return {
          legislature: expected.legislature, dossier, title, initiativeUrl: senateUrl(initiative, expected.url).href,
          votes: [...byUrl.values()], status: 'awaiting-record-review' as const,
        };
      });
    },
  };
}
