import type { DatasetManifest } from './dataset.ts';

export interface Manifest {
  schemaVersion: 1;
  dataVersion: string;
  scopeStart: string;
  reviewedOn: string;
  coverage: 'pilot';
}

export interface Evidence {
  id: string;
  institution: string;
  title: string;
  url: string;
  locator: string;
}

export interface Statement {
  text: string;
  references: string[];
}

export interface Effect extends Statement {
  direction: 'ampliación' | 'restricción';
}

export interface Vote {
  chamber: string;
  stage?: 'final' | 'partial' | 'procedural' | 'ratification';
  date: string;
  total: number;
  for: number;
  against: number;
  abstentions: number | null;
  reference: string;
}

export interface Change {
  id: string;
  title: string;
  summary: string;
  category: string;
  collectives: string[];
  legalReference: string;
  affectedArticles: string[];
  jurisdiction: string;
  responsibleInstitution: string;
  approvedOn: string;
  publishedOn: string;
  effectiveOn: string;
  reviewedOn: string;
  verification: 'verificado-documentalmente';
  validity: string;
  before: Statement;
  after: Statement;
  impactEffects: Effect[];
  impactNote: string;
  repealedOn?: string | null;
  impactAssessment?: string;
  scopedImpacts?: { id: string; collectives: string[]; status: string; direction: string; explanation: string; references: string[] }[];
  votes: Vote[];
  references: string[];
}

export interface Release {
  schemaVersion: 1 | 2;
  dataVersion: string;
  evidence: Evidence[];
  changes: Change[];
}

export interface Catalog {
  manifest: Manifest | DatasetManifest;
  release: Release;
  coverage?: {
    id: string;
    institution: string;
    category: string | null;
    periodStart: string;
    periodEnd: string;
    status: 'reviewed' | 'partial' | 'unreviewed' | 'failed';
    note: string;
    includedCount: number;
    source: Evidence | null;
  }[];
}

export function releasePath(manifest: Manifest): string {
  return 'releases/' + manifest.dataVersion + '/changes.json';
}
