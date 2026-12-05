import { PublicSourceLink } from '../components/EvidenceLink';
import { useEffect, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { parseRadar, radarPath, type Radar } from '../../shared/model/radar.ts';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { InitiativeCard } from '../components/ParliamentaryRecord';
import { useParliamentaryCut } from '../data/parliamentary';
import { readPublicSupplement } from '../data/public-supplement';
import { byPublication } from '../data/views';
import { formatDate } from '../design-system/format';
import { detailPath, paths, replaceParams } from '../navigation/routes';

const kinds = ['Propuestas', 'Normas vigentes en la revisión', 'Otras normas publicadas'] as const;
type RadarState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; radar: Radar };

export function RadarPage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const [state, setState] = useState<RadarState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const parliament = useParliamentaryCut();
  const pending = parliament.data?.initiatives.filter(({ outcome }) => outcome === 'pending') ?? [];
  const selection = params.get('type') ?? '';
  const proposals = selection === '' || selection === kinds[0];
  const published = selection !== kinds[0];
  const changes = catalog.release.changes.filter(({ legalStatus }) => selection === '' ||
    (selection === kinds[1] && legalStatus === 'in-force') ||
    (selection === kinds[2] && legalStatus !== 'in-force')).sort(byPublication);

  useEffect(() => {
    const controller = new AbortController();
    void readPublicSupplement(radarPath, controller.signal).then(parseRadar).then(
      (radar) => { if (!controller.signal.aborted) setState({ status: 'ready', radar }); },
      () => { if (!controller.signal.aborted) setState({ status: 'error' }); },
    );
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="shell content-section page">
      <PageIntro title="Radar parlamentario" description="Consulta expedientes legislativos y distingue su tramitación de la vigencia acreditada de las normas publicadas.">
        <a className="text-link" href={paths.parliament}>Consultar votaciones verificadas</a>
      </PageIntro>
      <div className="filters filters-inline">
        <FilterSelect name="type" label="Estado documental" empty="Todos" value={selection} options={kinds}
          onChange={(value) => replaceParams({ type: value })} />
      </div>
      {proposals && <section className="document-section" aria-labelledby="radar-proposals">
        <h2 id="radar-proposals">Propuestas legislativas</h2>
        {pending.map((row) => <InitiativeCard key={row.id} row={row} />)}
        <p>La muestra incluye expedientes históricos. Cada fase corresponde al último acto de tramitación cotejado.</p>
        {state.status === 'loading' && <p role="status">Cargando expedientes…</p>}
        {state.status === 'error' && <EmptyState>
          <p role="alert">No se pudo consultar la muestra de propuestas.</p>
          <button type="button" className="button" onClick={() => { setState({ status: 'loading' }); setAttempt((value) => value + 1); }}>
            Reintentar propuestas
          </button>
        </EmptyState>}
        {state.status === 'ready' && <>
          <p>Revisión de la muestra <time dateTime={state.radar.reviewedOn}>{formatDate(state.radar.reviewedOn)}</time>.</p>
          {state.radar.proposals.length ? <ul className="evidence-list">{state.radar.proposals.map((row) => (
            <li key={row.legislature + '/' + row.dossier}>
              <span className="status-chip">{row.dissolution ? 'Propuesta caducada' : 'Propuesta'}</span>
              <h3>{row.title}</h3>
              <p>{row.phase} <time dateTime={row.phaseOn}>{formatDate(row.phaseOn)}</time>.</p>
              <PublicSourceLink url={row.url}>Expediente {row.dossier} del Congreso</PublicSourceLink>
              {row.phaseUrl && <PublicSourceLink url={row.phaseUrl}>Consultar el trámite documentado</PublicSourceLink>}
              {row.dissolution && <>
                <p>Caducidad por disolución del Congreso el <time dateTime={row.dissolution.date}>{formatDate(row.dissolution.date)}</time>, conforme a su Reglamento.</p>
                <PublicSourceLink url={row.dissolution.decreeUrl}>Decreto de disolución</PublicSourceLink>
                <PublicSourceLink url={row.dissolution.ruleUrl}>Reglamento del Congreso, artículo 207</PublicSourceLink>
              </>}
            </li>
          ))}</ul> : <EmptyState>No hay propuestas verificadas en la muestra.</EmptyState>}
        </>}
      </section>}
      {published && <section className="document-section" aria-labelledby="radar-published">
        <h2 id="radar-published">Normas publicadas</h2>
        {changes.length ? <ul className="evidence-list">{changes.map((change) => (
          <li key={change.id}>
            <span className="status-chip">{change.validity}</span>
            <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
            <p>{change.legalReference} · Revisión <time dateTime={change.reviewedOn}>{formatDate(change.reviewedOn)}</time>.</p>
          </li>
        ))}</ul> : <EmptyState>No hay fichas con ese estado documental.</EmptyState>}
      </section>}
    </section>
  );
}
