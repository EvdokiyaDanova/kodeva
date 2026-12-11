"""Design previews for the next Kodeva theme (not linked from the site).

Writes preview/<name>/index.html for each palette in THEMES, plus preview/index.html
with links to all of them. Images come from images/projects/. Run from the repo root:
    python -I tools/build_preview.py
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WM = re.search(r"^WM = '(.*)'$", open(os.path.join(ROOT, 'tools', 'build.py'), encoding='utf-8').read(), re.M).group(1)

THEMES = {
    'svetla-byala': dict(label='Светла: бяло и синьо', bg='#ffffff', bg2='#f4efe7', card='#ffffff', ink='#1f2a33', mute='#56616b',
                         acc='#3d5a73', acc2='#d2b48c', line='#e4ddd2', code='#1f2a33', codeInk='#b0cad5', heroBg='#f4efe7', btnInk='#ffffff'),
    'svetla-pyasak': dict(label='Светла: светъл пясък и синьо', bg='#f2ece2', bg2='#e8dfd1', card='#ffffff', ink='#2b2720', mute='#5e5548',
                          acc='#3f5d78', acc2='#b0cad5', line='#d9cdb9', code='#243241', codeInk='#d2b48c', heroBg='#ffffff', btnInk='#ffffff'),
    'tamna': dict(label='Тъмна: нощна дюна и лед', bg='#25231d', bg2='#2f2c25', card='#34312a', ink='#f2ece2', mute='#b8ad9c',
                  acc='#b0cad5', acc2='#d2b48c', line='#45413a', code='#1a1915', codeInk='#d2b48c', heroBg='#2f2c25', btnInk='#1f2a33'),
}

PROJECTS = [('kadar-m-home.jpg', 'Kadar Media', 'Сайт за фотограф и видеограф'),
            ('shturko-home.jpg', 'Щурко', 'Магазин, онлайн игри и 3D модели'),
            ('old-collage.jpg', 'Стари проекти', 'Huawei, Pufies, Adecco и още')]
SERVICES = [('Уеб сайтове', 'Бързи, ясни и красиви на телефон.'), ('Онлайн магазини', 'Каталог, плащане и доставка.'),
            ('Бизнес решения', 'Записване на часове, форми, автоматизации.'), ('Лого и идентичност', 'Лого, визитки и дизайн система.')]


def page(key, t):
    v = ';'.join(f'--{k}:{val}' for k, val in t.items() if k != 'label')
    cards = ''.join(f'<a class="pj" href="#"><span class="pj-img"><img src="../../images/projects/{i}" alt=""></span><b>{n}</b><span>{s}</span></a>' for i, n, s in PROJECTS)
    svc = ''.join(f'<div class="sv"><span class="sv-n">0{k+1}</span><h3>{a}</h3><p>{b}</p></div>' for k, (a, b) in enumerate(SERVICES))
    others = ' · '.join(f'<a href="../{k}/"{" aria-current=page" if k == key else ""}>{x["label"]}</a>' for k, x in THEMES.items())
    return f'''<!DOCTYPE html>
<html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Kodeva · проба: {t["label"]}</title>
<link rel="icon" type="image/svg+xml" href="../../assets/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Jura:wght@300;400;600&family=Manrope:wght@400;500;600&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>
:root{{{v}}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 Manrope,sans-serif;-webkit-font-smoothing:antialiased}}
a{{color:inherit}}h1,h2,h3{{font-family:Jura,sans-serif;font-weight:400;line-height:1.1;margin:0}}
.in{{width:min(1240px,90vw);margin:0 auto}}
.switch{{background:var(--acc);color:var(--btnInk);font-size:13px;text-align:center;padding:8px 12px}}
.switch a{{color:inherit;opacity:.75;text-decoration:none}}.switch a[aria-current]{{opacity:1;text-decoration:underline}}
nav{{display:flex;align-items:center;justify-content:space-between;padding:22px 0}}
.logo{{width:150px;color:var(--ink)}}
.wm{{display:block;width:100%;height:auto;overflow:visible}}
.wm path,.wm circle{{fill:none;stroke:currentColor;stroke-width:2.4px;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.6s ease forwards}}
.wm .st{{stroke:var(--acc);animation-delay:1.1s}}
.wm path:nth-child(2){{animation-delay:.15s}}.wm path:nth-child(3){{animation-delay:.3s}}.wm path:nth-child(5){{animation-delay:.45s}}.wm path:nth-child(6){{animation-delay:.6s}}.wm path:nth-child(7){{animation-delay:.75s}}
.wm circle{{animation-delay:.1s}}
@keyframes draw{{to{{stroke-dashoffset:0}}}}
.links{{display:flex;gap:28px;font-size:15px}}.links a{{text-decoration:none;opacity:.8}}.links a:hover{{opacity:1;color:var(--acc)}}
.btn{{display:inline-flex;align-items:center;gap:10px;padding:15px 26px;border-radius:999px;background:var(--acc);color:var(--btnInk);text-decoration:none;font-weight:600;transition:transform .25s cubic-bezier(.2,.8,.2,1)}}
.btn.o{{background:none;color:var(--ink);border:1px solid var(--line)}}
.hero{{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center;padding:56px 0 90px}}
.eyebrow{{font:400 13px Jura,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--mute)}}
.hero h1{{font-size:clamp(40px,5.4vw,76px);margin:18px 0 22px;letter-spacing:-.01em}}
.hero h1 em{{font-style:normal;color:var(--acc);position:relative}}
.hero h1 em::after{{content:"";position:absolute;left:0;right:0;bottom:.02em;height:.12em;background:var(--acc2);opacity:.55;z-index:-1;transform:scaleX(0);transform-origin:left;animation:ul .9s 1.4s ease forwards}}
@keyframes ul{{to{{transform:scaleX(1)}}}}
.hero p{{font-size:19px;color:var(--mute);max-width:34em;margin:0 0 30px}}
.ctas{{display:flex;gap:12px;flex-wrap:wrap}}
.split{{position:relative;aspect-ratio:4/3.3;border-radius:22px;overflow:hidden;background:var(--heroBg);border:1px solid var(--line);box-shadow:0 40px 80px -30px rgba(31,42,51,.35);cursor:ew-resize;touch-action:pan-y;user-select:none}}
.layer{{position:absolute;inset:0;padding:26px}}
.design{{background:var(--heroBg)}}
.mock-bar{{display:flex;gap:6px;margin-bottom:18px}}.mock-bar i{{width:10px;height:10px;border-radius:50%;background:var(--line)}}
.mock-h{{font:600 30px/1.1 Jura,sans-serif;max-width:9em}}.mock-h span{{color:var(--acc)}}
.mock-p{{height:9px;border-radius:5px;background:var(--line);margin:16px 0 8px;width:70%}}.mock-p+.mock-p{{width:52%;margin-top:0}}
.mock-row{{display:flex;gap:12px;margin-top:22px}}.mock-row span{{flex:1;aspect-ratio:1;border-radius:14px}}
.mock-btn{{display:inline-block;margin-top:20px;padding:10px 18px;border-radius:999px;background:var(--acc);color:var(--btnInk);font-size:13px;font-weight:600}}
.code{{background:var(--code);color:var(--codeInk);font:13.5px/1.75 "JetBrains Mono",monospace;clip-path:inset(0 0 0 var(--x,50%))}}
.code .c1{{color:#8fa3b3}}.code .c2{{color:#e9d3b3}}.code .c3{{color:#f2ece2}}
.code pre{{position:absolute;top:56px;right:24px;width:calc(56% - 34px);margin:0;white-space:pre-wrap}}
.handle{{position:absolute;top:0;bottom:0;left:var(--x,50%);width:2px;margin-left:-1px;background:var(--acc2)}}
.handle b{{position:absolute;top:50%;left:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--acc2);color:#1f2a33;display:grid;place-items:center;font:600 15px Jura,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.25)}}
.tags{{position:absolute;bottom:16px;left:20px;right:20px;display:flex;justify-content:space-between;font:400 12px Jura,sans-serif;letter-spacing:.25em;text-transform:uppercase;pointer-events:none}}
.tags span{{background:var(--bg);color:var(--ink);padding:6px 10px;border-radius:999px;border:1px solid var(--line)}}
.clients{{border-block:1px solid var(--line);padding:26px 0;overflow:hidden;white-space:nowrap}}
.marq{{display:inline-flex;gap:56px;animation:mq 26s linear infinite;font:400 22px Jura,sans-serif;letter-spacing:.08em;color:var(--mute)}}
@keyframes mq{{to{{transform:translateX(-50%)}}}}
section{{padding:100px 0}}
.head{{display:flex;justify-content:space-between;align-items:end;gap:30px;margin-bottom:44px}}
.head h2{{font-size:clamp(34px,4vw,54px)}}.head p{{max-width:28em;color:var(--mute);margin:0}}
.num{{font:400 13px Jura,sans-serif;letter-spacing:.3em;color:var(--acc);display:block;margin-bottom:12px}}
.pjs{{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:22px}}
.pj{{text-decoration:none;display:flex;flex-direction:column;gap:6px;transition:transform .35s cubic-bezier(.2,.8,.2,1)}}
.pj-img{{display:block;border-radius:18px;overflow:hidden;background:var(--bg2);aspect-ratio:4/3;margin-bottom:12px}}
.pj img{{width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.8,.2,1)}}
.pj:hover img{{transform:scale(1.05)}}.pj:hover{{transform:translateY(-6px)}}
.pj b{{font:400 24px Jura,sans-serif}}.pj span:last-child{{color:var(--mute);font-size:15px}}
.svs{{background:var(--bg2)}}
.svg4{{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}}
.sv{{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:26px;transition:border-color .3s,transform .3s}}
.sv:hover{{border-color:var(--acc);transform:translateY(-4px)}}
.sv-n{{font:600 14px Jura,sans-serif;color:var(--acc)}}.sv h3{{font-size:22px;margin:30px 0 8px}}.sv p{{margin:0;color:var(--mute);font-size:15px}}
.about{{display:grid;grid-template-columns:1fr 1.4fr;gap:60px;align-items:center}}
.big{{font:300 clamp(90px,12vw,170px)/1 Jura,sans-serif;color:var(--acc)}}
.about p{{font-size:19px;color:var(--mute);margin:0 0 14px}}
.cta{{background:var(--acc);color:var(--btnInk);border-radius:28px;padding:64px;display:flex;justify-content:space-between;align-items:center;gap:30px;flex-wrap:wrap}}
.cta h2{{font-size:clamp(32px,4vw,52px)}}.cta .btn{{background:var(--btnInk);color:var(--acc)}}
footer{{padding:40px 0;color:var(--mute);font-size:14px}}
.rv{{opacity:0;transform:translateY(26px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1)}}.rv.on{{opacity:1;transform:none}}
@media(max-width:900px){{.hero,.about{{grid-template-columns:1fr}}.pjs{{grid-template-columns:1fr}}.svg4{{grid-template-columns:1fr 1fr}}.links{{display:none}}.head{{flex-direction:column;align-items:start}}.cta{{padding:40px 28px}}section{{padding:70px 0}}}}
@media(max-width:560px){{.svg4{{grid-template-columns:1fr}}.hero{{padding-top:24px}}.code{{font-size:11px}}.split{{aspect-ratio:4/4.6}}.code pre{{top:48px;right:16px;width:calc(56% - 22px)}}.mock-h{{font-size:24px}}}}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important}}.wm path,.wm circle{{stroke-dashoffset:0}}.rv{{opacity:1;transform:none}}.hero h1 em::after{{transform:none}}}}
</style></head><body>
<div class="switch">Проба на дизайн, не е публикувана: {others}</div>
<div class="in">
<nav><a class="logo" href="#">{WM.replace('<path', '<path pathLength="1"').replace('<circle', '<circle pathLength="1"')}</a><div class="links"><a href="#p">Проекти</a><a href="#s">Услуги</a><a href="#a">За мен</a><a href="#c">Контакт</a></div><a class="btn o mag" href="#c">Да поговорим</a></nav>
<header class="hero">
 <div>
  <span class="eyebrow">Евдокия Коцева · Kodeva</span>
  <h1>Сайтове, които <em>изглеждат</em> добре и <em>работят</em> добре.</h1>
  <p>10 години превръщам идеи в сайтове, онлайн магазини и бизнес решения. Един човек от логото до пускането.</p>
  <div class="ctas"><a class="btn mag" href="#c">Да поговорим →</a><a class="btn o mag" href="#p">Виж проектите</a></div>
 </div>
 <div class="split" id="split" aria-label="Плъзнете чертата: дизайн отляво, код отдясно">
  <div class="layer design"><div class="mock-bar"><i></i><i></i><i></i></div><div class="mock-h">Вашият <span>бизнес</span> онлайн</div><div class="mock-p"></div><div class="mock-p"></div><span class="mock-btn">Запази час</span><div class="mock-row"><span style="background:var(--acc)"></span><span style="background:var(--acc2)"></span><span style="background:var(--line)"></span></div></div>
  <div class="layer code"><pre><span class="c1">&lt;section class=</span><span class="c2">"hero"</span><span class="c1">&gt;</span>
  <span class="c1">&lt;h1&gt;</span><span class="c3">Вашият бизнес онлайн</span><span class="c1">&lt;/h1&gt;</span>
  <span class="c1">&lt;a class=</span><span class="c2">"btn"</span><span class="c1">&gt;</span><span class="c3">Запази час</span><span class="c1">&lt;/a&gt;</span>
<span class="c1">&lt;/section&gt;</span>

<span class="c2">.btn</span> {{
  <span class="c1">background:</span> <span class="c3">var(--blue)</span>;
  <span class="c1">border-radius:</span> <span class="c3">999px</span>;
}}</pre></div>
  <div class="handle"><b>d</b></div>
  <div class="tags"><span>дизайн</span><span>код</span></div>
 </div>
</header>
</div>
<div class="clients"><div class="marq"><span>Rimowa</span><span>Coca-Cola</span><span>Huawei</span><span>Honor</span><span>HPE</span><span>Adecco</span><span>KIA</span><span>Pufies</span><span>Rimowa</span><span>Coca-Cola</span><span>Huawei</span><span>Honor</span><span>HPE</span><span>Adecco</span><span>KIA</span><span>Pufies</span></div></div>
<section id="p"><div class="in"><div class="head rv"><div><span class="num">01 · ПРОЕКТИ</span><h2>Избрани проекти</h2></div><p>Всеки проект е направен от идеята до пускането, с внимание към всеки детайл.</p></div><div class="pjs rv">{cards}</div></div></section>
<section class="svs" id="s"><div class="in"><div class="head rv"><div><span class="num">02 · УСЛУГИ</span><h2>Какво правя</h2></div><p>Започваме с това, което ви трябва днес, и оставяме място за растеж.</p></div><div class="svg4 rv">{svc}</div></div></section>
<section id="a"><div class="in about rv"><div class="big"><span id="cnt">0</span>+</div><div><span class="num">03 · ЗА МЕН</span><p>Фронтенд разработчик съм от 2015 г. Преди ИТ работих в логистиката и гледам на всеки проект през очите на бизнеса.</p><p>Днес с Kodeva съчетавам дизайн и код: един човек от логото до пускането.</p></div></div></section>
<div class="in" id="c"><div class="cta rv"><h2>Да направим нещо<br>запомнящо се.</h2><a class="btn mag" href="#">kodeva.info@gmail.com →</a></div></div>
<footer class="in">© Kodeva · Сайтове и онлайн решения.</footer>
<script>
(function(){{
 var s=document.getElementById('split'),d=false;
 var set=function(x){{var r=s.getBoundingClientRect();s.style.setProperty('--x',Math.min(92,Math.max(8,(x-r.left)/r.width*100))+'%');}};
 s.addEventListener('pointerdown',function(e){{d=true;s.setPointerCapture(e.pointerId);set(e.clientX);}});
 s.addEventListener('pointermove',function(e){{if(d||e.pointerType==='mouse')set(e.clientX);}});
 s.addEventListener('pointerup',function(){{d=false;}});
 var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!still){{var t0=performance.now();(function wob(t){{if(s.matches(':hover')||d)return;var k=(t-t0)/1000;if(k<3.2){{s.style.setProperty('--x',(50+Math.sin(k*2)*18*(1-k/3.2))+'%');requestAnimationFrame(wob);}}}})(t0);}}
 document.querySelectorAll('.mag').forEach(function(b){{
  b.addEventListener('pointermove',function(e){{if(still)return;var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.3)+'px)';}});
  b.addEventListener('pointerleave',function(){{b.style.transform='';}});
 }});
 var cnt=document.getElementById('cnt'),done=false;
 var io=new IntersectionObserver(function(es){{es.forEach(function(e){{if(!e.isIntersecting)return;e.target.classList.add('on');
  if(e.target.contains(cnt)&&!done){{done=true;var a=performance.now();(function f(t){{var p=Math.min(1,(t-a)/1400);cnt.textContent=Math.round(10*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f);}})(a);}}}});}},{{threshold:.15}});
 document.querySelectorAll('.rv').forEach(function(el){{io.observe(el);}});
}})();
</script>
</body></html>'''


os.makedirs(os.path.join(ROOT, 'preview'), exist_ok=True)
for k, t in THEMES.items():
    os.makedirs(os.path.join(ROOT, 'preview', k), exist_ok=True)
    open(os.path.join(ROOT, 'preview', k, 'index.html'), 'w', encoding='utf-8').write(page(k, t))
open(os.path.join(ROOT, 'preview', 'index.html'), 'w', encoding='utf-8').write(
    '<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Kodeva · проби</title><ul>' +
    ''.join(f'<li><a href="{k}/">{t["label"]}</a></li>' for k, t in THEMES.items()) + '</ul>')
print('ok', list(THEMES))
