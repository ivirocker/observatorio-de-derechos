/**
 * Composición del registro nominal oficial por acto, incluidos «No vota».
 * Perfiles compactados: el mismo reparto solo se reutiliza en los actos comprobados.
 * Las fuentes se resuelven desde la identidad de cada acto en el registro del Congreso.
 * 11-02-2020: el acta nominal es incompleta (faltan tres no votantes en el
 * listado). Cotejo de Grupo Socialista con el apartado de altas y bajas de
 * la [Memoria XIV](https://app.congreso.es/est_memoriaXIV/resource?id=01%2F03.pdf).
 * 04-02-2020: las dos entradas de grupo vacío no se atribuyen a ningún grupo.
 * Medel y Pita adquirieron la condición de diputadas el día 4; alta formal
 * en GCUP-EC-GC el día 5 (BOCG-14-D-30, pp. 3-5). Los 33 escaños de ese
 * grupo el día 4 se mantienen; las dos altas completaron 35 al día siguiente.
 * Fuente: https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5
 */
const profiles = {
  a: { GP:137, GS:121, GVOX:32, GSUMAR:26, GMx:9, GJxCAT:7, GR:7, 'GEH Bildu':6, 'GV (EAJ-PNV)':5 },
  b: { GP:137, GS:121, GVOX:33, GSUMAR:26, GMx:8, GJxCAT:7, GR:7, 'GEH Bildu':6, 'GV (EAJ-PNV)':5 },
  c: { GP:137, GS:120, GVOX:33, GSUMAR:26, GMx:9, GJxCAT:7, GR:7, 'GEH Bildu':6, 'GV (EAJ-PNV)':5 },
  d: { GP:137, GS:120, GVOX:33, GSUMAR:27, GMx:8, GJxCAT:7, GR:7, 'GEH Bildu':6, 'GV (EAJ-PNV)':5 },
  e: { GS:120, GP:88, GVOX:52, 'GCUP-EC-GC':33, GR:13, GPlu:12, GMx:11, GCs:9, 'GV (EAJ-PNV)':6, 'GEH Bildu':5 },
  f: { GS:120, GP:88, GVOX:52, 'GCUP-EC-GC':34, GR:13, GPlu:12, GMx:10, GCs:9, 'GV (EAJ-PNV)':6, 'GEH Bildu':5 },
  g: { GS:120, GP:88, GVOX:52, 'GCUP-EC-GC':35, GR:13, GPlu:12, GCs:10, GMx:9, 'GV (EAJ-PNV)':6, 'GEH Bildu':5 },
  h: { GS:117, GP:88, GVOX:52, 'GCUP-EC-GC':35, GR:13, GPlu:12, GCs:10, GMx:9, 'GV (EAJ-PNV)':6, 'GEH Bildu':5 },
  i: { GS:120, GP:88, GVOX:52, 'GCUP-EC-GC':33, GR:13, GPlu:12, GCs:10, GMx:9, 'GV (EAJ-PNV)':6, 'GEH Bildu':5 },
};
const checked: Record<keyof typeof profiles, string[]> = {
  a: ['15-20260930-s202-v10','15-20260929-s201-v1','15-20260929-s201-v2','15-20260923-s200-v10'],
  b: ['15-20260210-s157-v1','15-20240110-s15-v3'],
  c: ['15-20260127-s156-v1','15-20260127-s156-v2','15-20250910-s130-v10'],
  d: ['15-20250212-s91-v12','15-20250122-s89-v1','15-20240620-s49-v19'],
  e: ['14-20230518-s262-v1','14-20230518-s262-v2','14-20230518-s262-v4','14-20230518-s262-v7',
    '14-20230124-s230-v3','14-20230124-s230-v1','14-20220825-s196-v2','14-20220609-s186-v68'],
  f: ['14-20220203-s149-v1','14-20220203-s149-v2','14-20220201-s147-v3','14-20220125-s146-v3','14-20220125-s146-v5','14-20220125-s146-v1'],
  g: ['14-20210318-s85-v11','14-20210318-s85-v1','14-20210318-s85-v12','14-20210128-s70-v1','14-20201015-s50-v16','14-20200220-s10-v1','14-20200218-s8-v2'],
  h: ['14-20200211-s6-v10'],
  i: ['14-20200204-s5-v3','14-20200204-s5-v6','14-20200204-s5-v4'],
};

export const reviewedCongressSeats = new Map(
  (Object.keys(checked) as (keyof typeof checked)[]).flatMap(key => {
    const groups = Object.entries(profiles[key]).map(([label, seats]) => ({ label, seats }));
    return checked[key].map(id => ['congreso-' + id, groups] as const);
  }),
);
