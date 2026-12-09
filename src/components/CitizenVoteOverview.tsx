import { SourcePointer, DetailIcon } from './VoteDetailVisual';
import type { CitizenVoteSummary, RelatedVote } from '../data/citizen-vote-summary';
import { shortDate } from '../design-system/format';
import { votePath, withParams } from '../navigation/routes';

// Highlight only quantities with explicit units. Preserve the full documented sentence verbatim.
const quantityPattern = /(\b\d+(?:[.,]\d+)*\s*(?:%|€|euros?\b|horas?\b|d[ií]as?\b|semanas?\b|meses?\b|a[nñ]os?\b|puntos porcentuales\b))/gi;
function HighlightedText({ value }: { value: string }) {
  return <>{value.split(quantityPattern).map((part, index) => index % 2
    ? <strong className="citizen-quantity" key={index}>{part}</strong> : part)}</>;
}

const normalizeCopy = (value: string) => value.trim().replace(/\s+/g,' ').replace(/\.$/,'');
export function alreadyWorded(value: string, displayed: readonly string[]) {
  const text = normalizeCopy(value);
  // Only an exact sentence or paragraph; never discard a merely similar legal claim.
  return Boolean(text) && displayed.some(item => {
    const paragraph = normalizeCopy(item);
    return paragraph === text || paragraph.startsWith(text + '. ') ||
      paragraph.endsWith('. ' + text) || paragraph.includes('. ' + text + '. ');
  });
}

export function citizenBriefCopy(summary: CitizenVoteSummary, effect: string, effectIncludesConsequence: boolean, conciseReturn: boolean) {
  const displayed = [effect];
  const outcome = !conciseReturn && !alreadyWorded(summary.outcome,displayed) ? summary.outcome : '';
  if (outcome) displayed.push(outcome);
  const paragraphs = [conciseReturn || summary.act === summary.proposal ? '' : summary.act,
    summary.proposal, effectIncludesConsequence || conciseReturn ? '' : summary.consequence].filter(text=>{
      if(!text || alreadyWorded(text,displayed)) return false;
      displayed.push(text);
      return true;
    });
  const context = conciseReturn && summary.context === 'El trámite no cambió por sí mismo los derechos de estos colectivos.' ? undefined : summary.context;
  return {outcome,paragraphs,context,displayed};
}

export function CitizenVoteOverview({ summary, legalStatus, effect, copy, affectedSource, affectedSourceTitle, effectSource, effectSourceTitle, effectNote, actSource }: { summary: CitizenVoteSummary; legalStatus: string; effect: string; copy: ReturnType<typeof citizenBriefCopy>; affectedSource?: string; affectedSourceTitle?: string; effectSource?: string; effectSourceTitle?: string; effectNote?: string; actSource?: string }) {
  return <section className="citizen-summary vote-brief" aria-labelledby="vote-explanation-heading">
    <h2 id="vote-explanation-heading">Qué pasó y qué cambia</h2>
    {copy.outcome && <p className="citizen-summary-act"><HighlightedText value={copy.outcome} /></p>}
    {actSource && <p className="vote-source-note"><SourcePointer url={actSource} label="Localizar fuente de lo votado">Fuente de lo votado</SourcePointer></p>}
    <p className="vote-effect-preview" data-vote-effect><strong>Efecto documentado:</strong> <HighlightedText value={effect}/></p>
    {effectSource && <p className="vote-source-note"><a href={effectSource} title={effectSourceTitle}>Fuente oficial del efecto documentado</a></p>}
    {effectNote && <p className="vote-source-note">{effectNote}</p>}
    {copy.paragraphs.map(text=><p key={text}><HighlightedText value={text} /></p>)}
    <p className="vote-brief-status"><strong>Situación jurídica:</strong> {legalStatus}</p>
    {summary.scope && <p className="vote-source-note vote-scope">{summary.scope}</p>}
    <dl className="citizen-summary-facts">
      <div>
        <dt><DetailIcon name="people"/>¿A quién afecta?</dt>
        <dd>{summary.affected}
          {copy.context && <p className="vote-source-note">{copy.context}</p>}
          {affectedSource && <p className="vote-source-note"><a href={affectedSource} title={affectedSourceTitle}>Fuente sobre los colectivos</a></p>}
        </dd>
      </div>
    </dl>
  </section>;
}

export function VoteExplanationDetails({ summary, alreadyShown }: { summary: CitizenVoteSummary; alreadyShown: readonly string[] }) {
  const result = summary.comparison?.result;
  const showResult = result && !alreadyWorded(result,alreadyShown);
  return <>
    {summary.comparison && <div className="citizen-comparison">
      <h3>{showResult ? 'Antes, propuesta y resultado' : 'Antes y propuesta'}</h3>
      <div className="citizen-compare-values">
        <div><span>Situación anterior</span><strong>{summary.comparison.before}</strong></div>
        <div><span>Propuesta</span><strong>{summary.comparison.proposed}</strong></div>
      </div>
      {showResult && <p><strong>Resultado:</strong> {result}</p>}
      <p>{summary.comparison.basis}. La propuesta no equivale al resultado.</p>
    </div>}
  </>;
}

export function RelatedCitizenVotes({ rows, back }: { rows: readonly RelatedVote[]; back: string }) {
  if (!rows.length) return null;
  return <section className="vote-related-context" aria-labelledby="citizen-related-heading">
    <h2 id="citizen-related-heading">Votaciones relacionadas</h2>
    <ul>{rows.map(row=><li key={row.id}>
      <p>{row.reason}</p>
      <a href={withParams(votePath(row.id), { volver: back })}>
        <span>{row.label}</span><time dateTime={row.date}>{shortDate(row.date)}</time>
      </a>
    </li>)}</ul>
  </section>;
}
