// Identificadores estables: se conservan los siete identificadores del catálogo v2.
export const rightsTaxonomy = {
  laboral: { label: 'Laborales', subcategories: ['salarios', 'jornada', 'despidos', 'contratacion', 'vacaciones', 'permisos', 'prevencion-riesgos'] },
  autonomos: { label: 'Autónomos', subcategories: ['cotizacion', 'cuotas', 'incapacidad', 'prestaciones', 'cese-actividad'] },
  'familia-y-conciliacion': { label: 'Familiares', subcategories: ['conciliacion', 'nacimiento', 'cuidados', 'permisos', 'proteccion-familiar'] },
  pensiones: { label: 'Pensiones', subcategories: ['jubilacion', 'revalorizacion', 'acceso', 'prestaciones-contributivas', 'prestaciones-no-contributivas'] },
  'proteccion-social': { label: 'Sociales', subcategories: ['ingreso-minimo-vital', 'dependencia', 'ayudas', 'exclusion'] },
  vivienda: { label: 'Vivienda', subcategories: ['alquiler', 'hipotecas', 'desahucios', 'acceso', 'vivienda-publica'] },
  sanitarios: { label: 'Sanitarios', subcategories: ['asistencia', 'salud-publica', 'pacientes'] },
  educativos: { label: 'Educativos', subcategories: ['acceso', 'becas', 'inclusion', 'derechos-educativos'] },
  consumidores: { label: 'Consumidores', subcategories: ['suministros', 'servicios', 'garantias', 'contratos', 'banca', 'comisiones'] },
  'igualdad-y-no-discriminacion': { label: 'Igualdad', subcategories: ['discriminacion', 'discapacidad', 'igualdad-salarial', 'accesibilidad'] },
  'derechos-ciudadanos': { label: 'Civiles', subcategories: ['libertades-publicas', 'privacidad', 'expresion', 'reunion', 'manifestacion'] },
  colectivos: { label: 'Colectivos', subcategories: ['sindicatos', 'negociacion-colectiva', 'representacion', 'huelga'] },
  'fiscales-y-economicos': { label: 'Fiscales y económicos', subcategories: ['beneficios-fiscales', 'deducciones', 'ayudas', 'obligaciones-economicas'] },
  infancia: { label: 'Infancia', subcategories: ['proteccion', 'bienestar', 'prestaciones', 'derechos-menores'] },
  digitales: { label: 'Digitales', subcategories: ['datos-personales', 'privacidad', 'accesibilidad', 'desconexion-digital'] },
  medioambientales: { label: 'Medioambientales', subcategories: ['salud-ambiental', 'informacion', 'riesgos-ambientales'] },
} as const;

export type RightsCategoryId = keyof typeof rightsTaxonomy;

// Los colectivos generales no sustituyen a los ámbitos jurídicos específicos del v2.
// Una relación entre ambos debe estar respaldada por la evidencia de cada iniciativa.
export const generalCollectives = {
  ciudadania: 'Ciudadanía general',
  'trabajadores-cuenta-ajena': 'Trabajadores por cuenta ajena',
  autonomos: 'Trabajadores autónomos',
  'empleados-publicos': 'Empleados públicos',
  'trabajadores-temporales': 'Trabajadores temporales',
  'trabajadores-indefinidos': 'Trabajadores indefinidos',
  'trabajadores-tiempo-parcial': 'Trabajadores a tiempo parcial',
  'empleados-hogar': 'Empleados del hogar',
  desempleados: 'Personas desempleadas',
  pensionistas: 'Pensionistas',
  familias: 'Familias',
  'familias-monoparentales': 'Familias monoparentales',
  'familias-numerosas': 'Familias numerosas',
  'padres-madres': 'Padres y madres',
  menores: 'Menores',
  jovenes: 'Jóvenes',
  estudiantes: 'Estudiantes',
  mayores: 'Personas mayores',
  'personas-con-discapacidad': 'Personas con discapacidad',
  dependientes: 'Personas dependientes',
  cuidadores: 'Cuidadores',
  inquilinos: 'Inquilinos',
  propietarios: 'Propietarios',
  consumidores: 'Consumidores',
  vulnerabilidad: 'Personas en situación de vulnerabilidad',
  'personas-migrantes': 'Personas migrantes',
  'pequenas-empresas': 'Pequeñas empresas (cuando afecte a derechos de las personas)',
} as const;

export type GeneralCollectiveId = keyof typeof generalCollectives;

export function isRightsCategory(id: string): id is RightsCategoryId {
  return Object.hasOwn(rightsTaxonomy, id);
}

export function isSubcategory(category: RightsCategoryId, subcategory: string): boolean {
  const values: readonly string[] = rightsTaxonomy[category].subcategories;
  return values.includes(subcategory);
}
