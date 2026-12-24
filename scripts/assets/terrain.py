"""Height fields for the expedition example: ridged noise shaped by simulated water. Only numpy. Output: .npy files.
Usage: python3 terrain.py <out-dir>"""
import sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor


def gradient_noise(x, y, seed):
    """Perlin noise, about -1 to 1."""
    def corner(i, j, u, v):
        n = (i * 374761393 + j * 668265263 + seed * 144665) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        angle = ((n ^ (n >> 16)) & 0xFFFF) / 65536.0 * 2 * np.pi
        return np.cos(angle) * u + np.sin(angle) * v
    i, j = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    u, v = x - i, y - j
    a, b = corner(i, j, u, v), corner(i + 1, j, u - 1, v)
    c, d = corner(i, j + 1, u, v - 1), corner(i + 1, j + 1, u - 1, v - 1)
    u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)
    return 1.5 * ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v)


def turn(x, y):
    """Each octave is rotated, so no direction of the grid shows through."""
    return 2.03 * (0.8 * x - 0.6 * y) + 17.1, 2.03 * (0.6 * x + 0.8 * y) - 9.7


def fbm(x, y, seed, octaves=6, gain=0.5):
    total, amp, norm = 0, 1.0, 0
    for o in range(octaves):
        total = total + amp * gradient_noise(x, y, seed + o)
        norm += amp
        amp *= gain
        x, y = turn(x, y)
    return total / norm


def ridged(x, y, seed, octaves=7, gain=0.5):
    total, amp, norm, weight = 0, 1.0, 0, 1.0
    for o in range(octaves):
        n = np.clip(1 - np.abs(gradient_noise(x, y, seed + o)) * 1.5, 0, 1) ** 2 * weight
        weight = np.clip(n * 1.9, 0, 1)
        total = total + n * amp
        norm += amp
        amp *= gain
        x, y = turn(x, y)
    return total / norm


def erode(h, drops, seed, steps=70, batch=30000, capacity=4.5, bite=0.22, settle=0.25):
    """Many drops at once. Each runs downhill, takes material where it speeds up and leaves it where it slows down."""
    rng = np.random.default_rng(seed)
    n = h.shape[0]
    h = h.copy()
    for _ in range(max(1, drops // batch)):
        px, py = rng.uniform(1, n - 3, batch), rng.uniform(1, n - 3, batch)
        dx = np.zeros(batch); dy = np.zeros(batch)
        speed = np.ones(batch); water = np.ones(batch); load = np.zeros(batch)
        alive = np.ones(batch, bool)
        for _ in range(steps):
            i, j = px.astype(int), py.astype(int)
            u, v = px - i, py - j
            f = h.ravel(); k = j * n + i
            a, b, c, d = f[k], f[k + 1], f[k + n], f[k + n + 1]
            gx = (b - a) * (1 - v) + (d - c) * v
            gy = (c - a) * (1 - u) + (d - b) * u
            here = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
            dx, dy = dx * 0.08 - gx * 0.92, dy * 0.08 - gy * 0.92
            length = np.hypot(dx, dy) + 1e-12
            dx, dy = dx / length, dy / length
            nx, ny = px + dx, py + dy
            ok = alive & (nx > 1) & (nx < n - 3) & (ny > 1) & (ny < n - 3)
            nx, ny = np.where(ok, nx, px), np.where(ok, ny, py)
            i2, j2 = nx.astype(int), ny.astype(int)
            u2, v2 = nx - i2, ny - j2
            k2 = j2 * n + i2
            there = (f[k2] * (1 - u2) + f[k2 + 1] * u2) * (1 - v2) + (f[k2 + n] * (1 - u2) + f[k2 + n + 1] * u2) * v2
            fall = there - here
            limit = np.maximum(-fall, 0.0006) * speed * water * capacity
            change = np.where((load > limit) | (fall > 0), np.where(fall > 0, np.minimum(fall, load), (load - limit) * settle), -np.minimum((limit - load) * bite, -np.minimum(fall, 0)))
            change = np.where(ok, change, 0) * 0.5
            load = load - change
            for off, w in ((0, (1 - u) * (1 - v)), (1, u * (1 - v)), (n, (1 - u) * v), (n + 1, u * v)):
                f += np.bincount(k + off, weights=change * w, minlength=n * n)
            speed = np.sqrt(np.maximum(speed * speed - fall * 90, 0.01))
            water *= 0.985
            px, py, alive = nx, ny, ok
    return h


def smooth(h, times=1):
    for _ in range(times):
        p = np.pad(h, 1, mode='edge')
        h = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
    return h


def grid(n):
    a = np.linspace(-1, 1, n)
    return np.meshgrid(a, a)


def peak(n=1100):
    """One high double summit, long ridges running down, lower shoulders. Height 0 to 1."""
    x, y = grid(n)
    wx, wy = fbm(x * 1.6, y * 1.6, 11) * 0.22, fbm(x * 1.6 + 9, y * 1.6 - 4, 12) * 0.22
    u, v = x + wx, y + wy
    def cone(cx, cy, top, fall, stretch=1.0, turn=0.0):
        p, q = u - cx, v - cy
        a, b = p * np.cos(turn) + q * np.sin(turn), -p * np.sin(turn) + q * np.cos(turn)
        r = np.hypot(np.hypot(a / stretch, b), 0.075) - 0.045
        angle = np.arctan2(b, a)
        arete = 0.10 * np.abs(np.sin(angle * 2.5 + 0.7 + 1.6 * fbm(p * 2, q * 2, 21, 3)))
        return top - (r * fall) ** 0.86 * (1 + arete * 2.2)
    m = np.maximum.reduce([
        cone(-0.06, 0.05, 1.00, 1.18, 1.25, 0.25),
        cone(0.17, 0.10, 0.86, 1.30, 1.10, -0.3),
        cone(-0.46, 0.12, 0.66, 1.35, 1.5, 0.1),
        cone(0.56, 0.18, 0.62, 1.30, 1.5, -0.15),
        cone(-0.84, 0.25, 0.50, 1.4, 1.4, 0.2),
        cone(0.90, 0.10, 0.47, 1.4, 1.4, 0.1),
    ])
    detail = ridged(x * 2.2 + wx * 2, y * 2.2 + wy * 2, 31)
    h = np.clip(m, 0, None)
    h = h * (0.74 + 0.42 * detail) + 0.05 * detail
    h = erode(h, 600000, 1)
    return h + 0.010 * ridged(x * 17, y * 17, 41, 4) * np.clip(h * 1.6, 0, 1)


def ranges(n=900):
    x, y = grid(n)
    w = fbm(x * 2, y * 2, 51) * 0.18
    h = ridged(x * 2.6 + w, y * 1.7 + w, 52) * (0.62 + 0.38 * fbm(x * 1.1, y * 1.1, 53))
    return erode(np.clip(h, 0, None) * 0.55, 360000, 2)


def hills(n=900):
    """Forested valley sides: a V-shaped valley with spurs that interlock."""
    x, y = grid(n)
    w = fbm(x * 1.4, y * 1.4, 61) * 0.25
    side = np.abs(x + 0.18 * np.sin(y * 4.2) + w * 0.6)
    spur = 0.5 + 0.5 * np.sin(y * 9 + 3 * w + np.sign(x) * 1.4)
    h = side ** 0.9 * (0.62 + 0.30 * spur) + 0.16 * ridged(x * 3 + w, y * 3, 62)
    return erode(h * 0.62, 300000, 3)


JOBS = {'peak': peak, 'ranges': ranges, 'hills': hills}


def job(args):
    name, out = args
    h = smooth(JOBS[name](), 1).astype(np.float32)
    np.save(f'{out}/{name}.npy', h)
    return name, float(h.min()), float(h.max())


if __name__ == '__main__':
    out = sys.argv[1]
    with ProcessPoolExecutor(3) as pool:
        for r in pool.map(job, [(k, out) for k in JOBS]):
            print(*r)
