import { useState } from 'react';
import { CongressCoverageBreakdown } from './CongressCoverageBreakdown';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
import { parseParliamentaryCoverage,parseBoeReviewCoverage,parliamentaryCoveragePath,boeReviewCoveragePath,type ParliamentaryCoverage,type BoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import type { CongressVote } from '../data/congress-votes';
import { formatDate,formatNumber } from '../design-system/format';
type Snapshot={parliament?:ParliamentaryCoverage;boe?:BoeReviewCoverage};
export default function DocumentaryCoverage({votes,scopeCounts,checkedOn,legalReviewedOn,inventoryReviewedOn,partial}:{votes:readonly CongressVote[]|undefined;scopeCounts?:ScopeCounts;checkedOn?:string;legalReviewedOn?:string;inventoryReviewedOn?:string;partial?:boolean}) {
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
    const [parliament,boe]=await Promise.allSettled([read(parliamentaryCoveragePath).then(parseParliamentaryCoverage),read(boeReviewCoveragePath).then(parseBoeReviewCoverage)]);
    setSnapshot({parliament:parliament.status==='fulfilled'?parliament.value:undefined,boe:boe.status==='fulfilled'?boe.value:undefined});
    setLoading(false);
  }
  const lastVote=votes?.reduce((latest,vote)=>vote.date>latest?vote.date:latest,'');
  const p=snapshot?.parliament;
  const counts=p?.breakdown.filter(row=>row.chamber==='congress'&&row.year!==null)??[];
  const totals=counts.reduce((sum,row)=>({located:sum.located+row.located,processed:sum.processed+row.processed}),{located:0,processed:0});
  return <details className="right-disclosure documentary-coverage" onToggle={event=>{if(event.currentTarget.open&&!snapshot&&!loading)void load();}}>
    <summary>Cobertura y calidad de los datos</summary>
    <p>El Observatorio reúne votaciones del Congreso desde 2020 que pueden afectar a tus derechos, obligaciones o prestaciones, tanto si la propuesta se aprueba como si se rechaza. Todavía no recoge todas las votaciones de ese periodo.</p>
    <h3>Qué puedes consultar</h3>
    {votes ? <>{partial&&<p>Los recuentos se refieren solo a los datos que se han podido cargar.</p>}<dl className="vote-documentary-facts">
      <div><dt>Votaciones disponibles en la web</dt><dd>{formatNumber(votes.length)}</dd></div>
      <div><dt>Con resultado confirmado</dt><dd>{formatNumber(votes.filter(vote=>vote.outcome!=='unknown').length)}</dd></div>
      <div><dt>Con información del voto por grupos</dt><dd>{formatNumber(votes.filter(vote=>vote.groups.length>0).length)}</dd></div>
      <div><dt>Fecha de la votación más reciente incluida</dt><dd>{lastVote?formatDate(lastVote):'Sin dato'}</dd></div>
    </dl>
    <p className="vote-source-note">El resultado de una votación no demuestra por sí solo que una medida haya entrado en vigor. Algunos recuentos por grupos aún pueden estar incompletos.</p></>
      : <p>No se pueden confirmar los recuentos sin los datos del catálogo.</p>}
    {votes&&scopeCounts&&<><h3>Qué queda fuera y por qué</h3><dl className="vote-documentary-facts">
      <div><dt>Total de votaciones registradas para evaluar su inclusión</dt><dd>{formatNumber(scopeCounts.included+scopeCounts.excluded+scopeCounts.pending)}</dd></div>
      <div><dt>Descartadas por no cumplir los criterios de inclusión</dt><dd>{formatNumber(scopeCounts.excluded)}</dd></div>
      <div><dt>Pendientes de decidir si afectan a la ciudadanía</dt><dd>{formatNumber(scopeCounts.pending)}</dd></div>
    </dl><p className="vote-source-note">No se publican trámites internos, mociones ni propuestas sin efecto normativo vinculante. Si todavía no hay información suficiente sobre el alcance de una votación, queda pendiente de revisión.</p></>}
    {snapshot && <CongressCoverageBreakdown votes={votes} report={p} partial={partial} />}
    <h3>Cuándo se revisó la información</h3>
    <dl className="vote-documentary-facts">
      <div><dt>Última consulta automática del Congreso registrada</dt><dd>{checkedOn?formatDate(checkedOn):'No disponible'}</dd></div>
      <div><dt>Revisión de expedientes parlamentarios</dt><dd>{inventoryReviewedOn?formatDate(inventoryReviewedOn):'No disponible'}</dd></div>
      <div><dt>Revisión de la información jurídica del catálogo</dt><dd>{legalReviewedOn?formatDate(legalReviewedOn):'No disponible'}</dd></div>
    </dl>
    <p className="vote-source-note">Cada fecha corresponde a una tarea distinta. Ninguna garantiza que se haya comprobado toda la actividad del Congreso o todas las normas hasta ese día.</p>
    {loading&&<p role="status">Consultando los datos de las fuentes oficiales…</p>}
    {p&&<><h3>Búsqueda de información en el Congreso</h3><p className="vote-source-note">Estas cifras muestran cuánto material ha localizado la aplicación y del que ya ha obtenido datos. No todas esas votaciones cumplen los criterios para aparecer en la web.</p><dl className="vote-documentary-facts">
      <div><dt>Sesiones con información recuperada</dt><dd>{formatNumber(p.sessionsProcessed)} de {formatNumber(p.sessionsLocated)} localizadas</dd></div>
      <div><dt>Votaciones con información recuperada</dt><dd>{formatNumber(totals.processed)} de {formatNumber(totals.located)} localizadas</dd></div>
      <div><dt>Iniciativas localizadas</dt><dd>{formatNumber(p.congressInitiativesLocated)}</dd></div>
      <div><dt>Expedientes con detalle recuperado</dt><dd>{formatNumber(p.dossiersProcessed)} de {formatNumber(p.dossiersLocated)} seleccionados para obtener su detalle</dd></div>
      <div><dt>Consultas pendientes o con errores por resolver</dt><dd>{formatNumber(p.pending)}</dd></div>
      <div><dt>Última búsqueda realizada</dt><dd>{formatDate(p.lastAttempt)}</dd></div>
      <div><dt>Última consulta con datos obtenidos</dt><dd>{p.lastSuccess?formatDate(p.lastSuccess):'Sin dato'}</dd></div>
    </dl><p className="vote-source-note">Las consultas pendientes pueden corresponder a sesiones, votaciones, expedientes u otros documentos; no equivalen a votaciones que falten en la web.</p></>}
    {snapshot?.boe&&<><h3>Revisión del BOE</h3><p>Fecha más reciente del BOE consultada correctamente: {snapshot.boe.latestResolved?formatDate(snapshot.boe.latestResolved):'Sin dato'}.</p><p className="vote-source-note">La aplicación busca publicaciones que puedan afectar a tus derechos y comprueba también los días en los que no hubo edición. Esta fecha indica la última jornada con consulta resuelta, no que se hayan revisado todas las normas anteriores. Antes de confirmar un cambio de derechos, hay que comprobar el contenido y el alcance de la norma.</p></>}
    {snapshot&&(!snapshot.parliament||!snapshot.boe)&&<p>No se han podido consultar todos los datos sobre las fuentes. Los datos que faltan no se pueden confirmar. <button className="button" type="button" onClick={()=>void load()}>Volver a consultar</button></p>}
  </details>;
}
