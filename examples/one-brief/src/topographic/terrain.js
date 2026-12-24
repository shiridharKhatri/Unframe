// The terrain is one 300 by 300 picture. Red holds the high byte of the height, green the low byte.
import url from '../images/height.png?url';
import { high, low } from './trail.json';

export const N = 300;
const UNIT = 1000 / (N - 1); // the map is 1000 units wide

export async function loadTerrain() {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: N, height: N });
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(image, 0, 0);
  const { data } = pen.getImageData(0, 0, N, N);
  const z = new Float32Array(N * N);
  for (let i = 0; i < z.length; i++) z[i] = low + ((data[i * 4] * 256 + data[i * 4 + 1]) / 65535) * (high - low);
  return z;
}

/** Height in metres at a place on the map, or null outside it. */
export function heightAt(z, x, y) {
  const u = x / UNIT;
  const v = y / UNIT;
  if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return null;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const a = u - i;
  const b = v - j;
  const k = j * N + i;
  return (z[k] * (1 - a) + z[k + 1] * a) * (1 - b) + (z[k + N] * (1 - a) + z[k + N + 1] * a) * b;
}

/** Marching squares. Every cell only looks at the levels that cross it. */
export function contours(z, levels) {
  const paths = levels.map(() => new Path2D());
  const first = levels[0];
  const gap = levels.length > 1 ? levels[1] - levels[0] : 1;
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const k = j * N + i;
      const a = z[k], b = z[k + 1], c = z[k + N + 1], d = z[k + N];
      const from = Math.max(0, Math.ceil((Math.min(a, b, c, d) - first) / gap));
      const to = Math.min(levels.length - 1, Math.floor((Math.max(a, b, c, d) - first) / gap));
      for (let n = from; n <= to; n++) {
        const h = levels[n];
        const cross = [];
        if (a < h !== b < h) cross.push([i + (h - a) / (b - a), j]);
        if (b < h !== c < h) cross.push([i + 1, j + (h - b) / (c - b)]);
        if (d < h !== c < h) cross.push([i + (h - d) / (c - d), j + 1]);
        if (a < h !== d < h) cross.push([i, j + (h - a) / (d - a)]);
        for (let s = 0; s + 1 < cross.length; s += 2) {
          paths[n].moveTo(cross[s][0] * UNIT, cross[s][1] * UNIT);
          paths[n].lineTo(cross[s + 1][0] * UNIT, cross[s + 1][1] * UNIT);
        }
      }
    }
  }
  return paths;
}

export const levelsEvery = (gap) => {
  const first = Math.ceil((low + 60) / gap) * gap;
  return Array.from({ length: Math.floor((high - first) / gap) + 1 }, (_, i) => first + i * gap);
};

/** Light from the north west, on the same numbers. */
export function relief(z, crop, width, height) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const pen = canvas.getContext('2d');
  const image = pen.createImageData(width, height);
  const step = 1.6;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const mx = crop.x + (x / width) * crop.w;
      const my = crop.y + (y / height) * crop.h;
      const h = heightAt(z, mx, my) ?? low;
      const dx = ((heightAt(z, mx + step, my) ?? h) - h) / step;
      const dy = ((heightAt(z, mx, my + step) ?? h) - h) / step;
      const shade = Math.min(1, Math.max(0, (dx * 0.62 + dy * 0.62 + 24) / (24 * 1.7 * Math.hypot(1, dx / 24, dy / 24))));
      const t = Math.min(1, Math.max(0, (h - low) / (high - low) * 1.5));
      const k = (y * width + x) * 4;
      image.data[k] = (22 + t * 199) * (0.3 + shade);
      image.data[k + 1] = (48 + t * 150) * (0.3 + shade);
      image.data[k + 2] = (28 + t * 96) * (0.3 + shade);
      image.data[k + 3] = 255;
    }
  }
  pen.putImageData(image, 0, 0);
  return canvas;
}
