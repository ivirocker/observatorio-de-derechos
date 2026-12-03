const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });
const shortFormatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const numbers = new Intl.NumberFormat('es-ES');

export function formatDate(date: string): string {
  return dateFormatter.format(new Date(date + 'T00:00:00.000Z'));
}

export function shortDate(date: string): string {
  return shortFormatter.format(new Date(date + 'T00:00:00.000Z'));
}

export function formatNumber(value: number): string {
  return numbers.format(value);
}
