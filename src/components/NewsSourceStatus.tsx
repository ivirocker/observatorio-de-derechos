import { CongressCoverageBreakdown } from './CongressCoverageBreakdown';
import type { CongressVote } from '../data/congress-votes';
import { useEffect,useState } from 'react';
import { parseParliamentaryCoverage,parseBoeReviewCoverage,parliamentaryCoveragePath,boeReviewCoveragePath,type ParliamentaryCoverage,type BoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import { parseWeeklyIndex,parseWeeklyStatus,weeklyIndexPath,weeklyStatusPath,type WeeklyStatus } from '../../shared/model/weekly.ts';
import { readPublicSupplement } from '../data/public-supplement';
import { formatDate,formatNumber } from '../design-system/format';
type Props={votes:readonly CongressVote[];partial?:boolean;checkedOn?:string;legalReviewedOn?:string;inventoryReviewedOn?:string;historyState:'loading'|'ready'|'partial'};
type Weekly={latest?:string;status?:WeeklyStatus};
export function NewsSourceStatus(props:Props){
  const [open,setOpen]=useState(false);
  return <details className="right-disclosure news-source-status" onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary>Estado de las fuentes y actualizaciones</summary>
    {open&&<SourceReport {...props}/>}
  </details>;
}
const day=(date?:string|null)=>date?<time dateTime={date}>{formatDate(date)}</time>:'No disponible';
function SourceReport({votes,partial,checkedOn,legalReviewedOn,inventoryReviewedOn,historyState}:Props){
  const [congress,setCongress]=useState<ParliamentaryCoverage|null>();
  const [boe,setBoe]=useState<BoeReviewCoverage|null>();
  const [weekly,setWeekly]=useState<Weekly|null>();
  useEffect(()=>{
    const controller=new AbortController();
    const read=(path:string)=>readPublicSupplement(path,controller.signal);
    const accept=<T,>(setter:(value:T|null)=>void,value:T|null)=>{if(!controller.signal.aborted)setter(value);};
    void read(parliamentaryCoveragePath).then(parseParliamentaryCoverage).then(value=>accept(setCongress,value),()=>accept(setCongress,null));
    void read(boeReviewCoveragePath).then(parseBoeReviewCoverage).then(value=>accept(setBoe,value),()=>accept(setBoe,null));
    void read(weeklyIndexPath).then(value=>parseWeeklyIndex(value,'índice semanal')).then(async index=>{
      const status=index.status?await read(weeklyStatusPath).then(value=>parseWeeklyStatus(value,index.batches)).catch(()=>undefined):undefined;
      return {latest:index.batches.at(-1),status};
    }).then(value=>accept(setWeekly,value),()=>accept(setWeekly,null));
    return ()=>controller.abort();
  },[]);
  const pending=(value:unknown)=>value===undefined?'Consultando registro…':'Registro no disponible';
  const daily=congress?.dailySearch;
  return <div className="news-status-body">
    <p className="vote-source-note">Información del último registro disponible, no una prueba de conexión en tiempo real. La cobertura desde 2020 sigue siendo parcial.</p>
    <dl className="news-status-grid">
      <div><dt>Congreso</dt><dd>Consulta registrada: {day(checkedOn)}</dd>{congress?<><dd>Último intento: {day(congress.lastAttempt)}</dd><dd>Última consulta con éxito: {day(congress.lastSuccess)}</dd><dd>{formatNumber(congress.pending)} trabajos pendientes</dd></>:<dd>{pending(congress)}</dd>}</div>
      <div><dt>BOE</dt>{boe?<><dd>Último intento de cribado: {day(boe.lastAttempt)}</dd><dd>Fecha documental más reciente acreditada: {day(boe.latestResolved)}</dd></>:<dd>{pending(boe)}</dd>}<dd>Revisión jurídica: {day(legalReviewedOn)}</dd></div>
      <div><dt>Inventario e historial</dt><dd>Revisión parlamentaria: {day(inventoryReviewedOn)}</dd><dd>{historyState==='ready'?'Historial del intervalo consultado':historyState==='partial'?'Historial parcial o no disponible':'Consultando historial…'}</dd></div>
      <div><dt>Automatización</dt><dd>Programada diariamente a las 05:41, hora de Madrid. Comparaciones semanales: lunes a las 07:23.</dd>{weekly?<><dd>Último intervalo semanal registrado: {day(weekly.latest)}</dd><dd>Último registro operativo: {day(weekly.status?.recordedAt.slice(0,10))}</dd><dd>{weekly.status?formatNumber(weekly.status.ai.filter(row=>row.status==='pending-editorial-review').length)+' borradores de IA en revisión editorial; no son cambios jurídicos verificados.':'Estado editorial de IA no disponible.'}</dd></>:<dd>{pending(weekly)}</dd>}</div>
    </dl>
    {daily?<section aria-label="Cola de adquisición del Congreso">
      <h3>Cola de adquisición · {formatDate(daily.day)}</h3>
      {daily.recent&&<p><strong>Sesiones y votaciones recientes:</strong> {formatNumber(daily.recent.attempted)} trabajos intentados, {formatNumber(daily.recent.success)} con éxito, {formatNumber(daily.recent.errors)} con error y {formatNumber(daily.recent.pending)} pendientes. Incluye la fecha de corte y los 14 días anteriores; estos trabajos ya figuran en la tabla. Cero registros no significa que no haya habido actividad parlamentaria.</p>}
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Distribución del último día registrado">
        <table className="data-table">
          <thead><tr><th scope="col">Bloque</th><th scope="col">Intentados ese día</th><th scope="col">Con éxito</th><th scope="col">Errores ese día</th><th scope="col">Cola al cierre registrado</th></tr></thead>
          <tbody>{daily.lanes.map(row=><tr key={row.lane}>
            <th scope="row">{row.lane==='current'?'Año en curso · '+daily.currentYear:row.lane==='historical'?'Histórico · años anteriores':'Catálogos y documentos'}</th>
            <td>{formatNumber(row.attempted)}</td><td>{formatNumber(row.success)}</td><td>{formatNumber(row.errors)}</td>
            <td>{formatNumber(row.pending)} pendientes{row.queue&&<>
              <br/>{formatNumber(row.queue.notAttempted)} sin intentar
              <br/>{formatNumber(row.queue.withError)} con error (de ellos, {formatNumber(row.queue.deferred)} aplazados)
            </>}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="vote-source-note">Son trabajos del registro, no necesariamente votaciones nuevas. Los aplazamientos se muestran según el último registro, no en tiempo real. Los reintentos del mismo día no duplican el recuento.</p>
      {!daily.lanes.every(row=>row.queue)&&<p>El corte no detalla los errores pendientes ni los aplazamientos por bloque.</p>}
    </section>:<p className="vote-source-note">El corte disponible no indica cómo se distribuye la cola de adquisición.</p>}
    {congress&&<CongressCoverageBreakdown votes={votes} report={congress} partial={partial}/>}
    <p className="vote-source-note">La hora programada no garantiza la ejecución ni que todas las fuentes respondan. Los análisis de IA requieren revisión documental.</p>
  </div>;
}
