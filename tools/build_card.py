# Builds the online business card: vizitka/index.html (BG), en/vizitka/index.html (EN) and their QR codes in assets/.
# Run: python tools/build_card.py .   (needs the qrcode package)
import sys, os, html, qrcode, qrcode.image.svg
out = sys.argv[1] if len(sys.argv) > 1 else '.'
SITE = 'https://evdokiyadanova.github.io/kodeva/'
EMAIL = 'kodeva.info@gmail.com'
PHONE = '+359 898 631 482'  # e.g. '+359 888 123 456' – shown and saved to contacts only when filled in
LINKEDIN = 'https://www.linkedin.com/in/evdokiya-danova-a33446133/'
e = html.escape
import hashlib as _h
import json as _jg
GA = _jg.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'analytics.json'), encoding='utf-8')).get('ga', '').strip()  # Google Analytics id G-... from content/analytics.json (empty = off)
def ver(n):
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets',n)
    return _h.md5(open(p,'rb').read()).hexdigest()[:8]
MONO = '<svg class="mono" viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50L50 6L92 50L50 94Z"/><path d="M50 6V94"/><path d="M50 28A22 22 0 0 0 50 72"/><path class="hi" d="M50 28A22 22 0 0 1 50 72"/><path d="M71 30C60 35 52.5 42 51 50C52.5 58 60 65 71 70"/></svg>'
WM = '<svg class="wm" viewBox="-14 -60 800 172" role="img" aria-label="Kodevá"><defs><radialGradient id="gw"><stop offset="0" stop-color="#fff6e6" stop-opacity=".85"/><stop offset="1" stop-color="#d2b48c" stop-opacity="0"/></radialGradient><linearGradient id="lw" x1="0" x2="1"><stop offset="0" stop-color="#d2b48c" stop-opacity="0"/><stop offset=".5" stop-color="#fff6e6" stop-opacity=".95"/><stop offset="1" stop-color="#d2b48c" stop-opacity="0"/></linearGradient></defs><path d="M0 0V100M70 0C40 8 18 28 16 50C18 72 40 92 70 100"/><circle cx="160" cy="50" r="50"/><path d="M335.36 14.64A50 50 0 1 0 335.36 85.36"/><path d="M463 5A50 50 0 1 0 463 95"/><path d="M503 0C503 62 530 96 548 100C566 96 593 62 593 0"/><path d="M633 100C633 38 660 4 678 0C696 4 723 38 723 100"/><ellipse class="fl" cx="428" cy="50" rx="95" ry="11" fill="url(#gw)"/><rect class="fl" x="236" y="49.2" width="384" height="1.6" fill="url(#lw)"/><path class="fs" d="M428 37C429 47.8 429 47.8 506 50C429 52.2 429 52.2 428 63C427 52.2 427 52.2 350 50C427 47.8 427 47.8 428 37Z"/><path class="st" d="M343 100L348 -44"/><path class="st ac" d="M671 -14L689 -40"/></svg>'
I = {
 'mail': '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
 'web': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
 'in': '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
 'tel': '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 'save': '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0M19 3v6M16 6h6"/></svg>',
 'share': '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>',
 'qr': '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
 'x': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 'copy': '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
}
T = {
 'bg': dict(path='vizitka/', base='../', home='../', name='Евдокия Коцева', motto='Всяка линия има смисъл.', role='Уеб дизайнер и фронтенд разработчик', studio='Kodevá · сайтове и онлайн решения',
   slogan='Сайтове и онлайн решения, изградени с прецизност', turn='Докоснете картата, за да я обърнете', scan='Сканирайте', save='Запази в контактите', share='Сподели', qr='QR код',
   copy='Копирай линка', copied='Линкът е копиран', saved='Контактът е свален. Отворете файла, за да го запазите.', savedA='Контактът е свален. Докоснете известието за изтегляне, за да го запазите.', close='Затвори', shareT='Сподели визитката', qrT='Сканирайте с телефона', site='Сайт', mail='Имейл', tel='Телефон', li='LinkedIn',
   title='Евдокия Коцева · Kodevá – електронна визитка', desc='Електронна визитка на Евдокия Коцева, Kodevá: сайтове, онлайн магазини, лого и брандинг.', back='Към сайта', other='en/vizitka/'),
 'en': dict(path='en/vizitka/', base='../../', home='../', name='Evdokiya Koceva', motto='Every line has a purpose.', role='Web designer and front-end developer', studio='Kodevá · websites and online solutions',
   slogan='Websites and online solutions built with precision', turn='Tap the card to turn it over', scan='Scan me', save='Save to contacts', share='Share', qr='QR code',
   copy='Copy link', copied='Link copied', saved='Contact downloaded. Open the file to save it.', savedA='Contact downloaded. Tap the download notification to save it.', close='Close', shareT='Share this card', qrT='Scan with your phone', site='Website', mail='Email', tel='Phone', li='LinkedIn',
   title='Evdokiya Koceva · Kodevá – digital business card', desc='Digital business card of Evdokiya Koceva, Kodevá: websites, online shops, logos and branding.', back='To the website', other='vizitka/'),
}
VCF = 'Evdokiya-Koceva-Kodeva.vcf'  # a real file next to the card: phones open their "add contact" screen for it, a blob download did nothing on many phones
def vcard(t, path):
    import base64, io
    from PIL import Image
    ico = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dizain-i-brandirane', 'Kodeva - Дизайн и брандиране', '02 Монограм', 'kodeva-ikonka-tamna.png')
    photo = ''
    if os.path.exists(ico):
        im = Image.open(ico).convert('RGB').resize((256, 256), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=86)
        photo = 'PHOTO;ENCODING=b;TYPE=JPEG:' + base64.b64encode(b.getvalue()).decode()
    esc = lambda x: x.replace('\\', '\\\\').replace(',', '\\,').replace(';', '\\;')
    first, last = (t['name'].split(' ') + [''])[:2]
    lines = ['BEGIN:VCARD', 'VERSION:3.0', f'N:{esc(last)};{esc(first)};;;', f'FN:{esc(t["name"])}', 'ORG:Kodevá', f'TITLE:{esc(t["role"])}',
             f'TEL;TYPE=CELL,VOICE:{PHONE.replace(" ", "")}' if PHONE else '', f'EMAIL;TYPE=INTERNET,WORK:{EMAIL}',
             f'URL;TYPE=WORK:{SITE}', f'X-SOCIALPROFILE;TYPE=linkedin:{LINKEDIN}', f'URL:{LINKEDIN}', f'NOTE:{esc(t["slogan"])}', photo, 'END:VCARD']
    def fold(l):  # vCard lines may be at most 75 octets; longer ones continue on lines starting with a space
        bs = l.encode('utf-8'); parts = []
        while len(bs) > 75:
            k = 75
            while (bs[k] & 0xC0) == 0x80: k -= 1
            parts.append(bs[:k]); bs = b' ' + bs[k:]
        parts.append(bs); return b'\r\n'.join(parts)
    open(path, 'wb').write(b'\r\n'.join(fold(l) for l in lines if l) + b'\r\n')
def qr(url, name):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=0, box_size=10, error_correction=qrcode.constants.ERROR_CORRECT_M)
    img.save(os.path.join(out, 'assets', name))
for lg, t in T.items():
    url = SITE + t['path']; b = t['base']
    qr(url, f'card-qr-{lg}.svg')
    rows = [('mail', t['mail'], EMAIL, 'mailto:' + EMAIL)]
    if PHONE: rows.insert(0, ('tel', t['tel'], PHONE, 'tel:' + PHONE.replace(' ', '')))
    rows += [('web', t['site'], SITE.replace('https://', '').rstrip('/'), SITE + ('en/' if lg == 'en' else '')), ('in', t['li'], 'evdokiya-danova', LINKEDIN)]
    lis = ''.join(f'<li><a href="{e(h)}"{" target=\"_blank\" rel=\"noopener\"" if h.startswith("http") else ""}><span class="ic">{I[k]}</span><span><small>{e(lab)}</small>{e(v)}</span></a></li>' for k, lab, v, h in rows)
    back_rows = ''.join(f'<li>{e(v)}</li>' for k, lab, v, h in rows if k != 'in')
    langs = f'<nav class="lang"><a href="{b}vizitka/"{" class=\"on\"" if lg=="bg" else ""}>BG</a><a href="{b}en/vizitka/"{" class=\"on\"" if lg=="en" else ""}>EN</a></nav>'
    nets = ''.join(f'<a data-net="{k}" target="_blank" rel="noopener">{lab}</a>' for k, lab in [('viber','Viber'),('whatsapp','WhatsApp'),('messenger','Messenger'),('facebook','Facebook'),('linkedin','LinkedIn'),('email','Email')])
    doc = f'''<!DOCTYPE html>
<html lang="{lg}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{e(t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://evdokiyadanova.github.io/kodeva/images/og-kodeva.jpg"><meta property="og:type" content="profile"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2f2c25">
<link rel="icon" type="image/svg+xml" href="{b}assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;600&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{b}assets/card.css?v={ver("card.css")}">
<link rel="stylesheet" href="{b}assets/a11y.css?v={ver("a11y.css")}">
<script>try{{var a=JSON.parse(localStorage.getItem("kA11y"))||{{}};["contrast","font","links","space","motion","speak"].forEach(function(k){{a[k]&&document.documentElement.classList.add("a11y-"+k)}});a.size&&document.documentElement.classList.add("a11y-z"+a.size)}}catch(e){{}}</script>
<script>window.KC={{url:{url!r},name:{t['name']!r},role:{t['role']!r},org:'Kodevá',email:{EMAIL!r},phone:{PHONE!r},site:{SITE!r},li:{LINKEDIN!r},copied:{t['copied']!r},saved:{t['saved']!r},savedA:{t['savedA']!r}}};</script>
<script defer src="{b}assets/card.js?v={ver("card.js")}"></script>
<script defer src="{b}assets/contact-sheet.js?v={ver("contact-sheet.js")}"></script>
<script defer src="{b}assets/consent.js?v={ver("consent.js")}" data-ga="{GA}"></script>
<script defer src="{b}assets/a11y.js?v={ver("a11y.js")}"></script>
</head>
<body class="kc">
<svg class="sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="sun" cx="1080" cy="560" r="150"/><circle class="orbit" cx="1080" cy="560" r="150" pathLength="100"/><path class="d1" d="M0 640C220 560 420 600 640 660S1080 720 1440 600V900H0Z"/><path class="d2" d="M0 760C260 690 520 720 760 780S1180 820 1440 740V900H0Z"/></svg>
<header class="top"><a class="home" href="{b}{'en/' if lg=='en' else ''}" aria-label="{e(t['back'])}">{WM}</a>{langs}<a class="x" href="{b}{'en/' if lg=='en' else ''}" data-exit aria-label="{e(t['back'])}">{I['x']}</a></header>
<main class="main">
  <div class="left">
    <div class="scene" tabindex="0" role="button" aria-label="{e(t['turn'])}">
      <div class="card">
        <div class="face front">{MONO}<div class="fwm">{WM.replace('id="gw"','id="gw2"').replace('id="lw"','id="lw2"').replace('#gw)','#gw2)').replace('#lw)','#lw2)')}<span>{e(t['studio'].split(' · ')[1])}</span></div></div>
        <div class="face back">
          <div><b>{e(t['name'])}</b><span>{e(t['role'])}</span><ul>{back_rows}</ul><i class="motto">{e(t['motto'])}</i></div>
          <figure><img src="{b}assets/card-qr-{lg}.svg" alt="QR"><figcaption>{e(t['scan'])}</figcaption></figure>
        </div>
      </div>
    </div>
    <p class="hint">{e(t['turn'])}</p>
  </div>
  <div class="mid">
    <p class="kick">Kodevá</p>
    <h1>{e(t['name'])}</h1>
    <p class="role">{e(t['role'])}</p>
    <p class="slogan">{e(t['slogan'])}</p>
    <ul class="rows">{lis}</ul>
  </div>
  <div class="acts">
    <a class="act f" href="{VCF}" type="text/vcard" download="{VCF}" data-save>{I['save']}<span>{e(t['save'])}</span></a>
    <button class="act" type="button" data-share>{I['share']}<span>{e(t['share'])}</span></button>
    <button class="act" type="button" data-qr>{I['qr']}<span>{e(t['qr'])}</span></button>
  </div>
</main>
<div class="sheet" id="s-share" hidden><div class="panel" role="dialog" aria-modal="true" aria-label="{e(t['shareT'])}"><button class="close" type="button" data-close aria-label="{e(t['close'])}">{I['x']}</button><h2>{e(t['shareT'])}</h2><div class="nets">{nets}</div><button class="act" type="button" data-copy>{I['copy']}<span>{e(t['copy'])}</span></button></div></div>
<div class="sheet" id="s-qr" hidden><div class="panel" role="dialog" aria-modal="true" aria-label="{e(t['qrT'])}"><button class="close" type="button" data-close aria-label="{e(t['close'])}">{I['x']}</button><h2>{e(t['qrT'])}</h2><div class="bigqr"><img src="{b}assets/card-qr-{lg}.svg" alt="QR"></div><p class="u">{url.replace('https://','')}</p></div></div>
<p class="toast" role="status" hidden></p>
</body>
</html>
'''
    d = os.path.join(out, t['path']); os.makedirs(d, exist_ok=True)
    vcard(t, os.path.join(d, VCF))
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(doc)
print('ok')
