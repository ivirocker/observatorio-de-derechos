import { normalized } from './views';

// Las etiquetas son de presentación: no sustituyen los identificadores oficiales ni atribuyen votos a partidos.
const labels: ReadonlyMap<string, string> = new Map([
  ['popular', 'Popular (PP)'],
  ['socialista', 'Socialista (PSOE)'],
  ['vox', 'VOX'],
  ['plurinacional sumar', 'Plurinacional (SUMAR)'],
  ['junts per catalunya', 'Junts per Catalunya (JxCat)'],
  ['republicano', 'Republicano (ERC)'],
  ['euskal herria bildu', 'Euskal Herria Bildu (EH Bildu)'],
  ['vasco eaj pnv', 'Vasco (EAJ-PNV)'],
  ['ciudadanos', 'Ciudadanos (Cs)'],
  ['confederal de unidas podemos', 'Confederal de Unidas Podemos (GCUP-EC-GC)'],
  ['plural', 'Plural (GPlu)'],
  ['mixto', 'Mixto (GMx)'],
]);

function groupName(label: string) {
  return normalized(label).replace(/^grupo parlamentario /, '');
}

export function congressGroupFilterKey(label: string) {
  return 'grupo:' + groupName(label);
}

export function congressGroupDisplayLabel(label: string) {
  return labels.get(groupName(label)) ?? label;
}
