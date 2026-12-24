import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const examples = at('../examples');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };

/** The examples live under /examples/. In development they come from their last build, in a build they are copied in. */
const withExamples = () => ({
  name: 'unframe-examples',
  configureServer(server) {
    server.middlewares.use('/examples', (request, response, next) => {
      const [, name, ...rest] = decodeURIComponent(request.url.split('?')[0]).split('/');
      const base = path.join(examples, name ?? '', 'dist');
      let file = path.join(base, ...rest);
      if (!name || !file.startsWith(examples)) return next();
      if (!rest.at(-1)) file = path.join(file, 'index.html'); // also for /examples/one-brief/cinematic/
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        response.writeHead(404, { 'content-type': 'text/plain' });
        return response.end('This example is not built yet. Run: npm run build:sites');
      }
      response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(response);
    });
  },
  closeBundle() {
    for (const name of fs.readdirSync(examples)) {
      const from = path.join(examples, name, 'dist');
      if (fs.existsSync(from)) fs.cpSync(from, path.join(at('./dist/examples'), name), { recursive: true });
    }
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), withExamples()],
  resolve: { alias: { '@motion': at('../packages/motion-engine/src'), '@design': at('../packages/design-engine'), '@root': at('..') }, dedupe: ['react', 'react-dom', 'gsap'] },
  build: { chunkSizeWarningLimit: 900 },
  server: { port: 5180, fs: { allow: ['..'] } },
});
