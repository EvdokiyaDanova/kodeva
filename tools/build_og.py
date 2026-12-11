# Builds images/og-kodeva.jpg (1200x630): the picture shown when the site link is shared (Facebook, Viber, LinkedIn, Google).
# Uses the current logo from brand/logo and the site palette. Run from kodeva-site: python tools/build_og.py   (needs playwright)
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
logo = open(os.path.join(ROOT, 'brand/logo/kodeva-11-arches-dune-star-e-centred-accent-pale.svg'), encoding='utf-8').read()
page = f'''<html><head><link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;500&family=Manrope:wght@500&display=swap" rel="stylesheet"></head>
<body style="margin:0;width:1200px;height:630px;background:radial-gradient(120% 90% at 85% 110%,#5f5a45 0,#2f2c25 55%,#25231d 100%);color:#f2ece2;font-family:Manrope;position:relative;overflow:hidden">
<div style="position:absolute;left:90px;top:120px;width:640px">{logo.replace('<svg ', '<svg style="width:100%;display:block" ', 1)}</div>
<p style="position:absolute;left:96px;top:330px;margin:0;font:300 46px/1.2 Jura;max-width:900px">Сайтове, WordPress, лого и брандиране</p>
<p style="position:absolute;left:98px;top:410px;margin:0;font:500 24px Manrope;color:rgba(242,236,226,.72)">Онлайн магазини · дизайн система · банери и рекламни материали</p>
<p style="position:absolute;left:98px;bottom:70px;margin:0;font:500 18px Jura;letter-spacing:.3em;color:#d2b48c">EVDOKIYADANOVA.GITHUB.IO/KODEVA</p>
<svg viewBox="0 0 1200 200" style="position:absolute;left:0;bottom:0;width:1200px;opacity:.35" preserveAspectRatio="none"><path d="M0 140C300 60 600 190 1200 90V200H0Z" fill="#9a6a40"/></svg>
</body></html>'''
tmp = os.path.join(ROOT, 'images', '_og.html'); open(tmp, 'w', encoding='utf-8').write(page)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto('file:///' + tmp.replace(os.sep, '/')); pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(ROOT, 'images', 'og-kodeva.jpg'), type='jpeg', quality=88); b.close()
os.remove(tmp); print('ok')
