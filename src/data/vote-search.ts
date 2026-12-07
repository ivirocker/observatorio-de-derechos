import { normalized } from './views';
import type { CongressVote } from './congress-votes';

// A narrower documented subject can be absent from the title of a multi-measure decree.
// RDL 16/2025, arts. 1–2 (BOE-A-2025-26458): suspension in rental cases and compensation.
// These strings are search keywords, not a statement of current legal effect.
const documentedSearchHints: Readonly<Record<string, string>> = {
  'congreso-15-20260127-s156-v1': 'Desahucio en alquiler de vivienda, arrendamientos urbanos y compensación a arrendadores.',
};

export function voteSearchHints(vote: Pick<CongressVote, 'id' | 'identity' | 'aliases'>) {
  return [vote.identity ?? '', vote.id, ...vote.aliases].map(id => documentedSearchHints[id]).find(Boolean);
}


// These equivalences affect discovery only, never the subject or outcome of a vote.
// Use whole words so that, for example, «amparo» is not a match for «paro».
const synonymousTerms = [
  ['alquiler', 'alquileres', 'arrendamiento', 'arrendamientos', 'alquilar', 'arrendar',
    'inquilino', 'inquilina', 'inquilinos', 'inquilinas', 'arrendatario', 'arrendataria', 'arrendatarios', 'arrendatarias',
    'arrendador', 'arrendadora', 'arrendadores', 'arrendadoras'],
  ['paro', 'desempleo', 'desempleado', 'desempleada', 'desempleados', 'desempleadas'],
] as const;
const alternatives = new Map<string, readonly string[]>();
for (const group of synonymousTerms) for (const word of group) alternatives.set(word, group);

const connectiveWords = new Set(['a', 'al', 'con', 'de', 'del', 'el', 'en', 'la', 'las', 'lo', 'los', 'para', 'por', 'que', 'un', 'una', 'y']);
const reducedWorkweek = 'treintaysietehorasymedia';

export function normalizeVoteSearch(value: string) {
  // Keep slash-separated numbers together; «Ley 12/2023» isn't any title mentioning 12 and 2023.
  const identifiers = value.replace(/\b(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})\b/g, '$1 $2 $3')
    .replace(/\b(\d+)\s*\/\s*(\d{4,6})\b/g, ' obref$1s$2 ');
  return normalized(identifiers).replace(
    /\b(?:37\s+5\s*(?:h|horas?)|(?:37|treinta y siete) horas? (?:y media|y? ?30 minutos?))\b/g,
    reducedWorkweek,
  );
}

export function voteSearchTerms(query: string) {
  if (/^\s*37[,.]5\s*$/.test(query)) return [reducedWorkweek];
  const tokens = normalizeVoteSearch(query).split(' ').filter(Boolean);
  const meaningful = tokens.filter(token => !connectiveWords.has(token));
  return meaningful.length ? meaningful : tokens;
}

export function matchesVoteSearch(searchable: string, terms: readonly string[]) {
  if (!terms.length) return true;
  const words = new Set(searchable.split(' '));
  return terms.every(term => {
    const aliases = alternatives.get(term);
    if (aliases) return aliases.some(alias => words.has(alias));
    return term === reducedWorkweek || /^obref\d+s\d+$/.test(term) ? words.has(term) : searchable.includes(term);
  });
}
