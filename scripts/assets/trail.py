"""Finds a ridge walk in the rendered terrain whose stops lie at the heights of real camps, and stores the terrain as a small picture.
Height is 16 bit: red holds the high byte, green the low one. Usage: python3 trail.py <terrain-dir> <height.png> <trail.json>"""
import json
import sys
from heapq import heappop, heappush

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

src, png_out, json_out = sys.argv[1:4]
LOW, HIGH, N = 1400, 6993, 300
STOPS = [1770, 2100, 2600, 2990, 3580, 4500]

h = np.load(f'{src}/peak.npy').astype(float)
i = np.linspace(0, h.shape[0] - 1, N)
z = gaussian_filter(map_coordinates(h, np.meshgrid(i, i, indexing='ij'), order=1), 1.3)
z = (z - z.min()) / (z.max() - z.min())
v = (z * 65535).astype(int)
image = np.zeros((N, N, 3), np.uint8)
image[..., 0], image[..., 1] = v >> 8, v & 255
Image.fromarray(image).save(png_out, optimize=True)
m = LOW + z * (HIGH - LOW)

# Ridges are higher than their surroundings. Walking on them is cheap, walking down again is not.
ridge = z - gaussian_filter(z, 9)
near = lambda a, b: (np.abs(m - a) < b)


def climb(start, goal):
    cost, back, heap = {start: 0.0}, {}, [(0.0, start)]
    while heap:
        c, u = heappop(heap)
        if m[u] >= goal:
            path = [u]
            while path[-1] != start:
                path.append(back[path[-1]])
            return c, path[::-1]
        if c > cost[u]:
            continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                w = (u[0] + dy, u[1] + dx)
                if w == u or not (8 <= w[0] < N - 8 and 8 <= w[1] < N - 8):
                    continue
                step, rise = np.hypot(dx, dy), m[w] - m[u]
                k = c + step * (1 + (abs(rise) / step / 30) ** 2) + (max(0, -rise) * 0.5) + step * max(0, 0.03 - ridge[w]) * 60
                if k < cost.get(w, 1e18):
                    cost[w] = k; back[w] = u; heappush(heap, (k, w))
    return 1e18, []


best = None
ys, xs = np.where(near(STOPS[0], 12))
order = np.random.default_rng(3).permutation(len(ys))[:160]
for k in order:
    start = (int(ys[k]), int(xs[k]))
    if not (20 < start[0] < N - 20 and 20 < start[1] < N - 20):
        continue
    c, path = climb(start, STOPS[-1])
    if len(path) < 50:
        continue
    drop = -np.minimum(0, np.diff([m[p] for p in path])).sum()
    score = drop - len(path) * 4
    if best is None or score < best[0]:
        best = (score, path, drop)
score, path, drop = best
p = np.array(path, float)[:, ::-1] * 1000 / (N - 1)
p = np.stack([gaussian_filter(p[:, k], 1.6, mode='nearest') for k in (0, 1)], 1)
length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]) / 1
total = length[-1]
heights = map_coordinates(m, (p[:, ::-1] * (N - 1) / 1000).T, order=1)
stops, at = [], 0
for s in STOPS:
    at = next((j for j in range(at, len(heights)) if heights[j] >= s - 15), len(heights) - 1)
    stops.append({'t': round(float(length[at] / total), 4), 'x': round(float(p[at][0]), 1), 'y': round(float(p[at][1]), 1), 'height': s})
    print(s, round(float(heights[at])), stops[-1])
json.dump({'low': LOW, 'high': HIGH, 'path': 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p), 'stops': stops, 'profile': [round(float(np.interp(t, length / total, heights))) for t in np.linspace(0, 1, 81)]}, open(json_out, 'w'), indent=1)
print('points', len(path), 'downhill', round(drop), 'm')
