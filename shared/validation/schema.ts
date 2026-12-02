import { list, object } from './fields.ts';

export type Schema<T> = (value: unknown, path: string) => T;
export type Infer<S extends Schema<unknown>> = S extends Schema<infer T> ? T : never;

export function invalid(path: string, reason: string): never {
  throw new Error(path + ' · ' + reason);
}

export function oneOf<const T extends readonly (string | number)[]>(...choices: T): Schema<T[number]> {
  return (value, path) => {
    const choice = choices.find((entry) => entry === value);
    return choice ?? invalid(path, 'valor fuera del esquema (' + choices.join(', ') + ').');
  };
}

export function nullable<T>(schema: Schema<T>): Schema<T | null> {
  return (value, path) => value === null ? null : schema(value, path);
}

export function optional<T>(schema: Schema<T>): Schema<T | undefined> {
  return (value, path) => value === undefined ? undefined : schema(value, path);
}

export function arrayOf<T>(schema: Schema<T>): Schema<T[]> {
  return (value, path) => list(value, path).map((entry, index) => schema(entry, path + '[' + index + ']'));
}

export function distinct<T>(values: readonly T[], key: (value: T) => string, path: string): void {
  const seen = new Set<string>();
  for (const value of values) {
    const identity = key(value);
    if (seen.has(identity)) invalid(path, 'duplicado ' + identity + '.');
    seen.add(identity);
  }
}

export function objectOf<const S extends Record<string, Schema<unknown>>>(fields: S): Schema<{ -readonly [K in keyof S]: Infer<S[K]> }> {
  return (value, path) => {
    const record = object(value, path);
    for (const key of Object.keys(record)) {
      if (!Object.hasOwn(fields, key)) invalid(path + '.' + key, 'campo fuera del esquema.');
    }
    const pairs = Object.entries(fields).map(([key, schema]) => [
      key,
      schema(Object.hasOwn(record, key) ? record[key] : undefined, path + '.' + key),
    ]);
    return Object.fromEntries(pairs) as { -readonly [K in keyof S]: Infer<S[K]> };
  };
}

export function tagged<const S extends Record<string, Schema<unknown>>>(key: string, fields: S): Schema<Infer<S[keyof S]>> {
  return (value, path) => {
    const label = object(value, path)[key];
    if (typeof label !== 'string' || !Object.hasOwn(fields, label)) invalid(path + '.' + key, 'estado desconocido.');
    const schema = fields[label as keyof S];
    if (!schema) return invalid(path + '.' + key, 'estado desconocido.');
    return schema(value, path) as Infer<S[keyof S]>;
  };
}
