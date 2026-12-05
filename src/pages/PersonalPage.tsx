import { useState } from 'react';
import type { CongressVote } from '../data/congress-votes';
import { voteKeys,type PersonalLibrary } from '../data/personal-library';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { formatDate } from '../design-system/format';
import { paths,votePath,withParams } from '../navigation/routes';
import { EmptyState } from '../components/Interface';

export default function PersonalPage({votes,personal}:{votes:readonly CongressVote[];personal:PersonalLibrary}) {
  const [confirmClear,setConfirmClear]=useState(false);
  const {favorites,searches}=personal.library;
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
    <h1>Mi Observatorio</h1><p className="lead">Tus favoritos y búsquedas guardadas.</p>
    <p className="vote-source-note">Sin cuenta ni sincronización entre dispositivos. Los datos se guardan en este navegador; pueden desaparecer si borras sus datos.</p>
    {!personal.persistent&&<p className="vote-source-note">Almacenamiento restringido: las selecciones solo duran esta sesión.</p>}
    <section className="personal-section" aria-labelledby="favorite-heading"><h2 id="favorite-heading">Votaciones favoritas ({entries.length})</h2>
      {entries.length?<ul className="personal-list">{entries.map(({item,vote})=><li key={item.id}><div>
        {vote?<><a href={withParams(votePath(vote.id),{volver:paths.following})}>{citizenVoteTitle(vote)}</a><p className="vote-source-note">{formatDate(vote.date)}</p></>:<><strong>{item.title}</strong><p className="vote-source-note">Ficha no disponible en el catálogo actual. El favorito se conserva.</p></>}
        </div><button type="button" className="button" aria-label={'Quitar favorito: '+(vote?citizenVoteTitle(vote):item.title)} onClick={()=>vote?personal.toggleFavorite(vote,citizenVoteTitle(vote)):personal.removeFavorite(item.id)}>Quitar</button></li>)}</ul>:<EmptyState>Aún no has guardado ninguna votación. Utiliza el marcador en una tarjeta o ficha.</EmptyState>}
    </section>
    <section className="personal-section" aria-labelledby="search-heading"><h2 id="search-heading">Búsquedas guardadas ({searches.length})</h2>
      {searches.length?<ul className="personal-list">{searches.map(item=><li key={item.path}><a href={item.path}>{item.title}</a><button type="button" className="button" aria-label={'Quitar búsqueda: '+item.title} onClick={()=>personal.removeSearch(item.path)}>Quitar</button></li>)}</ul>:<EmptyState>Aplica filtros en el listado y pulsa «Guardar búsqueda». Recuperarás los filtros, no una copia fija de los resultados.</EmptyState>}
    </section>
    <section className="personal-section"><h2>Privacidad y participación</h2><p>No se envían tus favoritos ni búsquedas al Observatorio. Compartir o enviar un aviso requiere tu intervención.</p>
      <div className="personal-action-row"><a className="button" href={paths.feedback}>Comunicar error o aportar fuente</a><button type="button" className="button" disabled={!favorites.length&&!searches.length} onClick={()=>setConfirmClear(true)}>Borrar mis datos guardados</button></div>
      {confirmClear&&<div className="personal-clear"><p>Se eliminarán todos tus favoritos y búsquedas de este navegador.</p><div className="personal-action-row"><button type="button" className="button" onClick={()=>{personal.clear();setConfirmClear(false);}}>Confirmar borrado</button><button type="button" className="button" onClick={()=>setConfirmClear(false)}>Cancelar</button></div></div>}
    </section>
  </section>;
}
