import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from '../data/congress-votes';
import { followedActivity } from '../data/followed-initiative-activity';
import { followKey } from '../data/followed-initiative-model';
import type { PersonalLibrary } from '../data/personal-library';
import { formatDate } from '../design-system/format';
import { paths, votePath, withParams } from '../navigation/routes';

export function FollowedInitiatives({ votes, personal, today, catalog, inventory }: {
  votes: readonly CongressVote[]; personal: PersonalLibrary; today: string;
  catalog?: Catalog; inventory?: ParliamentaryInventory;
}) {
  const { following } = personal.library;
  return <section className="personal-section" aria-labelledby="initiative-follow-heading">
    <h2 id="initiative-follow-heading">Iniciativas y votaciones que sigo ({following.length})</h2>
    {following.length ? <ul className="personal-saved-grid">{following.map(item=>{
      const key=followKey(item);
      const {anchor,events}=followedActivity(item,votes,today,catalog,inventory);
      return <li key={key} className="personal-saved-vote personal-panel">
        <div className="personal-vote-meta">
          <span>{item.kind==='dossier' ? 'Expediente '+item.dossier+' · Legislatura '+item.legislature : 'Votación sin expediente confirmado'}</span>
        </div>
        <h3>{anchor ? <a href={withParams(votePath(anchor.id),{volver:paths.following})}>{item.title}</a>:item.title}</h3>
        {!anchor && <p className="vote-source-note">La ficha original no está disponible en este corte; se conserva el seguimiento.</p>}
        {events.length ? <ul className="personal-follow-events" aria-label="Actividad posterior documentada">{events.map(event=>{
          const boe = event.kind==='legal' ? event.sources[0] : undefined;
          return <li key={event.id}>
            <p className="vote-source-note"><time dateTime={event.date}>{formatDate(event.date)}</time> · {event.kind==='vote' ? 'Votación posterior' : 'Publicación en el BOE'}</p>
            {boe ? <a href={boe}>{event.title}</a> : event.voteId ? <a href={withParams(votePath(event.voteId),{volver:paths.following})}>{event.title}</a>:event.title}
          </li>;
        })}</ul> : <p className="vote-source-note">No consta actividad posterior vinculada en el catálogo.{item.kind==='vote' && ' No se agrupa con otras votaciones sin un expediente confirmado.'}</p>}
        <div className="personal-saved-actions">
          <button type="button" className="personal-secondary" aria-label={'Dejar de seguir: '+item.title} onClick={()=>personal.removeFollow(key)}>Dejar de seguir</button>
        </div>
      </li>;
    })}</ul> : <p className="vote-source-note">Pulsa «Seguir esta iniciativa» o «Seguir esta votación» al abrir una ficha.</p>}
  </section>;
}
