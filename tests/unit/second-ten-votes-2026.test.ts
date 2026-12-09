import { readFileSync } from 'node:fs';
import { expect,test } from 'vitest';
import { congressSourceKey, parseCongressYear } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { reviewedCongressFact } from '../../shared/data/reviewed-congress-facts.ts';
import { readableSourceUrl } from '../../src/data/readable-sources';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { relatedCitizenVotes } from '../../src/data/related-vote-context';
import { publicCongressVotes } from '../../src/data/congress-votes';

const receipts = [
  [
    "congreso-15-20260916-s198-v16",
    "130/000052",
    "transparencia",
    [
      155,
      179,
      12
    ],
    "rejected"
  ],
  [
    "congreso-15-20260916-s198-v37",
    "121/000064",
    "proteccion-social",
    [
      162,
      179,
      6
    ],
    "rejected"
  ],
  [
    "congreso-15-20260916-s198-v38",
    "121/000064",
    "proteccion-social",
    [
      338,
      2,
      6
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v39",
    "121/000064",
    "proteccion-social",
    [
      195,
      150,
      1
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v41",
    "121/000064",
    "proteccion-social",
    [
      174,
      157,
      15
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v43",
    "121/000064",
    "laboral",
    [
      197,
      149,
      0
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v44",
    "121/000064",
    "familia-y-conciliacion",
    [
      345,
      0,
      0
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v45",
    "121/000064",
    "autonomos",
    [
      345,
      0,
      0
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v52",
    "121/000064",
    "pensiones",
    [
      201,
      144,
      1
    ],
    "approved"
  ],
  [
    "congreso-15-20260916-s198-v53",
    "121/000064",
    "laboral",
    [
      164,
      182,
      0
    ],
    "rejected"
  ]
] as const;

test('segundo lote de diez actos de 2026 con identidad, recuento y explicación documental', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json','utf8')),'2026');
  const selected = rows.filter(row=>receipts.some(([id])=>id===congressSourceKey(row.url)?.id));
  expect(selected).toHaveLength(10);
  const {votes} = publicCongressVotes([],undefined,selected);
  expect(votes).toHaveLength(10);
  for(const [id,dossier,topic,[yes,no,abstentions],outcome] of receipts) {
    const row=selected.find(x=>congressSourceKey(x.url)?.id===id)!;
    expect(registerScope(row).state).toBe('included');
    expect(reviewedCongressFact(row)?.sources.length).toBeGreaterThan(1);
    expect(reviewedCongressFact(row)?.sources.every(url=>Boolean(readableSourceUrl(url)))).toBe(true);
    const vote=votes.find(x=>x.id===id)!;
    expect(vote.dossier).toBe(dossier);
    expect(vote.topics[0]).toBe(topic);
    expect(vote.outcome).toBe(outcome);
    expect(voteLegalStatus(vote)[0]?.status).toBe(id.endsWith('-v16')?'repealed':outcome==='rejected'?'rejected':'scope-documented');
    if(id.endsWith('-v16')) {
      const status=voteLegalStatus(vote)[0]!;
      expect(status.reviewedOn).toBe('2026-12-08');
      expect(status.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19419');
      expect(status.dates).toContainEqual({label:'Acuerdo de derogación',date:'2026-09-16',source:'https://www.congreso.es/es/opendata/votaciones?targetDate=16%2F09%2F2026&targetLegislatura=XV'});
      expect(status.dates).toContainEqual({label:'Publicación de la resolución de derogación en el BOE',date:'2026-09-18',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19419'});
      expect(status.dates).toContainEqual({label:'Entrada en vigor',date:'2026-08-27',verifiedInBoe:true,source:'https://www.boe.es/buscar/act.php?id=BOE-A-2026-18148'});
    }
    if(outcome==='approved') expect(voteLegalStatus(vote)[0]?.dates).toContainEqual({label:'Entrada en vigor',date:'2026-10-23',verifiedInBoe:true,source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528'});
    expect(relatedCitizenVotes(vote,votes).every(link=>link.id!==vote.id)).toBe(true);
    expect(vote.tallies).toEqual({for:yes,against:no,abstentions});
    expect(vote.explanation?.fact?.consequence).toBeTruthy();
    for(const key of ['for','against','abstentions'] as const) {
      expect(vote.groups.every(group=>group.tallies[key]!==null)).toBe(true);
      expect(vote.groups.reduce((n,group)=>n+(group.tallies[key]??0),0)).toBe(vote.tallies[key]);
    }
  }
});
