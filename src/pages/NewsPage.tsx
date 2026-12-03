import type { Catalog } from '../../shared/model/catalog.ts';
import { EditorialHistory } from '../components/EditorialHistory';
import { PageIntro } from '../components/Interface';
import { NewsState, useNews } from '../components/WeeklyNews';
import { formatDate } from '../design-system/format';
import { paths, replaceParams } from '../navigation/routes';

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
