import { formatDate } from '../design-system/format';
export type UpdateInfo = { online: boolean; loading: boolean; partial: boolean; cached: boolean; checkedOn?: string; inventoryReviewedOn?: string; legalReviewedOn?: string };
export function UpdateDetails({ info }: { info: UpdateInfo }) {
  const items = [
    ['Última consulta automática del Congreso', info.checkedOn],
    ['Revisión del inventario parlamentario', info.inventoryReviewedOn],
    ['Revisión jurídica del catálogo', info.legalReviewedOn],
  ] as const;
  return <div className="update-details">
    <p>{!info.online ? 'Sin conexión · Datos disponibles en este dispositivo.' : info.loading ? 'Consultando los datos…' : info.partial ? 'Parte de las fuentes no está disponible.' : info.cached ? 'Se está utilizando una copia de los datos.' : 'Con conexión.'}</p>
    <dl>{items.map(([label, date]) => <div key={label}><dt>{label}</dt><dd>{date ? <time dateTime={date}>{formatDate(date)}</time> : 'No disponible'}</dd></div>)}</dl>
    <p>Las tres fechas son independientes. No acreditan una cobertura completa de todas las votaciones hasta ese día.</p>
  </div>;
}
