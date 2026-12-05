import { describe, expect, it } from 'vitest';
import { classifyLink } from '../../automation/history/audit-congress-links.ts';
describe('auditoría HTTP de fuentes', () => {
  it('distingue bloqueos, errores transitorios y documentos realmente ausentes', () => {
    const url = 'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/A/BOCG-14-A-134-5.PDF';
    expect(classifyLink(403, 'text/html', url)).toBe('blocked');
    expect(classifyLink(404, 'text/html', url)).toBe('missing');
    expect(classifyLink(503, 'text/html', url)).toBe('temporary');
    expect(classifyLink(200, 'text/html', url)).toBe('unexpected');
    expect(classifyLink(206, 'application/pdf', url)).toBe('accessible');
  });
});
