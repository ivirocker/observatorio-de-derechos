import { congressSourceKey } from '../../shared/data/congress-register.ts';
import { congressSessionUrl } from '../../shared/data/congress-explanations.ts';

/** La evidencia de máquina queda en los datos internos. Solo se exponen documentos
 * oficiales con un localizador concreto o una vista humana equivalente conocida. */
export function readableSourceUrl(address: string | null | undefined): string | undefined {
  if (!address) return;
  let url: URL;
  try { url = new URL(address); } catch { return; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return;
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;
  if (['json', 'xml', 'csv', 'zip', 'rss', 'atom'].some(format => ['format', 'output', 'type', 'tipo'].some(key => url.searchParams.get(key)?.toLowerCase() === format))) return;
  if (host === 'congreso.es') {
    const identity = congressSourceKey(address);
    if (identity && /\.(json|xml)$/i.test(path)) return congressSessionUrl(identity.date, identity.legislature);
  }
  if (host === 'boe.es') {
    const article = /^\/datosabiertos\/api\/legislacion-consolidada\/id\/(BOE-A-\d{4}-\d+)\/texto\/bloque\/(a\d+[a-z]*)$/i.exec(path);
    if (article) return 'https://www.boe.es/buscar/act.php?id=' + article[1] + '&tn=1#' + article[2];
    const day = /^\/datosabiertos\/api\/boe\/sumario\/(\d{4})(\d{2})(\d{2})$/.exec(path);
    if (day) return 'https://www.boe.es/boe/dias/' + day.slice(1).join('/') + '/';
  }
  if (/\.(json|jsonl|xml|csv|xlsx?|zip|gz|rss|atom)(?:\/|$)/i.test(path) ||
      /\/(?:api|datosabiertos|datos-abiertos|catalogodatos)(?:\/|$)/i.test(path) ||
      [...url.searchParams.values()].some(value => /\.(json|xml|csv|zip)(?:$|[?#])/i.test(value))) return;
  if (host === 'congreso.es') {
    // Reglamento: título V, texto oficial legible que contiene el artículo 112.
    if (path === '/es/cem/tit5' && !url.search) return url.href;
    if (/\.pdf$/i.test(path) && /^\/(?:public_oficiales|docu|webpublica\/opendata\/votaciones|constitucion\/ficheros)\//i.test(path)) return url.href;
    if (/\/opendata\/votaciones\/?$/.test(path) && /^\d{2}\/\d{2}\/\d{4}$/.test(url.searchParams.get('targetDate') ?? '') &&
        /^[IVX]+$/.test(url.searchParams.get('targetLegislatura') ?? '')) return url.href;
    if (/^\d{3}\/\d{6}$/.test(url.searchParams.get('_iniciativas_id') ?? '') &&
        /^[IVX]+$/.test(url.searchParams.get('_iniciativas_legislatura') ?? '')) return url.href;
    if (/(?:BOCG|DSCD)-\d+-/i.test(url.searchParams.get('_publicaciones_id_texto') ?? '')) return url.href;
    if (/\/notas-de-prensa\/?$/.test(path) && /^\d+$/.test(url.searchParams.get('_notasprensa_notaId') ?? '')) return url.href;
    return;
  }
  if (host === 'boe.es') {
    if (/^\/(?:buscar\/(?:act|doc)|diario_boe\/txt)\.php$/.test(path) && /^BOE-[A-Z]-\d{4}-\d+$/.test(url.searchParams.get('id') ?? '')) return url.href;
    if (/^\/boe\/dias\/\d{4}\/\d{2}\/\d{2}\/?$/.test(path)) return url.href;
    if (/^\/eli\//.test(path) || /^\/boe\/dias\/\d{4}\/\d{2}\/\d{2}\/pdfs\/[^/]+\.pdf$/i.test(path)) return url.href;
    return;
  }
  // Publicaciones estadísticas originales que acreditan condiciones legales históricas.
  if (host === 'ine.es' && /^\/daco\/daco42\/(?:daco421\/ipc1220|daco4214\/cntr0419a)\.pdf$/i.test(path) && !url.search) return url.href;
  if (host === 'senado.es' && (/\.pdf$/i.test(path) || (path === '/web/download' && /^[A-Z0-9_]+$/i.test(url.searchParams.get('file') ?? '')))) return url.href;
  if (host === 'eur-lex.europa.eu' && /\/legal-content\/[A-Z]+\/(?:TXT|PDF)\//i.test(path) && url.searchParams.has('uri')) return url.href;
  if (host === 'publications.europa.eu' && /^\/resource\/cellar\/[^/]+\/DOC_\d+$/.test(path)) return url.href;
  if (host === 'constitucion.congreso.es' && path === '/plenos-congreso-senado') return url.href;
  if (host === 'euskadi.eus' && /\.pdf$/i.test(path)) return url.href;
  if (host === 'irekia.euskadi.eus' && /^\/es\/news\/\d+-/.test(path)) return url.href;
}

export function readableSourceUrls(values: readonly (string | null | undefined)[]) {
  return [...new Set(values.flatMap(value => {
    const url = readableSourceUrl(value);
    return url ? [url] : [];
  }))];
}

export function sourceLabel(address: string): string {
  const url = new URL(address);
  if (url.hostname.replace(/^www\./, '') === 'congreso.es' && url.pathname === '/es/cem/tit5') return 'Reglamento del Congreso · procedimiento legislativo';
  if (url.pathname.includes('/opendata/votaciones') && url.searchParams.has('targetDate')) return 'Votaciones de la sesión del Congreso';
  if (/\/opendata\/votaciones\/.*\.pdf$/i.test(url.pathname)) return 'Resultado oficial de la votación (PDF)';
  if (/DSCD-|\/docu\/tramit\//i.test(address)) return 'Diario o acta de la sesión';
  if (/BOCG-/i.test(address)) return 'Boletín de las Cortes Generales';
  if (url.searchParams.has('_iniciativas_id')) return 'Expediente parlamentario';
  if (url.searchParams.has('_notasprensa_notaId')) return 'Información oficial del Congreso';
  if (url.hostname.endsWith('boe.es')) return 'Texto oficial del BOE';
  if (url.hostname.replace(/^www\./, '') === 'ine.es') return 'Publicación estadística oficial del INE';
  return 'Documento oficial';
}

type VoteSourceMetadata = {
  law?: { title: string; source: string };
  boeDocumentLabels?: Readonly<Record<string, string>>;
};

function boeDocumentId(url: URL): string | undefined {
  if (url.hostname.replace(/^www\./, '') !== 'boe.es') return;
  if (/^\/(?:buscar\/(?:act|doc)|diario_boe\/txt)\.php$/.test(url.pathname)) {
    const id = url.searchParams.get('id');
    return id && /^BOE-[A-Z]-\d{4}-\d+$/.test(id) ? id : undefined;
  }
  return /\/(BOE-[A-Z]-\d{4}-\d+)\.pdf$/.exec(url.pathname)?.[1];
}

/** No se deduce el tipo o el efecto jurídico de un documento desconocido. */
export function voteDocumentLabel(address: string, metadata?: VoteSourceMetadata): string {
  const url = new URL(address);
  if (url.hostname.replace(/^www\./, '') !== 'boe.es') return sourceLabel(address);
  const id = boeDocumentId(url);
  const lawSource = readableSourceUrl(metadata?.law?.source);
  const title = (id ? metadata?.boeDocumentLabels?.[id] : undefined)
    ?? (lawSource && (lawSource === address || (id && boeDocumentId(new URL(lawSource)) === id))
      ? metadata?.law?.title : undefined);
  const consolidated = url.pathname === '/buscar/act.php';
  if (title) return consolidated ? title + ' (texto consolidado)' : title;
  if (/^\/boe\/dias\/\d{4}\/\d{2}\/\d{2}\/?$/.test(url.pathname)) return 'Sumario del BOE';
  return (consolidated ? 'Texto consolidado del BOE' : 'Documento del BOE') + (id ? ' · ' + id : '');
}
