// Cuts the raw clips from scripts/record.mjs into the films, previews and posters in assets/demos. Needs ffmpeg and cwebp.
// Cuts only: no clip is sped up, and nothing is drawn over the pages except the pointer. Usage: node scripts/edit-demos.mjs [name ...]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { run } from './recorder.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = process.env.UNFRAME_RECORDINGS ?? path.join(os.tmpdir(), 'unframe-recordings');
const out = path.join(root, 'assets/demos');
fs.mkdirSync(out, { recursive: true });
const clip = (name) => path.join(raw, `${name}.mp4`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(`file://${path.join(root, 'scripts/assets/endcard.html')}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(raw, 'end.png') });
await browser.close();
await run('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', path.join(raw, 'end.png'), '-t', '2.6', '-r', '60', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '12', clip('end')]);

/** [clip, from, to] in seconds. `side` puts clips next to each other. */
const FILMS = {
  'unframe-showreel': { cuts: [['film', 0.4, 4.4], ['magazine', 0.5, 3.4], ['map', 0.5, 4.6], ['gallery', 0.4, 4.6], ['wall', 1.6, 5.6], ['planner', 4.1, 7.6], ['dress', 1, 6.4], ['rubbing', 0.4, 3.2], ['end', 0, 2.6]], poster: 3.4, gif: { cuts: [['film', 1.2, 3.8], ['map', 0.6, 2.8], ['gallery', 0.8, 3], ['wall', 2.7, 5], ['dress', 1.1, 5.3], ['rubbing', 0.8, 2.6]], colours: 128, fps: 12, width: 720 } },
  'parallax-preview': { cuts: [['dawn', 0.2, 11], ['layers', 0.6, 99]], poster: 4.4, gif: { cuts: [['dawn', 0.7, 6.8]], colours: 80, fps: 12, width: 600 } },
  'kubai-interactions': { cuts: [['icons', 0.1, 99], ['states', 0.2, 99], ['navigation', 0.2, 5.4]], poster: 3, gif: { cuts: [['icons', 0.3, 8.4]], colours: 64, fps: 20 } },
  'scroll-storytelling': { cuts: [['route', 0.2, 99], ['map', 2.9, 99]], poster: 4, gif: { cuts: [['map', 3, 10.4]], colours: 48, fps: 12, width: 720 } },
  'interface-transitions': { cuts: [['gallery', 0.2, 99], ['wall', 0.2, 99], ['dress', 0.4, 99]], poster: 2.4, gif: { cuts: [['wall', 1.8, 8.6]], colours: 64 } },
  'one-brief': { cuts: [['film', 0.2, 99], ['magazine', 0.3, 99], ['map', 0.3, 99]], poster: 3 },
  'before-after': { side: ['pair-before', 'pair-after'], size: [960, 1080], poster: 3.4, gif: { side: ['pair-before', 'pair-after'], from: 0.4, to: 10, colours: 80 } },
  'mobile-preview': { side: ['phone-dawn', 'phone-map', 'phone-wall'], size: [500, 1080], gap: 70, poster: 2.6, gif: { side: ['phone-dawn', 'phone-map', 'phone-wall'], from: 0.4, to: 6.6, colours: 128, fps: 12, width: 600 } },
};

const chain = ({ cuts, side, size, gap = 0, from = 0, to = 99 }) => {
  const names = cuts ? cuts.map((c) => c[0]) : side;
  const inputs = names.flatMap((n) => ['-i', clip(n)]);
  if (cuts) return { inputs, graph: `${cuts.map(([, a, b], i) => `[${i}:v]trim=${a}:${b},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1,fps=60[c${i}]`).join(';')};${cuts.map((_, i) => `[c${i}]`).join('')}concat=n=${cuts.length}[v]` };
  const pad = gap ? `,pad=iw+${gap * 2}:ih+${gap * 2}:${gap}:${gap}:color=0x15171a` : '';
  return { inputs, graph: `${side.map((_, i) => `[${i}:v]trim=${from}:${to},setpts=PTS-STARTPTS,setsar=1,fps=60${pad}[c${i}]`).join(';')};${side.map((_, i) => `[c${i}]`).join('')}hstack=inputs=${side.length}:shortest=1[v]`, size };
};
const kb = (file) => `${Math.round(fs.statSync(file).size / 1024)} kB`;

const only = process.argv.slice(2);
await Promise.all(Object.entries(FILMS).filter(([n]) => !only.length || only.includes(n)).map(async ([name, { poster, gif, ...film }]) => {
  const mp4 = path.join(out, `${name}.mp4`);
  const { inputs, graph } = chain(film);
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${graph};[v]scale='min(1920,iw)':-2:flags=lanczos,format=yuv420p[o]`, '-map', '[o]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-threads', '3', '-movflags', '+faststart', '-map_metadata', '-1', mp4]);
  const png = path.join(raw, `${name}-poster.png`);
  await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(poster), '-i', mp4, '-frames:v', '1', png]);
  await run('cwebp', ['-quiet', '-q', '82', '-resize', '1280', '0', png, '-o', path.join(out, `${name}.webp`)]);
  let line = `${name}: ${kb(mp4)}`;
  if (gif) {
    const { inputs: from, graph: g } = chain({ ...film, ...gif });
    const file = path.join(out, `${name}.gif`);
    await run('ffmpeg', ['-v', 'error', '-y', ...from, '-filter_complex', `${g};[v]fps=${gif.fps ?? 15},scale=${gif.width ?? 800}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=${gif.colours}:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, '-map_metadata', '-1', file]);
    line += `, GIF ${kb(file)}`;
  }
  console.log(line);
}));
