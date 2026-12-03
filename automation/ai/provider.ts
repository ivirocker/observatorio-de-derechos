export type ProviderFailureKind = 'quota' | 'configuration' | 'temporary' | 'invalid-response';

export class ProviderFailure extends Error {
  readonly kind: ProviderFailureKind;
  readonly retryAfterMs: number;
  constructor(kind: ProviderFailureKind, message: string, retryAfterMs = 0) {
    super(message);
    this.kind = kind;
    this.retryAfterMs = retryAfterMs;
  }
}

export interface AnalysisRequest {
  system: string;
  data: string;
  schema: Record<string, unknown>;
}

export interface AnalysisProvider {
  readonly id: string;
  readonly model: string;
  readonly usageScope: string;
  checkFreePlan(): Promise<void>;
  reserveFor(request: AnalysisRequest): number;
  generate(request: AnalysisRequest): Promise<unknown>;
}
