"""Draws the logo: a picture frame whose top bar has come loose. Without it, the frame is the U of the name.
The other letters are Archivo (SIL Open Font License), turned into paths. Usage: python3 scripts/assets/branding.py"""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[2]
out = root / 'assets/branding'
out.mkdir(parents=True, exist_ok=True)
INK, PAPER, BAR = '#15171a', '#f4f5f2', '#ef5b25'

font = TTFont(root / 'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')
print({a.axisTag: (a.minValue, a.maxValue) for a in font['fvar'].axes})
font = instantiateVariableFont(font, {'wght': 800, 'wdth': 112})
glyphs, cmap, k = font.getGlyphSet(), font.getBestCmap(), 100 / font['OS/2'].sCapHeight

T = 21  # the frame is as heavy as the letters
U = f'M0 14H{T}V{100 - T}H{82 - T}V14H82V100H0Z'
BAR_PATH = f'M0 0H82V{T - 5}H0Z'


def mark(ink, size=None, pad=0):
    """The bar turns around its left end, as if one nail were still holding."""
    return f'<path fill="{ink}" d="{U}"/><path fill="{BAR}" transform="translate(0 -2) rotate(-17 {T / 2} {T / 2})" d="{BAR_PATH}"/>'


def letters(text, x):
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for c in text:
        g = cmap[ord(c)]
        glyphs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, 100)))
        x += glyphs[g].width * k - 1.6
    return pen.getCommands(), x


word, end = letters('nframe', 92)
for name, ink in (('light', INK), ('dark', PAPER)):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -34 {end + 6:.0f} 140" role="img" aria-label="Unframe">{mark(ink)}<path fill="{ink}" d="{word}"/></svg>\n'
    (out / f'wordmark-{name}.svg').write_text(svg)
    (out / f'mark-{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -38 134 146" role="img" aria-label="Unframe">{mark(ink)}</svg>\n')
icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-27 -31 136 136"><style>.i{{fill:{INK}}}@media(prefers-color-scheme:dark){{.i{{fill:{PAPER}}}}}</style>{mark(INK).replace(f"""fill="{INK}" """, """class="i" """)}</svg>\n'
(out / 'icon.svg').write_text(icon)
(root / 'showcase/public/icon.svg').write_text(icon)

# The banner: every letter is a window onto another page that was built here. scripts/screenshots.mjs photographs it.
from fontTools.pens.boundsPen import BoundsPen

# picture, and which part of it to look at (0 to 1 from left and top), and how wide the picture is compared with the letter
WINDOWS = {
    'u': ('screenshots/photography-gallery', 0.79, 0.50, 2.4),
    'n': ('comparisons/after', 0.375, 0.60, 5.0),
    'f': ('screenshots/expedition-hero', 0.52, 0.30, 5.0),
    'r': ('screenshots/photography-interaction', 0.27, 0.55, 3.6),
    'a': ('comparisons/nepal-b-magazine', 0.36, 0.86, 3.6),
    'm': ('comparisons/nepal-a-cinematic', 0.50, 0.42, 1.9),
    'e': ('comparisons/nepal-a-section', 0.24, 0.42, 2.6),
}
x, parts, defs = 92, [], []
shapes = [('u', U, (0, 14, 82, 100))]
for c in 'nframe':
    g = glyphs[cmap[ord(c)]]
    pen, box = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'), BoundsPen(glyphs)
    g.draw(TransformPen(pen, (k, 0, 0, -k, x, 100)))
    g.draw(TransformPen(box, (k, 0, 0, -k, x, 100)))
    shapes.append((c, pen.getCommands(), box.bounds))
    x += g.width * k - 1.6
for c, d, (x0, y0, x1, y1) in shapes:
    file, u, v, zoom = WINDOWS[c]
    w = (x1 - x0) * zoom
    h = w * (1080 / 1920 if 'hero' in file else 900 / 1440)
    left = min(x0, max(x1 - w, (x0 + x1) / 2 - u * w))
    top = min(y0, max(y1 - h, (y0 + y1) / 2 - v * h))
    defs.append(f'<clipPath id="{c}"><path d="{d}"/></clipPath>')
    parts.append(f'<image href="../../assets/{file}.webp" x="{left:.1f}" y="{top:.1f}" width="{w:.1f}" height="{h:.1f}" preserveAspectRatio="none" clip-path="url(#{c})"/>')
(root / 'scripts/assets/banner.html').write_text(f"""<!doctype html>
<!-- Written by scripts/assets/branding.py -->
<meta charset="utf-8" />
<style>
  @font-face {{ font-family: Archivo; src: url(../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2); font-weight: 100 900; font-stretch: 62% 125%; }}
  body {{ margin: 0; width: 1280px; height: 350px; color: {INK}; }}
  svg {{ display: block; width: 1280px; }}
  p {{ margin: 22px 0 0 28px; font: 600 33px/1 Archivo; letter-spacing: -0.01em; }}
</style>
<body>
<svg viewBox="-12 -36 {end + 24:.0f} 140"><defs>{''.join(defs)}</defs>{''.join(parts)}<path fill="{BAR}" transform="translate(0 -2) rotate(-17 {T / 2} {T / 2})" d="{BAR_PATH}"/></svg>
<p>One command. A different experience every time.</p>
<script>if (location.search === '?dark') document.body.style.color = '{PAPER}';</script>
</body>
""")
