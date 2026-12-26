# Builds index.html (BG) and en/index.html (EN) from the texts below. Run: python tools/build.py .
import sys, html, os, hashlib
import json as _jg
GA = _jg.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'analytics.json'), encoding='utf-8')).get('ga', '').strip()  # Google Analytics id G-... from content/analytics.json (empty = off)
def ver(n):
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets',n)
    return hashlib.md5(open(p,'rb').read().replace(b'\r\n', b'\n')).hexdigest()[:8]  # same id on Windows and on GitHub (line endings)
out = sys.argv[1]
EMAIL = 'kodeva.info@gmail.com'
TEL, PHONE_TEXT = '+359898631482', '0898 631 482'
SITE = 'https://evdokiyadanova.github.io/kodeva/'
# Site texts live in content/site.json (edited in the admin at /admin/). Only fixed per-language settings stay here.
import json as _json
_SITE = _json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'site.json'), encoding='utf-8'))
_FIX = {'bg': dict(other='en/', otherLabel='EN', base='', path=''), 'en': dict(other='../', otherLabel='BG', base='../', path='en/')}

def price(t):
    """Цената на информационния сайт. Празно поле „Цена“ в админа скрива блока."""
    if not t.get('price'): return ''
    rows = ''.join(f'<li>{e(x)}</li>' for x in t['priceIn'])
    return f'<div class="price"><div><h3>{e(t["priceT"])}</h3><b>{e(t["price"])}</b><p>{e(t["priceL"])}</p></div><div><ul>{rows}</ul><p class="no">{e(t["priceNo"])}</p><a class="btn f" href="#kontakt">{e(t["cta"])}</a></div></div>\n'


def _tx(lg):
    t = dict(_SITE[lg], **_FIX[lg])
    t['svc'] = [(x['title'], x['text']) for x in t['svc']]; t['proc'] = [(x['title'], x['text']) for x in t['proc']]
    t['xp'] = [(x['when'], x['title'], x['text']) for x in t['xp']]; t['ed'] = [(x['when'], x['title'], x['text']) for x in t['ed']]
    return t
T = {lg: _tx(lg) for lg in ('bg', 'en')}
def wm(i):
    # logo 11: arches, Dune-style wide flare as the middle of the E, accent centred over the A
    return ('<svg class="wm" viewBox="-14 -60 800 172" role="img" aria-label="Kodevá">'
            '<defs><radialGradient id="gw%s"><stop offset="0" stop-color="#d2b48c" stop-opacity=".45"/><stop offset="1" stop-color="#d2b48c" stop-opacity="0"/></radialGradient>'
            '<linearGradient id="lw%s" x1="0" x2="1"><stop offset="0" stop-color="#9a6a40" stop-opacity="0"/><stop offset=".5" stop-color="#9a6a40" stop-opacity=".9"/><stop offset="1" stop-color="#9a6a40" stop-opacity="0"/></linearGradient></defs>'
            '<path d="M0 0V100M70 0C40 8 18 28 16 50C18 72 40 92 70 100"/><circle cx="160" cy="50" r="50"/><path d="M335.36 14.64A50 50 0 1 0 335.36 85.36"/>'
            '<path d="M463 5A50 50 0 1 0 463 95"/><path d="M503 0C503 62 530 96 548 100C566 96 593 62 593 0"/><path d="M633 100C633 38 660 4 678 0C696 4 723 38 723 100"/>'
            '<ellipse class="fl" cx="428" cy="50" rx="95" ry="11" fill="url(#gw%s)"/><rect class="fl" x="236" y="49.2" width="384" height="1.6" fill="url(#lw%s)"/>'
            '<path class="fs" d="M428 37C429 47.8 429 47.8 506 50C429 52.2 429 52.2 428 63C427 52.2 427 52.2 350 50C427 47.8 427 47.8 428 37Z"/>'
            '<path class="eb" d="M405 50H452"/><path class="st" d="M343 100L348 -44"/><path class="st ac" d="M671 -14L689 -40"/></svg>') % (i, i, i, i)
ICONS = ['<path d="M6 12H58V48H6Z"/><path d="M6 20H58"/><path class="a" d="M14 30H38M14 38H30"/><path d="M24 56H40M32 48V56"/>',
 '<path d="M8 14H16L22 42H50L56 22H19"/><circle cx="26" cy="51" r="3"/><circle cx="46" cy="51" r="3"/><path class="a" d="M30 30H46"/>',
 '<circle cx="32" cy="32" r="22"/><path class="a" d="M32 18V32L42 38"/><path d="M32 6V10M32 54V58M6 32H10M54 32H58"/>',
 '<path d="M32 6L58 32L32 58L6 32Z"/><path d="M32 6V58"/><path class="a" d="M32 20A12 12 0 0 1 32 44"/>']
e = html.escape
PHONE = '+359 898 631 482'
LINKEDIN = 'https://www.linkedin.com/in/evdokiya-danova-a33446133/'
_PROJ = _json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'projects.json'), encoding='utf-8'))
_PROJ = _PROJ.get('projects', _PROJ) if isinstance(_PROJ, dict) else _PROJ
# Words inside the app screens of the hologram (assets/holo.js writes them in Bulgarian) and the labels of its buttons
HOLO_WORDS = {'Ново': 'New', '+ Ново': '+ New', '30 дни': '30 days', '7 дни': '7 days', 'Бележки': 'Notes', 'Видео': 'Video', 'Видяха': 'Saw it', 'Готови': 'Done', 'За одобрение': 'To approve', 'Изтегли': 'Export',
              'Искам промяна': 'Ask for a change', 'Месец': 'Month', 'Накратко': 'In short', 'Общ преглед': 'Overview', 'Одобрено': 'Approved', 'По дни': 'By day', 'Поръчаха': 'Ordered', 'Пост': 'Post', 'Преглед': 'Review',
              'Седмица': 'Week', 'Седмицата': 'This week', 'Снимка': 'Photo', 'Стратегия': 'Strategy', 'Съдържание': 'Content', 'Харесаха': 'Liked it', 'Чака': 'Waiting', 'Чакат': 'Waiting', '✓ Одобрявам': '✓ Approve',
              'Пон': 'Mon', 'Вт': 'Tue', 'Ср': 'Wed', 'Чет': 'Thu', 'Пет': 'Fri', 'Съб': 'Sat', 'Нед': 'Sun', 'Търсене по име': 'Search by name', 'Име на програмата': 'Name of the app', 'Име на страницата': 'Name of the page',
              'Иван Петров': 'John Smith', 'собственик': 'owner', 'четвъртък, 19:': 'Thursday, 19:', 'Нова публикация за седмицата': 'New post for the week', 'Кратко видео с подсказка': 'Short video with a tip', 'Въпрос към читателите': 'Question to the readers',
              'Снимка от работния ден': 'Photo from the working day', 'Покана за събитие': 'Invitation to an event', 'Напомняне за края на месеца': 'Reminder for the end of the month', 'Първият ред на публикацията, който чака': 'First line of the waiting post',
              'и още един ред текст за пример': 'and one more line of sample text', 'и трети ред': 'and a third line'}
HOLO_UI = {'bg': dict(tip='Натиснете за проекта, влачете за завъртане', tipTouch='Въртете с един пръст, приближавайте с два', tipMouse='Въртете с мишката, приближавайте с колелцето', full='Отвори на цял екран', close='Затвори',
                      zi='Приближи', zo='Отдалечи', z0='Върни в начална позиция', pv='Предишен проект', nx='Следващ проект', stage='Холограма на избрания проект. Enter отваря проекта, стрелките я въртят, плюс и минус я приближават.', open='Виж проекта', flt='Вид проект', all='Всички', site='Сайтове', app='Програми', dl='Холограма на цял екран'),
           'en': dict(tip='Tap for the project, drag to turn it', tipTouch='Turn with one finger, zoom with two', tipMouse='Turn with the mouse, zoom with the wheel', full='Open full screen', close='Close',
                      zi='Zoom in', zo='Zoom out', z0='Back to the start position', pv='Previous project', nx='Next project', stage='Hologram of the chosen project. Enter opens the project, arrow keys turn it, plus and minus zoom.', open='View project', flt='Type of project', all='All', site='Websites', app='Apps', dl='Full screen hologram')}
_ring = lambda extra: '<svg class="base" viewBox="0 0 520 124" aria-hidden="true">' + extra + '<ellipse cx="260" cy="62" rx="250" ry="54" opacity=".25"/><ellipse class="r" pathLength="100" cx="260" cy="62" rx="250" ry="54" stroke-width="2.4"/><ellipse cx="260" cy="62" rx="178" ry="37" opacity=".5"/><ellipse cx="260" cy="62" rx="120" ry="28" style="fill:url(#h-bg);stroke:none"/></svg>'
_glow = '<defs><radialGradient id="h-bg"><stop offset="0" stop-color="#fff3dc" stop-opacity=".85"/><stop offset=".35" stop-color="#e8be80" stop-opacity=".3"/><stop offset="1" stop-color="#e8be80" stop-opacity="0"/></radialGradient></defs>'
_ico = lambda p: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{p}"/></svg>'
def projects(lg, t, num):
    """Section 01: every project of content/projects.json as a hologram. A project without "holo"/"thumb" uses its main picture."""
    u = {k: e(v) for k, v in HOLO_UI[lg].items()}; b = t['base']
    pk = lambda p, k: p.get(k + '_' + lg) or p.get(k + '_bg') or ''
    pic = lambda p, k: (p.get(k + '_' + lg) or p.get(k) or '')
    path = lambda x: x if x.startswith('http') else b + x.lstrip('/')
    S = []
    for p in _PROJ:
        if not p.get('slug'): continue
        th = pic(p, 'thumb') or pic(p, 'cover') or next((x for g in p.get('groups', []) for x in g['images']), '')
        if not th: continue
        S.append(dict(slug=p['slug'], app=p.get('type') == 'app', kind=pk(p, 'kind') or (u['app'] if p.get('type') == 'app' else u['site']), t=pk(p, 'title'), x=pk(p, 'short') or pk(p, 'excerpt'), th=th, **({'holo': p['holo']} if p.get('holo') else {})))
    if not S: return ''
    row = ''.join(f'<button type="button" class="hc" aria-current="{"true" if i == 0 else "false"}"><img src="{e(path(s["th"]))}" alt="" width="440" height="275" loading="lazy"><b><span>{e(s["t"])}</span></b></button>' for i, s in enumerate(S))
    data = dict(slides=S, **{k: HOLO_UI[lg][k] for k in ('tip', 'tipTouch', 'tipMouse', 'full', 'close')})
    if lg != 'bg': data['words'] = HOLO_WORDS
    data = _json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    flt = f'<div class="flt" role="group" aria-label="{u["flt"]}"><button type="button" data-v="" aria-pressed="true">{u["all"]}</button><button type="button" data-v="site" aria-pressed="false">{u["site"]}</button><button type="button" data-v="app" aria-pressed="false">{u["app"]}</button></div>' if len({s['app'] for s in S}) > 1 else ''
    return f'''<section class="band dark wv-b" id="proekti"><div class="in">
  <div class="head"><div>{num}<h2>{e(t['work'])}</h2></div>{flt}</div>
  <div class="sh"><div id="h-home"><div class="stage" id="h-A" tabindex="0" role="group" aria-label="{u['stage']}"><div class="cone"></div>{_ring(_glow)}<canvas></canvas><div class="pic" id="h-pic" aria-hidden="true"></div>
  <div class="tools"><button type="button" id="h-full" aria-label="{u['full']}">{_ico('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button><button type="button" id="h-zi" aria-label="{u['zi']}">{_ico('M12 5v14M5 12h14')}</button><button type="button" id="h-zo" aria-label="{u['zo']}">{_ico('M5 12h14')}</button><button type="button" id="h-z0" aria-label="{u['z0']}">{_ico('M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4 9M4 4v5h5')}</button></div>
  <div class="tip">{u['tip']}</div></div></div>
  <div><div class="tx" id="h-tx" aria-live="polite"><span class="tst">{e(S[0]['kind'])}</span><h3>{e(S[0]['t'])}</h3><p>{e(S[0]['x'])}</p><a class="lk" href="#p-{S[0]['slug']}"><span>{u['open']}</span><i class="ax" aria-hidden="true">→</i></a></div><div class="nav2" id="h-nav"><button type="button" id="h-pv" aria-label="{u['pv']}">{_ico('M15 5L8 12L15 19')}</button><span id="h-ct">1 / {len(S)}</span><button type="button" id="h-nx" aria-label="{u['nx']}">{_ico('M9 5L16 12L9 19')}</button></div></div></div>
  <div class="row" id="h-row">{row}</div>
  <dialog id="h-dl" aria-label="{u['dl']}"><div class="dt" id="h-dt"></div></dialog>
  <script type="application/json" id="h-data">{data}</script>
</div></section>
'''
def digital(lg, t, num):
    li = ''.join(f'<li{" class=o" if i == 0 else ""}><button type="button" aria-expanded="{"true" if i == 0 else "false"}">{e(x["title"])}</button><div class="d"><div><p>{e(x["text"])}</p><p class="ex">{e(x["ex"])}</p></div></div></li>' for i, x in enumerate(t['dig']))
    return f'''<section class="band dark wv-t" id="digital"><div class="in">
  <div class="head"><div>{num}<h2>{e(t['digT'])}</h2></div><p class="lead">{e(t['digL'])}</p></div>
  <div class="dg"><div><ul class="sv" id="h-sv">{li}</ul><p class="dcta"><a href="#kontakt">{e(t['appC'])}</a></p></div><div class="stage" id="h-B" aria-hidden="true"><div class="cone"></div>{_ring('')}<canvas></canvas></div></div>
</div></section>
'''
SERVICES = {'bg': ['Изработка на сайтове', 'Изработка на сайт с WordPress', 'Онлайн магазин с WooCommerce', 'Уеб дизайн и UX/UI', 'Лого дизайн', 'Брандиране и визуална идентичност',
                   'Дизайн система', 'Банери и рекламни материали', 'Визитки и печатни материали', 'Бизнес решения и автоматизация', 'Десктоп програми по поръчка', 'Дигитализация на бизнеса', 'AI решения за бизнеса'],
            'en': ['Website design and development', 'WordPress website development', 'WooCommerce online shop', 'Web design and UX/UI', 'Logo design', 'Branding and visual identity',
                   'Design system', 'Banners and marketing materials', 'Business cards and print design', 'Business tools and automation', 'Custom desktop software', 'Business digitalisation', 'AI solutions for business']}
def ldjson(lg, t):
    url = SITE + t['path']
    biz = {'@type': 'ProfessionalService', '@id': SITE + '#kodeva', 'name': 'Kodevá', 'alternateName': 'Kodeva', 'url': url, 'logo': SITE + 'assets/favicon.svg', 'image': SITE + 'images/og-kodeva.jpg',
           'description': t['desc'], 'email': EMAIL, 'telephone': PHONE, 'priceRange': '$$', 'areaServed': [{'@type': 'Country', 'name': 'Bulgaria'}, 'Europe'],
           'address': {'@type': 'PostalAddress', 'addressCountry': 'BG'}, 'availableLanguage': ['bg', 'en'], 'sameAs': [LINKEDIN],
           'founder': {'@type': 'Person', '@id': SITE + '#evdokiya', 'name': 'Евдокия Коцева' if lg == 'bg' else 'Evdokiya Koceva',
                       'jobTitle': 'Уеб дизайнер и фронтенд разработчик' if lg == 'bg' else 'Web designer and front-end developer', 'url': url, 'sameAs': [LINKEDIN]},
           'knowsAbout': ['WordPress', 'WooCommerce', 'UX/UI', 'Branding', 'Logo design', 'Design systems', 'HTML banners', 'Front-end development'],
           'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': 'Услуги' if lg == 'bg' else 'Services',
                               'itemListElement': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': n}} for n in SERVICES[lg]]}}
    work = [{'@type': 'CreativeWork', 'name': p.get('title_' + lg) or p.get('title_bg'), 'description': p.get('excerpt_' + lg) or '', 'url': f"{url}#p-{p['slug']}",
             'image': SITE + p['cover'] if p.get('cover') else None, 'creator': {'@id': SITE + '#evdokiya'}} for p in _PROJ if p.get('slug')]
    for w in work:
        if not w['image']: del w['image']
    site = {'@type': 'WebSite', '@id': SITE + '#site', 'url': SITE, 'name': 'Kodevá', 'inLanguage': ['bg', 'en'], 'publisher': {'@id': SITE + '#kodeva'}}
    page = {'@type': 'WebPage', 'url': url, 'name': t['title'], 'description': t['desc'], 'inLanguage': lg, 'isPartOf': {'@id': SITE + '#site'}, 'about': {'@id': SITE + '#kodeva'},
            'hasPart': work}
    return _json.dumps({'@context': 'https://schema.org', '@graph': [biz, site, page]}, ensure_ascii=False).replace('</', '<\\/')
# one id for this build (texts + all assets); written to version.txt so an old cached page can tell it is old
_h = hashlib.md5(open(os.path.abspath(__file__), 'rb').read().replace(b'\r\n', b'\n'))
for _n in sorted(os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'))):
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', _n)
    if os.path.isfile(_f): _h.update(open(_f, 'rb').read().replace(b'\r\n', b'\n'))
BUILD = _h.hexdigest()[:8]
for lg, t in T.items():
    b = t['base']
    langs = f'<nav class="lang" aria-label="Language"><a href="{b}" hreflang="bg" lang="bg"{" aria-current=\"true\"" if lg=="bg" else ""}>BG</a><a href="{b}en/" hreflang="en" lang="en"{" aria-current=\"true\"" if lg=="en" else ""}>EN</a></nav>'
    svc = ''.join(f'<article><svg class="ic" viewBox="0 0 64 64" aria-hidden="true">{ICONS[i]}</svg><h3>{e(a)}</h3><p>{e(p)}</p></article>' for i,(a,p) in enumerate(t['svc']))
    proc = ''.join(f'<li><span class="dot">{i+1}</span><h3>{e(a)}</h3><p>{e(p)}</p></li>' for i,(a,p) in enumerate(t['proc']))
    K = lambda i: f'<span class="num"><b>0{i+1}</b>{e(t["secs"][i])}</span>'
    row = lambda L: ''.join(f'<li><time>{e(a)}</time><h3>{e(b_)}</h3><p>{e(c)}</p></li>' for a,b_,c in L)
    xp, ed = row(t['xp']), row(t['ed'])
    sk = ''.join(f'<li>{e(x)}</li>' for x in t['sk'])
    opts = ''.join(f'<label><input type="radio" name="topic" value="{e(x)}"{" checked" if i==0 else ""}><span>{e(x)}</span></label>' for i,x in enumerate(t['types']))
    doc = f'''<!DOCTYPE html>
<html lang="{lg}" data-base="{b}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{SITE}{t['path']}">
<link rel="alternate" hreflang="bg" href="{SITE}">
<link rel="alternate" hreflang="en" href="{SITE}en/">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<meta property="og:title" content="{e(t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{t['path']}">
<meta property="og:image" content="{SITE}images/og-kodeva.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="Kodevá">
<meta property="og:locale" content="{'bg_BG' if lg=='bg' else 'en_GB'}">
<meta property="og:locale:alternate" content="{'en_GB' if lg=='bg' else 'bg_BG'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="{'Евдокия Коцева' if lg=='bg' else 'Evdokiya Koceva'}">
<script type="application/ld+json">{ldjson(lg, t)}</script>
<meta name="theme-color" content="#ebe3d6">
<link rel="icon" type="image/svg+xml" href="{b}assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;500;600&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){{var B="{BUILD}",u=location;if(/[?&]v=/.test(u.search))history.replaceState(null,"",u.pathname+u.hash);fetch("{b}version.txt?"+Date.now(),{{cache:"no-store"}}).then(function(r){{return r.ok?r.text():""}}).then(function(v){{v=v.trim();if(v&&v!==B&&!sessionStorage.getItem("kv"+v)){{sessionStorage.setItem("kv"+v,1);u.replace(u.pathname+"?v="+v+u.hash)}}}}).catch(function(){{}})}})();</script>
<link rel="stylesheet" href="{b}assets/site.css?v={ver("site.css")}">
<link rel="stylesheet" href="{b}assets/holo.css?v={ver("holo.css")}">
<link rel="stylesheet" href="{b}assets/a11y.css?v={ver("a11y.css")}">
<script>try{{var a=JSON.parse(localStorage.getItem("kA11y"))||{{}};["contrast","font","links","space","motion","speak"].forEach(function(k){{a[k]&&document.documentElement.classList.add("a11y-"+k)}});a.size&&document.documentElement.classList.add("a11y-z"+a.size)}}catch(e){{}}</script>
<script defer src="{b}assets/site.js?v={ver("site.js")}"></script>
<script defer src="{b}assets/holo.js?v={ver("holo.js")}"></script>
<script defer src="{b}assets/contact-sheet.js?v={ver("contact-sheet.js")}"></script>
<script defer src="{b}assets/consent.js?v={ver("consent.js")}" data-ga="{GA}"></script>
<script defer src="{b}assets/a11y.js?v={ver("a11y.js")}"></script>
</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="nav over"><div class="in">
  <a class="logo" href="{b}{'en/' if lg=='en' else ''}" aria-label="Kodevá">{wm('h')}</a>
  <div class="nav-r">{langs.replace('class="lang"','class="lang hlang"').replace('aria-label="Language"','aria-label="Language switch"')}
  <button class="menu" id="menu" aria-expanded="false" aria-controls="links"><span class="mi" aria-hidden="true"><i></i><i></i></span><span class="ml">{e(t['menu'])}</span></button></div>
  <div class="links" id="links">
    <a href="#proekti">{e(t['nav'][0])}</a><a href="#uslugi">{e(t['nav'][1])}</a><a href="#za-men">{e(t['nav'][2])}</a><a href="#kontakt">{e(t['nav'][3])}</a><a class="nav-card" href="{b}{'en/' if lg=='en' else ''}vizitka/">{e(t['cardLink'])}</a>
    {langs}
    <a class="m-mail" href="mailto:{EMAIL}">{EMAIL}</a>
  </div>
</div></header>
<main id="main">
<section class="hero" id="top">
  <svg class="scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1ebe1"/><stop offset=".6" stop-color="#e8ddcd"/><stop offset="1" stop-color="#dccdb7"/></linearGradient>
      <radialGradient id="sunG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f7efe2"/><stop offset=".7" stop-color="#ead9bf" stop-opacity=".7"/><stop offset="1" stop-color="#e2cfb2" stop-opacity="0"/></radialGradient>
      <linearGradient id="d1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2d3bd"/><stop offset="1" stop-color="#c7ad8b"/></linearGradient>
      <linearGradient id="d1s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a98d6b"/><stop offset="1" stop-color="#bfa483" stop-opacity=".2"/></linearGradient>
      <linearGradient id="d2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6c2a4"/><stop offset="1" stop-color="#b79c79"/></linearGradient>
      <linearGradient id="d2s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7f5e"/><stop offset="1" stop-color="#a88b69" stop-opacity=".15"/></linearGradient>
      <linearGradient id="d3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6650"/><stop offset="1" stop-color="#2f2c25"/></linearGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#sky)"/>
    <g class="sunpos"><g class="sun"><circle cx="1080" cy="300" r="190" fill="url(#sunG)"/><circle cx="1080" cy="300" r="250" fill="none" stroke="#b08b62" opacity=".14"/></g><circle class="orbit" cx="1080" cy="300" r="250" pathLength="100"/></g>
    <path d="M470 900C660 640 880 470 1150 420C1290 394 1380 418 1440 448V900Z" fill="url(#d1)"/>
    <path d="M1150 420C1090 540 1150 690 1440 770V448C1380 418 1290 394 1150 420Z" fill="url(#d1s)" opacity=".75"/>
    <g fill="none" stroke="#f6efe4" stroke-width="1" opacity=".45"><path d="M1180 440C1270 425 1360 440 1440 462"/><path d="M1174 456C1270 440 1360 454 1440 475"/><path d="M1168 472C1270 455 1360 468 1440 488"/><path d="M1162 488C1270 470 1360 482 1440 501"/><path d="M1156 504C1270 485 1360 496 1440 514"/><path d="M1150 520C1270 500 1360 510 1440 527"/><path d="M1144 536C1270 515 1360 524 1440 540"/></g>
    <path class="draw" pathLength="1" d="M470 900C660 640 880 470 1150 420C1290 394 1380 418 1440 448" fill="none" stroke="#9a6a40" stroke-width="1.3" opacity=".7"/>
    <path d="M0 700C240 616 470 598 700 648C930 698 1100 640 1440 556V900H0Z" fill="url(#d2)"/>
    <path class="glint" pathLength="100" d="M0 700C240 616 470 598 700 648C930 698 1100 640 1440 556" fill="none"/>
    <path d="M700 648C820 724 1010 770 1440 704V556C1100 640 930 698 700 648Z" fill="url(#d2s)" opacity=".7"/>
    <g fill="none" stroke="#f6efe4" stroke-width="1" opacity=".38"><path d="M760 640C960 700 1140 650 1440 585" /><path d="M778 653C970 713 1140 663 1440 598" /><path d="M796 666C980 726 1140 676 1440 611" /><path d="M814 679C990 739 1140 689 1440 624" /><path d="M832 692C1000 752 1140 702 1440 637" /><path d="M850 705C1010 765 1140 715 1440 650" /><path d="M868 718C1020 778 1140 728 1440 663" /><path d="M886 731C1030 791 1140 741 1440 676" /><path d="M904 744C1040 804 1140 754 1440 689" /></g>
    <path d="M0 800C300 748 560 764 820 804S1240 846 1440 800V900H0Z" fill="url(#d3)"/>
  </svg>
  <div class="in">
    <span class="avail">{e(t['avail'])}</span>
    <h1>{t['h1']}</h1>
    <p>{e(t['hero'])}</p>
    <div class="cta"><a class="btn f" href="#kontakt">{e(t['cta'])}</a><a class="btn o" href="#proekti">{e(t['cta2'])}</a></div>
    <a class="vchip" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span class="vmini"><img src="{b}assets/favicon.svg" alt=""></span><span><b>{e(t['card'])}</b><small>{e(t['cardSub'])}</small></span><i>→</i></a>
  </div>
</section>
{projects(lg, t, K(0))}<section class="band" id="uslugi"><div class="in">
  <div class="head"><div>{K(1)}<h2>{e(t['svcT'])}</h2></div><p class="lead">{e(t['svcL'])}</p></div>
  <div class="svc">{svc}</div>
{price(t)}</div></section>
{digital(lg, t, K(2))}<section class="band dark route wv-b"><div class="in">
  <div class="head"><div>{K(3)}<h2>{e(t['procT'])}</h2></div><p class="lead">{e(t['procL'])}</p></div>
  <ol class="steps">{proc}</ol>
</div></section>
<section class="band about" id="za-men"><div class="in">
  <div>{K(4)}<h2>{e(t['aboutT'])}</h2><div class="years"><b>10+</b><span>{e(t['years'])}</span></div></div>
  <div>
    <p class="lead">{e(t['a1'])}</p>
    <p class="lead">{e(t['a3'])}</p>
    <p class="lead">{e(t['a2'])}</p>
    <h3 class="sub">{e(t['xpT'])}</h3><ol class="xp">{xp}</ol>
    <h3 class="sub">{e(t['edT'])}</h3><ol class="xp">{ed}</ol>
    <h3 class="sub">{e(t['skT'])}</h3><ul class="skills">{sk}</ul>
    <div class="nameart" id="nameart">{wm('n')}<button class="toggle" id="flip" type="button" aria-pressed="false">{e(t['nameBtn'])}</button></div>
  </div>
</div></section>
<section class="band dark contact wv-t" id="kontakt"><div class="in">
  <div>{K(5)}<h2>{e(t['cT'])}</h2><p class="lead">{e(t['cL'])}</p><a class="mail" href="mailto:{EMAIL}">{EMAIL}</a><br><a class="mail" href="tel:{TEL}">{PHONE_TEXT}</a><p><a class="more lk" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span>{e(t['card'])}</span><i class="ax" aria-hidden="true">→</i></a></p></div>
  <form id="form" action="https://formsubmit.co/{EMAIL}" data-ajax="https://formsubmit.co/ajax/{EMAIL}" method="POST" novalidate>
    <p class="msg" id="msg" role="status" hidden></p>
    <input type="hidden" name="_subject" value="{e(t['subj'])}">
    <input type="hidden" name="_template" value="table">
    <input type="hidden" name="_captcha" value="false">
    <input type="hidden" name="_next" value="{SITE}{t['path']}#kontakt">
    <input type="hidden" name="language" value="{lg.upper()}">
    <div class="hp" aria-hidden="true"><label>Leave empty<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="two">
      <label for="f-name">{e(t['f'][0])}<input id="f-name" name="name" autocomplete="name" required></label>
      <label for="f-email">{e(t['f'][1])}<input id="f-email" name="email" type="email" autocomplete="email" required></label>
    </div>
    <fieldset class="chips"><legend>{e(t['f'][2])}</legend><div>{opts}</div></fieldset>
    <label for="f-msg">{e(t['f'][3])}<textarea id="f-msg" name="message" required></textarea></label>
    <div><button class="btn f" type="submit">{e(t['f'][4])}</button></div>
  </form>
</div></section>
</main>
<dialog class="case" id="case" aria-label="{e(t['work'])}"></dialog>
<dialog class="lb" id="lb" aria-label="{e(t['work'])}"></dialog>
<footer class="foot"><div class="in">
  <span>© 2026 Kodevá. {e(t['foot'])}</span>
  <a href="mailto:{EMAIL}">{EMAIL}</a>
  <a class="lk" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span>{e(t['cardLink'])}</span><i class="ax" aria-hidden="true">→</i></a>
  <img src="{b}assets/favicon.svg" alt="" width="40" height="40">
</div></footer>
</body>
</html>
'''
    p = out + ('/index.html' if lg == 'bg' else '/en/index.html')
    open(p, 'w', encoding='utf-8').write(doc)
open(out + '/version.txt', 'w').write(BUILD + '\n')
print('ok')

# sitemap.xml for Google Search Console (BG, EN and the e-card; each page lists its other language)
_pairs = [('', 'en/', '1.0'), ('vizitka/', 'en/vizitka/', '0.5')]
_urls = ''
for _bg, _en, _pr in _pairs:
    for _u in (_bg, _en):
        _urls += (f'<url><loc>{SITE}{_u}</loc><priority>{_pr}</priority>'
                  f'<xhtml:link rel="alternate" hreflang="bg" href="{SITE}{_bg}"/><xhtml:link rel="alternate" hreflang="en" href="{SITE}{_en}"/></url>\n')
open(os.path.join(out, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + _urls + '</urlset>\n')
