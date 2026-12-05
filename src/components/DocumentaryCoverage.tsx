import { useState } from 'react';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
import { parseParliamentaryCoverage,parseBoeReviewCoverage,parliamentaryCoveragePath,boeReviewCoveragePath,type ParliamentaryCoverage,type BoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import type { CongressVote } from '../data/congress-votes';
import { formatDate,formatNumber } from '../design-system/format';
type Snapshot={parliament?:ParliamentaryCoverage;boe?:BoeReviewCoverage};
export default function DocumentaryCoverage({votes,scopeCounts,checkedOn,legalReviewedOn,inventoryReviewedOn}:{votes:readonly CongressVote[];scopeCounts?:ScopeCounts;checkedOn?:string;legalReviewedOn?:string;inventoryReviewedOn?:string}) {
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
  const lastVote=votes.reduce((latest,vote)=>vote.date>latest?vote.date:latest,'');
  const p=snapshot?.parliament;
  const counts=p?.breakdown.filter(row=>row.chamber==='congress'&&row.year!==null)??[];
  const totals=counts.reduce((sum,row)=>({located:sum.located+row.located,processed:sum.processed+row.processed}),{located:0,processed:0});
  return <details className="right-disclosure documentary-coverage" onToggle={event=>{if(event.currentTarget.open&&!snapshot&&!loading)void load();}}>
    <summary>Cobertura y calidad de los datos</summary>
    <p>La cobertura es parcial desde 2020. Se incluyen decisiones legislativas que pueden cambiar derechos, obligaciones, prestaciones o garantías, aunque sean rechazadas. Las mociones y proposiciones no de ley, los trámites auxiliares y la organización interna no tienen ficha pública. Los casos sin alcance material acreditado quedan pendientes de revisión. Localizar un documento no equivale a verificar una medida.</p>
    <dl className="vote-documentary-facts">
      <div><dt>Votaciones visibles</dt><dd>{formatNumber(votes.length)}</dd></div>
      {scopeCounts&&<><div><dt>Actos fuera del alcance</dt><dd>{formatNumber(scopeCounts.excluded)}</dd></div><div><dt>Actos pendientes de revisar su alcance</dt><dd>{formatNumber(scopeCounts.pending)}</dd></div><div><dt>Total de actos recuperados y reconciliados</dt><dd>{formatNumber(scopeCounts.included+scopeCounts.excluded+scopeCounts.pending)}</dd></div></>}
      <div><dt>Con resultado formal documentado</dt><dd>{formatNumber(votes.filter(vote=>vote.outcome!=='unknown').length)}</dd></div>
      <div><dt>Con desglose de grupos</dt><dd>{formatNumber(votes.filter(vote=>vote.groups.length>0).length)}</dd></div>
      <div><dt>Última votación disponible</dt><dd>{lastVote?formatDate(lastVote):'Sin dato'}</dd></div>
      <div><dt>Fecha de corte del registro</dt><dd>{checkedOn?formatDate(checkedOn):'No disponible'}</dd></div>
      <div><dt>Revisión del inventario parlamentario</dt><dd>{inventoryReviewedOn?formatDate(inventoryReviewedOn):'No disponible'}</dd></div>
      <div><dt>Revisión del catálogo jurídico</dt><dd>{legalReviewedOn?formatDate(legalReviewedOn):'No disponible'}</dd></div>
    </dl>
    <p className="vote-source-note">Los tres cortes son independientes y sus fechas no garantizan la revisión de toda la actividad hasta ese día.</p>
    {loading&&<p>Consultando el informe de adquisición…</p>}
    {p&&<><h3>Adquisición del Congreso</h3><dl className="vote-documentary-facts">
      <div><dt>Sesiones recuperadas / localizadas</dt><dd>{formatNumber(p.sessionsProcessed)} / {formatNumber(p.sessionsLocated)}</dd></div>
      <div><dt>Votaciones recuperadas / localizadas</dt><dd>{formatNumber(totals.processed)} / {formatNumber(totals.located)}</dd></div>
      <div><dt>Expedientes recuperados / localizados</dt><dd>{formatNumber(p.dossiersProcessed)} / {formatNumber(p.dossiersLocated)}</dd></div>
      <div><dt>Trabajos pendientes</dt><dd>{formatNumber(p.pending)}</dd></div>
      <div><dt>Último intento</dt><dd>{formatDate(p.lastAttempt)}</dd></div>
      <div><dt>Última consulta con éxito</dt><dd>{p.lastSuccess?formatDate(p.lastSuccess):'Sin dato'}</dd></div>
    </dl></>}
    {snapshot?.boe&&<><h3>Cribado del BOE</h3><p>Último día resuelto: {snapshot.boe.latestResolved?formatDate(snapshot.boe.latestResolved):'Sin dato'}. Los candidatos identificados no equivalen a normas verificadas ni a derechos modificados.</p></>}
    {snapshot&&(!snapshot.parliament||!snapshot.boe)&&<p>Algún informe de adquisición no está disponible. Los indicadores correspondientes no se pueden confirmar. <button className="button" type="button" onClick={()=>void load()}>Reintentar informe</button></p>}
  </details>;
}
