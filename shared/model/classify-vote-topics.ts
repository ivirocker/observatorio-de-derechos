import { isVoteTopic, type VoteTopic } from './vote-topics.ts';
import { reviewedVoteTopics } from './reviewed-vote-topics.ts';

const clean = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const rules: readonly [VoteTopic, RegExp][] = [
  ['autonomos', /\b(trabajadores? (?:por cuenta propia|autonomos?)|cuota de autonomos|cese de actividad|regimen especial de trabajadores autonomos|cotizacion de autonomos)\b/],
  ['pensiones', /\b(pensiones?|pensionistas|jubilacion|pacto de toledo|revalorizacion de las pensiones)\b/],
  ['vivienda', /\b(viviendas?|alquiler(?:es)?|arrendamientos? urbanos?|desahucios?|hipotecas?)\b/],
  ['sanitarios', /\b(sanidad|sanitari[oa]s?|salud|hospital(?:es)?|pacientes?|eutanasia|covid 19|adicciones|medicamentos?)\b/],
  ['educativos', /\b(educacion|educativ[oa]s?|ensenanza|docencia|alumnado|universidades?|becas|formacion profesional)\b/],
  ['igualdad-y-no-discriminacion', /\b(igualdad|discriminacion|discapacidad|violencia (?:de genero|vicaria|machista)|discursos de odio|esterilizacion forzada)\b/],
  ['familia-y-conciliacion', /\b(ley de familias|conciliacion|permisos? (?:parental|de nacimiento|de maternidad|de paternidad)|familias numerosas|maternidad|paternidad)\b/],
  ['infancia', /\b(infancia|adolescencia|menores de edad|derechos de los jovenes|juventud|proteccion de menores)\b/],
  ['colectivos', /\b(sindicatos?|negociacion colectiva|huelga|representacion sindical)\b/],
  ['laboral', /\b(laboral(?:es)?|salarios?|jornada (?:ordinaria|laboral|de trabajo)|registro de jornada|despidos?|estatut[oa] de los trabajadores|contratacion laboral|retribuciones en el ambito del sector publico)\b/],
  ['proteccion-social', /\b(desempleo|subsidios?|ingreso minimo vital|dependencia|vulnerabilidad social|exclusion social|seguridad social|prestaciones sociales)\b/],
  ['transparencia', /\b(transparencia|corrupcion|buen gobierno|rendicion de cuentas|acceso a la informacion publica|declaracion de actividades|control parlamentario)\b/],
  ['inmigracion', /\b(migracion|inmigracion|migrantes|extranjeria|asilo|refugiados?)\b/],
  ['consumidores', /\b(consumidores?|cliente financiero|usuarios de servicios|garantias de consumo)\b/],
  ['energia', /\b(energia|energetic[oa]s?|suministro electrico|electricidad|autoconsumo|combustibles|renovables)\b/],
  ['transporte', /\b(transportes?|seguridad vial|ferroviari[oa]s?|movilidad|carreteras?|circulacion de vehiculos)\b/],
  ['medioambientales', /\b(medio ambiente|medioambiental(?:es)?|cambio climatico|desarrollo sostenible|biodiversidad|contaminacion)\b/],
  ['digitales', /\b(proteccion de datos|datos personales|derechos digitales|desconexion digital|inteligencia artificial|ciberseguridad|privacidad)\b/],
  ['rural', /\b(medio rural|sociedades rurales|agricultura|ganaderia|pesca|despoblacion)\b/],
  ['cultura', /\b(cultura|deportes?|patrimonio cultural|audiovisual|bibliotecas)\b/],
  ['seguridad', /\b(seguridad (?:nacional|ciudadana|publica)|defensa nacional|ministerio de defensa|terrorismo|fuerzas armadas|policia)\b/],
  ['derechos-ciudadanos', /\b(regimen electoral|derecho (?:al voto|de sufragio)|libertad de expresion|libertades publicas|derecho de reunion|manifestacion)\b/],
  ['justicia', /\b(codigo penal|poder judicial|carrera judicial|enjuiciamiento|penitenciari[oa]|registro civil|suplicatorio|tribunales)\b/],
  ['fiscales-y-economicos', /\b(tributari[oa]s?|fiscal(?:es)?|impuestos?|presupuestari[oa]|presupuestos generales|medidas economicas|financiacion|recuperacion economica|economia)\b/],
  ['internacional', /\b(acuerdo entre el reino|convenio internacional|tratados? internacionales?|union europea|comision internacional|pasaportes diplomaticos|convencion iberoamericana|cooperacion internacional|acuerdo sobre transporte aereo entre)\b/],
  ['instituciones', /\b(reglamento del congreso|estatuto de autonomia|reforma constitucional|reforma del articulo \d+ de la constitucion|administracion publica|organizacion territorial|declaracion de actividades de|comision del estatuto)\b/],
];

export function classifyVoteTopics(input: {
  identities: readonly string[];
  title: string;
  subject?: string;
  documentedCategories?: readonly string[];
  specificText?: string;
}): VoteTopic[] {
  const valid = (input.documentedCategories ?? []).filter(isVoteTopic).filter(id => id !== 'pendiente');
  const reviewed = input.identities.flatMap(id => reviewedVoteTopics[id] ?? []);
  if (reviewed.length) return [...new Set([...reviewed, ...valid])];
  // Preferir categorías de documentos ya revisados; no clasificar por nombres de partidos.
  if (valid.length) return [...new Set(valid)];
  const subject = clean((input.specificText || [input.title, input.subject].filter(Boolean).join(' '))
    .replace(/Se vota en los términos[\s\S]*$/i, ''));
  const found = rules.filter(([, pattern]) => pattern.test(subject)).map(([id]) => id);
  return found.length ? found : ['pendiente'];
}
