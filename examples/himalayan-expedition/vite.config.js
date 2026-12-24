import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@motion': fileURLToPath(new URL('../../packages/motion-engine/src', import.meta.url)) }, dedupe: ['react', 'react-dom', 'gsap'] },
  server: { port: 5181, fs: { allow: ['../..'] } },
});
