import { expect, it } from 'vitest';
import { workersAiStatus } from '../../automation/ai/workers-ai.ts';

it('muestra el estado de IA sin revelar valores', () => {
  expect(workersAiStatus({})).toBe('sin configurar');
  expect(workersAiStatus({ CLOUDFLARE_AI_MODEL: 'modelo-ejemplo' })).toBe('configuración incompleta');
});
