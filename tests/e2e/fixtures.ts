import { expect, test as base } from '@playwright/test';
import { preview } from 'vite';

export const test = base.extend<object, { previewURL: string }>({
  previewURL: [
    async ({}, use) => {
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
