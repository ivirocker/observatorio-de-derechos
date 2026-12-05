// Clasificación de asuntos de votaciones, independiente de la taxonomía jurídica.
export const voteTopics = {
  "laboral": "Empleo y derechos laborales",
  "autonomos": "Autónomos",
  "pensiones": "Pensiones",
  "proteccion-social": "Protección social y desempleo",
  "vivienda": "Vivienda",
  "sanitarios": "Sanidad",
  "educativos": "Educación",
  "familia-y-conciliacion": "Familia y conciliación",
  "infancia": "Infancia y juventud",
  "igualdad-y-no-discriminacion": "Igualdad y discapacidad",
  "derechos-ciudadanos": "Derechos civiles",
  "colectivos": "Derechos colectivos",
  "fiscales-y-economicos": "Economía e impuestos",
  "consumidores": "Consumo",
  "transparencia": "Transparencia y corrupción",
  "justicia": "Justicia",
  "internacional": "Internacional y Unión Europea",
  "inmigracion": "Inmigración y asilo",
  "seguridad": "Seguridad y defensa",
  "medioambientales": "Medioambiente",
  "energia": "Energía",
  "transporte": "Transporte y movilidad",
  "digitales": "Tecnología y derechos digitales",
  "cultura": "Cultura y deporte",
  "instituciones": "Instituciones y organización territorial",
  "rural": "Medio rural y agricultura",
  "pendiente": "Pendiente de clasificación"
} as const;
export type VoteTopic = keyof typeof voteTopics;
export const voteTopicEntries = (Object.entries(voteTopics) as [VoteTopic, string][])
  .sort(([a, x], [b, y]) => a === 'pendiente' ? 1 : b === 'pendiente' ? -1 : x.localeCompare(y, 'es'));

export const isVoteTopic = (id: string): id is VoteTopic => Object.hasOwn(voteTopics, id);
