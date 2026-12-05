import { useEffect,useState } from 'react';
import { parseParliamentaryCoverage,parseBoeReviewCoverage,parliamentaryCoveragePath,boeReviewCoveragePath,type ParliamentaryCoverage,type BoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import { parseWeeklyIndex,parseWeeklyStatus,weeklyIndexPath,weeklyStatusPath,type WeeklyStatus } from '../../shared/model/weekly.ts';
import { readPublicSupplement } from '../data/public-supplement';
import { formatDate,formatNumber } from '../design-system/format';
type Props={checkedOn?:string;legalReviewedOn?:string;inventoryReviewedOn?:string;historyState:'loading'|'ready'|'partial'};
type Weekly={latest?:string;status?:WeeklyStatus};
export function NewsSourceStatus(props:Props){
  const [open,setOpen]=useState(false);
  return <details className="right-disclosure news-source-status" onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary>Estado de las fuentes y actualizaciones</summary>
    {open&&<SourceReport {...props}/>}
  </details>;
}
const day=(date?:string|null)=>date?<time dateTime={date}>{formatDate(date)}</time>:'No disponible';
function SourceReport({checkedOn,legalReviewedOn,inventoryReviewedOn,historyState}:Props){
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
    {daily?<section aria-label="Distribución de búsqueda diaria"><h3>Búsqueda del {formatDate(daily.day)}</h3><div className="table-scroll" tabIndex={0} role="region" aria-label="Distribución del último día registrado"><table className="data-table"><thead><tr><th scope="col">Bloque</th><th scope="col">Trabajos intentados</th><th scope="col">Con éxito</th><th scope="col">Errores</th><th scope="col">Pendientes localizados</th></tr></thead><tbody>{daily.lanes.map(row=><tr key={row.lane}><th scope="row">{row.lane==='current'?daily.currentYear:row.lane==='historical'?'2020–'+(Number(daily.currentYear)-1):'Catálogos y documentos'}</th><td>{formatNumber(row.attempted)}</td><td>{formatNumber(row.success)}</td><td>{formatNumber(row.errors)}</td><td>{formatNumber(row.pending)}</td></tr>)}</tbody></table></div><p className="vote-source-note">Son trabajos del registro, no necesariamente votaciones nuevas. Los reintentos del mismo día no duplican el recuento de trabajos.</p></section>:<p className="vote-source-note">La distribución diaria por bloques estará disponible cuando se guarde un nuevo lote con esta información.</p>}
    <p className="vote-source-note">La hora programada no garantiza la ejecución ni que todas las fuentes respondan. Los análisis de IA requieren revisión documental.</p>
  </div>;
}
