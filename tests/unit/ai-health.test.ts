import { expect, it, vi } from 'vitest';
import { inspectAiHealth } from '../../automation/ai/health.ts';
it('no infiere ni expone secretos al comprobar la cuenta', async () => {
  const request = vi.fn<typeof fetch>(async () => Response.json({ success: true, result: [] }));
  const result = await inspectAiHealth({ OBSERVATORIO_AI_ENABLED: 'true', CLOUDFLARE_ACCOUNT_ID: 'a'.repeat(32),
    CLOUDFLARE_API_TOKEN: 'secreto-prueba' }, request);
  expect(result).toMatchObject({ enabled: true, credentialsConfigured: true, freePlan: 'confirmed', archiveKeyValid: false, ready: false });
  expect(request).toHaveBeenCalledTimes(1);
  expect(String(request.mock.calls[0]?.[0])).toContain('/subscriptions');
  expect(JSON.stringify(result)).not.toContain('secreto-prueba');
});
it('no conecta si faltan las credenciales', async () => {
  const request = vi.fn<typeof fetch>();
  expect(await inspectAiHealth({}, request)).toMatchObject({ enabled: false, freePlan: 'not-configured', ready: false });
  expect(request).not.toHaveBeenCalled();
});
