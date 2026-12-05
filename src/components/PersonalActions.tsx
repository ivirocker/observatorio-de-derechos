import { useState,useRef } from 'react';
import type { CongressVote } from '../data/congress-votes';
import { isFavorite,type PersonalLibrary } from '../data/personal-library';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { paths,votePath,withParams } from '../navigation/routes';

export function FavoriteButton({vote,personal,compact=false}:{vote:CongressVote;personal:PersonalLibrary;compact?:boolean}) {
  const saved=isFavorite(personal.library,vote);
  const full=!saved&&personal.library.favorites.length>=200;
  return <button type="button" className={'button favorite-button'+(compact?' favorite-compact':'')} aria-pressed={saved}
    aria-label={(saved?'Quitar de favoritos: ':'Guardar en favoritos: ')+citizenVoteTitle(vote)} disabled={full}
    onClick={()=>personal.toggleFavorite(vote,citizenVoteTitle(vote))} title={full?'Límite de 200 favoritos':undefined}>
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M6 4h12v17l-6-4-6 4z"/></svg>
    {!compact&&<span>{saved?'Guardada en favoritos':'Guardar en favoritos'}</span>}
  </button>;
}
export function VoteActions({vote,personal}:{vote:CongressVote;personal:PersonalLibrary}) {
  const [feedback,setFeedback]=useState('');
  const [manual,setManual]=useState(false);
  const field=useRef<HTMLInputElement>(null);
  const address=new URL(votePath(vote.id),window.location.origin+window.location.pathname).href;
  async function copy() {
    try{await navigator.clipboard.writeText(address);setFeedback('Enlace copiado.');setManual(false);}
    catch{setManual(true);setFeedback('No se pudo copiar automáticamente. Selecciona y copia el enlace.');}
  }
  return <div className="vote-personal-actions">
    <div className="personal-action-row">
      <FavoriteButton vote={vote} personal={personal}/>
      <button type="button" className="button" onClick={()=>void copy()}>Copiar enlace</button>
      <button type="button" className="button" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(citizenVoteTitle(vote)+'\n'+address),'_blank','noopener,noreferrer')}>Compartir por WhatsApp</button>
      <a className="button" href={withParams(paths.feedback,{vote:vote.id})}>Comunicar error o aportar fuente</a>
    </div>
    {!personal.persistent&&<p className="vote-source-note">El almacenamiento está restringido. Los favoritos solo se conservan durante esta sesión.</p>}
    {manual&&<label className="field"><span>Enlace a la votación</span><input ref={field} readOnly value={address} onFocus={event=>event.currentTarget.select()}/></label>}
    {feedback&&<p aria-live="polite" className="vote-source-note">{feedback}</p>}
  </div>;
}
