# Builds the brand kit in brand/: one SVG per logo variant (ink on light, pale on dark) and brand/logos.png.
# Run: python tools/build_brand.py   (needs playwright for the PNG preview)
import os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(ROOT, 'brand', 'logo')
INK, PALE, BRONZE, SAND = '#2b2720', '#f2ece2', '#9a6a40', '#d2b48c'
K  = 'M0 0V100M16 50L70 0M16 50L70 100'
Ka = 'M0 0V100M70 0C40 8 18 28 16 50C18 72 40 92 70 100'
O  = '<circle cx="160" cy="50" r="50"/>'
D  = 'M335.36 14.64A50 50 0 1 0 335.36 85.36'
ST = 'M343 100L348 -44'
E  = 'M393 0H463M393 50H453M393 100H463'
Ec = 'M463 5A50 50 0 1 0 463 95M405 50H452'            # rounded E, like an open arc
Eb = 'M393 0H463M413 50H463M393 100H463'               # floating middle bar
Es = 'M463 5A50 50 0 1 0 463 95'                        # rounded E whose middle bar is a star
Ew = Es + ' '                                           # same E, wide Dune-style flare instead of the small star
V  = 'M503 0L548 100L593 0'
Va = 'M503 0C503 62 530 96 548 100C566 96 593 62 593 0'
A  = 'M633 100L678 0L723 100'
Aa = 'M633 100C633 38 660 4 678 0C696 4 723 38 723 100'
TICK = 'M690 -14L708 -40'
CTICK = 'M671 -14L689 -40'                              # accent centred over the A
def star(cx=678, cy=-28, rx=30, ry=13, k=1.6):
    return (f'M{cx} {cy-ry}C{cx+k} {cy-k} {cx+k} {cy-k} {cx+rx} {cy}C{cx+k} {cy+k} {cx+k} {cy+k} {cx} {cy+ry}'
            f'C{cx-k} {cy+k} {cx-k} {cy+k} {cx-rx} {cy}C{cx-k} {cy-k} {cx-k} {cy-k} {cx} {cy-ry}Z')
VARIANTS = [
    ('1-a-tick',        'А + чертичка (първото лого)',        K,  E,  V,  A,  'tick'),
    ('2-a-star',        'А + звезда',                     K,  E,  V,  A,  'star'),
    ('3-arches-tick',   'Арки + чертичка',                Ka, E,  Va, Aa, 'tick'),
    ('4-arches-star',   'Арки + звезда',                  Ka, E,  Va, Aa, 'star'),
    ('5-a-tick-round-e','А + чертичка, заоблено Е',       K,  Ec, V,  A,  'tick'),
    ('6-a-tick-float-e','А + чертичка, Е с отделена среда', K, Eb, V,  A,  'tick'),
    ('7-arches-star-round-e','Арки + звезда, заоблено Е', Ka, Ec, Va, Aa, 'star'),
    ('8-arches-tick-round-e','Арки + чертичка, заоблено Е', Ka, Ec, Va, Aa, 'tick'),
    ('9-arches-tick-star-e','Арки + чертичка, Е със звезда', Ka, Es, Va, Aa, 'tick'),
    ('10-arches-star-e-centred-accent','Звезда в Е, ударение точно над А', Ka, Es, Va, Aa, 'ctick'),
    ('11-arches-dune-star-e-centred-accent','Широка звезда като в Дюн (на сайта)', Ka, Ew, Va, Aa, 'ctick'),
]
def svg(k, e, v, a, acc, fg, accent, glow):
    w = f'stroke="{fg}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"'
    tick_col = fg if e == Ew else accent   # logo 11: the accent takes the letter colour (ink on light, pale on dark) to balance the bronze d and star
    acc_svg = (f'<path d="{TICK if acc == "tick" else CTICK}" stroke="{tick_col}" stroke-width="5" stroke-linecap="round" fill="none"/>' if acc in ('tick', 'ctick') else
               (f'<defs><radialGradient id="g"><stop offset="0" stop-color="#fff6e6" stop-opacity=".9"/><stop offset="1" stop-color="{SAND}" stop-opacity="0"/></radialGradient></defs>'
                f'<ellipse cx="678" cy="-28" rx="34" ry="22" fill="url(#g)"/>' if glow else '') +
               f'<line x1="583" y1="-28" x2="773" y2="-28" stroke="{accent}" stroke-width="1.5" opacity=".5"/><path d="{star()}" fill="{"#fff6e6" if glow else accent}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -60 800 172" role="img" aria-label="Kodeva">'
            f'<g {w}><path d="{k}"/>{O}<path d="{D}"/><path d="{e}"/><path d="{v}"/><path d="{a}"/></g>'
            + (estar('#fff6e6' if glow else accent, accent, glow) if e == Es else wstar(accent, glow) if e == Ew else '') +
            f'<path d="{ST}" stroke="{accent}" stroke-width="5" stroke-linecap="round" fill="none"/>{acc_svg}</svg>\n')
def estar(fill, ray, glow):
    g = ('<defs><radialGradient id="ge"><stop offset="0" stop-color="#fff6e6" stop-opacity=".85"/><stop offset="1" stop-color="#d2b48c" stop-opacity="0"/></radialGradient></defs>'
         '<ellipse cx="428" cy="50" rx="30" ry="18" fill="url(#ge)"/>') if glow else ''
    return g + f'<line x1="404" y1="50" x2="462" y2="50" stroke="{ray}" stroke-width="1.5" opacity=".55"/><path d="{star(428, 50, 26, 12, 1.5)}" fill="{fill}"/>'
def wstar(accent, glow):
    s = '#fff6e6' if glow else accent
    g = (f'<radialGradient id="gw"><stop offset="0" stop-color="{"#fff6e6" if glow else SAND}" stop-opacity="{".85" if glow else ".35"}"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>')
    return (f'<defs>{g}<linearGradient id="lw" x1="0" x2="1"><stop offset="0" stop-color="{accent}" stop-opacity="0"/><stop offset=".5" stop-color="{s}" stop-opacity=".95"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></linearGradient></defs>'
            f'<ellipse cx="428" cy="50" rx="95" ry="11" fill="url(#gw)"/><rect x="236" y="49.2" width="384" height="1.6" fill="url(#lw)"/>'
            f'<path d="M428 37C429 47.8 429 47.8 506 50C429 52.2 429 52.2 428 63C427 52.2 427 52.2 350 50C427 47.8 427 47.8 428 37Z" fill="{s}"/>')
os.makedirs(OUT, exist_ok=True)
rows = ''
for slug, label, k, e, v, a, acc in VARIANTS:
    light = svg(k, e, v, a, acc, INK, BRONZE, False)
    dark = svg(k, e, v, a, acc, PALE, SAND, True)
    open(os.path.join(OUT, f'kodeva-{slug}-ink.svg'), 'w', encoding='utf-8').write(light)
    open(os.path.join(OUT, f'kodeva-{slug}-pale.svg'), 'w', encoding='utf-8').write(dark)
    rows += f'<section><h2>{label}<small>kodeva-{slug}</small></h2><div class="d">{dark}</div><div class="l">{light}</div></section>'
html = f'''<html><head><meta charset="utf-8"><style>body{{margin:0;background:#1f1d18;color:#f2ece2;font:15px system-ui,sans-serif;padding:36px 44px}}
section{{display:grid;grid-template-columns:250px 1fr 1fr;gap:22px;align-items:center;margin-bottom:18px}}h2{{font-size:17px;margin:0;font-weight:600}}
small{{display:block;font-weight:400;font-size:12px;color:#b5a892;margin-top:6px}}.d,.l{{padding:26px 34px;border-radius:16px}}.d{{background:#2f2c25}}.l{{background:#ebe3d6}}svg{{display:block;width:100%}}</style></head>
<body>{rows}</body></html>'''
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 800}, device_scale_factor=2)
        pg.set_content(html); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(ROOT, 'brand', 'logos.png'), full_page=True); b.close()
except ImportError:
    print('playwright missing: SVGs written, PNG preview skipped')
print('ok')
