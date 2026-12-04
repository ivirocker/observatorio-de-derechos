import type { Catalog } from '../../shared/model/catalog.ts';
import { DataBars } from '../components/DataBars';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { frequencies, publicationYears, uniqueVotes } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { impactLabel } from '../design-system/impact-label';
import { paths, replaceParams, withParams } from '../navigation/routes';
import { useParliamentaryCut, initiativeDate, effectLabel } from '../data/parliamentary';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';

export function DashboardPage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const { manifest, release } = catalog;
  const years = publicationYears(release.changes, manifest.scopeStart, manifest.reviewedOn);
  const year = params.get('year') ?? '';
  const parliament = useParliamentaryCut();
  const initiatives = parliament.data?.initiatives.filter((row) => !year || initiativeDate(row)?.startsWith(year + '-')) ?? [];
  const votes = parliament.data?.votes.filter(({ heldOn }) => !year || heldOn.startsWith(year + '-')) ?? [];
  const initiativeImpact = [...frequencies(initiatives, (row) => effectLabel[classifyInitiative(row).materialEffect])];
  const changes = year ? release.changes.filter(({ publishedOn }) => publishedOn.startsWith(year + '-')) : release.changes;
  const groups = [...frequencies(changes, (entry) => entry.category)].map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
  const impact = [...frequencies(changes, impactLabel)].map(([label, count]) => ({ label, count }));
  return (
    <section className="shell content-section page">
      <PageIntro title="Panorama de los derechos" description="Fichas verificadas en el corte, según el año de publicación de la norma.">
        <a className="text-link" href={paths.sources}>Consultar cobertura y versión</a>
      </PageIntro>
      <dl className="home-metrics dashboard-metrics">
        <div><dt>Fichas {year ? 'del año ' + year : 'documentadas'}</dt><dd>{formatNumber(changes.length)}</dd></div>
        <div><dt>Temas representados</dt><dd>{formatNumber(groups.length)}</dd></div>
        <div><dt>Votaciones vinculadas</dt><dd>{formatNumber(uniqueVotes(changes).length)}</dd></div>
        <div><dt>Revisión del corte</dt><dd><time dateTime={manifest.reviewedOn}>{shortDate(manifest.reviewedOn)}</time></dd></div>
      </dl>
      {parliament.data && <section className="document-section">
        <h2>Inventario parlamentario verificado</h2>
        <dl className="record-metadata">
          <div><dt>Iniciativas</dt><dd>{formatNumber(initiatives.length)}</dd></div>
          <div><dt>Votaciones independientes</dt><dd>{formatNumber(votes.length)}</dd></div>
          <div><dt>Iniciativas rechazadas</dt><dd>{formatNumber(initiatives.filter(({ outcome }) => outcome === 'rejected').length)}</dd></div>
          <div><dt>Decretos o normas derogadas</dt><dd>{formatNumber(initiatives.filter(({ legalStatus }) => legalStatus === 'repealed').length)}</dd></div>
        </dl>
        {initiativeImpact.length > 0 && <ul className="metrics-by-label" aria-label="Iniciativas por efecto jurídico">
          {initiativeImpact.map(([label, count]) => <li key={label}><span>{label}</span><strong>{formatNumber(count)}</strong></li>)}
        </ul>}
      </section>}
      <div className="dashboard-layout">
        <section className="data-panel" aria-labelledby="annual-chart">
          <h2 id="annual-chart">Fichas por año</h2>
          <p>Del {manifest.scopeStart.slice(0, 4)} al {manifest.reviewedOn.slice(0, 4)}. Cuenta cada ficha una vez.</p>
          <DataBars rows={years} axisLabel="Año de publicación" href={(value) => withParams(paths.catalog, { year: value })} />
        </section>
        <section className="data-panel data-panel-side" aria-labelledby="theme-filter-heading">
          <div className="section-heading">
            <h2 id="theme-filter-heading">Temas e impacto</h2>
            <FilterSelect name="year" label="Año de publicación" empty="Todo el periodo" value={year}
              options={years.map((entry) => entry.label).reverse()} onChange={(value) => replaceParams({ year: value })} />
          </div>
          {groups.length ? <>
            <DataBars rows={groups} axisLabel="Tema" href={(category) => withParams(paths.catalog, { year, category })} />
            <ul className="metrics-by-label" aria-label="Fichas por impacto jurídico">
              {impact.map(({ label, count }) => <li key={label}>
                <a href={withParams(paths.catalog, { year, impact: label })}>{label}</a><strong>{formatNumber(count)}</strong>
              </li>)}
            </ul>
          </> : <EmptyState>El corte no contiene fichas para ese año.</EmptyState>}
        </section>
      </div>
    </section>
  );
}
