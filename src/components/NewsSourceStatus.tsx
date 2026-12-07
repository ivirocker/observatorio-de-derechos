import { useEffect,useState } from 'react';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { parseParliamentaryCoverage,parliamentaryCoveragePath,type ParliamentaryCoverage } from '../../shared/data/parliamentary.ts';
import { parseWeeklyIndex,parseWeeklyStatus,weeklyIndexPath,weeklyStatusPath,type WeeklyStatus } from '../../shared/model/weekly.ts';
import { readPublicSupplement } from '../data/public-supplement';
import { formatDate,formatNumber } from '../design-system/format';
type Weekly={latest?:string;status?:WeeklyStatus};
type AcquisitionProps = {register?:readonly CongressRegisterVote[];votes:readonly CongressVote[];checkedOn?:string};
export function AcquisitionStatus(props:AcquisitionProps){
  const [open,setOpen]=useState(false);
  return <details className="right-disclosure news-source-status" onToggle={event=>{if(event.target===event.currentTarget)setOpen(event.currentTarget.open);}}>
    <summary>Actualización automática y cola de trabajo</summary>
    {open&&<SourceReport {...props}/>}
  </details>;
}
const day=(date?:string|null)=>date?<time dateTime={date}>{formatDate(date)}</time>:'No disponible';
function SourceReport({register,votes,checkedOn}:AcquisitionProps){
  const [congress,setCongress]=useState<ParliamentaryCoverage|null>();
  const [weekly,setWeekly]=useState<Weekly|null>();
  useEffect(()=>{
    const controller=new AbortController();
    const read=(path:string)=>readPublicSupplement(path,controller.signal);
    const accept=<T,>(setter:(value:T|null)=>void,value:T|null)=>{if(!controller.signal.aborted)setter(value);};
    void read(parliamentaryCoveragePath).then(parseParliamentaryCoverage).then(value=>accept(setCongress,value),()=>accept(setCongress,null));
    void read(weeklyIndexPath).then(value=>parseWeeklyIndex(value,'índice semanal')).then(async index=>{
      const status=index.status?await read(weeklyStatusPath).then(value=>parseWeeklyStatus(value,index.batches)).catch(()=>undefined):undefined;
      return {latest:index.batches.at(-1),status};
    }).then(value=>accept(setWeekly,value),()=>accept(setWeekly,null));
    return ()=>controller.abort();
  },[]);
  const pending=(value:unknown)=>value===undefined?'Consultando registro…':'Registro no disponible';
  const daily=congress?.dailySearch;
  return <div className="news-status-body">
    <p className="vote-source-note">Información del último registro disponible; no es una comprobación en tiempo real.</p>
    {register && checkedOn && <DailyActivity register={register} votes={votes} checkedOn={checkedOn}/>}
    <dl className="news-status-grid">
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
    </section>:<p className="vote-source-note">{congress===undefined?'Consultando la cola de adquisición…':congress===null?'No se pudo consultar la cola de adquisición.':'El corte disponible no indica cómo se distribuye la cola de adquisición.'}</p>}
    <p className="vote-source-note">La hora programada no garantiza la ejecución ni que todas las fuentes respondan. Los análisis de IA requieren revisión documental.</p>
  </div>;
}

function DailyActivity({register,votes,checkedOn}:{register:readonly CongressRegisterVote[];votes:readonly CongressVote[];checkedOn:string}){
  const ids = new Set(votes.flatMap(vote=>[vote.id,vote.identity??vote.id,...vote.aliases]));
  const relevant = register.filter(row=>ids.has(congressSourceKey(row.url)?.id??''));
  const added = relevant.filter(row=>row.firstRecordedOn===checkedOn).length;
  const reviewed = new Set(relevant.filter(row=>row.documentaryUpdates?.some(update=>update.on===checkedOn)).map(row=>congressSourceKey(row.url)?.id));
  for (const vote of votes) if (vote.explanation?.fact?.reviewedOn===checkedOn) reviewed.add(vote.identity??vote.id);
  return <section className="news-weekly-summary news-period-summary" aria-label="Actividad de la última fecha de consulta">
    <h3>Última actividad registrada</h3>
    <p>{day(checkedOn)} · acumulado del día</p>
    <dl className="news-status-grid">
      <div><dt>Votaciones incorporadas al registro</dt><dd>{formatNumber(register.filter(row=>row.firstRecordedOn===checkedOn).length)}</dd></div>
      <div><dt>Votaciones incorporadas con ficha pública</dt><dd>{formatNumber(added)}</dd></div>
      <div><dt>Fichas con mejoras documentales</dt><dd>{formatNumber(reviewed.size)}</dd></div>
    </dl>
    <p className="vote-source-note">La fecha de incorporación corresponde al registro, no necesariamente a la primera publicación de la ficha. Las mejoras no son nuevas leyes.</p>
  </section>;
}
