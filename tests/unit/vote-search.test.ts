import { describe, expect, it } from 'vitest';
import { matchesVoteSearch, normalizeVoteSearch, voteSearchTerms } from '../../src/data/vote-search';

const finds = (document: string, query: string) =>
  matchesVoteSearch(normalizeVoteSearch(document), voteSearchTerms(query));

describe('búsqueda ciudadana del catálogo', () => {
  it('encuentra términos cotidianos aunque no estén escritos en el texto oficial', () => {
    expect(finds('Medidas para los arrendamientos urbanos y la vivienda habitual', 'alquiler de vivienda')).toBe(true);
    expect(finds('Reforma de la protección por desempleo', 'protección por paro')).toBe(true);
    expect(finds('Ayudas para el alquiler de vivienda', 'arrendamientos')).toBe(true);
    expect(finds('Prestación destinada a personas desempleadas', 'paro')).toBe(true);
  });

  it('reconoce formas equivalentes de la jornada de 37 horas y media', () => {
    expect(finds('Reducción de la jornada a 37,5 horas', '37.5h')).toBe(true);
    expect(finds('Reducción de la jornada a 37,5 horas', '37,5')).toBe(true);
    expect(finds('Expediente 137/000005, convalidado', '37,5')).toBe(false);
    expect(finds('Reducción de la jornada a treinta y siete horas y media', '37,5 horas')).toBe(true);
    expect(finds('Jornada laboral de 37 horas y 30 minutos', '37,5 h')).toBe(true);
    expect(finds('Plazo administrativo de 375 horas', '37,5 horas')).toBe(false);
    expect(finds('Artículo 37.5 del reglamento: plazo de 48 horas', '37,5 horas')).toBe(false);
  });

  it('no confunde homógrafos parciales, temas generales ni condiciones adicionales', () => {
    expect(finds('Recurso de amparo constitucional', 'paro')).toBe(false);
    expect(finds('Paradas de transporte público', 'paro')).toBe(false);
    expect(finds('Empleo y derechos laborales', 'paro')).toBe(false);
    expect(finds('Impuesto sobre la renta', 'alquiler')).toBe(false);
    expect(finds('Subsidio por desempleo', 'paro y discapacidad')).toBe(false);
  });

  it('mantiene expedientes, identificadores y referencias técnicas', () => {
    expect(finds('Expediente 121/000058 · BOE-A-2024-3099', '121/000058')).toBe(true);
    expect(finds('Expediente 121/000058 · BOE-A-2024-3099', 'BOE-A-2024-3099')).toBe(true);
    expect(finds('Ley 12/2023 por el derecho a la vivienda', 'ley 12/2023')).toBe(true);
    expect(finds('Proyecto de ley 112/2023, de 12 de marzo', 'ley 12/2023')).toBe(false);
    expect(finds('Reforma de la Ley 30/2014 de parques nacionales, votada el 12 de marzo de 2023', 'ley 12/2023')).toBe(false);
    expect(finds('Reforma del artículo 49 de la Constitución', 'Art. 49')).toBe(true);
    expect(finds('Cualquier ficha', '')).toBe(true);
  });
});
