import { siteName } from '../../config/site-identity';
export function editorialAddress(raw: unknown) {
  if (typeof raw !== 'string') return null;
  const address = raw.trim();
  return /^[\w.%+-]+@[\w-]+(?:\.[\w-]+)+$/u.test(address) && address.length <= 180 ? address : null;
}

export function correctionDraft(input: { version: string; reference?: string; title?: string; topic: string; issue: string; evidence: string }) {
  const description = input.issue.trim();
  if (description.length < 10 || description.length > 700) throw new Error('Describe el posible error con entre 10 y 700 caracteres.');
  const source = input.evidence.trim();
  if (source) {
    let url: URL;
    try { url = new URL(source); } catch { throw new Error('Indica un enlace HTTPS válido.'); }
    if (url.protocol !== 'https:' || url.username || url.password || source.length > 400) {
      throw new Error('Indica un enlace HTTPS válido sin credenciales y de hasta 400 caracteres.');
    }
  }
  const subject = siteName + ': posible error';
  return { subject, body: [
    'Corte del catálogo: ' + input.version,
    ...(input.reference ? ['Referencia: ' + input.reference, 'Ficha: ' + input.title] : []),
    'Tipo de aviso: ' + input.topic,
    '', description,
    ...(source ? ['', 'Fuente para cotejar: ' + source] : []),
  ].join('\n') };
}

export function correctionMailto(address: string | null, draft: ReturnType<typeof correctionDraft>) {
  const destination = editorialAddress(address);
  if (!destination) return null;
  return 'mailto:' + destination + '?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body);
}
