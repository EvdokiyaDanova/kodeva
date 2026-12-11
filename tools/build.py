# Builds index.html (BG) and en/index.html (EN) from the texts below. Run: python tools/build.py .
import sys, html, os, hashlib
def ver(n):
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets',n)
    return hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
out = sys.argv[1]
EMAIL = 'kodeva.info@gmail.com'
SITE = 'https://evdokiyadanova.github.io/kodeva/'
T = {
 'bg': dict(title='Kodeva · сайтове и онлайн решения', desc='Kodeva проектира и изработва сайтове, онлайн магазини и бизнес решения за малкия и средния бизнес. 10 години опит в уеб разработката.',
  skip='Към съдържанието', menu='Меню', nav=['Проекти','Услуги','За мен','Контакт'], avail='Свободна за нови проекти',
  h1='Сайтове и онлайн решения, <b>изградени с прецизност</b>',
  hero='Аз съм Евдокия Коцева. 10 години създавам дигитални проекти, а с Kodeva (кодева́) правя сайтове, онлайн магазини и бизнес решения за малкия и средния бизнес.',
  cta='Да поговорим', cta2='Вижте проектите', cl='Работила съм по проекти за', work='Избрани проекти',
  svcT='Какво правя', svcL='От първата страница до работещ онлайн бизнес. Започваме с това, което ви трябва днес, и оставяме място за растеж.',
  svc=[('Уеб сайтове','Представителни сайтове, които се зареждат бързо и изглеждат добре на телефон.'),('Онлайн магазини','Каталог, количка, плащане и доставка, готови да продават.'),('Бизнес решения','Онлайн записване на часове, форми, автоматични имейли и връзка между системите ви.'),('Лого и визуална идентичност','Лого, дизайн система, визитки и всички материали, с които марката ви изглежда цялостно.')],
  procT='Как работим', procL='Четири ясни стъпки, без изненади. Във всеки момент знаете какво следва и колко ще струва.',
  proc=[('Разговор','Изслушвам идеята, целите и бюджета ви и предлагам решение с ясна цена.'),('Дизайн','Показвам как ще изглежда сайтът, преди да започна да програмирам.'),('Изработка','Изграждам сайта и ви показвам напредъка. Вие одобрявате всяка част.'),('Пускане','Публикувам сайта и ви показвам как да го управлявате сами.')],
  aboutT='За мен', years='години опит', secs=['Проекти','Услуги','Процес','За мен','Контакт'], xpT='Опит в ИТ', skT='Инструменти',
  a3='Преди ИТ работих в логистиката. Ежедневната работа с най-различни фирми ми даде възможност да опозная потребностите на различни бизнеси и да видя, че всеки има свой ритъм и свои нужди. Създадох и ръководих отдел, изграден изцяло за един клиент, който ни повери логистиката на целия си бизнес. Затова гледам на всеки проект през очите на бизнеса, а не само през техническото задание.', edT='Образование',
  ed=[('ТУ София','Технически университет – София','Бакалавър по машиностроене и уредостроене, магистър по инженерна логистика.'),('СофтУни','Софтуерен университет','JavaScript пътека, UX и UI дизайн, QA и основи на дизайна.')],
  xp=[('2015 – 2016','Ninja Berries','Фронтенд разработчик: сайтове, лендинг страници и HTML банери.'),('2016 – 2017','Develoca (Ninja Berries)','Същият екип като Ninja Berries, с ново име. Фронтенд разработчик: WordPress, WooCommerce, промо кампании и игри за международни марки.'),('от 2017','Abilitics','Фронтенд разработчик: проекти за международни марки.'),('днес','Kodeva','Собствено студио: марки, сайтове и онлайн решения от идеята до пускането.')],
  sk=['WordPress','WooCommerce','PHP','JavaScript','HTML & CSS','SASS / LESS','Photoshop','UX / UI дизайн','Брандинг'],
  a1='Фронтенд разработчик съм от 2015 г. В Ninja Berries и Develoca работих по сайтове, промо игри и HTML банери за марки като Huawei, Honor, Adecco, KIA и Pufies. В Abilitics работя по уеб проекти за клиенти на фирмата като Rimowa, Coca-Cola HBC и Hewlett Packard Enterprise.',
  a2='Днес с Kodeva съчетавам този опит с дизайн на марки и работа директно с клиента: един човек от логото и идеята до пускането на сайта, с внимание към всеки детайл.',
  name='Kodeva се чете кодева́, с ударение накрая, както в „синева́“. Не е фамилия, а име на студио: код и Ева. Буквата d е c с една тънка черта. Махнете чертата и името става Koceva, фамилията зад студиото.', nameBtn='Махни чертата',
  cT='Да поговорим', cL='Разкажете накратко за идеята си. Отговарям до един работен ден, а първата консултация е безплатна.',
  f=['Име','Имейл','Какво ви трябва','Съобщение','Изпрати запитване'], types=['Уеб сайт','Онлайн магазин','Бизнес решение','Лого и дизайн','Още не знам'],
  subj='Запитване от сайта Kodeva', foot='Сайтове и онлайн решения.', other='en/', otherLabel='EN', base='', path=''),
 'en': dict(title='Kodeva · websites and online solutions', desc='Kodeva designs and builds websites, online shops and business tools for small and medium businesses. 10 years of experience in web development.',
  skip='Skip to content', menu='Menu', nav=['Work','Services','About','Contact'], avail='Available for new projects',
  h1='Websites and online solutions <b>built with precision</b>',
  hero="I'm Evdokiya Koceva. For 10 years I have been creating digital projects, and with Kodeva (ko-de-VA) I build websites, online shops and business tools for small and medium businesses.",
  cta="Let's talk", cta2='See the work', cl='I have worked on projects for', work='Selected work',
  svcT='What I do', svcL='From the first page to a working online business. We start with what you need today and leave room to grow.',
  svc=[('Websites','Polished websites that load fast and look great on a phone.'),('Online shops','Catalogue, cart, payments and delivery, ready to sell.'),('Business tools','Online bookings, forms, automatic emails and connecting your systems.'),('Logo and identity','Logo, design system, business cards and every material your brand needs to look whole.')],
  procT='How we work', procL='Four clear steps, no surprises. You always know what comes next and what it costs.',
  proc=[('Talk','I listen to your idea, goals and budget, then propose a solution with a clear price.'),('Design','I show you how the site will look before any code is written.'),('Build','I build the site and show you progress. You approve every part.'),('Launch','I publish the site and show you how to run it yourself.')],
  aboutT='About me', years='years of experience', secs=['Work','Services','Process','About','Contact'], xpT='IT experience', skT='Tools',
  a3='Before IT I worked in logistics. Working every day with many different companies let me learn what different businesses need and see that each has its own rhythm and its own needs. I set up and ran a department built entirely for one client, who trusted us with the logistics of their whole business. That is why I look at every project through the eyes of the business, not just the technical brief.', edT='Education',
  ed=[('TU Sofia','Technical University of Sofia','Bachelor in Mechanical and Instrument Engineering, Master in Engineering Logistics.'),('SoftUni','Software University','JavaScript path, UX and UI design, QA and design basics.')],
  xp=[('2015 – 2016','Ninja Berries','Front-end developer: websites, landing pages and HTML banners.'),('2016 – 2017','Develoca (Ninja Berries)','The same team as Ninja Berries under a new name. Front-end developer: WordPress, WooCommerce, promotions and games for international brands.'),('since 2017','Abilitics','Front-end developer: projects for international brands.'),('today','Kodeva','My own studio: brands, websites and online solutions from idea to launch.')],
  sk=['WordPress','WooCommerce','PHP','JavaScript','HTML & CSS','SASS / LESS','Photoshop','UX / UI design','Branding'],
  a1='I have been a front-end developer since 2015. At Ninja Berries and Develoca I worked on websites, promo games and HTML banners for brands such as Huawei, Honor, Adecco, KIA and Pufies. At Abilitics I work on web projects for the company\'s clients, such as Rimowa, Coca-Cola HBC and Hewlett Packard Enterprise.',
  a2='Today, with Kodeva, I combine that experience with brand design and work straight with the client: one person from the logo and the idea to the launch, with care for every detail.',
  name='Say it ko-de-VA, with the stress at the end, like the Bulgarian word sinevá (the blue of the sky). It is not a family name but a studio name: code plus Eva. The letter d is a c with one thin line. Remove the line and it reads Koceva, the family name behind the studio.', nameBtn='Remove the line',
  cT="Let's talk", cL='Tell me briefly about your idea. I reply within one working day, and the first consultation is free.',
  f=['Name','Email','What do you need','Message','Send enquiry'], types=['Website','Online shop','Business tool','Logo and design','Not sure yet'],
  subj='Enquiry from the Kodeva website', foot='Websites and online solutions.', other='../', otherLabel='BG', base='../', path='en/'),
}
def wm(i):
    # logo 11: arches, Dune-style wide flare as the middle of the E, accent centred over the A
    return ('<svg class="wm" viewBox="-14 -60 800 172" role="img" aria-label="Kodeva">'
            '<defs><radialGradient id="gw%s"><stop offset="0" stop-color="#d2b48c" stop-opacity=".45"/><stop offset="1" stop-color="#d2b48c" stop-opacity="0"/></radialGradient>'
            '<linearGradient id="lw%s" x1="0" x2="1"><stop offset="0" stop-color="#9a6a40" stop-opacity="0"/><stop offset=".5" stop-color="#9a6a40" stop-opacity=".9"/><stop offset="1" stop-color="#9a6a40" stop-opacity="0"/></linearGradient></defs>'
            '<path d="M0 0V100M70 0C40 8 18 28 16 50C18 72 40 92 70 100"/><circle cx="160" cy="50" r="50"/><path d="M335.36 14.64A50 50 0 1 0 335.36 85.36"/>'
            '<path d="M463 5A50 50 0 1 0 463 95"/><path d="M503 0C503 62 530 96 548 100C566 96 593 62 593 0"/><path d="M633 100C633 38 660 4 678 0C696 4 723 38 723 100"/>'
            '<ellipse class="fl" cx="428" cy="50" rx="95" ry="11" fill="url(#gw%s)"/><rect class="fl" x="236" y="49.2" width="384" height="1.6" fill="url(#lw%s)"/>'
            '<path class="fs" d="M428 37C429 48.8 429 48.8 506 50C429 51.2 429 51.2 428 63C427 51.2 427 51.2 350 50C427 48.8 427 48.8 428 37Z"/>'
            '<path class="eb" d="M405 50H452"/><path class="st" d="M343 100L348 -44"/><path class="st ac" d="M671 -14L689 -40"/></svg>') % (i, i, i, i)
ICONS = ['<path d="M6 12H58V48H6Z"/><path d="M6 20H58"/><path class="a" d="M14 30H38M14 38H30"/><path d="M24 56H40M32 48V56"/>',
 '<path d="M8 14H16L22 42H50L56 22H19"/><circle cx="26" cy="51" r="3"/><circle cx="46" cy="51" r="3"/><path class="a" d="M30 30H46"/>',
 '<circle cx="32" cy="32" r="22"/><path class="a" d="M32 18V32L42 38"/><path d="M32 6V10M32 54V58M6 32H10M54 32H58"/>',
 '<path d="M32 6L58 32L32 58L6 32Z"/><path d="M32 6V58"/><path class="a" d="M32 20A12 12 0 0 1 32 44"/>']
e = html.escape
# one id for this build (texts + all assets); written to version.txt so an old cached page can tell it is old
_h = hashlib.md5(open(os.path.abspath(__file__), 'rb').read())
for _n in sorted(os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'))):
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', _n)
    if os.path.isfile(_f): _h.update(open(_f, 'rb').read())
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
<meta property="og:image" content="{SITE}images/projects/shturko-home.jpg">
<meta name="theme-color" content="#ebe3d6">
<link rel="icon" type="image/svg+xml" href="{b}assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;500;600&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){{var B="{BUILD}",u=location;if(/[?&]v=/.test(u.search))history.replaceState(null,"",u.pathname+u.hash);fetch("{b}version.txt?"+Date.now(),{{cache:"no-store"}}).then(function(r){{return r.ok?r.text():""}}).then(function(v){{v=v.trim();if(v&&v!==B&&!sessionStorage.getItem("kv"+v)){{sessionStorage.setItem("kv"+v,1);u.replace(u.pathname+"?v="+v+u.hash)}}}}).catch(function(){{}})}})();</script>
<link rel="stylesheet" href="{b}assets/site.css?v={ver("site.css")}">
<link rel="stylesheet" href="{b}assets/a11y.css?v={ver("a11y.css")}">
<script>try{{var a=JSON.parse(localStorage.getItem("kA11y"))||{{}};["contrast","font","links","space","motion","speak"].forEach(function(k){{a[k]&&document.documentElement.classList.add("a11y-"+k)}});a.size&&document.documentElement.classList.add("a11y-z"+a.size)}}catch(e){{}}</script>
<script defer src="{b}assets/site.js?v={ver("site.js")}"></script>
<script defer src="{b}assets/contact-sheet.js?v={ver("contact-sheet.js")}"></script>
<script defer src="{b}assets/a11y.js?v={ver("a11y.js")}"></script>
</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="nav over"><div class="in">
  <a class="logo" href="{b}{'en/' if lg=='en' else ''}" aria-label="Kodeva">{wm('h')}</a>
  <div class="nav-r">{langs.replace('class="lang"','class="lang hlang"').replace('aria-label="Language"','aria-label="Language switch"')}
  <button class="menu" id="menu" aria-expanded="false" aria-controls="links"><span class="mi" aria-hidden="true"><i></i><i></i></span><span class="ml">{e(t['menu'])}</span></button></div>
  <div class="links" id="links">
    <a href="#proekti">{e(t['nav'][0])}</a><a href="#uslugi">{e(t['nav'][1])}</a><a href="#za-men">{e(t['nav'][2])}</a><a href="#kontakt">{e(t['nav'][3])}</a><a class="nav-card" href="{b}{'en/' if lg=='en' else ''}vizitka/">{'Business card' if lg=='en' else 'Визитка'}</a>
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
    <g class="sun"><circle cx="1080" cy="300" r="190" fill="url(#sunG)"/><circle cx="1080" cy="300" r="250" fill="none" stroke="#b08b62" opacity=".14"/></g><circle class="orbit" cx="1080" cy="300" r="250" pathLength="100"/>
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
    <a class="vchip" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span class="vmini"><img src="{b}assets/favicon.svg" alt=""></span><span><b>{'Digital business card' if lg=='en' else 'Електронна визитка'}</b><small>{'Save my contact in one tap, share it or scan the QR' if lg=='en' else 'Запазете контакта ми с едно докосване, споделете го или сканирайте QR'}</small></span><i>→</i></a>
  </div>
</section>
<section class="band dark wv-b" id="proekti"><div class="in">
  <div class="head"><div>{K(0)}<h2>{e(t['work'])}</h2></div></div>
  <div class="reel" id="reel"></div>
  <div class="grid" id="grid" aria-live="polite"></div>
</div></section>
<section class="band" id="uslugi"><div class="in">
  <div class="head"><div>{K(1)}<h2>{e(t['svcT'])}</h2></div><p class="lead">{e(t['svcL'])}</p></div>
  <div class="svc">{svc}</div>
</div></section>
<section class="band dark route wv-t wv-b"><div class="in">
  <div class="head"><div>{K(2)}<h2>{e(t['procT'])}</h2></div><p class="lead">{e(t['procL'])}</p></div>
  <ol class="steps">{proc}</ol>
</div></section>
<section class="band about" id="za-men"><div class="in">
  <div>{K(3)}<h2>{e(t['aboutT'])}</h2><div class="years"><b>10+</b><span>{e(t['years'])}</span></div></div>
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
  <div>{K(4)}<h2>{e(t['cT'])}</h2><p class="lead">{e(t['cL'])}</p><a class="mail" href="mailto:{EMAIL}">{EMAIL}</a><p><a class="more lk" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span>{'Digital business card' if lg=='en' else 'Електронна визитка'}</span><i class="ax" aria-hidden="true">→</i></a></p></div>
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
  <span>© 2026 Kodeva. {e(t['foot'])}</span>
  <a href="mailto:{EMAIL}">{EMAIL}</a>
  <a class="lk" href="{b}{'en/' if lg=='en' else ''}vizitka/"><span>{'Business card' if lg=='en' else 'Визитка'}</span><i class="ax" aria-hidden="true">→</i></a>
  <img src="{b}assets/favicon.svg" alt="" width="40" height="40">
</div></footer>
</body>
</html>
'''
    p = out + ('/index.html' if lg == 'bg' else '/en/index.html')
    open(p, 'w', encoding='utf-8').write(doc)
open(out + '/version.txt', 'w').write(BUILD + '\n')
print('ok')
