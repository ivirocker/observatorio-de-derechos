import { describe, expect, it } from 'vitest';
import { extractAmendmentExcerpt } from '../../automation/history/amendment-excerpts.ts';
import { parseCongressYear, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
const row: CongressRegisterVote = { url: 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion267/20230518/Votacion010/VOT_20230518120100.json',
  title: 'Proyecto de ley', subject: null, heading: null, date: '2023-05-18', retrievedOn: '2026-12-05', sha256: 'a'.repeat(64),
  dossier: '121/000134', subsection: ['Enmiendas presentadas por el Grupo Parlamentario Ciudadanos', 'Enmienda 85.'],
  byAssent: 'no', tallies: { for: 1, against: 2, abstentions: 0 }, groups: [] };
const doc = 'Expediente 121/000134\n\fENMIENDA NÚM. 85\nFIRMANTE:\nGrupo Parlamentario Ciudadanos\nAl artículo 35\nSe propone sustituir el apartado quinto por una nueva redacción.\nJUSTIFICACIÓN\nOtra explicación\nENMIENDA NÚM. 86\nOtro texto.';
const url = 'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF';
describe('extractos de enmiendas individuales', () => {
  it('conserva fragmento y página de la publicación exacta', () => {
    const result = extractAmendmentExcerpt(doc, row, row.dossier!, url, 'b'.repeat(64));
    expect(result).toMatchObject({ url: url + '#page=2', amendment: 85, dossier: row.dossier,
      text: 'Al artículo 35 Se propone sustituir el apartado quinto por una nueva redacción.' });
    expect(parseCongressYear([{ ...row, publicationExcerpt: result }], '2023')[0]?.publicationExcerpt).toEqual(result);
  });
  it('no inventa citas si falta identidad, si hay varios expedientes o si el grupo no coincide', () => {
    for (const text of [doc.replace('000134', '000135'), doc + '\n121/000135', doc.replace('Ciudadanos', 'Socialista'), doc + '\nENMIENDA NÚM. 85']) {
      expect(extractAmendmentExcerpt(text, row, row.dossier!, url, 'b'.repeat(64))).toBeUndefined();
    }
    expect(extractAmendmentExcerpt(doc, { ...row, subsection: ['Enmiendas 85 y 86.'] }, row.dossier!, url, 'b'.repeat(64))).toBeUndefined();
  });
});
