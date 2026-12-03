import { expect, test as base } from '@playwright/test';
import { preview } from 'vite';
import { pagesSite } from '../../config/site-base.ts';

export const test = base.extend<object, { previewURL: string }>({
  previewURL: [
    async ({}, use) => {
      const live = process.env.PLAYWRIGHT_PUBLIC_URL;
      if (live) {
        if (new URL(live).href !== pagesSite) throw new Error('La URL de prueba debe coincidir con el destino de Pages.');
        await use(pagesSite);
        return;
      }
      const server = await preview({
        mode: 'pages',
        preview: { host: '127.0.0.1', port: 0, strictPort: true },
      });

      try {
        const address = server.httpServer.address();
        if (!address || typeof address === 'string') throw new Error('La vista previa no obtuvo un puerto.');
        await use('http://127.0.0.1:' + address.port + server.config.base);
      } finally {
        await server.close();
      }
    },
    { scope: 'worker' },
  ],
  baseURL: async ({ previewURL }, use) => {
    await use(previewURL);
  },
});

export { expect };
