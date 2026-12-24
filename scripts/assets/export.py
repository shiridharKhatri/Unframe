"""Turns rendered PNG files into WebP at two sizes. Usage: python3 export.py <png-dir> <out-dir> name:large:small[:quality] ..."""
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def one(job):
    name, width, quality = job
    target = out / f'{name}-{width}.webp'
    subprocess.run(['cwebp', '-quiet', '-m', '6', '-q', str(quality), '-alpha_q', '90', '-resize', str(width), '0', str(src / f'{name}.png'), '-o', str(target)], check=True)
    return f'{target.name} {target.stat().st_size // 1024} kB'


jobs = []
for spec in sys.argv[3:]:
    name, large, small, *q = spec.split(':')
    jobs += [(name, int(large), int(q[0]) if q else 80), (name, int(small), int(q[0]) if q else 80)]
with ThreadPoolExecutor(6) as pool:
    print('\n'.join(pool.map(one, jobs)))
