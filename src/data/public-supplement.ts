export async function readPublicSupplement(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(import.meta.env.BASE_URL + 'data/' + path, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
    cache: 'no-cache',
  });
  if (!response.ok) throw new Error('No se pudo leer el recurso público.');
  return response.json();
}
