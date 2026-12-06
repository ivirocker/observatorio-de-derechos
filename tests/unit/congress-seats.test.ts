import { expect, it } from 'vitest';
import { groupRepresentation } from '../../automation/sources/congress.ts';
import { reviewedCongressSeats } from '../../shared/data/reviewed-congress-seats.ts';

it('cuenta los escaños de quienes no votaron, sin cambiar el recuento', () => {
  const valid = [{ diputado: 'A', grupo: 'GP', voto: 'Sí' }, { diputado: 'B', grupo: 'GS', voto: 'No' },
    { diputado: 'C', grupo: 'GS', voto: 'No vota' }];
  const official = { present: 2, cast: null, yes: 1, against: 1, abstentions: 0, notVoting: 1 };
  const groups = [{ label: 'GP', tallies: { for: 1, against: 0, abstentions: 0 } },
    { label: 'GS', tallies: { for: 0, against: 1, abstentions: 0 } }];
  expect(groupRepresentation(valid, official, groups)).toEqual([{ label: 'GP', seats: 1 }, { label: 'GS', seats: 2 }]);
  expect(groupRepresentation(valid.slice(0, 2), official, groups)).toBeUndefined();
  expect(groupRepresentation([...valid.slice(0, 2), { ...valid[2], diputado: 'A' }], official, groups)).toBeUndefined();
  expect(groupRepresentation(valid, { ...official, notVoting: 2 }, groups)).toBeUndefined();
});

it('conserva cambios documentados entre legislaturas y dentro de una misma legislatura', () => {
  const seats = (id: string, label: string) => reviewedCongressSeats.get('congreso-' + id)?.find(g => g.label === label)?.seats;
  expect(seats('14-20220825-s196-v2', 'GS')).toBe(120);
  expect(seats('14-20200211-s6-v10', 'GS')).toBe(117);
  expect(seats('15-20250910-s130-v10', 'GVOX')).toBe(33);
  expect(seats('15-20260930-s202-v10', 'GVOX')).toBe(32);
  expect(seats('15-20260930-s202-v10', 'GS')).toBe(121);
  expect(seats('14-20200204-s5-v3', 'Grupo sin identificar')).toBeUndefined();
});
