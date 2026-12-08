import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures';

const root = new URL('../../public/data/', import.meta.url);
function previousOf(path: string): string {
  const { previousDataVersion } = JSON.parse(readFileSync(new URL(path, root), 'utf8')) as { previousDataVersion: string };
  return previousDataVersion;
}

const firstPrevious = previousOf('manifest.json');
const firstArchive = 'releases/' + firstPrevious;
const affected = 'releases/' + previousOf(firstArchive + '/manifest.json') + '/history.json';
const preserved = [firstArchive + '/manifest.json', firstArchive + '/history.json'];

for (const kind of ['fallo temporal', 'documento inválido'] as const) {
  test('el archivo de Novedades conserva los documentos válidos ante un ' + kind, async ({ page }) => {
    await page.clock.setFixedTime(new Date(firstPrevious.slice(0, 10) + 'T12:00:00Z'));
    const target = '**/data/' + affected;
    let targetedAttempts = 0;
    await page.route(target, async route => {
      targetedAttempts++;
      if (kind === 'fallo temporal') await route.fulfill({ status: 503 });
      else await route.fulfill({ json: { dataVersion: 'incoherente' } });
    });
    const cachedPaths = () => page.evaluate(async () => {
      const cache = await caches.open('observatorio-news-archive-v1');
      return (await cache.keys()).map(request => request.url.split('/data/')[1]);
    });
    await page.goto('./#/novedades');
    const news = page.locator('.news-page');
    await expect(news).toHaveAttribute('data-news-state', 'partial');
    expect(targetedAttempts).toBe(1);
    expect(await cachedPaths()).toEqual(expect.arrayContaining(preserved));
    expect(await cachedPaths()).not.toContain(affected);

    // Reopen on the same origin; the first valid archive fragment remains available
    // without a network request while the affected document is retried.
    let redundantAttempts = 0;
    await page.route('**/data/' + firstArchive + '/*.json', async route => {
      redundantAttempts++;
      await route.fulfill({ status: 503 });
    });
    await page.unroute(target);
    await page.reload();
    await expect(news).toHaveAttribute('data-news-state', 'ready');
    expect(redundantAttempts).toBe(0);
    expect(await cachedPaths()).toContain(affected);
  });
}
