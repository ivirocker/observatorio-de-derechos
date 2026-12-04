import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { PageIntro } from '../components/Interface';
import { correctionDraft, correctionMailto, editorialAddress } from '../data/corrections';
import { detailPath, initiativePath, paths } from '../navigation/routes';
import { useParliamentaryCut } from '../data/parliamentary';

const mailbox = editorialAddress(import.meta.env.VITE_OBSERVATORIO_CORRECTIONS_EMAIL);

export function FeedbackPage({ catalog, id }: { catalog: Catalog; id: string }) {
  const change = catalog.release.changes.find((entry) => entry.id === id);
  const parliament = useParliamentaryCut();
  const initiative = parliament.data?.initiatives.find((entry) => entry.id === id);
  const [result, setResult] = useState<{ draft: ReturnType<typeof correctionDraft> } | { error: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const draft = result && 'draft' in result ? result.draft : null;
  const error = result && 'error' in result ? result.error : null;
  const mailto = draft ? correctionMailto(mailbox, draft) : null;

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      setResult({ draft: correctionDraft({
        version: initiative && parliament.data ? parliament.data.dataVersion : catalog.manifest.dataVersion,
        reference: change?.legalReference ?? initiative?.dossier, title: change?.title ?? initiative?.title,
        topic: String(data.get('topic') ?? ''), issue: String(data.get('issue') ?? ''), evidence: String(data.get('evidence') ?? ''),
      }) });
      setCopyStatus('');
    } catch (failure) {
      setResult({ error: failure instanceof Error ? failure.message : 'No se pudo preparar el borrador.' });
    }
  }

  async function copyDraft() {
    if (!draft) return;
    try { await navigator.clipboard.writeText(draft.body); setCopyStatus('Borrador copiado.'); }
    catch { setCopyStatus('El portapapeles no está disponible. Puedes seleccionar el texto del borrador y copiarlo manualmente.'); }
  }

  return (
    <section className="shell content-section page">
      <PageIntro title="Comunicar un posible error" description="Indica qué dato habría que revisar y, si la tienes, añade la fuente que lo contradice." />
      {change && <p>Ficha <a href={detailPath(change.id)}>{change.title}</a></p>}
      {initiative && <p>Iniciativa <a href={initiativePath(initiative.id)}>{initiative.title}</a></p>}
      <p className="lead">El equipo editorial coteja los avisos con las fuentes. Las correcciones verificadas aparecen en el <a href={paths.sources}>historial público</a>.</p>
      {mailbox ? <p>El aviso se prepara en tu navegador. Puedes revisarlo antes de abrir tu aplicación de correo.</p> :
        <p>El buzón editorial está pendiente de activación. Puedes preparar y copiar el aviso mientras tanto.</p>}
      <form className="filters feedback-form" onSubmit={prepare} onChange={() => { if (result) setResult(null); }}>
        <label className="field"><span>Tipo de aviso</span><select name="topic" autoComplete="off">
          <option>Contenido jurídico</option><option>Votación o actividad parlamentaria</option>
          <option>Fuente o enlace</option><option>Cobertura o funcionamiento</option>
        </select></label>
        <label className="field"><span>Descripción del posible error</span>
          <textarea name="issue" required minLength={10} maxLength={700} rows={5} aria-describedby="feedback-help" />
        </label>
        <p id="feedback-help">Incluye la afirmación que quieres señalar. Evita nombres, documentos de identidad y otros datos personales.</p>
        <label className="field"><span>Enlace a la evidencia (opcional)</span>
          <input name="evidence" type="url" maxLength={400} autoComplete="off" spellCheck={false} />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="button button-primary" type="submit">Preparar aviso</button>
      </form>
      {draft && <section className="document-section feedback-form" aria-labelledby="feedback-draft">
        <h2 id="feedback-draft">Borrador del aviso</h2>
        <p role="status">Borrador preparado. El Observatorio todavía no ha recibido el aviso.</p>
        <label className="field"><span>Texto para revisar</span><textarea readOnly value={draft.body} rows={9} /></label>
        <div className="actions">
          {mailto && <a className="button button-primary" href={mailto}>Abrir en mi aplicación de correo</a>}
          <button type="button" className="button" onClick={() => { void copyDraft(); }}>Copiar borrador</button>
        </div>
        <p aria-live="polite">{copyStatus}</p>
      </section>}
    </section>
  );
}
