import { formatDate } from '../design-system/format';
export type UpdateInfo = { online: boolean; loading: boolean; unavailable: boolean; partial: boolean; cached: boolean; checkedOn?: string; inventoryReviewedOn?: string; legalReviewedOn?: string };
export function UpdateDetails({ info }: { info: UpdateInfo }) {
  const items = [
    ['Última consulta automática del Congreso', info.checkedOn],
    ['Revisión del inventario parlamentario', info.inventoryReviewedOn],
    ['Revisión jurídica del catálogo', info.legalReviewedOn],
  ] as const;
  return <div className="update-details">
    <p>{info.online ? 'Con conexión a internet.' : 'Sin conexión a internet.'}</p>
    {info.unavailable ? <p role="status">No se han podido cargar los datos del catálogo de votaciones.</p>
      : info.loading ? <p role="status">Consultando los datos del catálogo…</p>
      : <>
        {info.partial && <p>Parte de las fuentes del catálogo no está disponible.</p>}
        {info.cached && <p>Se está utilizando una copia guardada de los datos.</p>}
      </>}
    <dl>{items.map(([label, date]) => <div key={label}><dt>{label}</dt><dd>{date ? <time dateTime={date}>{formatDate(date)}</time> : 'No disponible'}</dd></div>)}</dl>
    <p>Las tres fechas son independientes. No acreditan una cobertura completa de todas las votaciones hasta ese día.</p>
  </div>;
}
