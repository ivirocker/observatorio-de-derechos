import { SourceError, sourceText } from './http.ts';

export function readJson(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(sourceText(bytes));
  } catch {
    throw new SourceError('format', 'La fuente devolvió JSON inválido.');
  }
}

export function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export function records<T>(values: T[], keyOf: (item: T) => string): T[] {
  const unique = new Map<string, T>();
  for (const value of values) {
    const key = keyOf(value);
    const previous = unique.get(key);
    if (previous && JSON.stringify(previous) !== JSON.stringify(value)) {
      throw new SourceError('format', 'La fuente contiene registros contradictorios para ' + key + '.');
    }
    unique.set(key, value);
  }
  return [...unique.values()];
}
