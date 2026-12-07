import { useState } from 'react';
import { CongressCoverageBreakdown } from './CongressCoverageBreakdown';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
import { parseParliamentaryCoverage,parseBoeReviewCoverage,parliamentaryCoveragePath,boeReviewCoveragePath,type ParliamentaryCoverage,type BoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import type { CongressVote } from '../data/congress-votes';
import { formatDate,formatNumber } from '../design-system/format';
import { paths } from '../navigation/routes';
type Snapshot={parliament?:ParliamentaryCoverage;boe?:BoeReviewCoverage};
export default function DocumentaryCoverage({votes,scopeCounts,checkedOn,legalReviewedOn,inventoryReviewedOn,partial,detailed=false}:{detailed?:boolean;votes:readonly CongressVote[]|undefined;scopeCounts?:ScopeCounts;checkedOn?:string;legalReviewedOn?:string;inventoryReviewedOn?:string;partial?:boolean}) {
  const [snapshot,setSnapshot]=useState<Snapshot>();
  const [loading,setLoading]=useState(false);
  async function load(){
    if(loading)return;
    setLoading(true);
    async function read(path:string){
      const response=await fetch(import.meta.env.BASE_URL+'data/'+path,{cache:'no-cache',signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error('Informe no disponible');
      return response.json();
    }
    const [parliament,boe]=await Promise.allSettled([
      snapshot?.parliament ?? read(parliamentaryCoveragePath).then(parseParliamentaryCoverage),
      snapshot?.boe ?? read(boeReviewCoveragePath).then(parseBoeReviewCoverage),
    ]);
    setSnapshot({parliament:parliament.status==='fulfilled'?parliament.value:undefined,boe:boe.status==='fulfilled'?boe.value:undefined});
    setLoading(false);
  }
  const lastVote=votes?.reduce((latest,vote)=>vote.date>latest?vote.date:latest,'');
  const p=snapshot?.parliament;
  const counts=p?.breakdown.filter(row=>row.chamber==='congress'&&row.year!==null)??[];
  const totals=counts.reduce((sum,row)=>({located:sum.located+row.located,processed:sum.processed+row.processed}),{located:0,processed:0});
  const missingReport = snapshot && (!snapshot.parliament || !snapshot.boe)
    ? !snapshot.parliament && !snapshot.boe ? 'los informes del Congreso y del BOE'
      : !snapshot.parliament ? 'el informe del Congreso' : 'el informe del BOE'
    : null;
  const formattedDate = (date: string | null | undefined) => date ? <time dateTime={date}>{formatDate(date)}</time> : 'No disponible';
  return <details className="right-disclosure documentary-coverage" onToggle={event=>{
    if(detailed&&event.target===event.currentTarget&&event.currentTarget.open&&!snapshot&&!loading)void load();
  }}>
    <summary>Cobertura y calidad de los datos</summary>
    <div className="coverage-overview">
      <p className="coverage-intro">Votaciones del Congreso desde 2020 que pueden afectar a tus derechos, obligaciones o prestaciones. No incluye el Senado ni los trámites internos.</p>
      <dl className="vote-documentary-facts coverage-key-facts">
        <div><dt>Última votación incluida</dt><dd>{formattedDate(lastVote)}</dd></div>
        {detailed && votes && <div><dt>Votaciones disponibles en la web</dt><dd>{formatNumber(votes.length)}</dd></div>}
      </dl>
      <p className="coverage-note"><strong>Qué falta:</strong> todavía no están todas las votaciones relevantes{votes?.some(vote=>!vote.groups.length) ? ' y algunas fichas no incluyen el voto por grupo' : ''}.</p>
      {detailed
        ? <>{!votes ? <p className="coverage-note">No se pueden confirmar los recuentos sin los datos del catálogo.</p>
          : partial && <p className="coverage-note">Solo se ha cargado una parte de las fichas. Las cifras corresponden a las que puedes consultar ahora.</p>}
          <p className="coverage-note">Una votación no basta para saber si una medida está en vigor. Consulta la situación jurídica en su ficha.</p></>
        : <p className="coverage-sources-link"><a href={paths.sources}>Ver fuentes y criterios</a></p>}
    </div>
    {detailed && <div className="coverage-detail">
      <h3>Fechas de consulta y revisión</h3>
      <dl className="vote-documentary-facts">
        <div><dt>Última consulta automática del Congreso</dt><dd>{formattedDate(checkedOn)}</dd></div>
        <div><dt>Revisión de expedientes parlamentarios</dt><dd>{formattedDate(inventoryReviewedOn)}</dd></div>
        <div><dt>Revisión de la información jurídica del catálogo</dt><dd>{formattedDate(legalReviewedOn)}</dd></div>
      </dl>
      <p className="coverage-note">Consultar una fuente no significa que se hayan añadido fichas ni que se haya revisado toda la actividad hasta ese día.</p>
      {votes && <>
        <h3>Qué incluyen las fichas</h3>
        <dl className="vote-documentary-facts">
          <div><dt>Con resultado confirmado</dt><dd>{formatNumber(votes.filter(vote=>vote.outcome!=='unknown').length)}</dd></div>
          <div><dt>Con información del voto por grupos</dt><dd>{formatNumber(votes.filter(vote=>vote.groups.length>0).length)}</dd></div>
        </dl>
        <p className="coverage-note">Algunos recuentos por grupos aún pueden estar incompletos.</p>
      </>}
      <h3>Qué queda fuera y por qué</h3>
      <p>No se incluyen el Senado, los trámites internos ni las iniciativas no vinculantes, como las mociones. Si falta información para decidir si una votación encaja, queda pendiente de revisión.</p>
      {votes && scopeCounts && <dl className="vote-documentary-facts">
        <div><dt>Votaciones registradas para valorar su inclusión</dt><dd>{formatNumber(scopeCounts.included+scopeCounts.excluded+scopeCounts.pending)}</dd></div>
        <div><dt>Fuera de los criterios de inclusión</dt><dd>{formatNumber(scopeCounts.excluded)}</dd></div>
        <div><dt>Pendientes de valorar</dt><dd>{formatNumber(scopeCounts.pending)}</dd></div>
      </dl>}
      {snapshot && <CongressCoverageBreakdown votes={votes} report={p} partial={partial} />}
      {loading && <p role="status">Cargando los informes del Congreso y del BOE…</p>}
      {p && <>
        <h3>Seguimiento de las fuentes del Congreso</h3>
        <p className="coverage-note">Encontrar una votación o recuperar su resultado no significa que se haya publicado una ficha.</p>
        <dl className="vote-documentary-facts">
          <div><dt>Sesiones con información recuperada</dt><dd>{formatNumber(p.sessionsProcessed)} de {formatNumber(p.sessionsLocated)} localizadas</dd></div>
          <div><dt>Votaciones con resultado recuperado</dt><dd>{formatNumber(totals.processed)} de {formatNumber(totals.located)} localizadas</dd></div>
          <div><dt>Iniciativas localizadas</dt><dd>{formatNumber(p.congressInitiativesLocated)}</dd></div>
          <div><dt>Expedientes con detalle recuperado</dt><dd>{formatNumber(p.dossiersProcessed)} de {formatNumber(p.dossiersLocated)} seleccionados</dd></div>
          <div><dt>Consultas pendientes o con errores por resolver</dt><dd>{formatNumber(p.pending)}</dd></div>
          <div><dt>Último intento en este informe</dt><dd>{formattedDate(p.lastAttempt)}</dd></div>
          <div><dt>Última consulta con datos obtenidos</dt><dd>{formattedDate(p.lastSuccess)}</dd></div>
        </dl>
        <p className="coverage-note">Las consultas pendientes pueden ser de sesiones, votaciones o expedientes. No equivalen a votaciones que falten en la web.</p>
      </>}
      {snapshot?.boe && <>
        <h3>Revisión del BOE</h3>
        <dl className="vote-documentary-facts"><div><dt>Último intento de consulta del BOE</dt><dd>{formattedDate(snapshot.boe.lastAttempt)}</dd></div><div><dt>Último día del BOE cuya consulta se completó</dt><dd>{formattedDate(snapshot.boe.latestResolved)}</dd></div></dl>
        <p className="coverage-note">Se cuentan también los días sin edición. La fecha no significa que se hayan revisado todas las normas anteriores.</p>
      </>}
      {missingReport && <div className="coverage-retry">
        <p>No se pudo cargar {missingReport}. Lo que no está disponible no se puede confirmar.</p>
        <button className="button" type="button" disabled={loading} onClick={()=>void load()}>Volver a consultar</button>
      </div>}
    </div>}
  </details>;
}
