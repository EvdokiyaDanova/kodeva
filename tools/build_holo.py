# Pictures for the projects hologram: images/holo/<slug>-thumb.webp for every project that has "thumb" in
# content/projects.json, and the screens of the app project (images/projects/social-app-*.webp, BG and EN).
# Run after a change of a hologram scene (project "holo" or the app screens in assets/holo.js):
#   python -I tools/build.py .   then   python tools/build_holo.py   (needs Playwright and Pillow; not run on GitHub)
import io, json, os
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = [p for p in json.load(open(R + '/content/projects.json', encoding='utf-8'))['projects'] if p.get('slug')]
P = [p for p in P if p.get('thumb') or p.get('cover') or p.get('groups')]  # same order as in tools/build.py
with sync_playwright() as pw:
    b = pw.chromium.launch(); err = []
    for lg, page in (('bg', '/index.html'), ('en', '/en/index.html')):
        g = b.new_page(viewport={'width': 1120, 'height': 700}, device_scale_factor=1.5)
        g.add_init_script("try{localStorage.setItem('kConsent','no')}catch(e){}")  # no cookie banner in the pictures
        g.on('pageerror', lambda x: err.append(str(x)))
        g.goto('file:///' + R.replace('\\', '/') + page + '?flat'); g.wait_for_function('typeof window.flat==="function"')
        def snap(i, a=0):
            g.evaluate('([i,a])=>flat(i,a)', [i, a]); g.wait_for_timeout(500)
            g.evaluate('Promise.all([...document.querySelectorAll("#h-pic img")].map(i=>i.decode()))')
            return Image.open(io.BytesIO(g.screenshot())).convert('RGB')
        for i, p in enumerate(P):
            app = bool((p.get('holo') or {}).get('app')); out = p.get('thumb') if lg == 'bg' else p.get('thumb_en')
            g.evaluate('document.querySelectorAll("body>style,head>style:last-child").forEach(s=>/ln2/.test(s.textContent)&&s.remove())')
            if out: snap(i).resize((440, 275), Image.LANCZOS).save(f'{R}/{out}', quality=84); print(out)
            if app:
                L = [p['cover']] + p['gallery'] if lg == 'bg' else [p['cover_en']] + p['gallery_en']
                g.add_style_tag(content='#proekti .ln2{display:none}')  # clean screens, without the scan lines, for the slider in the pop-up
                for a, f in enumerate(L[:3]): snap(i, a).save(f'{R}/{f}', quality=86); print(f)
    b.close(); print('errors', err)
