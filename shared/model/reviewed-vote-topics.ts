import type { VoteTopic } from './vote-topics.ts';

// Revisión temática por identidad oficial de los 105 registros del corte de diciembre de 2026.
// No altera los resultados ni acredita el contenido de una enmienda no documentada.
export const reviewedVoteTopics: Readonly<Record<string, readonly VoteTopic[]>> = {
  "congreso-15-20240110-s15-v1": ["justicia", "fiscales-y-economicos"],
  "congreso-14-20230207-s231-v2": ["medioambientales"],
  "congreso-15-20260916-s198-v16": [
    "transparencia",
    "derechos-ciudadanos"
  ],
  "congreso-15-20260916-s198-v37": [
    "proteccion-social",
    "igualdad-y-no-discriminacion"
  ],
  "congreso-15-20260916-s198-v38": [
    "proteccion-social",
    "digitales"
  ],
  "congreso-15-20260916-s198-v39": [
    "proteccion-social",
    "familia-y-conciliacion"
  ],
  "congreso-15-20260916-s198-v41": [
    "proteccion-social",
    "digitales"
  ],
  "congreso-15-20260916-s198-v43": [
    "laboral",
    "familia-y-conciliacion",
    "proteccion-social"
  ],
  "congreso-15-20260916-s198-v44": [
    "familia-y-conciliacion",
    "proteccion-social"
  ],
  "congreso-15-20260916-s198-v45": [
    "autonomos",
    "familia-y-conciliacion",
    "proteccion-social"
  ],
  "congreso-15-20260916-s198-v52": [
    "pensiones",
    "proteccion-social"
  ],
  "congreso-15-20260916-s198-v53": [
    "laboral",
    "igualdad-y-no-discriminacion"
  ],
  "congreso-15-20260916-s198-v17": [
    "autonomos",
    "laboral",
    "proteccion-social"
  ],
  "congreso-15-20260916-s198-v20": [
    "igualdad-y-no-discriminacion"
  ],
  "congreso-15-20260916-s198-v21": [
    "igualdad-y-no-discriminacion",
    "laboral"
  ],
  "congreso-15-20260916-s198-v23": [
    "igualdad-y-no-discriminacion",
    "educativos"
  ],
  "congreso-15-20260916-s198-v24": [
    "igualdad-y-no-discriminacion",
    "transporte"
  ],
  "congreso-15-20260915-s197-v2": [
    "vivienda",
    "derechos-ciudadanos"
  ],
  "congreso-15-20260910-s196-v3": [
    "inmigracion",
    "derechos-ciudadanos"
  ],
  "congreso-15-20260910-s196-v16": [
    "sanitarios",
    "laboral"
  ],
  "congreso-15-20240130-s18-v1": ["justicia", "derechos-ciudadanos"],
  "congreso-14-20210128-s70-v9": ["fiscales-y-economicos", "proteccion-social"],
  "congreso-14-20230214-s234-v2": ["inmigracion", "derechos-ciudadanos"],
  "congreso-14-20210128-s70-v7": ["vivienda", "transporte", "proteccion-social"],
  "congreso-14-20201015-s50-v16": [
    "igualdad-y-no-discriminacion",
    "justicia"
  ],
  "congreso-14-20200211-s6-v1": [
    "pensiones"
  ],
  "congreso-14-20200211-s6-v2": [
    "igualdad-y-no-discriminacion"
  ],
  "congreso-14-20200211-s6-v3": [
    "transparencia"
  ],
  "congreso-14-20200211-s6-v4": [
    "infancia"
  ],
  "congreso-14-20200211-s6-v5": [
    "transporte"
  ],
  "congreso-14-20200211-s6-v6": [
    "sanitarios"
  ],
  "congreso-14-20200211-s6-v7": [
    "transparencia"
  ],
  "congreso-14-20200211-s6-v8": [
    "medioambientales"
  ],
  "congreso-14-20200211-s6-v9": [
    "instituciones"
  ],
  "congreso-14-20200204-s5-v1": [
    "instituciones"
  ],
  "congreso-14-20200204-s5-v2": [
    "instituciones"
  ],
  "congreso-14-20200204-s5-v3": [
    "pensiones"
  ],
  "congreso-14-20200204-s5-v4": [
    "laboral"
  ],
  "congreso-14-20200204-s5-v5": [
    "laboral"
  ],
  "congreso-14-20200204-s5-v6": [
    "fiscales-y-economicos",
    "proteccion-social"
  ],
  "congreso-14-20200204-s5-v7": [
    "fiscales-y-economicos",
    "proteccion-social"
  ],
  "congreso-14-20200204-s5-v8": [
    "instituciones"
  ],
  "congreso-14-20200204-s5-v9": [
    "instituciones"
  ],
  "congreso-14-20210318-s85-v1": [
    "sanitarios"
  ],
  "congreso-14-20210318-s85-v2": [
    "rural"
  ],
  "congreso-14-20210318-s85-v3": [
    "educativos"
  ],
  "congreso-14-20210318-s85-v4": [
    "justicia",
    "seguridad"
  ],
  "congreso-14-20210318-s85-v5": [
    "vivienda"
  ],
  "congreso-14-20210318-s85-v6": [
    "vivienda"
  ],
  "congreso-14-20210318-s85-v7": [
    "vivienda"
  ],
  "congreso-14-20210318-s85-v8": [
    "vivienda"
  ],
  "congreso-14-20210318-s85-v9": [
    "seguridad"
  ],
  "congreso-14-20210318-s85-v10": [
    "justicia"
  ],
  "congreso-14-20210318-s85-v11": [
    "justicia"
  ],
  "congreso-14-20210318-s85-v12": [
    "sanitarios"
  ],
  "congreso-14-20210128-s70-v1": [
    "internacional"
  ],
  "congreso-14-20210128-s70-v2": [
    "internacional"
  ],
  "congreso-14-20210128-s70-v3": [
    "instituciones",
    "fiscales-y-economicos"
  ],
  "congreso-14-20220825-s196-v2": [
    "autonomos"
  ],
  "congreso-14-20220825-s196-v3": [
    "autonomos"
  ],
  "congreso-14-20220609-s186-v68": [
    "derechos-ciudadanos"
  ],
  "congreso-14-20220203-s149-v1": [
    "igualdad-y-no-discriminacion",
    "sanitarios"
  ],
  "congreso-14-20220203-s149-v2": [
    "igualdad-y-no-discriminacion",
    "sanitarios"
  ],
  "congreso-14-20220203-s149-v3": [
    "transparencia"
  ],
  "congreso-14-20220203-s149-v4": [
    "transparencia"
  ],
  "congreso-14-20220203-s149-v5": [
    "transparencia"
  ],
  "congreso-14-20220203-s149-v6": [
    "transparencia"
  ],
  "congreso-14-20220201-s147-v1": [
    "energia",
    "fiscales-y-economicos"
  ],
  "congreso-14-20220201-s147-v2": [
    "transparencia"
  ],
  "congreso-14-20220201-s147-v3": [
    "sanitarios"
  ],
  "congreso-14-20220201-s147-v4": [
    "sanitarios"
  ],
  "congreso-14-20220125-s146-v1": [
    "fiscales-y-economicos"
  ],
  "congreso-14-20220125-s146-v2": [
    "fiscales-y-economicos"
  ],
  "congreso-14-20220125-s146-v3": [
    "proteccion-social",
    "fiscales-y-economicos"
  ],
  "congreso-14-20220125-s146-v4": [
    "proteccion-social",
    "fiscales-y-economicos"
  ],
  "congreso-14-20220125-s146-v5": [
    "energia",
    "transporte"
  ],
  "congreso-14-20220125-s146-v6": [
    "energia",
    "transporte"
  ],
  "congreso-14-20230518-s262-v1": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v2": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v3": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v4": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v5": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v6": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v7": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v8": [
    "consumidores"
  ],
  "congreso-14-20230518-s262-v9": [
    "consumidores"
  ],
  "congreso-14-20230124-s230-v1": [
    "proteccion-social",
    "fiscales-y-economicos"
  ],
  "congreso-14-20230124-s230-v2": [
    "proteccion-social",
    "fiscales-y-economicos"
  ],
  "congreso-15-20240620-s49-v19": [
    "proteccion-social",
    "familia-y-conciliacion"
  ],
  "congreso-15-20240110-s15-v3": [
    "proteccion-social",
    "familia-y-conciliacion"
  ],
  "congreso-15-20250910-s130-v10": [
    "laboral",
    "digitales"
  ],
  "congreso-15-20250212-s91-v3": [
    "sanitarios",
    "inmigracion"
  ],
  "congreso-15-20250212-s91-v12": [
    "pensiones",
    "proteccion-social",
    "transporte",
    "fiscales-y-economicos"
  ],
  "congreso-15-20250122-s89-v1": [
    "pensiones",
    "proteccion-social",
    "transporte",
    "fiscales-y-economicos"
  ],
  "congreso-15-20260930-s202-v1": [
    "inmigracion",
    "internacional"
  ],
  "congreso-15-20260930-s202-v2": [
    "energia",
    "fiscales-y-economicos"
  ],
  "congreso-15-20260930-s202-v3": [
    "energia",
    "consumidores"
  ],
  "congreso-15-20260930-s202-v4": [
    "energia",
    "consumidores"
  ],
  "congreso-15-20260930-s202-v5": [
    "energia",
    "consumidores"
  ],
  "congreso-15-20260930-s202-v6": [
    "seguridad"
  ],
  "congreso-15-20260930-s202-v7": [
    "seguridad"
  ],
  "congreso-15-20260930-s202-v8": [
    "seguridad"
  ],
  "congreso-15-20260930-s202-v9": [
    "seguridad"
  ],
  "congreso-15-20260930-s202-v10": [
    "igualdad-y-no-discriminacion",
    "infancia"
  ],
  "congreso-15-20260930-s202-v11": [
    "internacional"
  ],
  "congreso-15-20260930-s202-v12": [
    "internacional",
    "derechos-ciudadanos"
  ],
  "congreso-15-20260930-s202-v13": [
    "internacional"
  ],
  "congreso-15-20260930-s202-v14": [
    "internacional",
    "transporte"
  ],
  "congreso-15-20260930-s202-v15": [
    "infancia",
    "internacional",
    "derechos-ciudadanos"
  ],
  "congreso-15-20260930-s202-v16": [
    "internacional"
  ],
  "congreso-15-20260930-s202-v17": [
    "energia",
    "transparencia"
  ],
  "congreso-15-20260930-s202-v18": [
    "igualdad-y-no-discriminacion"
  ],
  "congreso-15-20260930-s202-v19": [
    "educativos"
  ],
  "congreso-15-20260930-s202-v20": [
    "transparencia",
    "instituciones"
  ],
  "congreso-15-20260930-s202-v21": [
    "justicia",
    "instituciones"
  ],
  "congreso-15-20260929-s201-v1": [
    "justicia"
  ],
  "congreso-15-20260929-s201-v2": [
    "transporte"
  ],
  "congreso-15-20260923-s200-v1": [
    "transporte"
  ],
  "congreso-15-20260923-s200-v2": [
    "familia-y-conciliacion"
  ],
  "congreso-15-20260923-s200-v3": [
    "sanitarios",
    "laboral"
  ],
  "congreso-15-20260923-s200-v4": [
    "educativos"
  ],
  "congreso-15-20260923-s200-v5": [
    "educativos"
  ],
  "congreso-15-20260212-s159-v1": [
    "justicia"
  ],
  "congreso-15-20260212-s159-v2": [
    "justicia"
  ],
  "congreso-15-20260210-s157-v1": [
    "instituciones"
  ],
  "congreso-15-20260210-s157-v2": [
    "fiscales-y-economicos"
  ],
  "congreso-15-20260127-s156-v1": [
    "proteccion-social",
    "fiscales-y-economicos"
  ],
  "congreso-15-20260127-s156-v2": [
    "transporte"
  ],
  "congreso-15-20260127-s156-v3": [
    "transporte"
  ]
};
