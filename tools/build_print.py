# Builds print-ready business cards: brand/print/kodeva-vizitka-{bg,en}.pdf (page 1 front, page 2 back)
# and brand/print/preview.png; colour variants -blue and -beige go to kodeva-vizitka-{bg,en}-{blue,beige}.pdf and compare.png. Size 90x50 mm + 3 mm bleed on every side (page 96x56 mm), text kept 4 mm inside the cut.
# Run: python tools/build_print.py   (needs playwright; logo and texts come from tools/build_card.py)
import os, re, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
src = open(os.path.join(ROOT, 'tools', 'build_card.py'), encoding='utf-8').read()
MONO = re.search(r"^MONO = '(.*)'$", src, re.M).group(1)
WM = re.search(r"^WM = '(.*)'$", src, re.M).group(1)
PHONE = re.search(r"^PHONE = '(.*?)'", src, re.M).group(1)
EMAIL = re.search(r"^EMAIL = '(.*?)'", src, re.M).group(1)
SITE = 'evdokiyadanova.github.io/kodeva'
T = {
    'bg': dict(name='Евдокия Коцева', role='Уеб дизайнер и фронтенд разработчик', tag='сайтове и онлайн решения', motto='Всяка линия има смисъл.', scan='сканирайте'),
    'en': dict(name='Evdokiya Koceva', role='Web designer and front-end developer', tag='websites and online solutions', motto='Every line has a purpose.', scan='scan me'),
}
CSS = '''@page{size:96mm 56mm;margin:0}
*{box-sizing:border-box;margin:0}html,body{width:96mm}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Manrope,sans-serif;color:#f2ece2}
.p{width:96mm;height:56mm;position:relative;overflow:hidden;page-break-after:always;
  background:radial-gradient(120% 95% at 88% 115%,rgba(154,106,64,.5),transparent 60%),linear-gradient(150deg,#454030,#1f1d18 75%)}
.p.b{background:radial-gradient(120% 95% at 10% -15%,rgba(154,106,64,.42),transparent 60%),linear-gradient(150deg,#1f1d18 20%,#454030)}
.safe{position:absolute;inset:7mm}
svg path,svg circle{fill:none;stroke-linecap:round;stroke-linejoin:round}
.f .safe{display:grid;grid-template-columns:20mm 1fr;gap:6mm;align-items:center}
.mono{width:20mm;height:20mm}.mono path{stroke:#d2b48c;stroke-width:3.2}.mono .hi{stroke:#f2ece2}
.wm{width:100%;height:auto;overflow:visible}.wm path,.wm circle{stroke:#f2ece2;stroke-width:4.5}.wm .st{stroke:#d2b48c}
.wm .fs{fill:#fff6e6;stroke:none}.wm .fl{stroke:none}.wm .ac{stroke:#f2ece2}
.tag{display:block;margin-top:2.6mm;font:400 5.6pt/1.3 Jura,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#d2b48c}
.b .safe{display:grid;grid-template-columns:1fr 19mm;gap:5mm;align-items:center}
.n{font:400 12pt/1.1 Jura,sans-serif;letter-spacing:.03em}
.r{font-size:6.2pt;color:rgba(242,236,226,.65);margin:1mm 0 2.6mm}
ul{list-style:none;padding:0;font-size:6.8pt;line-height:1.6;color:rgba(242,236,226,.92)}
.m{display:block;margin-top:2.4mm;padding-top:1.6mm;border-top:.2mm solid rgba(210,180,140,.35);font:italic 400 6.4pt/1.2 Jura,sans-serif;letter-spacing:.06em;color:#d2b48c}
figure{display:grid;justify-items:center;gap:1.4mm}
.qr{width:19mm;height:19mm;background:#f2ece2;border-radius:1.6mm;padding:1.6mm}.qr img{width:100%;height:100%;display:block}
figcaption{font:600 4.6pt/1 Jura,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:rgba(242,236,226,.6)}'''
THEMES = {
    '': '',
    'blue': '''.p{background:radial-gradient(120% 95% at 88% 115%,rgba(210,180,140,.28),transparent 60%),linear-gradient(150deg,#4b6072,#1f2a33 78%)}
.p.b{background:radial-gradient(120% 95% at 10% -15%,rgba(210,180,140,.25),transparent 60%),linear-gradient(150deg,#1f2a33 20%,#4b6072)}''',
    'beige': '''body{color:#2b2720}
.p{background:radial-gradient(120% 95% at 88% 115%,rgba(210,180,140,.55),transparent 60%),linear-gradient(150deg,#f2ece2,#e2d6c2 80%)}
.p.b{background:radial-gradient(120% 95% at 10% -15%,rgba(210,180,140,.5),transparent 60%),linear-gradient(150deg,#e2d6c2 15%,#f2ece2)}
.mono path{stroke:#9a6a40}.mono .hi{stroke:#2b2720}.wm path,.wm circle{stroke:#2b2720}.wm .st{stroke:#9a6a40}.wm .ac{stroke:#2b2720}.wm .fs{fill:#9a6a40;stroke:none}.wm stop{stop-color:#9a6a40}
.tag,.m{color:#9a6a40}.r{color:rgba(43,39,32,.62)}ul{color:rgba(43,39,32,.9)}figcaption{color:rgba(43,39,32,.55)}
.m{border-top-color:rgba(154,106,64,.35)}.qr{background:#fffaf2;box-shadow:inset 0 0 0 .2mm rgba(43,39,32,.15)}''',
}
def page(lg, th=''):
    t = T[lg]
    qr = base64.b64encode(open(os.path.join(ROOT, 'assets', f'card-qr-{lg}.svg'), 'rb').read()).decode()
    return f'''<!DOCTYPE html><html lang="{lg}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;600&family=Manrope:wght@400;500;600&display=block" rel="stylesheet"><style>{CSS}{THEMES[th]}</style></head><body>
<section class="p f"><div class="safe">{MONO}<div>{WM}<span class="tag">{t['tag']}</span></div></div></section>
<section class="p b"><div class="safe"><div><div class="n">{t['name']}</div><div class="r">{t['role']}</div>
<ul><li>{PHONE}</li><li>{EMAIL}</li><li>{SITE}</li></ul><i class="m">{t['motto']}</i></div>
<figure><div class="qr"><img src="data:image/svg+xml;base64,{qr}" alt=""></div><figcaption>{t['scan']}</figcaption></figure></div></section>
</body></html>'''
out = os.path.join(ROOT, 'brand', 'print'); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 363, 'height': 212}, device_scale_factor=4)
    shots = []
    cmp = []
    for th in THEMES:
        for lg in T:
            pg.set_content(page(lg, th), wait_until='networkidle'); pg.evaluate('document.fonts.ready')
            pg.pdf(path=os.path.join(out, f'kodeva-vizitka-{lg}{"-" + th if th else ""}.pdf'), prefer_css_page_size=True, print_background=True)
            for i, el in enumerate(pg.query_selector_all('.p')):
                f = os.path.join(out, f'_{th}{lg}{i}.png'); el.screenshot(path=f)
                (shots if not th else []).append(f)
                if lg == 'bg': cmp.append(f)
    b.close()
from PIL import Image
ims = [Image.open(f).convert('RGB') for f in shots]
w, h = ims[0].size; g = 40
sheet = Image.new('RGB', (2 * w + 3 * g, 2 * h + 3 * g), '#ebe3d6')
for i, im in enumerate(ims): sheet.paste(im, (g + (i % 2) * (w + g), g + (i // 2) * (h + g)))
sheet.save(os.path.join(out, 'preview.png'))
rows = [cmp[i:i + 2] for i in range(0, len(cmp), 2)]
sheet = Image.new('RGB', (2 * w + 3 * g, len(rows) * (h + g) + g), '#c9bba5')
for r, row in enumerate(rows):
    for c, f in enumerate(row): sheet.paste(Image.open(f).convert('RGB'), (g + c * (w + g), g + r * (h + g)))
sheet.save(os.path.join(out, 'compare.png'))
for f in os.listdir(out):
    if f.startswith('_'): os.remove(os.path.join(out, f))
print('ok')
