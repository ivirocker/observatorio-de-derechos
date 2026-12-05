import { useState,type FormEvent } from 'react';
import type { CongressVote } from '../data/congress-votes';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { correctionDraft,correctionMailto,editorialAddress } from '../data/corrections';
import { readableSourceUrl } from '../data/readable-sources';
import { paths,votePath } from '../navigation/routes';

const mailbox=editorialAddress(import.meta.env.VITE_OBSERVATORIO_CORRECTIONS_EMAIL);
export default function VoteFeedbackPage({vote,version}:{vote?:CongressVote;version:string}) {
  const [result,setResult]=useState<{draft:ReturnType<typeof correctionDraft>}|{error:string}|null>(null);
  const [copy,setCopy]=useState('');
  const [publicConsent,setPublicConsent]=useState(false);
  const draft=result&&'draft' in result?result.draft:null;
  const mailto=draft?correctionMailto(mailbox,draft):null;
  function prepare(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const topic=String(data.get('topic')??'');
    const source=String(data.get('evidence')??'').trim();
    try {
      const readable=source?readableSourceUrl(source):undefined;
      if(source&&(!readable||!['boe.es','congreso.es'].includes(new URL(readable).hostname.replace(/^www\./,''))))throw new Error('Indica un enlace a un documento legible del BOE o del Congreso.');
      if(topic==='Aportar fuente oficial'&&!readable)throw new Error('Para aportar una fuente, incluye un documento del BOE o del Congreso.');
      setResult({draft:correctionDraft({version,reference:vote?.id,title:vote?citizenVoteTitle(vote):undefined,topic,issue:String(data.get('issue')??''),evidence:readable??''})});setCopy('');
    }catch(error){setResult({error:error instanceof Error?error.message:'No se pudo preparar el aviso.'});}
  }
  async function copyDraft() {
    if(!draft)return;
    try{await navigator.clipboard.writeText(draft.body);setCopy('Borrador copiado.');}catch{setCopy('Selecciona el texto del borrador y cópialo manualmente.');}
  }
  return <section className="shell content-section page feedback-page">
    <a className="breadcrumb" href={vote?votePath(vote.id):paths.following} aria-label={vote?'Volver a la ficha':'Volver a Mi Observatorio'}>{vote?'Volver a la ficha':'Volver a Mi Observatorio'}</a>
    <h1>Comunicar un error o aportar una fuente</h1>
    <p className="lead">Ayuda a mejorar la precisión del Observatorio con documentación oficial.</p>
    {vote&&<p>Ficha: <a href={votePath(vote.id)}>{citizenVoteTitle(vote)}</a></p>}
    <p>{mailbox?'El aviso se prepara en tu navegador. Puedes revisarlo antes de abrir tu aplicación de correo.':'El buzón editorial no está configurado. Puedes copiar el aviso o abrir un borrador de incidencia pública en GitHub. Ninguna opción envía el aviso automáticamente.'}</p>
    <form className="filters feedback-form" onSubmit={prepare} onChange={()=>{setResult(null);setCopy('');setPublicConsent(false);}}>
      <label className="field"><span>Tipo de aviso</span><select name="topic" autoComplete="off"><option>Posible error de votación</option><option>Contenido jurídico</option><option>Fuente o enlace</option><option>Aportar fuente oficial</option><option>Cobertura o funcionamiento</option></select></label>
      <label className="field"><span>Descripción</span><textarea name="issue" required minLength={10} maxLength={700} rows={5} aria-describedby="feedback-help"/></label>
      <p id="feedback-help" className="vote-source-note">Indica qué dato habría que revisar. No incluyas datos personales ni información sensible.</p>
      <label className="field"><span>Enlace oficial (opcional salvo aportación de fuente)</span><input name="evidence" type="url" maxLength={400} autoComplete="off" spellCheck={false}/></label>
      {result&&'error' in result&&<p role="alert">{result.error}</p>}
      <button type="submit" className="button button-primary">Preparar aviso</button>
    </form>
    {draft&&<section className="document-section feedback-form" aria-labelledby="draft-heading"><h2 id="draft-heading">Borrador del aviso</h2><p role="status">Borrador preparado. El Observatorio todavía no ha recibido el aviso.</p>
      <label className="field"><span>Texto para revisar</span><textarea readOnly value={draft.body} rows={9}/></label>
      <div className="personal-action-row"><button type="button" className="button" onClick={()=>void copyDraft()}>Copiar borrador</button>{mailto&&<a className="button" href={mailto}>Abrir en mi aplicación de correo</a>}</div>
      <div className="personal-public-report"><h3>Canal público de avisos</h3><p>GitHub requiere una cuenta. Si publicas el aviso, su contenido y tu perfil serán públicos. Revisa el borrador y no incluyas información personal. El aviso no se publica hasta que lo confirmes en GitHub.</p><label><input type="checkbox" checked={publicConsent} onChange={event=>setPublicConsent(event.target.checked)}/> Entiendo que el aviso puede ser público.</label><button type="button" className="button" disabled={!publicConsent} onClick={()=>window.open('https://github.com/ivirocker/observatorio-de-derechos/issues/new?'+new URLSearchParams({title:draft.subject,body:draft.body}).toString(),'_blank','noopener,noreferrer')}>Abrir borrador en GitHub</button></div>
      {copy&&<p aria-live="polite">{copy}</p>}
    </section>}
  </section>;
}
