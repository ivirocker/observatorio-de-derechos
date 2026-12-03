import { useEffect, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { boeDocumentUrl, parseWeeklyBatch, parseWeeklyIndex, parseWeeklyStatus, weeklyIndexPath, weeklyPath,
  weeklyRecheckPath, weeklyStatusPath } from '../../shared/model/weekly.ts';
import type { WeeklyBatch, WeeklyStatus } from '../../shared/model/weekly.ts';
import { formatDate } from '../design-system/format';
import { paths, replaceParams } from '../navigation/routes';
import { EditorialHistory } from './EditorialHistory';
import { EmptyState, PageIntro } from './Interface';

type News = { status: 'loading' } | { status: 'failed' } | {
  status: 'ready'; batch: WeeklyBatch | null; latest: WeeklyBatch | null; weeks: string[];
  operations: WeeklyStatus | null; recheck: WeeklyBatch | null; statusFailed: boolean;
};
const instantDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' });

async function loadNews(signal: AbortSignal, selected: string): Promise<News> {
  async function read(path: string) {
    const response = await fetch(import.meta.env.BASE_URL + 'data/' + path, { signal });
    if (!response.ok) throw new Error('Actualización no disponible.');
    return response.json();
  }
  const index = parseWeeklyIndex(await read(weeklyIndexPath), 'índice semanal');
  const latestDay = index.batches.at(-1);
  const end = selected ? index.batches.find((week) => week === selected) : latestDay;
  const readBatch = async (day: string | undefined) => day ? parseWeeklyBatch(await read(weeklyPath(day)), day) : null;
  const [latest, historical, operations] = await Promise.all([
    readBatch(latestDay), end === latestDay ? null : readBatch(end),
    index.status ? read(weeklyStatusPath).then((value) => parseWeeklyStatus(value, index.batches)).catch(() => null) : null,
  ]);
  const batch = end === latestDay ? latest : historical;
  const snapshot = operations?.rechecks.find(({ end }) => end === batch?.to);
  const recheck = batch && snapshot?.snapshotAt ? await read(weeklyRecheckPath(batch.to)).then((value) => {
    const restored = parseWeeklyBatch(value, batch.to, batch.from);
    return restored.capturedAt === snapshot.snapshotAt ? restored : null;
  }).catch(() => null) : null;
  return { status: 'ready', batch, latest, operations, recheck, weeks: [...index.batches].reverse(),
    statusFailed: (Boolean(index.status) && !operations) || (Boolean(snapshot?.snapshotAt) && !recheck) };
}

function useNews(selected: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ selected: string; attempt: number; news: News } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const accept = (news: News) => {
      if (!controller.signal.aborted) setResult({ selected, attempt, news });
    };
    void loadNews(controller.signal, selected).then(
      accept,
      () => accept({ status: 'failed' }),
    );
    return () => controller.abort();
  }, [selected, attempt]);
  const news: News = result?.selected === selected && result.attempt === attempt ? result.news : { status: 'loading' };
  const weeks = result?.news.status === 'ready' ? result.news.weeks : [];
  return { news, weeks, retry: () => setAttempt((previous) => previous + 1) };
}

export function WeeklyNews() {
  const { news, retry } = useNews('');
  return (
    <section className="shell news-preview" aria-labelledby="weekly-heading">
      <div className="section-heading">
        <h2 id="weekly-heading">Novedades</h2>
        <a className="text-link" href={paths.news}>Abrir el tablón semanal</a>
      </div>
      <NewsState news={news} retry={retry} />
    </section>
  );
}

export function NewsPage({ catalog, selected }: { catalog: Catalog; selected: string }) {
  const { news, retry, weeks } = useNews(selected);
  const batch = news.status === 'ready' ? news.batch : null;
  return (
    <section className="shell page content-section">
      <PageIntro title="Novedades semanales" description="Consultas a las fuentes oficiales y cambios editoriales documentados." />
      {weeks.length > 0 && (
        <label className="field view-picker">
          <span>Semana de consulta</span>
          <select name="week" autoComplete="off" value={selected} onChange={(event) => replaceParams({ week: event.target.value })}>
            <option value="">Última disponible</option>
            {selected && !weeks.includes(selected) && <option value={selected}>Semana no disponible</option>}
            {weeks.map((week) => <option key={week} value={week}>Hasta el {formatDate(week)}</option>)}
          </select>
        </label>
      )}
      <section className="data-panel" aria-labelledby="weekly-source-heading">
        <h2 id="weekly-source-heading">Consulta de fuentes</h2>
        <NewsState news={news} retry={retry} selected={selected} expanded />
        {!batch && <p>Último corte editorial revisado el <time dateTime={catalog.manifest.reviewedOn}>{formatDate(catalog.manifest.reviewedOn)}</time>.</p>}
      </section>
      <section className="document-section" aria-labelledby="weekly-editorial-heading">
        <h2 id="weekly-editorial-heading">{batch ? 'Cambios editoriales del intervalo' : 'Último corte editorial'}</h2>
        <EditorialHistory catalog={catalog} from={batch?.from} to={batch?.to} includeArchive={Boolean(batch)} />
        <a href={paths.sources}>Consultar el historial y la cobertura</a>
      </section>
    </section>
  );
}

function NewsState({ news, retry, selected, expanded }: { news: News; retry: () => void; selected?: string; expanded?: boolean }) {
  if (news.status === 'loading') return <p role="status">Cargando las novedades…</p>;
  if (news.status === 'failed') return <EmptyState>
    <p role="status">En este momento no se pueden consultar las novedades.</p>
    <button className="button" type="button" onClick={retry}>Reintentar novedades</button>
  </EmptyState>;
  return <>
    {news.latest && <Freshness batch={news.latest} />}
    {news.statusFailed && <p role="status">El registro de reintentos no está disponible. Se conserva la última consulta guardada.</p>}
    {news.batch ? <BatchNews batch={news.batch} expanded={expanded} /> : <p>
      {selected ? 'La semana solicitada no está disponible.' : 'La primera actualización semanal está pendiente.'}
    </p>}
    {expanded && news.batch && <OperationDetails news={news} end={news.batch.to} />}
  </>;
}

function Freshness({ batch }: { batch: WeeklyBatch }) {
  const acquiredAt = batch.capturedAt ?? batch.days.map(({ source }) => source.consultedAt).sort().at(-1);
  const outdated = Date.now() - Date.parse(batch.to + 'T23:59:59Z') > 10 * 86_400_000;
  return <>
    {acquiredAt && <p>Última actualización semanal válida del BOE <time dateTime={acquiredAt}>{instantDate.format(new Date(acquiredAt))}</time>.</p>}
    {outdated && <p role="status">Los datos semanales del BOE están desactualizados. Se conserva el último intervalo comprobado.</p>}
  </>;
}

function OperationDetails({ news, end }: { news: Extract<News, { status: 'ready' }>; end: string }) {
  const { operations, recheck } = news;
  const attempt = operations?.rechecks.find((row) => row.end === end);
  if (!operations) return null;
  const drafts = operations.ai.filter(({ status }) => status === 'pending-editorial-review').length;
  const pendingAi = operations.ai.length - drafts;
  const draftLabel = drafts === 1 ? 'borrador pendiente' : 'borradores pendientes';
  const taskLabel = pendingAi === 1 ? 'tarea pendiente' : 'tareas pendientes';
  return <section aria-label="Seguimiento de la actualización">
    {attempt && <p>Último reintento del intervalo <time dateTime={attempt.attemptedAt}>{instantDate.format(new Date(attempt.attemptedAt))}</time>.
      {' '}{attempt.result === 'checked' ? 'Muestra recuperada.' : 'Quedan consultas pendientes.'}</p>}
    {recheck && <p>{recheck.comparisons.length} comparaciones en el último reintento. <a href={import.meta.env.BASE_URL + 'data/' + weeklyRecheckPath(end)}>Ver evidencia del reintento</a>.</p>}
    {operations.ai.length > 0 && <p>Seguimiento acumulado de IA · {drafts} {draftLabel} de revisión editorial y {pendingAi} {taskLabel} de análisis o comprobación de material.</p>}
  </section>;
}

function BatchNews({ batch, expanded }: { batch: WeeklyBatch; expanded?: boolean }) {
  const { from, to, days, comparisons, sampled, congress, senate, pendingBoe } = batch;
  const editions = days.filter(({ outcome }) => outcome === 'edition').length;
  const candidates = days.reduce((total, row) => total + row.candidates.length, 0);
  return (
    <>
      <p>BOE del <time dateTime={from}>{formatDate(from)}</time> al <time dateTime={to}>{formatDate(to)}</time>.</p>
      <p>{editions} sumarios consultados, {candidates} disposiciones candidatas y {comparisons.length} comparaciones de redacción.</p>
      <p>Los posibles efectos sobre derechos y los vínculos parlamentarios quedan pendientes de revisión jurídica.</p>
      {expanded && Boolean(pendingBoe?.length) && <ul aria-label="Consultas pendientes del BOE">{pendingBoe?.map(({ id, reason }) => (
        <li key={id}><a href={boeDocumentUrl(id)}>{id}</a> · {reason === 'original' ? 'Original pendiente de consulta' : 'Comparación de redacciones pendiente'}.</li>
      ))}</ul>}
      {sampled.length > 0 && (
        <ul aria-label="Publicaciones originales consultadas">
          {sampled.map(({ id }) => <li key={id}><a href={boeDocumentUrl(id)}>{id}</a></li>)}
        </ul>
      )}
      {expanded && <details>
        <summary>Ver candidatos y fuentes por día</summary>
        <ul className="evidence-list">{days.map((day) => <li key={day.day}>
          <strong><time dateTime={day.day}>{formatDate(day.day)}</time></strong>
          <p>{day.outcome === 'edition' ? 'Edición consultada' : 'Día sin edición acreditado'} · {day.candidates.length} candidatos.</p>
          <a href={day.source.url}>Ver fuente de la fecha</a>
          {day.candidates.length > 0 && <ul className="linked-records">{day.candidates.map((id) =>
            <li key={id}><a href={boeDocumentUrl(id)}>{id}</a></li>)}</ul>}
        </li>)}</ul>
      </details>}
      <ul aria-label="Muestra parlamentaria">
        <li>Congreso, {congress.status === 'pending' ? 'consulta pendiente o parcial' : 'muestra consultada'} ({congress.votes.length} votaciones con recuento en el periodo).</li>
        <li>Senado, {senate.status === 'pending' ? 'consulta pendiente o parcial' : 'muestra consultada'} ({senate.sources.length} expedientes consultados).</li>
      </ul>
      <a href={import.meta.env.BASE_URL + 'data/' + weeklyPath(to)}>Ver registro y fuentes de la actualización</a>
    </>
  );
}
