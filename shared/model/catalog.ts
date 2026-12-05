import type { DataHistory, DatasetManifest, ParliamentaryVote } from './dataset.ts';
import type { ChangeAssessment } from '../analysis/assessment.ts';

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
  id?: string;
  chamber: string;
  legislature?: string;
  sessionKey?: string;
  itemKey?: string;
  evidenceIds?: string[];
  parties?: string[];
  groups?: {
    name: string; parties: string[]; for: number | null; against: number | null; abstentions: number | null;
    references: string[]; affiliationReferences: string[];
  }[];
  stage?: ParliamentaryVote['stage'];
  subject?: string;
  outcome?: 'approved' | 'rejected' | 'other' | 'unknown';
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
  categoryId?: string;
  collectives: string[];
  collectiveIds?: string[];
  legalReference: string;
  lawTitle?: string;
  lawRank?: string;
  legalStatus?: 'in-force' | 'partly-in-force' | 'repealed' | 'not-yet-effective' | 'unknown';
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
  scopedImpacts?: {
    id: string; collectives: string[]; status: string; direction: string; explanation: string; references: string[];
    documentaryStatus: ChangeAssessment['effects'][number]['documentaryStatus'];
    method: ChangeAssessment['effects'][number]['method'];
    comparison: (NonNullable<ChangeAssessment['effects'][number]['comparison']> & { article: string }) | null;
  }[];
  assessment?: Pick<ChangeAssessment, 'classification' | 'interpretation' | 'justification' | 'evidenceIds'> & {
    byCollective: (ChangeAssessment['byCollective'][number] & { name: string })[];
  };
  approvalReferences?: string[];
  milestones?: { kind: 'approval' | 'publication' | 'entryIntoForce' | 'repeal'; date: string; references: string[] }[];
  documentedActions?: {
    id: string; role: 'initiative' | 'implementation'; actor: string; eventOn: string; text: string; references: string[];
  }[];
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
  history?: Pick<DataHistory, 'updates' | 'corrections'>;
  coverage?: {
    id: string;
    institution: string;
    category: string | null;
    periodStart: string;
    periodEnd: string;
    status: 'reviewed' | 'partial' | 'unreviewed' | 'failed';
    note: string;
    includedCount: number;
    expectedCount?: number | null;
    verification?: string;
    source: Evidence | null;
  }[];
}

export function releasePath(manifest: Manifest): string {
  return 'releases/' + manifest.dataVersion + '/changes.json';
}
