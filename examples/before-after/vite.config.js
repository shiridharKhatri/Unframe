import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@motion': at('../../packages/motion-engine/src') }, dedupe: ['react', 'react-dom'] },
  build: { rolldownOptions: { input: ['index.html', 'before/index.html', 'after/index.html'].map(at) } },
  server: { port: 5185, fs: { allow: ['../..'] } },
});
