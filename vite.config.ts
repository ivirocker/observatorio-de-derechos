import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteBase } from './config/site-base.ts';

export default defineConfig(({ mode }) => ({ base: siteBase(mode), plugins: [react()] }));
