export const brandNavy = '#08243d';
const ice = '#f4f8fc';
const cyan = '#21c9ee';

function point(degrees: number) {
  const angle = degrees * Math.PI / 180;
  return [48 + 27 * Math.cos(angle), 48 + 27 * Math.sin(angle)].map(n => n.toFixed(3)).join(' ');
}

function arc(start: number, end: number) {
  return `M ${point(start)} A 27 27 0 0 1 ${point(end)}`;
}

export function parliamentaryMark(kind: 'app' | 'light' | 'dark', tile = true) {
  const header = kind !== 'app';
  const base = tile ? `<rect x="2" y="2" width="92" height="92" rx="18" fill="${brandNavy}"${kind === 'dark' ? ' stroke="#6286a2" stroke-width="1.25"' : ''}/>` : '';
  const lower = [[4, 56], [64, 116], [124, 176]].map(([start, end]) => arc(start!, end!)).join(' ');
  const eye = header ? `<path data-motif="eye" d="M37 48 Q48 35.5 59 48 Q48 60.5 37 48 Z" fill="none" stroke="${ice}" stroke-width="2.75" stroke-linejoin="round"/><circle cx="48" cy="48" r="3" fill="${cyan}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" data-mark="${header ? 'header' : 'app'}">${base}<path d="${arc(182, 358)}" fill="none" stroke="${ice}" stroke-width="8.5"/><path d="${lower}" fill="none" stroke="${cyan}" stroke-width="8.5"/>${eye}</svg>\n`;
}

export const brandArtwork = {
  'logo-light.svg': parliamentaryMark('light'),
  'logo-dark.svg': parliamentaryMark('dark'),
  'favicon.svg': parliamentaryMark('app'),
} as const;
