"""Draws the expedition map from the same terrain the pictures use: contour lines and a walkable route. Output: map.svg and route.json.
Usage: python3 contours.py <terrain-dir> <svg-out> <json-out>"""
import json
import sys
from heapq import heappop, heappush

import numpy as np
from contourpy import contour_generator
from scipy.ndimage import gaussian_filter, map_coordinates

src, svg_out, json_out = sys.argv[1:4]
h = np.load(f'{src}/peak.npy').astype(float)
n = 260
i = np.linspace(0, h.shape[0] - 1, n)
z = gaussian_filter(map_coordinates(h, np.meshgrid(i, i, indexing='ij'), order=1), 1.6)
z = (z - z.min()) / (z.max() - z.min())
S = 1000 / (n - 1)


def simplify(p, tol):
    keep = np.zeros(len(p), bool); keep[[0, -1]] = True
    stack = [(0, len(p) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        d = p[b] - p[a]; L = np.hypot(*d)
        q = p[a + 1:b] - p[a]
        dist = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1])
        k = int(dist.argmax())
        if dist[k] > tol:
            k += a + 1; keep[k] = True; stack += [(a, k), (k, b)]
    return p[keep]


gen = contour_generator(z=z)
light, heavy = [], []
levels = np.linspace(0.04, 0.97, 32)
for k, level in enumerate(levels):
    for line in gen.lines(level):
        if len(line) < 14:
            continue
        p = simplify(line * S, 0.9)
        (heavy if k % 5 == 0 else light).append('M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in p))

# The route: the cheapest walk between places, where climbing costs more than distance.
def walk(a, b):
    cost = {a: 0.0}; back = {}; heap = [(0.0, a)]
    while heap:
        c, u = heappop(heap)
        if u == b:
            break
        if c > cost[u]:
            continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                v = (u[0] + dy, u[1] + dx)
                if v == u or not (0 <= v[0] < n and 0 <= v[1] < n):
                    continue
                step = np.hypot(dx, dy)
                w = c + step * (1 + (abs(z[v] - z[u]) / step * 75) ** 1.6) + z[v] * 0.25
                if w < cost.get(v, 1e18):
                    cost[v] = w; back[v] = u; heappush(heap, (w, v))
    path = [b]
    while path[-1] != a:
        path.append(back[path[-1]])
    return path[::-1]


# Clockwise in the picture: up one side, over a saddle behind the summit, down the other.
places = [tuple(int(v * (n - 1)) for v in p) for p in ((0.95, 0.86), (0.80, 0.80), (0.66, 0.86), (0.50, 0.80), (0.34, 0.78), (0.24, 0.66), (0.20, 0.50), (0.24, 0.34), (0.38, 0.17), (0.60, 0.12), (0.84, 0.16))]
points, stops = [], [0]
for a, b in zip(places, places[1:]):
    leg = walk(a, b)
    points += leg[(1 if points else 0):]
    stops.append(len(points) - 1)
p = np.array(points, float)[:, ::-1] * S
smooth = np.stack([gaussian_filter(p[:, k], 2.2, mode='nearest') for k in (0, 1)], 1)
length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(smooth, axis=0).T))])
q = simplify(smooth, 0.5)
json.dump({'path': 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in q), 'stops': [{'t': round(float(length[s] / length[-1]), 4), 'x': round(float(smooth[s][0]), 1), 'y': round(float(smooth[s][1]), 1)} for s in stops]}, open(json_out, 'w'), indent=1)
open(svg_out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" fill="none" stroke="#2c5674" stroke-linejoin="round"><path stroke-width=".9" stroke-opacity=".42" d="{"".join(light)}"/><path stroke-width="1.7" stroke-opacity=".6" d="{"".join(heavy)}"/></svg>')
