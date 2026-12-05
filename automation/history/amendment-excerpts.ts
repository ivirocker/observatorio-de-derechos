import { SourceError } from '../sources/http.ts';
import { execFileSync } from 'node:child_process';
import { singleAmendment } from '../../shared/data/amendment-identity.ts';
import { congressSourceKey, type CongressRegisterVote, type CongressPublicationExcerpt } from '../../shared/data/congress-register.ts';

const normalized = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function amendmentPublication(address: string, legislature: number) {
  try {
    const url = new URL(address);
    if (url.protocol !== 'https:' || !['congreso.es', 'www.congreso.es'].includes(url.host) || url.username || url.password || url.search ||
        !new RegExp('^/public_oficiales/L' + legislature + '/CONG/BOCG/[AB]/BOCG-' + legislature + '-[AB]-\\d+-\\d+\\.pdf$', 'i').test(url.pathname)) return;
    url.hash = '';
    return url.href;
  } catch { return; }
}

export function pdfText(bytes: Uint8Array) {
  // Sin instalación ni red adicional. Si el runner carece de poppler, la tarea queda pendiente.
  try {
    return execFileSync('pdftotext', ['-layout', '-', '-'], {
      input: Buffer.from(bytes), encoding: 'utf8', maxBuffer: 8_000_000, timeout: 15_000, stdio: ['pipe', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new SourceError('format', (error as NodeJS.ErrnoException).code === 'ENOENT'
      ? 'El runner no dispone de pdftotext.' : 'No se pudo extraer texto del PDF en el presupuesto admitido.');
  }
}

/** Conserva solo una cita documental localizada, no un resumen jurídico inventado.
 * Se exige expediente único, número único de enmienda, grupo y comienzo de texto normativo. */
export function extractAmendmentExcerpt(document: string, row: CongressRegisterVote, dossier: string, address: string, sha256: string): CongressPublicationExcerpt | undefined {
  const identity = congressSourceKey(row.url);
  const target = singleAmendment(row.subsection);
  const publication = identity && amendmentPublication(address, identity.legislature);
  if (!target || !publication || !/^[a-f0-9]{64}$/.test(sha256) || !/^\d{3}\/\d{6}$/.test(dossier)) return;
  const dossiers = [...new Set(document.match(/\b\d{3}\/\d{6}\b/g) ?? [])];
  if (dossiers.length !== 1 || dossiers[0] !== dossier) return;
  const headings = [...document.matchAll(/^[ \t\f]*ENMIENDA[ \t]+(?:N[ÚU]M(?:ERO)?\.?[ \t]+|N[.º°][ \t]*)?(\d{1,4})[ \t]*$/gim)];
  const matching = headings.filter(item => Number(item[1]) === target.number);
  if (matching.length !== 1) return;
  const heading = matching[0]!;
  const end = headings.find(item => item.index! > heading.index!)?.index ?? document.length;
  const section = document.slice(heading.index!, Math.min(end, heading.index! + 8000));
  const group = normalized(target.group);
  if (!normalized(section.slice(0, 900)).includes(group)) return;
  const textStart = /^[ \t]*(?:Al art[ií]culo|A los art[ií]culos|A la disposici[oó]n|A las disposiciones|De modificaci[oó]n|De adici[oó]n|De supresi[oó]n|De sustituci[oó]n)\b[^\r\n]*/im.exec(section);
  if (!textStart || textStart.index > 1400) return;
  let quote = section.slice(textStart.index).split(/^[ \t]*(?:JUSTIFICACI[ÓO]N|MOTIVACI[ÓO]N|BOLET[ÍI]N OFICIAL DE LAS CORTES GENERALES|cve:|ENMIENDA\s+N[ÚU]M)/im)[0] ?? '';
  // Limitar a un fragmento, no publicar el documento completo o datos de firmantes.
  quote = quote.replace(/\s+/g, ' ').trim();
  if (quote.length < 45 || /\b(?:FIRMANTE|DNI|NIF|Correo electr[oó]nico)\b/i.test(quote)) return;
  const truncated = quote.length > 1200;
  if (truncated) quote = quote.slice(0, 1200).replace(/\s+\S*$/, '');
  const page = document.slice(0, heading.index! + textStart.index).split('\f').length;
  return { url: publication + '#page=' + page, sha256, dossier, amendment: target.number, text: quote, truncated };
}
