import { congressSourceKey,type CongressRegisterVote } from './congress-register.ts';
import { reviewedCongressFact } from './reviewed-congress-facts.ts';

export type ScopeDecision = {state:'included'|'excluded'|'pending';reason:string};
export type ScopeCounts = {included:number;excluded:number;pending:number};
export const scopeReviewedOn='2026-12-05';
// Explicit editorial decisions refer to an official act, not to the party, vote result or general topic.
// See the official records and documentary notes associated with each identity.
export const reviewedScope:Readonly<Record<string,ScopeDecision>> = {
  "congreso-15-20260916-s198-v16": {
    "state": "included",
    "reason": "Regular la actividad de influencia ante la Administración General del Estado mediante un registro público y obligaciones de información e integridad."
  },
  "congreso-15-20260916-s198-v37": {
    "state": "included",
    "reason": "Reforzar recursos públicos y concertados para personas dependientes menores de 65 años, incluidos servicios sanitarios, terapéuticos y de ocio."
  },
  "congreso-15-20260916-s198-v38": {
    "state": "included",
    "reason": "Coordinar los sistemas de información estatales, autonómicos y locales de dependencia e impulsar procedimientos telemáticos con garantías de protección de datos."
  },
  "congreso-15-20260916-s198-v39": {
    "state": "included",
    "reason": "Establecer criterios mínimos comunes para servicios de apoyo a familiares y convivientes que cuidan en el hogar, como orientación, apoyo psicológico, respiro y formación."
  },
  "congreso-15-20260916-s198-v41": {
    "state": "included",
    "reason": "Fijar un plazo máximo de seis meses para que comunidades autónomas e IMSERSO adapten los sistemas de gestión de dependencia al nuevo marco legal."
  },
  "congreso-15-20260916-s198-v43": {
    "state": "included",
    "reason": "Dar prioridad en las políticas de empleo a cuidadores que figuran en un Programa Individual de Atención y dejaron su actividad por atender a una persona dependiente."
  },
  "congreso-15-20260916-s198-v44": {
    "state": "included",
    "reason": "Reducir cargas documentales y agilizar el reconocimiento, la prórroga y el mantenimiento de la prestación por cuidado de menores con cáncer u otra enfermedad grave (CUME)."
  },
  "congreso-15-20260916-s198-v45": {
    "state": "included",
    "reason": "Revisar las reglas de cotización de autónomos beneficiarios de CUME para evitar pérdidas injustificadas de protección cuando disminuyan ingresos por los cuidados."
  },
  "congreso-15-20260916-s198-v52": {
    "state": "included",
    "reason": "Excluir del cálculo de carencia de rentas determinadas indemnizaciones por responsabilidad civil por daños personales, sin excluir rentas salariales, prestacionales ni rendimientos de las indemnizaciones."
  },
  "congreso-15-20260916-s198-v53": {
    "state": "included",
    "reason": "Añadir al Estatuto de los Trabajadores una disposición sobre regulación de una relación laboral especial de asistencia personal."
  },
  "congreso-15-20260916-s198-v17": {
    "state": "included",
    "reason": "Ayudas económicas y laborales en Ceuta: bonificaciones de cotización para determinados sectores de Ceuta y Melilla y prestación extraordinaria de cese de actividad para autónomos de Ceuta."
  },
  "congreso-15-20260916-s198-v20": {
    "state": "included",
    "reason": "Reconocimiento específico de la sordoceguera: Añadir a las definiciones legales una definición específica de sordoceguera, con sus necesidades particulares de apoyo."
  },
  "congreso-15-20260916-s198-v21": {
    "state": "included",
    "reason": "Adaptaciones en oposiciones y discapacidad: Incorporar medidas específicas de adaptación en pruebas de acceso a la función pública para personas que necesitan apoyos aunque no alcancen el grado de discapacidad requerido."
  },
  "congreso-15-20260916-s198-v23": {
    "state": "included",
    "reason": "Itinerarios educativos accesibles: Añadir un artículo 18 bis sobre acceso, permanencia y promoción en itinerarios educativos y formativos mediante adaptaciones y apoyos individualizados."
  },
  "congreso-15-20260916-s198-v24": {
    "state": "included",
    "reason": "Baños adaptados para personas con ostomía: Añadir al artículo 27 una garantía de baños adaptados para personas con ostomía en instalaciones de transporte de uso público."
  },
  "congreso-15-20260915-s197-v2": {
    "state": "included",
    "reason": "Reforma de la adquisición y transmisión de viviendas: Modificar el artículo 10 de la Ley 12/2023 y establecer reglas y excepciones para la adquisición y transmisión de viviendas por personas jurídicas."
  },
  "congreso-15-20260910-s196-v3": {
    "state": "included",
    "reason": "Nacionalidad española de personas saharauis: vía de solicitud por carta de naturaleza para personas nacidas en el Sáhara Occidental antes del 29 de septiembre de 1977, con requisitos probatorios."
  },
  "congreso-15-20260910-s196-v16": {
    "state": "included",
    "reason": "Reconocimiento sanitario de biólogos y trabajadores sociales: Reconocer como profesiones sanitarias tituladas y reguladas la biología y el trabajo social ejercidos en el ámbito sanitario, con requisitos a desarrollar reglamentariamente."
  },
  "congreso-15-20240130-s18-v1": {
    "state": "included",
    "reason": "Rechazo de dos enmiendas sustantivas sobre el alcance personal y la aplicación procesal de un proyecto, distinto de su votación de conjunto."
  },
  "congreso-14-20210128-s70-v9": {
    "state": "included",
    "reason": "Reforma fiscal con efecto directo para personas perceptoras del IMV y de determinadas ayudas de inclusión y emergencia."
  },
  "congreso-14-20230214-s234-v2": {
    "state": "included",
    "reason": "Primer pronunciamiento del Pleno sobre una vía de acceso a la nacionalidad para un colectivo definido. El expediente no se convirtió en ley."
  },
  "congreso-14-20210128-s70-v7": {
    "state": "included",
    "reason": "Protección temporal frente a desahucios y cortes de suministros para personas vulnerables; compensación en determinados supuestos para propietarios y arrendadores."
  },
  "congreso-14-20210128-s70-v5": {
    "state": "included",
    "reason": "Reducción o aplazamiento de rentas de negocio y protección del empleo en actividades afectadas."
  },
  "congreso-14-20230207-s231-v2": {
    "state": "included",
    "reason": "Propuesta de modificar el plazo de adaptación y acuerdos relativos a derechos de terceros en parques nacionales."
  },
  "congreso-15-20240110-s15-v1": {
    "state": "included",
    "reason": "Garantías de acceso telemático a justicia y cambios procesales y de función pública."
  },
  "congreso-15-20260922-s199-v1": {state:"included",reason:"Reforma de garantías procesales en asuntos de familia con menores; alcance acreditado por el Congreso."},
  "congreso-14-20201015-s50-v16": {
    "state": "included",
    "reason": "Supresión de excepción penal para esterilización sin consentimiento."
  },
  "congreso-14-20200220-s10-v1": {
    "state": "included",
    "reason": "Regulación de seguros, pensiones y obligaciones tributarias."
  },
  "congreso-14-20200218-s8-v2": {
    "state": "included",
    "reason": "Cambio de los plazos de instrucción penal, garantía procesal."
  },
  "congreso-14-20200211-s6-v10": {
    "state": "included",
    "reason": "Inicio de la regulación legal de la ayuda para morir."
  },
  "congreso-14-20200204-s5-v3": {
    "state": "included",
    "reason": "Revalorización de pensiones y prestaciones públicas."
  },
  "congreso-14-20200204-s5-v4": {
    "state": "included",
    "reason": "Retribuciones del personal público."
  },
  "congreso-14-20200204-s5-v6": {
    "state": "included",
    "reason": "Obligaciones tributarias y cotización."
  },
  "congreso-14-20210318-s85-v1": {
    "state": "included",
    "reason": "Cambios en las garantías de la prestación de ayuda para morir, incluido acceso a instrucciones previas."
  },
  "congreso-14-20210318-s85-v11": {
    "state": "included",
    "reason": "Reforma del Registro Civil y disposiciones penales."
  },
  "congreso-14-20210318-s85-v12": {
    "state": "included",
    "reason": "Aprobación de la regulación de la eutanasia."
  },
  "congreso-14-20210128-s70-v1": {
    "state": "included",
    "reason": "Medidas de adaptación al Brexit relativas a asistencia sanitaria y Seguridad Social."
  },
  "congreso-14-20220825-s196-v2": {
    "state": "included",
    "reason": "Cotización y protección por cese de actividad de autónomos."
  },
  "congreso-14-20220609-s186-v68": {
    "state": "included",
    "reason": "Condiciones de ejercicio del voto exterior."
  },
  "congreso-14-20220203-s149-v1": {
    "state": "included",
    "reason": "Enmienda sobre intimidad y acceso de mujeres a clínicas de interrupción del embarazo."
  },
  "congreso-14-20220203-s149-v2": {
    "state": "included",
    "reason": "Bloque con propuesta de supresión del nuevo delito de acoso en clínicas."
  },
  "congreso-14-20220201-s147-v3": {
    "state": "included",
    "reason": "Obligaciones sanitarias y medidas sobre personal sanitario."
  },
  "congreso-14-20220125-s146-v1": {
    "state": "included",
    "reason": "Modificaciones y plazos tributarios."
  },
  "congreso-14-20220125-s146-v3": {
    "state": "included",
    "reason": "Medidas de recuperación para personas y actividades afectadas por la erupción."
  },
  "congreso-14-20220125-s146-v5": {
    "state": "included",
    "reason": "Regulación y medidas de fomento de movilidad eléctrica y autoconsumo."
  },
  "congreso-14-20230518-s262-v1": {
    "state": "included",
    "reason": "Deber de conservación de documentos contractuales y precontractuales durante seis años."
  },
  "congreso-14-20230518-s262-v2": {
    "state": "included",
    "reason": "Umbral económico y carácter vinculante de resoluciones de reclamaciones financieras; cifra exacta pendiente."
  },
  "congreso-14-20230518-s262-v4": {
    "state": "included",
    "reason": "Definición de cláusula abusiva en reclamaciones de clientes."
  },
  "congreso-14-20230518-s262-v7": {
    "state": "included",
    "reason": "Condiciones de incorporación y permanencia del personal de los servicios de reclamaciones."
  },
  "congreso-14-20230124-s230-v1": {
    "state": "included",
    "reason": "Medidas económicas, protección social e ingreso mínimo vital."
  },
  "congreso-14-20230124-s230-v3": {
    "state": "included",
    "reason": "Incentivos a contratación y protección social de artistas."
  },
  "congreso-15-20240620-s49-v19": {
    "state": "included",
    "reason": "Protección asistencial por desempleo y conciliación."
  },
  "congreso-15-20240110-s15-v3": {
    "state": "included",
    "reason": "Medidas de conciliación y protección por desempleo."
  },
  "congreso-15-20250910-s130-v10": {
    "state": "included",
    "reason": "Devolución del proyecto de reducción de jornada: bloquea una reforma material."
  },
  "congreso-15-20250212-s91-v12": {
    "state": "included",
    "reason": "Medidas económicas, pensiones y protección social."
  },
  "congreso-15-20250122-s89-v1": {
    "state": "included",
    "reason": "Decisión sobre medidas económicas, pensiones y vulnerabilidad."
  },
  "congreso-15-20260930-s202-v10": {
    "state": "included",
    "reason": "Devolución del proyecto de medidas frente a la violencia vicaria."
  },
  "congreso-15-20260929-s201-v1": {
    "state": "included",
    "reason": "Condiciones de acceso a la carrera judicial para aspirantes."
  },
  "congreso-15-20260929-s201-v2": {
    "state": "included",
    "reason": "Reducción propuesta del límite de alcoholemia para conductores."
  },
  "congreso-15-20260923-s200-v10": {
    "state": "included",
    "reason": "Medidas fiscales y financieras de recuperación de La Palma."
  },
  "congreso-15-20260210-s157-v1": {
    "state": "included",
    "reason": "Reforma constitucional de la representación electoral de Formentera."
  },
  "congreso-15-20260127-s156-v1": {
    "state": "included",
    "reason": "Medidas de protección de colectivos vulnerables, tributación y Seguridad Social."
  },
  "congreso-15-20260127-s156-v2": {
    "state": "included",
    "reason": "Bonificaciones de abonos y títulos de transporte público."
  },
  "congreso-14-20200218-s8-v1": {
    "state": "excluded",
    "reason": "Reglamento interno y juramento de diputados."
  },
  "congreso-14-20200204-s5-v1": {
    "state": "excluded",
    "reason": "Organización de las comisiones del Congreso."
  },
  "congreso-14-20200204-s5-v2": {
    "state": "excluded",
    "reason": "Forma de tramitación de la reforma interna."
  },
  "congreso-14-20200204-s5-v8": {
    "state": "excluded",
    "reason": "Enmienda a la organización interna del Congreso."
  },
  "congreso-14-20200204-s5-v9": {
    "state": "excluded",
    "reason": "Reforma interna de comisiones del Congreso."
  },
  "congreso-14-20210318-s85-v10": {
    "state": "excluded",
    "reason": "Dictamen previo al voto de conjunto de la misma sesión, sin medida autónoma identificada."
  },
  "congreso-14-20220201-s147-v2": {
    "state": "excluded",
    "reason": "Obtención de estadísticas sobre contratación pública, no cambio acreditado de condiciones de acceso."
  },
  "congreso-14-20230518-s262-v6": {
    "state": "excluded",
    "reason": "Organización consultiva de la autoridad financiera, sin cambio directo acreditado para sus usuarios."
  },
  "congreso-15-20260930-s202-v11": {
    "state": "excluded",
    "reason": "Cooperación interadministrativa, sin derecho directo a ayuda identificado."
  },
  "congreso-15-20260930-s202-v13": {
    "state": "excluded",
    "reason": "Visados exclusivamente para titulares de pasaportes diplomáticos."
  },
  "congreso-15-20260930-s202-v14": {
    "state": "excluded",
    "reason": "Acuerdo entre operadores de transporte aéreo; efecto ciudadano indirecto según el alcance conocido."
  },
  "congreso-15-20260930-s202-v16": {
    "state": "excluded",
    "reason": "Visados exclusivamente para categorías oficiales de pasaportes."
  },
  "congreso-15-20260212-s159-v1": {
    "state": "excluded",
    "reason": "Asignación de funciones de policía judicial, no cambio acreditado de derechos ciudadanos."
  },
  "congreso-15-20260210-s157-v2": {
    "state": "excluded",
    "reason": "Cumplimiento de obligaciones presupuestarias de la administración, sin medida directa identificada."
  },
  "congreso-14-20200211-s6-v9": {
    "state": "pending",
    "reason": "El alcance concreto del Estatuto requiere cotejo para identificar una reforma material."
  },
  "congreso-14-20210128-s70-v3": {
    "state": "included",
    "reason": "Convalidación del decreto que establece condiciones específicas de justificación para beneficiarios de subvenciones estatales vinculadas a fondos europeos (artículo 63 y disposición final primera); no se admite el trámite posterior."
  },
  "congreso-14-20220201-s147-v1": {
    "state": "pending",
    "reason": "Declaración de sector estratégico; falta acreditar una condición o garantía concreta para trabajadores o beneficiarios."
  },
  "congreso-14-20230518-s262-v3": {
    "state": "pending",
    "reason": "Bloque de enmiendas con texto incompleto; efecto material de la parte pendiente no acreditado."
  },
  "congreso-14-20230518-s262-v5": {
    "state": "pending",
    "reason": "Contenido exacto de las enmiendas no cotejado."
  },
  "congreso-14-20230518-s262-v8": {
    "state": "pending",
    "reason": "Bloque de enmiendas sin texto completo."
  },
  "congreso-14-20230518-s262-v9": {
    "state": "pending",
    "reason": "Falta acreditar el contenido de las tres enmiendas."
  },
  "congreso-14-20230207-s231-v1": {
    "state": "pending",
    "reason": "Régimen fiscal especializado de entidades ZEC; falta delimitar alcance ciudadano directo."
  },
  "congreso-15-20260930-s202-v12": {
    "state": "included",
    "reason": "Comisión de reclamaciones por daños en Ucrania: Crear una comisión internacional que examine reclamaciones por daños, pérdidas y perjuicios, determine su fundamento y cuantifique las indemnizaciones."
  },
  "congreso-15-20260930-s202-v15": {
    "state": "included",
    "reason": "Derechos de jóvenes en el ámbito iberoamericano: Ampliar el ámbito personal de la convención a jóvenes migrantes y refugiados y reconocer garantías de acceso a tecnologías y de identidad cultural."
  },
  "congreso-15-20260212-s159-v2": {
    "state": "pending",
    "reason": "Justicia de proximidad: falta acreditar las condiciones de acceso y el efecto de la enmienda."
  }
};
const norm=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const included=(reason:string):ScopeDecision=>({state:'included',reason});
const excluded=(reason:string):ScopeDecision=>({state:'excluded',reason});
const pending=(reason:string):ScopeDecision=>({state:'pending',reason});

/** Hard exclusions use the actual act/heading, not a mention inside the name of a law. */
export function nonMaterialAct(heading:string,subject:string,part=''):ScopeDecision|undefined {
  const h=norm(heading),s=norm(subject),p=norm(part);
  if(/^proposiciones? no de ley\b|^mociones?\b/.test(h)||/^proposicion no de ley\b|^mocion consecuencia\b/.test(s))
    return excluded('Iniciativa de impulso político no vinculante; no modifica ni tramita directamente una ley.');
  if(/^tramitacion como proyecto de ley\b/.test(s)) return excluded('Trámite posterior de un decreto; no vota una modificación concreta del texto ni decide su convalidación.');
  if(/^propuestas? de creacion de comisiones\b|^dacion de cuentas\b|^dictamenes de comisiones de investigacion\b|^solicitud de prorroga\b|^avocacion\b|^dictamenes de la comision del estatuto\b/.test(h))
    return excluded('Organización, control o gestión de procedimientos parlamentarios sin decisión normativa material.');
  if(/^acuerdo de tramitacion directa y en lectura unica\b/.test(s)||/^acuerdo de tramitacion directa y en lectura unica\b/.test(h))
    return excluded('Decisión sobre la forma de tramitar, no sobre el contenido de la medida.');
  if(/^voto(?:s)? particular(?:es)?\b/.test(p)&&h.includes('investigacion'))
    return excluded('Voto particular de investigación parlamentaria, no de legislación.');
  return undefined;
}

/** Conservative automatic admission: a decisive legislative act AND a specific, material proposal
 * identified by the official title. No party/outcome, topic keyword alone or generic title suffices.
 * Unclear new acts stay in the documentary queue until editorial/structured evidence confirms scope.
 */
function clearMaterialTitle(subject:string) {
  return /(?:revalorizacion|actualizacion|incremento|reduccion|mantenimiento) (?:y mantenimiento )?(?:de |del |de las |de los )?(?:pensiones|salario minimo|prestaciones publicas)|reduccion de la duracion maxima de la jornada|reduccion de la jornada laboral|derecho a la desconexion|permisos? (?:por |de )?(?:nacimiento|cuidado|conciliacion)|(?:proteccion|subsidio|prestacion).{0,85}desempleo|(?:cotizacion|cese de actividad).{0,100}(?:autonomos|cuenta propia)|jubilacion sin penalizacion|incluir como inelegibles a los profugos de la justicia|regulacion de la eutanasia|esterilizacion (?:forzada|no consentida)|supresion del voto rogado|reduccion de la tasa maxima de alcohol|bonificacion de abonos y titulos|medidas en materia de violencia vicaria|ingreso minimo vital/.test(norm(subject));
}
export function registerScope(row:CongressRegisterVote):ScopeDecision {
  const identity=congressSourceKey(row.url);
  const subject=row.subject??row.title;
  const heading=row.heading??'';
  const part=row.subsection.join(' ');
  const hard=nonMaterialAct(heading,subject,part);
  if(hard)return hard;
  // PM09-02: the approved scope belongs to the exact convalidation, not just its URL.
  // Contradictory or incomplete data must remain pending, even with a reviewed identity.
  if(identity?.id==='congreso-14-20210128-s70-v3') {
    const fact=reviewedCongressFact(row);
    const directions=['for','against','abstentions'] as const;
    if(!fact || fact.outcome!=='approved' || fact.contentPending || row.dossier!=='130/000040' ||
      row.groups.length!==10 || new Set(row.groups.map(group=>group.label)).size!==10 ||
      !directions.every(key=>{
        let sum=0;
        for(const group of row.groups) {
          const value=group.tallies[key];
          if(typeof value!=='number' || !Number.isInteger(value) || value<0) return false;
          sum+=value;
        }
        return sum===row.tallies[key];
      }))
      return pending('El acto RDL 36/2020 requiere resolver una discrepancia de identidad, contenido o recuento.');
  }
  const manual=identity&&reviewedScope[identity.id];
  if(manual)return manual;
  const h=norm(heading),s=norm(subject),p=norm(part);
  if(s.includes('reglamento del congreso de los diputados'))return pending('Reforma reglamentaria: comprobar si altera un derecho ciudadano en lugar de la organización interna.');
  const ratification=h.startsWith('convalidacion o derogacion')&&s.startsWith('real decreto-ley ');
  const consideration=h.startsWith('toma en consideracion')&&/^proposicion/.test(s);
  const returned=/^votacion (?:conjunta )?de las? enmiendas? a la totalidad de devolucion\b/.test(s);
  const final=/votacion de conjunto\b/.test(p)&&/^proposicion de ley|^proyecto de ley/.test(s);
  if((ratification||consideration||returned||final)&&clearMaterialTitle(subject))
    return included('El acto legislativo y una medida material concreta están identificados en el título oficial; su resultado y vigencia conservan su propio estado de verificación.');
  return pending('Falta acreditar una modificación concreta de derechos, obligaciones, prestaciones o garantías en el acto exacto.');
}
