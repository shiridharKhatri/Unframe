// Describes an existing project before anything is changed: framework, styling, animation, icons, scripts, risk areas.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const FRAMEWORKS = [
  ['next', 'Next.js'], ['nuxt', 'Nuxt'], ['@sveltejs/kit', 'SvelteKit'], ['astro', 'Astro'], ['@remix-run/react', 'Remix'], ['svelte', 'Svelte'], ['vue', 'Vue'], ['solid-js', 'Solid'], ['react', 'React'],
];
const NOTES = {
  'Next.js': 'Animation code belongs in client components. Start motion in effects and render the finished state on the server.',
  Nuxt: 'Guard browser code with onMounted or import.meta.client and clean up in onBeforeUnmount.',
  SvelteKit: 'Use onMount and return the cleanup. Do not touch window at module level.',
  Astro: 'Prefer plain scripts. Re-run setup on astro:page-load and clean up on astro:before-swap when view transitions are on.',
  React: 'Create in useEffect, return destroy(). StrictMode runs effects twice in development, so setup must be repeatable.',
  Vue: 'Create in onMounted, destroy in onBeforeUnmount.',
  Svelte: 'Use actions or onMount and return destroy.',
};

export function detect(project) {
  const root = path.resolve(project);
  const file = path.join(root, 'package.json');
  let manifest = null;
  try {
    if (fs.existsSync(file)) manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    throw new Error('package.json is not valid JSON. Fix it before changing the design.');
  }
  const dependencies = { ...manifest?.dependencies, ...manifest?.devDependencies };
  const has = (name) => name in dependencies;
  const entries = fs.readdirSync(root).filter((n) => !n.startsWith('.') || n.startsWith('.env'));
  const isEmpty = entries.filter((n) => !['README.md', 'LICENSE', 'node_modules'].includes(n)).length === 0;
  const framework = FRAMEWORKS.find(([name]) => has(name))?.[1] ?? (entries.some((n) => n.endsWith('.html')) ? 'HTML' : null);
  const pick = (map) => Object.entries(map).filter(([name]) => has(name)).map(([, label]) => label);

  let git = null;
  try {
    const status = execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const changed = status.split('\n').filter(Boolean);
    git = { repository: true, uncommitted: changed.length, files: changed.slice(0, 12).map((l) => l.slice(3)) };
  } catch {
    git = { repository: false, uncommitted: 0, files: [] };
  }

  const protectedAreas = [];
  const flag = (pattern, label) => Object.keys(dependencies).some((n) => pattern.test(n)) && protectedAreas.push(label);
  flag(/auth|clerk|passport|supabase|firebase|lucia/, 'authentication');
  flag(/stripe|paypal|braintree|paddle|lemonsqueezy/, 'payments');
  flag(/react-query|swr|apollo|axios|trpc|urql/, 'data fetching');
  flag(/react-hook-form|formik|zod|yup|vee-validate|valibot/, 'forms and validation');
  flag(/router/, 'routing');
  flag(/analytics|gtag|posthog|mixpanel|segment|plausible/, 'analytics');
  flag(/i18n|intl|lingui/, 'translations');
  const serverPaths = ['app/api', 'src/app/api', 'pages/api', 'src/pages/api', 'server', 'src/server', 'api', 'functions', 'netlify/functions', 'supabase', 'prisma', 'drizzle', 'convex', 'middleware.js', 'middleware.ts', 'src/middleware.ts', 'src/hooks.server.js', 'src/hooks.server.ts'].filter((p) => fs.existsSync(path.join(root, p)));
  if (serverPaths.length) protectedAreas.push(`server code and data contracts (${serverPaths.join(', ')})`);
  if (entries.some((n) => n.startsWith('.env'))) protectedAreas.push('environment files (never print or edit them)');

  return {
    root,
    state: isEmpty ? 'empty' : manifest ? 'existing project' : framework === 'HTML' ? 'static site' : 'folder without package.json',
    framework,
    lifecycle: NOTES[framework] ?? null,
    bundler: pick({ vite: 'Vite', webpack: 'webpack', parcel: 'Parcel' }),
    language: has('typescript') || fs.existsSync(path.join(root, 'tsconfig.json')) ? 'TypeScript' : 'JavaScript',
    styling: [...pick({ tailwindcss: 'Tailwind CSS', sass: 'Sass', 'styled-components': 'styled-components', '@emotion/react': 'Emotion', '@vanilla-extract/css': 'vanilla-extract', bootstrap: 'Bootstrap', '@mui/material': 'MUI', '@chakra-ui/react': 'Chakra UI' })],
    animation: pick({ gsap: 'GSAP', motion: 'Motion', 'framer-motion': 'Framer Motion', lenis: 'Lenis', 'locomotive-scroll': 'Locomotive Scroll', three: 'Three.js', '@react-three/fiber': 'React Three Fiber', animejs: 'Anime.js', aos: 'AOS' }),
    icons: Object.keys(dependencies).filter((n) => /icon|lucide|feather|fortawesome|kubai/.test(n)),
    scripts: manifest?.scripts ?? {},
    protected: [...new Set(protectedAreas)],
    git,
  };
}
