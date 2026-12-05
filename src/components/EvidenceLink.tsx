import type { ReactNode } from 'react';
import { readableSourceUrl } from '../data/readable-sources';
import type { Evidence } from '../../shared/model/catalog.ts';

const eurLexJudgment = 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A62022CJ0631';
const officialPdf = 'https://publications.europa.eu/resource/cellar/e8fc3e33-b5e4-11ee-b164-01aa75ed71a1.0001.04/DOC_1';

export function PublicSourceLink({ url, children }: { url: string; children: ReactNode }) {
  const href = readableSourceUrl(url);
  return href ? <a href={href}>{children}</a> : null;
}

export function EvidenceLink({ source }: { source: Evidence }) {
  const href = readableSourceUrl(source.url);
  if (!href) return null;
  return <>
    <a href={href}>{source.title}</a>
    {source.url === eurLexJudgment && <> <a href={officialPdf}>PDF oficial del asunto C-631/22 (UE)</a></>}
  </>;
}
