import { SectionHero } from '../components/SectionHero';
import { voteTopicEntries,voteTopics } from '../../shared/model/vote-topics.ts';
import { backupMaxBytes,exportLibrary,importLibrary,type Library } from '../data/personal-library';
import { madridDay,recentVoteCounts } from '../data/recent-votes';
import { useEffect, useRef, useState } from 'react';
import type { ScopeDecision } from '../../shared/data/congress-scope.ts';
import type { CongressVote } from '../data/congress-votes';
import { voteKeys,type PersonalLibrary } from '../data/personal-library';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { formatDate } from '../design-system/format';
import { paths,votePath,withParams } from '../navigation/routes';
import { VoteOutcome } from '../components/CongressResult';
import { FollowedInitiatives } from '../components/FollowedInitiatives';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';

export default function PersonalPage({votes,personal,outOfScope,catalog,inventory,catalogState}:{votes:readonly CongressVote[];personal:PersonalLibrary;outOfScope?:ReadonlyMap<string,ScopeDecision>;catalog?:Catalog;inventory?:ParliamentaryInventory;catalogState:'loading'|'unavailable'|'partial'|'ready'}) {
  const [confirmClear,setConfirmClear]=useState(false);
  const [choosingTopics,setChoosingTopics]=useState(false);
  const {favorites,searches,topics,following}=personal.library;
  const [backup,setBackup]=useState<Library>();
  const [backupMessage,setBackupMessage]=useState('');
  const [backupError,setBackupError]=useState('');
  const catalogLimited = catalogState !== 'ready';
  const counts=new Map<string,number>();
  for(const vote of votes)for(const topic of new Set(vote.topics))counts.set(topic,(counts.get(topic)??0)+1);
  const today=madridDay();
  const recent=recentVoteCounts(votes,today);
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
  const hasSaved = Boolean(entries.length || topics.length || searches.length || following.length);
  const hasEmptyCategory = !entries.length || !following.length || !topics.length || !searches.length;
  const topicPicker = useRef<HTMLFieldSetElement>(null);
  useEffect(()=>{
    if(choosingTopics)topicPicker.current?.querySelector('input')?.focus();
  },[choosingTopics]);
  const topicChooser = <button type="button" className="button" aria-expanded={choosingTopics} aria-controls="personal-topic-picker"
    onClick={() => setChoosingTopics(!choosingTopics)}>{choosingTopics ? 'Cerrar selector de temas' : 'Elegir temas'}</button>;

  return <section className="shell content-section page section-screen personal-page">
    <SectionHero title="Mi espacio" kicker="Tu selección personal" art="personal"
      lines={['Lo que sigues.', 'Lo que guardas.']}
      description="Tus iniciativas, votaciones favoritas, temas y búsquedas."
      coverage={<span>{personal.persistent ? 'Guardado en este dispositivo' : 'Almacenamiento restringido: las selecciones solo duran esta sesión.'}</span>} />

    {catalogLimited && <p className="vote-source-note">{catalogState === 'loading' ? 'Cargando las fichas. Ya puedes gestionar tus preferencias.' : 'Puedes gestionar lo que guardaste aunque falten fichas o datos.'}</p>}

    {!hasSaved && <section className="personal-section personal-panel personal-welcome" aria-labelledby="personal-empty-heading">
      <h2 id="personal-empty-heading">Aún no tienes nada guardado</h2>
      <p>Guarda una votación o sigue una iniciativa o un tema para encontrarlo aquí.</p>
      <div className="personal-action-row">
        <a className="button personal-primary" href={paths.parliament}>Explorar votaciones</a>
        {topicChooser}
      </div>
    </section>}

    {entries.length > 0 && <section className="personal-section" aria-labelledby="favorite-heading">
      <h2 id="favorite-heading">Votaciones favoritas ({entries.length})</h2>
      <ul className="personal-saved-grid">{entries.map(({item,vote}) => {
        const title = vote ? citizenVoteTitle(vote) : item.title;
        return <li key={item.id} className="personal-saved-vote personal-panel">
          {vote ? <>
            <div className="personal-vote-meta"><span>{voteTopics[vote.topics[0]]}</span><time dateTime={vote.date}>{formatDate(vote.date)}</time></div>
            <h3><a href={withParams(votePath(vote.id),{volver:paths.following})}>{title}</a></h3>
          </> : <>
            <h3>{title}</h3>
            <p className="vote-source-note">{outOfScope?.get(item.id)?.state==='excluded'?'Votación fuera del alcance actual.':outOfScope?.has(item.id)?'Votación pendiente de revisión de alcance.':catalogLimited?'Ficha aún no disponible con los datos cargados.':'Ficha no disponible en el catálogo actual.'} El favorito se conserva.</p>
          </>}
          <div className="personal-saved-actions">
            {vote && <VoteOutcome vote={vote} />}
            <button type="button" className="personal-secondary" aria-label={'Quitar favorito: '+title}
              onClick={() => vote ? personal.toggleFavorite(vote,title) : personal.removeFavorite(item.id)}>Quitar</button>
          </div>
        </li>;
      })}</ul>
    </section>}

    {following.length > 0 && <FollowedInitiatives votes={votes} personal={personal} today={today} catalog={catalog} inventory={inventory} catalogLimited={catalogLimited} />}

    {topics.length > 0 && <section className="personal-section" aria-labelledby="topics-heading">
      <div className="personal-section-head">
        <h2 id="topics-heading">Temas que sigo ({topics.length})</h2>
        {topicChooser}
      </div>
      <ul className="personal-list personal-topics">{topics.map(id => <li key={id}>
        <div><a href={withParams(paths.parliament,{topic:id})}>{voteTopics[id]}</a><p className="vote-source-note">{catalogLimited
          ? 'Recuento no confirmado'
          : `${counts.get(id)??0} votaciones · ${recent.get(id)??0} recientes`}</p></div>
        <button type="button" className="personal-secondary" aria-label={'Dejar de seguir '+voteTopics[id]} onClick={() => personal.toggleTopic(id)}>Quitar</button>
      </li>)}</ul>
      <a className="button" href={withParams(paths.news,{followed:'1'})}>Ver novedades de mis temas</a>
      <p className="vote-source-note personal-topic-note">«Recientes» cuenta votaciones celebradas en los últimos siete días.</p>
    </section>}

    {searches.length > 0 && <section className="personal-section" aria-labelledby="search-heading">
      <h2 id="search-heading">Búsquedas guardadas ({searches.length})</h2>
      <ul className="personal-list">{searches.map(item => <li key={item.path}>
        <a href={item.path}>{item.title}</a><button type="button" className="personal-secondary" aria-label={'Quitar búsqueda: '+item.title}
          onClick={() => personal.removeSearch(item.path)}>Quitar</button>
      </li>)}</ul>
    </section>}

    {hasSaved && hasEmptyCategory && <section className="personal-section personal-panel" aria-labelledby="personal-more-heading">
      <h2 id="personal-more-heading">Añade más a Mi espacio</h2>
      <ul className="vote-source-note">
        {!entries.length && <li><strong>Favoritos:</strong> usa el marcador de una votación.</li>}
        {!following.length && <li><strong>Iniciativas:</strong> pulsa «Seguir esta iniciativa» o «Seguir esta votación» en una ficha.</li>}
        {!topics.length && <li><strong>Temas:</strong> elige los que te interesan.</li>}
        {!searches.length && <li><strong>Búsquedas:</strong> aplica filtros en Votaciones y pulsa «Guardar búsqueda».</li>}
      </ul>
      {!topics.length && <div className="personal-action-row">{topicChooser}</div>}
    </section>}

    <fieldset ref={topicPicker} id="personal-topic-picker" className="personal-topic-options personal-panel" hidden={!choosingTopics}>
      <legend>Temas del Congreso</legend>
      {voteTopicEntries.filter(([id]) => id !== 'pendiente').map(([id,label]) => <label key={id}>
        <input type="checkbox" checked={topics.includes(id)} onChange={() => personal.toggleTopic(id)} /><span>{label}</span>
      </label>)}
    </fieldset>

    <details className="personal-section right-disclosure personal-data">
      <summary>Gestionar mis datos</summary>
      <div className="personal-panel personal-data-body">
        <p>Sin cuenta ni sincronización. Lo que guardas se queda en este navegador; se puede perder si borras sus datos.</p>
        <p>Para trasladarlo a otro navegador, descarga una copia. Puede revelar tus intereses: guárdala de forma privada. No se sube a ningún servidor.</p>
        <div className="personal-action-row"><button type="button" className="button" onClick={downloadBackup}>Exportar preferencias</button></div>
        <label className="field personal-import"><span>Importar copia de preferencias</span><input type="file" accept=".json,application/json" onChange={event => {
          const file=event.currentTarget.files?.[0];event.currentTarget.value='';void loadBackup(file);
        }}/></label>
        {backup && <div className="personal-clear"><p>Copia válida: {backup.topics.length} temas, {backup.favorites.length} favoritos, {backup.searches.length} búsquedas y {backup.following.length} seguimientos. Al confirmar, se reemplazarán las preferencias actuales de este navegador.</p>
          <div className="personal-action-row"><button type="button" className="button" onClick={() => {
            personal.restore(backup);setBackup(undefined);setBackupMessage('Preferencias importadas.');
          }}>Confirmar importación</button><button type="button" className="button" onClick={() => setBackup(undefined)}>Cancelar importación</button></div>
        </div>}
        {backupError && <p role="alert">{backupError}</p>}{backupMessage && <p aria-live="polite">{backupMessage}</p>}
        <div className="personal-delete">
          <button type="button" className="button" disabled={!hasSaved} onClick={() => setConfirmClear(true)}>Borrar mis datos guardados</button>
          {confirmClear && <div className="personal-clear"><p>Se eliminarán todos tus seguimientos, temas, favoritos y búsquedas de este navegador.</p>
            <div className="personal-action-row"><button type="button" className="button" onClick={() => {
              personal.clear();setConfirmClear(false);
            }}>Confirmar borrado</button><button type="button" className="button" onClick={() => setConfirmClear(false)}>Cancelar</button></div>
          </div>}
        </div>
      </div>
    </details>

    <section className="personal-section personal-participation" aria-labelledby="personal-participation-heading">
      <h2 id="personal-participation-heading">Participación</h2>
      <a className="button" href={paths.feedback}>Comunicar error o aportar fuente</a>
      <aside className="editorial-pending" aria-label="Estado del buzón editorial"><strong>Buzón editorial · Mejora en proceso</strong><p>El envío privado por correo aún no está disponible. Puedes preparar avisos y utilizar el canal público de GitHub.</p></aside>
    </section>
  </section>;
}
