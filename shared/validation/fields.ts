export function object(value: unknown, field: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(field + ' debe ser un objeto.');
  }
  return value as Record<string, unknown>;
}

export function list(value: unknown, field: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(field + ' debe ser una lista.');
  return value;
}

export function text(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(field + ' debe contener texto.');
  }
  return value;
}

export function identifier(value: unknown, field: string): string {
  const id = text(value, field);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(field + ' contiene un identificador inválido.');
  return id;
}

export function date(value: unknown, field: string): string {
  const label = text(value, field);
  const parsed = new Date(label + 'T00:00:00.000Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(label) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== label) {
    throw new Error(field + ' debe ser una fecha ISO válida.');
  }
  return label;
}

export function count(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(field + ' debe ser un entero no negativo.');
  }
  return value;
}
