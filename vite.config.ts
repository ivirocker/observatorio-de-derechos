import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { siteBase } from './config/site-base.ts';
import { pagesPublication } from './config/pages-publication.ts';
import { catalogPublication } from './config/catalog-publication.ts';
import { pwaPublication } from './config/pwa-publication.ts';
import { editorialAddress } from './src/data/corrections.ts';

export default defineConfig(({ mode }) => {
  const base = siteBase(mode);
  const publicMailbox = 'VITE_OBSERVATORIO_CORRECTIONS_EMAIL';
  const { [publicMailbox]: mailbox } = loadEnv(mode, process.cwd(), publicMailbox);
  return {
    base,
    appType: 'mpa',
    envPrefix: [],
    define: { ['import.meta.env.' + publicMailbox]: JSON.stringify(editorialAddress(mailbox) ?? '') },
    plugins: [react(), pagesPublication(mode, base), catalogPublication(), pwaPublication()],
  };
});
