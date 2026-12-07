import { siteName } from '../../config/site-identity';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
import type { CongressVote } from '../data/congress-votes';
import { UpdateDetails, type UpdateInfo } from '../components/UpdateDetails';
import DocumentaryCoverage from '../components/DocumentaryCoverage';
import { AcquisitionStatus } from '../components/NewsSourceStatus';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { paths } from '../navigation/routes';

type Section = 'about' | 'methodology' | 'sources';
export default function AboutPage({ section, updateInfo, votes, scopeCounts, register }: { section: Section; updateInfo: UpdateInfo; votes: readonly CongressVote[]; scopeCounts?: ScopeCounts; register?: readonly CongressRegisterVote[] }) {
  const title = section === 'about' ? 'Acerca del Observatorio' : section === 'methodology' ? 'Metodología y criterios' : 'Fuentes y fiabilidad';
  return <section className="shell page content-section project-info">
    <header className="project-info-header"><p>{siteName}</p><h1>{title}</h1></header>
    <nav className="project-info-tabs" aria-label="Información del proyecto">
      <a href={paths.about} aria-current={section === 'about' ? 'page' : undefined}>Origen del proyecto</a>
      <a href={paths.methodology} aria-current={section === 'methodology' ? 'page' : undefined}>Metodología</a>
      <a href={paths.sources} aria-current={section === 'sources' ? 'page' : undefined}>Fuentes</a>
    </nav>
    {section === 'about' && <article className="project-origin prose">
      <h2>El origen del {siteName}</h2>
      <p className="project-origin-lead">El {siteName} nace de una inquietud personal ante el exceso de ruido, confrontación y desinformación que rodea a la política.</p>
      <p>Entre declaraciones, promesas electorales, titulares y debates, resulta cada vez más difícil conocer qué aportan realmente los partidos políticos a la sociedad, qué derechos contribuyen a ampliar y qué propuestas respaldan o rechazan.</p>
      <p>De esa inquietud surgió la idea de crear una herramienta que permitiera consultar los hechos directamente, recurriendo a fuentes oficiales y alejándose, en la medida de lo posible, de las interpretaciones partidistas.</p>
      <p>El objetivo es acercar las decisiones del Congreso de los Diputados a la ciudadanía, explicar sus consecuencias y facilitar el acceso a información que, aunque pública, no siempre resulta fácil de encontrar ni de comprender.</p>
      <p>Este proyecto no pretende orientar el voto de nadie, sino proporcionar herramientas para que cada persona pueda formarse su propia opinión con mayor conocimiento y autonomía.</p>
      <p>Porque considero que una sociedad mejor informada tiene una mayor capacidad para defender sus derechos y tomar sus propias decisiones.</p>
      <p className="project-motto">Menos ruido. Más información. Más criterio propio.</p>
      <div className="project-author"><strong>Iván López Matesanz</strong><span>Creador e impulsor del {siteName}.</span><small>Iniciativa ciudadana independiente y gratuita. Desde 2026.</small></div>
    </article>}
    {section === 'methodology' && <article className="project-info-card prose">
      <h2>Qué se incluye</h2>
      <p>Votaciones del Congreso desde el 1 de enero de 2020 con alcance legislativo relevante para derechos, obligaciones, prestaciones o garantías. Se incluyen decisiones aprobadas y rechazadas. Se excluyen del catálogo público las mociones, proposiciones no de ley, trámites auxiliares y actos sin alcance material acreditado.</p>
      <h2>Cómo se documenta cada ficha</h2>
      <p>Se reconcilian el registro de votaciones, los expedientes parlamentarios y las normas vinculadas. El resultado formal, el objeto del voto, la fase de tramitación y la situación jurídica se mantienen separados. Una aprobación parlamentaria no demuestra por sí sola la entrada en vigor de una ley. Las devoluciones distinguen el resultado de la enmienda y su consecuencia sobre el proyecto.</p>
      <h2>Cómo se explican los efectos</h2>
      <p>Se distingue lo que se proponía, a quién afectaba y qué consecuencias se han documentado. Las fichas enlazan las fuentes y distinguen las propuestas de los cambios efectivos. Si faltan fuentes o no puede acreditarse el efecto, se señala como pendiente. No se asignan valoraciones globales ni rankings políticos.</p>
      <h2>Qué compara la aplicación</h2>
      <p>En Comparar puedes contrastar los votos de los grupos parlamentarios. El resumen usa las votaciones con recuento documentado para todos los grupos elegidos. Para saber qué significaba cada voto o si la medida entró en vigor, consulta su ficha.</p>
      <h2>Cómo leer Novedades</h2>
      <p>Las votaciones figuran por fecha de celebración. Las altas del archivo se fechan por su primera incorporación acreditada al registro; no indican una votación reciente ni cuándo apareció la ficha por primera vez en la app. Los hitos legales proceden del BOE y las correcciones se fechan por su registro documental.</p>
      <p>«Nueva» identifica una ficha no incluida en tu referencia local. «Ya vista» se guarda en este navegador al abrirla o marcarla como consultada. Una corrección no vuelve a marcar como nueva una ficha conocida.</p>
      <h2>Cobertura y correcciones</h2>
      <p>La cobertura es parcial. Los recuentos se refieren al catálogo disponible, no a todas las decisiones parlamentarias del periodo. Las fichas enlazan sus documentos oficiales; el usuario puede aportar fuentes o comunicar errores.</p>
      <a className="button" href={paths.feedback}>Comunicar un error o aportar una fuente</a>
    </article>}
    {section === 'sources' && <>
      <article className="project-info-card prose">
        <h2>Fuentes oficiales de consulta</h2>
        <p>Los enlaces de esta sección permiten consultar las instituciones de origen. Cada ficha incluye sus propias referencias documentales.</p>
        <ul className="project-source-list">
          <li><a href="https://www.congreso.es/es/opendata/votaciones">Congreso de los Diputados</a><p>Votaciones y documentación parlamentaria.</p></li>
          <li><a href="https://www.boe.es/buscar/legislacion.php">Boletín Oficial del Estado (BOE)</a><p>Publicaciones oficiales y legislación consolidada.</p></li>
        </ul>
        <h2>Estado de actualización</h2><UpdateDetails info={updateInfo}/>
        <h2>Fiabilidad y límites</h2>
        <p>La revisión de fuentes no significa que todo el histórico esté documentado. Los resultados sin evidencia suficiente se señalan en las fichas y no se rellenan con suposiciones.</p>
      </article>
      {!updateInfo.loading && <DocumentaryCoverage detailed votes={updateInfo.unavailable || (updateInfo.partial && !votes.length) ? undefined : votes} partial={updateInfo.partial} scopeCounts={scopeCounts} checkedOn={updateInfo.checkedOn} legalReviewedOn={updateInfo.legalReviewedOn} inventoryReviewedOn={updateInfo.inventoryReviewedOn}/>}
      <AcquisitionStatus votes={votes} register={register} checkedOn={updateInfo.checkedOn}/>
    </>}
  </section>;
}
