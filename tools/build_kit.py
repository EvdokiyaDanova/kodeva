# Builds the Kodeva brand kit folder "Kodeva - Дизайн и брандиране":
# logo and monogram (SVG + PNG, black, white and colour), print business cards, design system (PDF + PNG),
# one sheet with all logos and monograms, and the admin guide as PDF.
# Reads brand/logo, brand/icon, brand/print, brand/*.png and admin/guide.html. Needs playwright.
# Run from the kodeva-site folder:  python tools/build_kit.py "C:/Users/evdok/Desktop/Kodeva - Дизайн и брандиране"
import os, sys, shutil, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.normpath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Desktop', 'Kodeva - Дизайн и брандиране'))
D = {k: os.path.join(OUT, v) for k, v in dict(logo='01 Лого', mono='02 Монограм', card='03 Визитки за печат', ds='04 Дизайн система', all='05 Всички лога и монограми').items()}
for d in D.values(): os.makedirs(d, exist_ok=True)
W = lambda p, s: open(p, 'w', encoding='utf-8').write(s)

# ---------- logo 11 (arches, Dune flare in the E, accent over the A) ----------
LETTERS = ('<path d="M0 0V100M70 0C40 8 18 28 16 50C18 72 40 92 70 100"/><circle cx="160" cy="50" r="50"/><path d="M335.36 14.64A50 50 0 1 0 335.36 85.36"/>'
           '<path d="M463 5A50 50 0 1 0 463 95"/><path d="M503 0C503 62 530 96 548 100C566 96 593 62 593 0"/><path d="M633 100C633 38 660 4 678 0C696 4 723 38 723 100"/>')
STAR = 'M428 37C429 47.8 429 47.8 506 50C429 52.2 429 52.2 428 63C427 52.2 427 52.2 350 50C427 47.8 427 47.8 428 37Z'
def logo_mono(c):
    # one colour: letters, d stem, accent and star; the line through the E fades out in the same colour
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -60 800 172" role="img" aria-label="Kodeva">'
            f'<defs><linearGradient id="lw" x1="0" x2="1"><stop offset="0" stop-color="{c}" stop-opacity="0"/><stop offset=".5" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></linearGradient></defs>'
            f'<g stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round">{LETTERS}<path d="M343 100L348 -44"/><path d="M671 -14L689 -40"/></g>'
            f'<rect x="236" y="49.2" width="384" height="1.6" fill="url(#lw)"/><path d="{STAR}" fill="{c}"/></svg>')
# ---------- monogram m4 (diamond, c + d, round K) ----------
MONO = ('<path d="M8 50L50 6L92 50L50 94Z"/><path d="M50 6V94"/><path d="M50 28A22 22 0 0 0 50 72"/>'
        '<path d="M50 28A22 22 0 0 1 50 72"{k}/><path d="M71 30C60 35 52.5 42 51 50C52.5 58 60 65 71 70"/>')
def mono_svg(line, k=None, bg=None):
    inner = MONO.format(k=f' stroke="{k}"' if k else '')
    if bg:  # app icon: rounded square
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="{bg}"/>'
                f'<g transform="translate(3 3) scale(.94)" fill="none" stroke="{line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">{inner}</g></svg>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 1 94 98"><g fill="none" stroke="{line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">{inner}</g></svg>')

LOGOS = {
    'kodeva-logo-cherno.svg': logo_mono('#000000'),
    'kodeva-logo-byalo.svg': logo_mono('#ffffff'),
    'kodeva-logo-cvetno-za-svetal-fon.svg': open(os.path.join(ROOT, 'brand/logo/kodeva-11-arches-dune-star-e-centred-accent-ink.svg'), encoding='utf-8').read(),
    'kodeva-logo-cvetno-za-tamen-fon.svg': open(os.path.join(ROOT, 'brand/logo/kodeva-11-arches-dune-star-e-centred-accent-pale.svg'), encoding='utf-8').read(),
}
MONOS = {
    'kodeva-monogram-cherno.svg': mono_svg('#000000'),
    'kodeva-monogram-byalo.svg': mono_svg('#ffffff'),
    'kodeva-monogram-cvetno-za-svetal-fon.svg': mono_svg('#9a6a40', '#2b2720'),
    'kodeva-monogram-cvetno-za-tamen-fon.svg': mono_svg('#d2b48c', '#f2ece2'),
    'kodeva-ikonka-tamna.svg': mono_svg('#d2b48c', '#f2ece2', '#2f2c25'),
    'kodeva-ikonka-svetla.svg': mono_svg('#9a6a40', '#2b2720', '#ebe3d6'),
}
for n, s in LOGOS.items(): W(os.path.join(D['logo'], n), s)
for n, s in MONOS.items(): W(os.path.join(D['mono'], n), s)

# ---------- business cards ----------
for n in ('kodeva-vizitka-bg.pdf', 'kodeva-vizitka-en.pdf'):
    shutil.copy(os.path.join(ROOT, 'brand/print', n), D['card'])
shutil.copy(os.path.join(ROOT, 'brand/print/preview.png'), os.path.join(D['card'], 'kodeva-vizitka-pregled.png'))
W(os.path.join(D['card'], 'Как да се печатат.txt'), '''Kodeva - визитки за печат

kodeva-vizitka-bg.pdf  - български (стр. 1 лице, стр. 2 гръб)
kodeva-vizitka-en.pdf  - английски (стр. 1 лице, стр. 2 гръб)
kodeva-vizitka-pregled.png - как изглеждат

Размер: 90 x 50 mm. Файлът е 96 x 56 mm: има по 3 mm фон за изрязване от всяка страна.
Текстът стои поне 4 mm навътре от линията на рязане.
Цветовете са RGB. Ако печатницата иска CMYK, нека го преобразуват те и пратят проба:
тъмният маслинен фон може да излезе малко по-тъмен на хартия.
Хартия: матова, 350 g или повече; по желание мек ламинат (soft touch).
QR кодът води към онлайн визитката: evdokiyadanova.github.io/kodeva/vizitka/
''')

# ---------- pages rendered in a browser ----------
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;500;600&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">'
def cell(svg, bg, label):
    return f'<figure style="background:{bg}"><div class="art">{svg}</div><figcaption>{label}</figcaption></figure>'
SWATCH = [('Хартия', '#ebe3d6', 'Основен светъл фон'), ('Светло', '#f2ece2', 'Текст и линии върху тъмно'), ('Пясък', '#d2b48c', 'Акцент върху тъмно, основен бутон на тъмно'),
          ('Бронз', '#9a6a40', 'Акцент върху светло, ударение, чертата на d'), ('Маслинено', '#5f5a45', 'Основен бутон върху светло'), ('Нощ', '#2f2c25', 'Тъмни секции, визитка'),
          ('Нощ 2', '#25231d', 'Долна лента, най-тъмен фон'), ('Мастило', '#2b2720', 'Текст върху светло'), ('Приглушено', '#6b6152', 'Втори текст'), ('Линия', '#d3c6b2', 'Рамки и разделители')]
DS = f'''<!DOCTYPE html><html lang="bg"><head><meta charset="utf-8">{FONTS}<style>
*{{box-sizing:border-box}}body{{margin:0;font:15px/1.55 Manrope,sans-serif;color:#2b2720;background:#ebe3d6;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.pg{{width:1600px;padding:70px 80px;page-break-after:always;break-after:page;position:relative}}
.dark{{background:#2f2c25;color:#f2ece2}}
.kick{{font:600 13px Jura;letter-spacing:.3em;color:#9a6a40;text-transform:uppercase;display:flex;gap:14px;align-items:center}}.kick b{{font-size:15px}}.kick:after{{content:"";width:48px;height:1px;background:currentColor;opacity:.5}}
.dark .kick{{color:#d2b48c}}
h1{{font:300 76px/1.05 Jura;margin:18px 0 10px;letter-spacing:.01em}}h1 b{{font-weight:300;color:#9a6a40}}
h2{{font:400 44px/1.1 Jura;margin:14px 0 26px}}
p.lead{{font-size:19px;max-width:820px;color:#6b6152}}.dark p.lead{{color:rgba(242,236,226,.75)}}
.grid{{display:grid;gap:22px}}.g2{{grid-template-columns:1fr 1fr}}.g3{{grid-template-columns:repeat(3,1fr)}}.g5{{grid-template-columns:repeat(5,1fr)}}
figure{{margin:0;border-radius:22px;padding:40px 36px 20px;border:1px solid rgba(43,39,32,.12)}}figure .art svg{{display:block;width:100%;height:150px}}
figcaption{{margin-top:18px;font:500 13px Jura;letter-spacing:.14em;text-transform:uppercase;opacity:.7}}
.sw{{border-radius:18px;overflow:hidden;background:#fff;border:1px solid rgba(43,39,32,.1)}}.sw i{{display:block;height:120px}}.sw div{{padding:12px 16px}}.sw b{{font:600 17px Jura}}.sw code{{display:block;font:600 14px Manrope;color:#9a6a40}}.sw span{{font-size:13px;color:#6b6152}}
.type{{background:#fff;border-radius:22px;padding:34px 38px;border:1px solid rgba(43,39,32,.1)}}.type .big{{font:300 64px/1 Jura}}.type .big2{{font:500 54px/1 Manrope}}.type small{{display:block;font:600 12px Jura;letter-spacing:.2em;color:#9a6a40;margin-bottom:14px}}
.btns{{display:flex;gap:18px;align-items:center;flex-wrap:wrap}}
.b{{display:inline-flex;align-items:center;min-height:52px;padding:0 28px;border-radius:999px;font:600 17px Manrope;letter-spacing:.02em}}
.panel{{border-radius:22px;padding:34px 38px}}.lab{{font:600 12px Jura;letter-spacing:.2em;text-transform:uppercase;opacity:.65;margin:0 0 16px}}
.lk{{font:600 17px Manrope;color:#d2b48c;display:inline-flex;gap:10px;padding-bottom:6px;position:relative}}.lk:after{{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:linear-gradient(90deg,#d2b48c,#fff0d4 60%,transparent);box-shadow:0 0 10px rgba(226,191,138,.75)}}
.tag{{font-size:13px;border:1px solid currentColor;border-radius:999px;padding:3px 12px}}
ul.rules{{margin:0;padding-left:20px}}ul.rules li{{margin:6px 0}}
.dune{{height:130px;border-radius:22px;background:linear-gradient(#f1ebe1,#dccdb7);position:relative;overflow:hidden}}
</style></head><body>
<section class="pg"><div class="kick"><b>00</b>Дизайн система</div><h1>Kodeva<br><b>визуален език</b></h1>
<p class="lead">Тънки линии, пясъчни тонове и много въздух. Пустинна нощ, вдъхновена от дюните: топъл пясък, маслинен камък и бронзови акценти.</p>
<div class="grid g2" style="margin-top:40px">{cell(LOGOS['kodeva-logo-cvetno-za-svetal-fon.svg'], '#f2ece2', 'Лого · светъл фон')}{cell(LOGOS['kodeva-logo-cvetno-za-tamen-fon.svg'], '#2f2c25;color:#f2ece2', 'Лого · тъмен фон')}</div></section>

<section class="pg"><div class="kick"><b>01</b>Лого и монограм</div><h2>Знакът</h2>
<div class="grid g2">{cell(LOGOS['kodeva-logo-cherno.svg'], '#ffffff', 'Черно · за едноцветен печат')}{cell(LOGOS['kodeva-logo-byalo.svg'], '#111;color:#fff', 'Бяло · върху снимки и тъмно')}</div>
<div class="grid g5" style="margin-top:22px">
{''.join(f'<figure style="background:{bg};padding:28px"><div class="art" style="height:130px;display:grid;place-items:center">{MONOS[n].replace("<svg ", "<svg style=height:120px;width:auto ")}</div><figcaption>{t}</figcaption></figure>' for n, bg, t in [('kodeva-monogram-cvetno-za-svetal-fon.svg', '#f2ece2', 'Монограм · светло'), ('kodeva-monogram-cvetno-za-tamen-fon.svg', '#2f2c25;color:#f2ece2', 'Монограм · тъмно'), ('kodeva-monogram-cherno.svg', '#fff', 'Черно'), ('kodeva-monogram-byalo.svg', '#111;color:#fff', 'Бяло'), ('kodeva-ikonka-tamna.svg', '#ebe3d6', 'Иконка за приложение')])}</div>
<div class="grid g2" style="margin-top:30px"><div><div class="lab">Име</div><p>Kodeva се чете <b>кодева́</b>, с ударение накрая. Код + Ева. Буквата d е c с една тънка черта: махнете чертата и името става Koceva.</p></div>
<div><div class="lab">Правила</div><ul class="rules"><li>Около логото оставяйте празно поле поне колкото височината на буквата o.</li><li>Логото не се разтяга, завърта и не се оцветява в други цветове.</li><li>Под 120 px ширина ползвайте монограма вместо цялото лого.</li></ul></div></div></section>

<section class="pg"><div class="kick"><b>02</b>Цветове</div><h2>Палитра „Дюна“</h2>
<div class="grid g5">{''.join(f'<div class="sw"><i style="background:{c}"></i><div><b>{n}</b><code>{c}</code><span>{u}</span></div></div>' for n, c, u in SWATCH)}</div>
<div class="grid g3" style="margin-top:30px"><div class="dune"></div><div class="dune" style="background:linear-gradient(#d6c2a4,#b79c79)"></div><div class="dune" style="background:linear-gradient(#6f6650,#2f2c25)"></div></div>
<p class="lead" style="margin-top:18px">Светлите и тъмните секции се редуват с меки вълни като ръб на дюна. Акцентът е бронз върху светло и пясък върху тъмно.</p></section>

<section class="pg"><div class="kick"><b>03</b>Шрифтове</div><h2>Типография</h2>
<div class="grid g2"><div class="type"><small>JURA · ЗАГЛАВИЯ, МЕНЮ, ЕТИКЕТИ</small><div class="big">Сайтове и онлайн решения</div><p style="font:400 20px Jura;letter-spacing:.32em;text-transform:uppercase;color:#6b6152;margin:24px 0 0">01 · Етикет на секция</p><p style="color:#6b6152">Тегла 300, 400, 500, 600. Заглавията са с тегло 300, етикетите са главни букви с широко разреждане.</p></div>
<div class="type"><small>MANROPE · ТЕКСТ И БУТОНИ</small><div class="big2">Аа Бб Вв 123</div><p style="font-size:19px;margin:22px 0 10px">Основният текст е 17 px с междуредие 1.6. Бутоните са Manrope 600.</p><p style="color:#6b6152">Тегла 400, 500, 600. И двата шрифта са безплатни (Google Fonts) и поддържат кирилица.</p></div></div></section>

<section class="pg"><div class="kick"><b>04</b>Елементи</div><h2>Бутони и връзки</h2>
<div class="grid g2"><div class="panel" style="background:#e6dccb"><div class="lab">Върху светло</div><div class="btns"><span class="b" style="background:#5f5a45;color:#f2ece2">Да поговорим</span><span class="b" style="border:1px solid rgba(43,39,32,.45);color:#2b2720">Вижте проектите</span></div>
<p style="margin:22px 0 0;color:#6b6152">Хапче с пълен радиус, височина 48 px. Главният бутон е маслинен, вторият е с контур.</p></div>
<div class="panel dark"><div class="lab">Върху тъмно</div><div class="btns"><span class="b" style="background:#d2b48c;color:#2f2c25">Изпрати запитване</span><span class="b" style="border:1px solid #d2b48c;color:#f2ece2">Посетете сайта ↗</span><span class="lk">Виж проекта <span>→</span></span></div>
<p style="margin:22px 0 0;color:rgba(242,236,226,.7)">При посочване под връзките изтича светеща златна линия, а стрелката се плъзга напред.</p></div></div>
<div class="grid g3" style="margin-top:22px"><div class="panel" style="background:#fff"><div class="lab">Етикети</div><div class="btns" style="gap:8px"><span class="tag">WordPress</span><span class="tag">Онлайн магазин</span><span class="tag">BG / EN</span></div></div>
<div class="panel" style="background:#fff"><div class="lab">Номер на секция</div><div class="kick" style="color:#6b6152"><b style="color:#9a6a40">02</b>Услуги</div></div>
<div class="panel" style="background:#fff"><div class="lab">Форми</div><p style="margin:0">Ъгли 22–28 px · тънки линии 1 px · без дебели рамки · лека зърнеста текстура на пясък.</p></div></div></section>
</body></html>'''

ALL = f'''<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>body{{margin:0;background:#1f1d18;color:#d2b48c;font:500 20px Jura;padding:50px 60px;width:1800px}}h1{{font:400 26px Jura;letter-spacing:.2em;margin:0 0 24px}}h2{{font:400 18px Jura;letter-spacing:.2em;margin:40px 0 14px;opacity:.8}}img{{display:block;width:100%;border-radius:14px}}</style></head><body>
<h1>KODEVA · ВСИЧКИ ЛОГА И МОНОГРАМИ</h1><h2>ЛОГА 1–11 (НА САЙТА Е № 11)</h2><img src="file:///{ROOT.replace(os.sep, '/')}/brand/logos.png"><h2>МОНОГРАМИ (НА САЙТА Е m4)</h2><img src="file:///{ROOT.replace(os.sep, '/')}/brand/icons.png"></body></html>'''

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = os.path.join(OUT, '_tmp.html')
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(device_scale_factor=1)
    # PNGs of every SVG, transparent
    for folder, items, w in ((D['logo'], LOGOS, 2400), (D['mono'], MONOS, 1200)):
        for n, s in items.items():
            W(tmp, f'<html><body style="margin:0;background:transparent">{s.replace("<svg ", f"<svg width={w} ", 1)}</body></html>')
            pg.set_viewport_size({'width': w, 'height': 1600}); pg.goto('file:///' + tmp.replace(os.sep, '/'))
            pg.locator('svg').screenshot(path=os.path.join(folder, n[:-4] + '.png'), omit_background=True)
    # design system: PDF (one page per section) and one long PNG
    W(tmp, DS); pg.set_viewport_size({'width': 1600, 'height': 1000}); pg.goto('file:///' + tmp.replace(os.sep, '/')); pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(D['ds'], 'kodeva-dizain-sistema.png'), full_page=True)
    pg.pdf(path=os.path.join(D['ds'], 'kodeva-dizain-sistema.pdf'), width='1600px', height='1000px', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    # all logos and monograms on one sheet
    W(tmp, ALL); pg.set_viewport_size({'width': 1920, 'height': 1000}); pg.goto('file:///' + tmp.replace(os.sep, '/')); pg.wait_for_timeout(1200)
    pg.screenshot(path=os.path.join(D['all'], 'kodeva-vsichki-loga-i-monogrami.png'), full_page=True)
    # admin guide as PDF
    pg.goto(f'http://127.0.0.1:{port}/admin/guide.html'); pg.wait_for_timeout(1500)
    pg.pdf(path=os.path.join(OUT, 'Ръководство за админ панела.pdf'), format='A4', print_background=True, margin={'top': '14mm', 'bottom': '16mm', 'left': '14mm', 'right': '14mm'})
    b.close()
srv.shutdown(); os.remove(tmp)
# list of files for the admin tab "Лого и файлове" (next to the kit folder)
import json
PARENT = os.path.dirname(OUT)
LIST = sorted(os.path.relpath(os.path.join(r, f), PARENT).replace(os.sep, '/') for r, _, fs in os.walk(OUT) for f in fs)
json.dump({'files': LIST}, open(os.path.join(PARENT, 'files.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok', OUT)
