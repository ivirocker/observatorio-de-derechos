import { useEffect, useState } from 'react';
import { boeDocumentUrl, parseWeeklyBatch, parseWeeklyIndex, weeklyIndexPath, weeklyPath } from '../../shared/model/weekly.ts';
import type { WeeklyBatch } from '../../shared/model/weekly.ts';
import { formatDate } from '../design-system/format';

type News = { status: 'loading' | 'empty' | 'failed' } | { status: 'ready'; batch: WeeklyBatch };

async function loadNews(signal: AbortSignal): Promise<News> {
  async function read(path: string) {
    const response = await fetch(import.meta.env.BASE_URL + 'data/' + path, { signal });
    if (!response.ok) throw new Error('Actualización no disponible.');
    return response.json();
  }
  const index = parseWeeklyIndex(await read(weeklyIndexPath), 'índice semanal');
  const end = index.batches.at(-1);
  return end ? { status: 'ready', batch: parseWeeklyBatch(await read(weeklyPath(end)), end) } : { status: 'empty' };
}

export function WeeklyNews() {
  const [news, setNews] = useState<News>({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    void loadNews(controller.signal).then(
      (result) => { if (!controller.signal.aborted) setNews(result); },
      () => { if (!controller.signal.aborted) setNews({ status: 'failed' }); },
    );
    return () => controller.abort();
  }, []);

  return (
    <section className="shell content-section" aria-labelledby="weekly-heading">
      <div className="prose">
        <h2 id="weekly-heading">Novedades</h2>
        {news.status === 'loading' && <p role="status">Cargando las novedades…</p>}
        {news.status === 'empty' && <p>La primera actualización semanal está pendiente.</p>}
        {news.status === 'failed' && <p role="status">En este momento no se pueden consultar las novedades.</p>}
        {news.status === 'ready' && <BatchNews batch={news.batch} />}
      </div>
    </section>
  );
}

function BatchNews({ batch }: { batch: WeeklyBatch }) {
  const { from, to, days, comparisons, sampled, congress, senate } = batch;
  const outdated = Date.now() - Date.parse(to + 'T23:59:59Z') > 10 * 86_400_000;
  const editions = days.filter(({ outcome }) => outcome === 'edition').length;
  const candidates = days.reduce((total, row) => total + row.candidates.length, 0);
  return (
    <>
      <p>BOE del <time dateTime={from}>{formatDate(from)}</time> al <time dateTime={to}>{formatDate(to)}</time>.</p>
      {outdated && <p>La actualización semanal está retrasada.</p>}
      <p>{editions} sumarios consultados, {candidates} disposiciones candidatas y {comparisons.length} comparaciones de redacción.</p>
      <p>Los posibles efectos sobre derechos y los vínculos parlamentarios quedan pendientes de revisión jurídica.</p>
      {sampled.length > 0 && (
        <ul aria-label="Publicaciones originales consultadas">
          {sampled.map(({ id }) => <li key={id}><a href={boeDocumentUrl(id)}>{id}</a></li>)}
        </ul>
      )}
      <ul aria-label="Muestra parlamentaria">
        <li>Congreso, {congress.status === 'pending' ? 'consulta pendiente o parcial' : 'muestra consultada'} ({congress.votes.length} votaciones con recuento en el periodo).</li>
        <li>Senado, {senate.status === 'pending' ? 'consulta pendiente o parcial' : 'muestra consultada'} ({senate.sources.length} expedientes consultados).</li>
      </ul>
      <a href={import.meta.env.BASE_URL + 'data/' + weeklyPath(to)}>Ver registro y fuentes de la actualización</a>
    </>
  );
}
