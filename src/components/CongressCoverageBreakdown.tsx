import { useId, useState } from 'react';
import type { ParliamentaryCoverage } from '../../shared/data/parliamentary.ts';
import { SCOPE_START } from '../../shared/model/dataset.ts';
import { voteTopicEntries } from '../../shared/model/vote-topics.ts';
import type { CongressVote } from '../data/congress-votes';
import { formatNumber } from '../design-system/format';
import { paths, withParams } from '../navigation/routes';

function hasReviewedResult(vote: CongressVote) {
  if (vote.outcome === 'unknown') return false;
  const fact = vote.explanation?.fact;
  if (fact?.outcome === vote.outcome && fact.resultSource) return true;
  return 'inventory' in vote.record && vote.record.inventory.outcome === vote.outcome &&
    vote.record.inventory.verification.status === 'verified' && vote.record.inventory.verification.evidenceIds.length > 0;
}

export function CongressCoverageBreakdown({ votes, report, partial }: {
  votes: readonly CongressVote[] | undefined; report: ParliamentaryCoverage | undefined; partial?: boolean;
}) {
  const heading = useId();
  const yearId = useId();
  const [chosenYear, setChosenYear] = useState('');
  const start = Number(SCOPE_START.slice(0, 4));
  const end = (votes ?? []).reduce((last,vote)=>Math.max(last,Number(vote.date.slice(0,4))),
    Math.max(start,new Date().getFullYear(),Number(report?.lastAttempt.slice(0,4) ?? start)));
  const years = Array.from({ length: end - start + 1 }, (_, index) => String(end - index));
  const year = years.includes(chosenYear) ? chosenYear : years[0]!;
  const acquired = report?.breakdown.find(row => row.chamber === 'congress' && row.year === year);
  const published = votes?.filter(vote => vote.date.slice(0, 4) === year);
  const classified = published?.filter(vote => vote.topics[0] !== 'pendiente');
  const reviewed = published?.filter(hasReviewedResult);
  const topics = voteTopicEntries.map(([id, label]) => ({ id, label,
    count: published?.filter(vote => vote.topics[0] === id).length ?? 0,
    reviewed: reviewed?.filter(vote => vote.topics[0] === id).length ?? 0,
  })).filter(topic => topic.count > 0);
  return <section aria-labelledby={heading}>
    <h3 id={heading}>Cobertura por año y materia</h3>
    <p>Solo Congreso, desde 2020. No se conoce el total de votaciones relevantes del periodo, por lo que no se calcula un porcentaje de cobertura.</p>
    <label className="field" htmlFor={yearId}><span>Año de cobertura</span><select id={yearId} value={year} onChange={event => setChosenYear(event.target.value)}>
      {years.map(value => <option key={value} value={value}>{value}</option>)}
    </select></label>
    <dl className="vote-documentary-facts" aria-label={'Etapas de cobertura de ' + year}>
      <div><dt>Adquisición · votaciones localizadas</dt><dd>{acquired ? formatNumber(acquired.located) : 'Sin dato para este año'}</dd></div>
      <div><dt>Adquisición · resultados recuperados</dt><dd>{acquired ? formatNumber(acquired.processed) : 'Sin dato para este año'}</dd></div>
      <div><dt>Publicación · fichas del catálogo cargado</dt><dd>{published ? formatNumber(published.length) : 'Catálogo no disponible'}</dd></div>
      <div><dt>Clasificación · fichas con tema principal</dt><dd>{classified ? formatNumber(classified.length) : 'Catálogo no disponible'}</dd></div>
      <div><dt>Revisión documental · fichas con resultado cotejado</dt><dd>{reviewed ? formatNumber(reviewed.length) : 'Catálogo no disponible'}</dd></div>
    </dl>
    {acquired ? <p>{formatNumber(Math.max(0,acquired.located - acquired.processed))} votaciones localizadas sin resultado recuperado en ese corte. Errores de adquisición registrados: {formatNumber(acquired.errors)}. Los errores no se suman a las votaciones pendientes.</p>
      : <p>No hay datos de adquisición desglosados para este año en el informe disponible. Esto no significa que no hubiera votaciones.</p>}
    {published && <>
      {partial && <p>El catálogo se ha cargado parcialmente: este desglose solo refleja las fichas disponibles ahora.</p>}
      <p>{formatNumber(published.length - (classified?.length ?? 0))} fichas con tema principal pendiente. El cotejo se refiere al resultado formal con respaldo documental registrado, no a toda la ficha ni a la vigencia de una norma.</p>
      {topics.length > 0 ? <div className="table-scroll" role="region" tabIndex={0} aria-label={'Fichas por tema principal en ' + year}>
        <table className="data-table">
          <caption>Fichas publicadas por tema principal · {year}</caption>
          <thead><tr><th scope="col">Tema principal</th><th scope="col">Fichas</th><th scope="col">Resultado cotejado</th></tr></thead>
          <tbody>{topics.map(({ id, label, count, reviewed: confirmed }) => <tr key={id}><th scope="row">{label}</th><td>{formatNumber(count)}</td><td>{formatNumber(confirmed)}</td></tr>)}</tbody>
        </table>
      </div> : <p>No hay fichas cargadas para este año. Esto no acredita ausencia de actividad.</p>}
      {topics.length > 0 && <p>Cada ficha se cuenta una vez, por su tema principal. Los temas no listados no tienen fichas en el corte cargado; no significa que no hubiera votaciones. El informe de adquisición no desglosa por materia.</p>}
      <p><a href={withParams(paths.parliament, { year })}>Consultar las fichas de {year} en Votaciones</a></p>
    </>}
  </section>;
}
