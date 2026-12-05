import { voteTopicEntries,voteTopics } from '../../shared/model/vote-topics.ts';
import { backupMaxBytes,exportLibrary,importLibrary,type Library } from '../data/personal-library';
import { madridDay,recentVoteCounts } from '../data/recent-votes';
import { useState } from 'react';
import type { ScopeDecision } from '../../shared/data/congress-scope.ts';
import type { CongressVote } from '../data/congress-votes';
import { voteKeys,type PersonalLibrary } from '../data/personal-library';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { formatDate } from '../design-system/format';
import { paths,votePath,withParams } from '../navigation/routes';
import { EmptyState } from '../components/Interface';

export default function PersonalPage({votes,personal,outOfScope}:{votes:readonly CongressVote[];personal:PersonalLibrary;outOfScope?:ReadonlyMap<string,ScopeDecision>}) {
  const [confirmClear,setConfirmClear]=useState(false);
  const {favorites,searches,topics}=personal.library;
  const [backup,setBackup]=useState<Library>();
  const [backupMessage,setBackupMessage]=useState('');
  const [backupError,setBackupError]=useState('');
  const counts=new Map<string,number>();
  for(const vote of votes)for(const topic of new Set(vote.topics))counts.set(topic,(counts.get(topic)??0)+1);
  const recent=recentVoteCounts(votes,madridDay());
  async function loadBackup(file:File|undefined) {
    setBackup(undefined);setBackupError('');setBackupMessage('');
    if(!file)return;
    try {
      if(file.size>backupMaxBytes)throw new Error('La copia supera el límite de 250 kB.');
      setBackup(importLibrary(await file.text()));
    }catch(error){setBackupError(error instanceof Error?error.message:'No se pudo leer el archivo.');}
  }
  function downloadBackup() {
    try {
      const body=exportLibrary(personal.library);
      // Validate before export so every downloaded copy is importable.
      importLibrary(body);
      const url=URL.createObjectURL(new Blob([body],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=url;link.download='observatorio-preferencias.json';
      document.body.append(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
      setBackupError('');setBackupMessage('Copia preparada para descargar.');
    }catch{setBackupError('No se pudo preparar la copia de preferencias.');}
  }
  const index=new Map(votes.flatMap(vote=>voteKeys(vote).map(id=>[id,vote] as const)));
  const seen=new Set<string>();
  const entries=favorites.flatMap(item=>{
    const vote=index.get(item.id);
    const key=vote?.id??item.id;
    if(seen.has(key))return [];
    seen.add(key);return [{item,vote}];
  });
  return <section className="shell content-section page personal-page">
    <a className="breadcrumb" href={paths.parliament} aria-label="Volver a las votaciones">Volver a las votaciones</a>
    <h1>Mi Observatorio</h1><p className="lead">Tus temas, favoritos y búsquedas guardadas.</p>
    <p className="vote-source-note">Sin cuenta ni sincronización entre dispositivos. Los datos se guardan en este navegador; pueden desaparecer si borras sus datos.</p>
    {!personal.persistent&&<p className="vote-source-note">Almacenamiento restringido: las selecciones solo duran esta sesión.</p>}
    <section className="personal-section" aria-labelledby="topics-heading"><h2 id="topics-heading">Temas que sigo ({topics.length})</h2>
      <p className="vote-source-note">Selecciona tus temas. Los recuentos se refieren al catálogo disponible; «recientes» cuenta votaciones celebradas en los últimos siete días, no incorporaciones históricas.</p>
      {topics.length?<ul className="personal-list personal-topics">{topics.map(id=><li key={id}><div><a href={withParams(paths.parliament,{topic:id})}>{voteTopics[id]}</a><p className="vote-source-note">{counts.get(id)??0} votaciones · {recent.get(id)??0} recientes</p></div><button type="button" className="button" aria-label={'Dejar de seguir '+voteTopics[id]} onClick={()=>personal.toggleTopic(id)}>Quitar</button></li>)}</ul>:<EmptyState>Aún no sigues ningún tema.</EmptyState>}
      <details className="right-disclosure"><summary>Elegir temas para seguir</summary><fieldset className="personal-topic-options"><legend>Temas del Congreso</legend>{voteTopicEntries.filter(([id])=>id!=='pendiente').map(([id,label])=><label key={id}><input type="checkbox" checked={topics.includes(id)} onChange={()=>personal.toggleTopic(id)}/><span>{label}</span></label>)}</fieldset></details>
    </section>
    <section className="personal-section" aria-labelledby="favorite-heading"><h2 id="favorite-heading">Votaciones favoritas ({entries.length})</h2>
      {entries.length?<ul className="personal-list">{entries.map(({item,vote})=><li key={item.id}><div>
        {vote?<><a href={withParams(votePath(vote.id),{volver:paths.following})}>{citizenVoteTitle(vote)}</a><p className="vote-source-note">{formatDate(vote.date)}</p></>:<><strong>{item.title}</strong><p className="vote-source-note">{outOfScope?.get(item.id)?.state==='excluded'?'Votación fuera del alcance actual.':outOfScope?.has(item.id)?'Votación pendiente de revisión de alcance.':'Ficha no disponible en el catálogo actual.'} El favorito se conserva.</p></>}
        </div><button type="button" className="button" aria-label={'Quitar favorito: '+(vote?citizenVoteTitle(vote):item.title)} onClick={()=>vote?personal.toggleFavorite(vote,citizenVoteTitle(vote)):personal.removeFavorite(item.id)}>Quitar</button></li>)}</ul>:<EmptyState>Aún no has guardado ninguna votación. Utiliza el marcador en una tarjeta o ficha.</EmptyState>}
    </section>
    <section className="personal-section" aria-labelledby="search-heading"><h2 id="search-heading">Búsquedas guardadas ({searches.length})</h2>
      {searches.length?<ul className="personal-list">{searches.map(item=><li key={item.path}><a href={item.path}>{item.title}</a><button type="button" className="button" aria-label={'Quitar búsqueda: '+item.title} onClick={()=>personal.removeSearch(item.path)}>Quitar</button></li>)}</ul>:<EmptyState>Aplica filtros en el listado y pulsa «Guardar búsqueda». Recuperarás los filtros, no una copia fija de los resultados.</EmptyState>}
    </section>
    <section className="personal-section" aria-labelledby="backup-heading"><h2 id="backup-heading">Copia de preferencias</h2>
      <p>Descarga tus temas, favoritos y búsquedas para trasladarlos a otro navegador. El archivo puede revelar tus intereses; guárdalo de forma privada. No se sube a ningún servidor.</p>
      <div className="personal-action-row"><button type="button" className="button" onClick={downloadBackup}>Exportar preferencias</button></div>
      <label className="field personal-import"><span>Importar copia de preferencias</span><input type="file" accept=".json,application/json" onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value='';void loadBackup(file);}}/></label>
      {backup&&<div className="personal-clear"><p>Copia válida: {backup.topics.length} temas, {backup.favorites.length} favoritos y {backup.searches.length} búsquedas. Al confirmar, se reemplazarán las preferencias actuales de este navegador.</p><div className="personal-action-row"><button type="button" className="button" onClick={()=>{personal.restore(backup);setBackup(undefined);setBackupMessage('Preferencias importadas.');}}>Confirmar importación</button><button type="button" className="button" onClick={()=>setBackup(undefined)}>Cancelar importación</button></div></div>}
      {backupError&&<p role="alert">{backupError}</p>}{backupMessage&&<p aria-live="polite">{backupMessage}</p>}
    </section>
    <section className="personal-section"><h2>Privacidad y participación</h2><p>No se envían tus temas, favoritos ni búsquedas al Observatorio. Compartir o enviar un aviso requiere tu intervención.</p>
      <aside className="editorial-pending" aria-label="Estado del buzón editorial"><strong>Buzón editorial · Mejora en proceso</strong><p>El envío privado por correo aún no está disponible. Puedes preparar avisos y utilizar el canal público de GitHub.</p></aside>
      <div className="personal-action-row"><a className="button" href={paths.feedback}>Comunicar error o aportar fuente</a><button type="button" className="button" disabled={!favorites.length&&!searches.length&&!topics.length} onClick={()=>setConfirmClear(true)}>Borrar mis datos guardados</button></div>
      {confirmClear&&<div className="personal-clear"><p>Se eliminarán todos tus temas, favoritos y búsquedas de este navegador.</p><div className="personal-action-row"><button type="button" className="button" onClick={()=>{personal.clear();setConfirmClear(false);}}>Confirmar borrado</button><button type="button" className="button" onClick={()=>setConfirmClear(false)}>Cancelar</button></div></div>}
    </section>
  </section>;
}
