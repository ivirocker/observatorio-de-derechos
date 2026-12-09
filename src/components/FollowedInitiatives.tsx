import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from '../data/congress-votes';
import { rankedFollowedActivities } from '../data/followed-initiative-activity';
import { followKey } from '../data/followed-initiative-model';
import type { PersonalLibrary } from '../data/personal-library';
import { formatDate } from '../design-system/format';
import { paths, votePath, withParams } from '../navigation/routes';

export function FollowedInitiatives({ votes, personal, today, catalog, inventory, catalogLimited }: {
  votes: readonly CongressVote[]; personal: PersonalLibrary; today: string;
  catalogLimited: boolean; catalog?: Catalog; inventory?: ParliamentaryInventory;
}) {
  const { following } = personal.library;
  if(!following.length)return null;
  const ranked=rankedFollowedActivities(following,votes,today,catalog,inventory);
  return <section className="personal-section" aria-labelledby="initiative-follow-heading">
    <h2 id="initiative-follow-heading">Iniciativas y votaciones que sigo ({following.length})</h2>
    <p className="vote-source-note">Primero se muestran los seguimientos con actividad posterior documentada, del acontecimiento más reciente al más antiguo.</p>
    <ul className="personal-saved-grid">{ranked.map(({item,anchor,events})=>{
      const key=followKey(item);
      return <li key={key} className="personal-saved-vote personal-panel">
        <div className="personal-vote-meta">
          <span>{item.kind==='dossier' ? 'Expediente '+item.dossier+' · Legislatura '+item.legislature : 'Votación sin expediente confirmado'}</span>
        </div>
        <h3>{anchor ? <a href={withParams(votePath(anchor.id),{volver:paths.following})}>{item.title}</a>:item.title}</h3>
        {!anchor && <p className="vote-source-note">{catalogLimited ? 'Aún no se ha podido cargar la ficha original; se conserva el seguimiento.' : 'La ficha original no está disponible en este corte; se conserva el seguimiento.'}</p>}
        {events.length ? <ul className="personal-follow-events" aria-label="Actividad posterior documentada">{events.map((event,index)=>{
          const boe = event.kind==='legal' ? event.sources[0] : undefined;
          return <li key={event.id}>
            <p className="vote-source-note">{index===0 && <><strong>Última actividad documentada:</strong>{' '}</>}{event.kind==='vote' ? 'Votación posterior' : 'Publicación en el BOE'} · <time dateTime={event.date}>{formatDate(event.date)}</time></p>
            {boe ? <a href={boe}>{event.title}</a> : event.voteId ? <a href={withParams(votePath(event.voteId),{volver:paths.following})}>{event.title}</a>:event.title}
          </li>;
        })}</ul> : <p className="vote-source-note">{catalogLimited ? 'No se puede confirmar si hay actividad posterior.' : 'No consta actividad posterior vinculada en el catálogo.'}{item.kind==='vote' && ' No se agrupa con otras votaciones sin un expediente confirmado.'}</p>}
        <div className="personal-saved-actions">
          <button type="button" className="personal-secondary" aria-label={'Dejar de seguir: '+item.title} onClick={()=>personal.removeFollow(key)}>Dejar de seguir</button>
        </div>
      </li>;
    })}</ul>
  </section>;
}
