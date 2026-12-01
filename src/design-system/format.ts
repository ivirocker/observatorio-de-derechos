const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

export function formatDate(date: string): string {
  return dateFormatter.format(new Date(date + 'T00:00:00.000Z'));
}
