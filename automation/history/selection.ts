import type { BoeSummaryEntry } from '../legislation/boe-summary.ts';

const themes = [
  ['laboral', /\b(laboral(?:es)?|trabajador(?:es|as)?|salario minimo|despido|empleo|huelga|negociacion colectiva|incapacidad permanente)\b/],
  ['familia-y-conciliacion', /\b(familia(?:s|res)?|conciliacion|maternidad|paternidad|nacimiento y cuidado|adopcion|permiso(?:s)? parental(?:es)?)\b/],
  ['proteccion-social', /\b(seguridad social|prestacion(?:es)?|ingreso minimo vital|subsidio(?:s)?|dependencia|desempleo)\b/],
  ['pensiones', /\b(pension(?:es)?|jubilacion|viudedad|pensionista(?:s)?)\b/],
  ['vivienda', /\b(vivienda(?:s)?|alquiler(?:es)?|arrendamiento(?:s)?|desahucio(?:s)?)\b/],
  ['igualdad-y-no-discriminacion', /\b(igualdad|discriminacion|discapacidad|lgtbi\w*|accesibilidad|esterilizacion)\b/],
  ['derechos-ciudadanos', /\b(derechos de (?:los ciudadanos|la ciudadania)|autonomia del paciente|salud sexual|libertad sindical|proteccion de datos|eutanasia|regimen electoral general|sufragio|voto rogado)\b/],
] as const;

export type Theme = typeof themes[number][0];
export const themeIds = themes.map(([id]) => id);

export function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function select(entry: BoeSummaryEntry, officialLabels: string[] = []) {
  const title = normalize(entry.title);
  const subject = title + ' ' + normalize(officialLabels.join(' '));
  const categories = themes.filter(([, pattern]) => pattern.test(subject)).map(([id]) => id);
  const law = /^(ley|real decreto|decreto ley|decreto legislativo|reforma)\b/.test(title);
  const amendmentSignal = /\b(modifica(?:cion|n)?|deroga(?:cion|n)?|prorroga(?:n)?|corrige(?:n)?|correccion|reforma|convalidacion)\b/.test(title);
  return {
    ...entry,
    categories,
    amendmentSignal,
    priority: categories.length ? (law ? 2 : 1) : 0,
  };
}
