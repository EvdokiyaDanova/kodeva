/* Kodeva static site: menu, stars, name toggle, projects from content/projects.json, contact form. */
(function () {
	var root = document.documentElement;
	var base = root.getAttribute('data-base') || '';
	var lang = root.lang === 'en' ? 'en' : 'bg';
	var L = {
		bg: { remove: 'Махни чертата', back: 'Върни чертата', client: 'Клиент', year: 'Година', role: 'Какво направих', visit: 'Отвори сайта', close: 'Затвори', open: 'Виж проекта', old: 'Архив', prev: 'Предишна', next: 'Следваща', zoom: 'Отвори на цял екран', fe: 'Моята роля: фронтенд', pj: 'Проект', scroll: 'Скролнете за цялата страница', empty: 'Скоро тук ще има проекти.', sending: 'Изпращане…', ok: 'Благодаря! Съобщението е изпратено, ще ви отговоря скоро.', err: 'Моля, попълнете име, валиден имейл и съобщение.', fail: 'Съобщението не можа да бъде изпратено. Пишете ми директно на имейла.' },
		en: { remove: 'Remove the line', back: 'Bring it back', client: 'Client', year: 'Year', role: 'What I did', visit: 'Visit the site', close: 'Close', open: 'View project', old: 'Archive', prev: 'Previous', next: 'Next', zoom: 'Open full screen', fe: 'My role: front end', pj: 'Project', scroll: 'Scroll for the full page', empty: 'Projects are coming soon.', sending: 'Sending…', ok: 'Thank you! Your message was sent, I will reply soon.', err: 'Please fill in your name, a valid email and a message.', fail: 'The message could not be sent. Please email me directly.' }
	}[lang];
	var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
	var src = function (p) { return /^https?:/.test(p) ? p : base + String(p || '').replace(/^\//, ''); };
	var pick = function (p, k) { return p[k + '_' + lang] || p[k + '_bg'] || ''; };

	/* menu */
	var menu = document.getElementById('menu'), links = document.getElementById('links');
	if (menu && links) {
		var logo = document.querySelector('.nav .logo'), ghost = null;
		var setMenu = function (on) {
			if (on && logo) {
				if (!ghost) { ghost = document.createElement('span'); ghost.className = 'logo-ghost'; ghost.setAttribute('aria-hidden', 'true'); ghost.innerHTML = logo.innerHTML.replace(/id="([^"]+)"/g, 'id="$1g"').replace(/url\(#([^)]+)\)/g, 'url(#$1g)'); links.appendChild(ghost); }
				var r = (logo.querySelector('svg') || logo).getBoundingClientRect(), lr = links.getBoundingClientRect();
				ghost.style.left = (r.left - lr.left) + 'px'; ghost.style.top = (r.top - lr.top) + 'px'; ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
			}
			links.classList.toggle('open', on); menu.setAttribute('aria-expanded', on);
			document.body.classList.toggle('menu-open', on);
		};
		menu.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
		links.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && !/^(mailto|tel):/.test(a.getAttribute('href') || '')) setMenu(false); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && links.classList.contains('open') && !document.querySelector('dialog.cs[open]')) { setMenu(false); menu.focus(); } });
		var bar = document.querySelector('.nav.over');
		if (bar) { var stick = function () { bar.classList.toggle('stuck', scrollY > 30); }; addEventListener('scroll', stick, { passive: true }); stick(); }
	}

	/* stars */
	var stars = document.getElementById('stars');
	if (stars) {
		var s = 7, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, h = '';
		for (var i = 0; i < 90; i++) h += '<circle cx="' + (r() * 1440).toFixed(0) + '" cy="' + (r() * 480).toFixed(0) + '" r="' + (r() * 1.3 + .3).toFixed(2) + '" opacity="' + (r() * .6 + .2).toFixed(2) + '"/>';
		stars.innerHTML = h;
	}

	/* hero: the dune glint runs only while the mouse is over the lower part of the hero (buttons and dunes) */
	var hero = document.querySelector('.hero');
	if (hero && window.matchMedia && matchMedia('(hover: hover)').matches) {
		hero.addEventListener('mousemove', function (e) {
			var r = hero.getBoundingClientRect();
			hero.classList.toggle('glint-on', e.clientY - r.top > r.height * .55);
		});
		hero.addEventListener('mouseleave', function () { hero.classList.remove('glint-on'); });
	}

	/* name toggle */
	var art = document.getElementById('nameart'), flip = document.getElementById('flip');
	if (art && flip) flip.addEventListener('click', function () {
		var c = art.classList.toggle('c');
		flip.setAttribute('aria-pressed', c);
		flip.textContent = c ? L.back : L.remove;
	});

	/* 3D ring slider: items stand on a circle that turns; drag, arrows, keys, auto-turn */
	var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var pad = function (n) { return (n < 10 ? '0' : '') + n; };
	/* sideways scroll (trackpad two-finger swipe, or Shift + mouse wheel) turns a slider; plain up/down wheel keeps scrolling the page */
	var hwheel = function (el, fn) {
		var acc = 0, lock = 0;
		el.addEventListener('wheel', function (e) {
			var dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
			if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
			e.preventDefault();
			var now = Date.now(); if (now < lock) return;
			acc += dx * (e.deltaMode === 1 ? 30 : 1);
			if (Math.abs(acc) > 60) { fn(acc > 0 ? 1 : -1); acc = 0; lock = now + 450; }
		}, { passive: false });
	};
	var ring = function (host, items, o) {
		o = o || {};
		var n = items.length; if (!n) return null;
		host.classList.add('ring');
		host.innerHTML = '<div class="ring-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="' + (document.documentElement.lang === 'en' ? 'Project images, use the arrow keys' : 'Снимки от проекти, листи със стрелките') + '"><div class="ring-spin">' +
			items.map(function (it, i) { return '<figure class="ring-item" data-i="' + i + '"><img src="' + esc(it.src) + '" alt="' + esc(it.alt || '') + '" loading="' + (i < 3 ? 'eager' : 'lazy') + '" draggable="false"><i class="ring-dim" aria-hidden="true"></i></figure>'; }).join('') +
			'</div></div><div class="ring-ui">' +
			'<button class="ring-btn" type="button" data-d="-1" aria-label="' + L.prev + '"><svg viewBox="0 0 24 24"><path d="M15 5L8 12L15 19"/></svg></button>' +
			'<span class="ring-count"><b>01</b> / ' + pad(n) + '</span>' +
			'<button class="ring-btn" type="button" data-d="1" aria-label="' + L.next + '"><svg viewBox="0 0 24 24"><path d="M9 5L16 12L9 19"/></svg></button></div>' +
			(o.caption ? '<div class="ring-cap"></div>' : '');
		var stage = host.querySelector('.ring-stage'), spin = host.querySelector('.ring-spin'), figs = [].slice.call(host.querySelectorAll('.ring-item'));
		var count = host.querySelector('.ring-count b'), cap = host.querySelector('.ring-cap');
		var step = 360 / Math.max(n, 1), ang = 0, r = 0, w = 0, cur = 0, timer = null, drag = null, moved = false;
		var layout = function () {
			w = Math.min(stage.clientWidth * (n > 1 ? (stage.clientWidth < 600 ? .94 : .66) : .96), o.max || 760);
			r = n > 2 ? (w / 2) / Math.tan(Math.PI / n) + 40 : (n === 2 ? w * .62 : 0);
			stage.style.setProperty('--w', w + 'px');
			figs.forEach(function (f, i) { f.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + r + 'px)'; });
			paint();
		};
		var paint = function () {
			spin.style.transform = 'translateZ(' + (-r) + 'px) rotateY(' + (-ang) + 'deg)';
			figs.forEach(function (f, i) {
				var d = Math.abs(((i * step - ang) % 360 + 540) % 360 - 180);
				f.style.opacity = d > 100 ? 0 : (1 - d / 140).toFixed(3);
				f.firstChild.nextSibling.style.opacity = (Math.min(d, 90) / 160).toFixed(3); /* dark layer instead of a filter: cheap to animate */
				f.classList.toggle('front', d < step / 2);
				f.style.pointerEvents = d > 100 ? 'none' : '';
			});
			var c = ((Math.round(ang / step) % n) + n) % n;
			if (c !== cur || !count.textContent) { cur = c; }
			count.textContent = pad(cur + 1);
			if (cap && o.caption) cap.innerHTML = o.caption(cur);
		};
		var go = function (k, smooth) { spin.classList.toggle('free', smooth === false); ang = k * step; paint(); };
		var by = function (d) { go(Math.round(ang / step) + d); };
		var auto = function () { stop(); if (host.matches(':hover') || drag) return; if (!still && !document.documentElement.classList.contains('a11y-motion') && n > 1 && o.auto !== false) timer = setInterval(function () { by(1); }, o.every || 3400); };
		var stop = function () { clearInterval(timer); timer = null; };
		host.addEventListener('click', function (e) {
			var b = e.target.closest('.ring-btn'); if (b) { by(+b.getAttribute('data-d')); auto(); return; }
			var f = e.target.closest('.ring-item'); if (!f || moved) return;
			var i = +f.getAttribute('data-i');
			if (i === cur) { if (o.open) o.open(i); }
			else { var k = Math.round(ang / step), d = ((i - k) % n + n) % n; go(k + (d > n / 2 ? d - n : d)); auto(); }
		});
		stage.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowRight') { by(1); auto(); e.preventDefault(); }
			if (e.key === 'ArrowLeft') { by(-1); auto(); e.preventDefault(); }
			if (e.key === 'Enter' && o.open) o.open(cur);
		});
		hwheel(stage, function (d) { by(d); auto(); });
		stage.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, a: ang, id: e.pointerId }; moved = false; spin.classList.add('free'); stop(); });
		var end = function () { if (!drag) return; drag = null; spin.classList.remove('free'); go(Math.round(ang / step)); auto(); setTimeout(function () { moved = false; }, 0); };
		window.addEventListener('pointermove', function (e) {
			if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
			if (!moved && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { ang = drag.a; return end(); } /* vertical: let the page scroll */
			if (Math.abs(dx) > 6) moved = true;
			ang = drag.a - dx / (w || 300) * step * 1.2; paint();
		});
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end); /* the browser took the touch for scrolling */
		host.addEventListener('mouseenter', stop); host.addEventListener('mouseleave', auto);
		host.addEventListener('focusin', stop);
		if (window.ResizeObserver) new ResizeObserver(layout).observe(stage); else window.addEventListener('resize', layout);
		layout(); auto();
		return { stop: stop, go: go, start: auto };
	};

	/* full screen gallery: the picture flies out of the one you clicked, slides between shots, thumbnails, swipe, keys */
	var lb = document.getElementById('lb'), lbItems = [], lbAt = 0, lbFrom = null, lbCap = null, lbBusy = false;
	var calm = function () { return still || document.documentElement.classList.contains('a11y-motion'); };
	var lbImg = function () { return lb.querySelector('.lb-img'); };
	var lbPaint = function () {
		lb.querySelector('.lb-count').innerHTML = '<b>' + pad(lbAt + 1) + '</b> / ' + pad(lbItems.length);
		[].forEach.call(lb.querySelectorAll('.lb-t'), function (t, i) { t.classList.toggle('on', i === lbAt); t.setAttribute('aria-current', i === lbAt ? 'true' : 'false'); if (i === lbAt && t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm() ? 'auto' : 'smooth' }); });
		var c = lb.querySelector('.lb-cap'); if (c) c.innerHTML = lbCap ? lbCap(lbAt) : '';
		/* load the neighbours early so the next shot appears at once */
		if (lbItems.length > 1) [1, -1].forEach(function (d) { var x = new Image(); x.src = lbItems[(lbAt + d + lbItems.length) % lbItems.length]; });
	};
	var lbFit = function (im) {
		var st = lb.querySelector('.lb-stage'), tall = im.naturalHeight > im.naturalWidth * 1.8;
		st.classList.toggle('tall', tall); st.scrollTop = 0;
	};
	var lbLoad = function (dir) {
		var im = lbImg(), next = lbItems[lbAt];
		if (calm() || !im.animate) { im.src = next; im.onload = function () { lbFit(im); }; lbPaint(); return; }
		lbBusy = true; lbSettle(1600);
		im.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateX(' + (-dir * 60) + 'px) scale(.96)', filter: 'blur(6px)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
			var pre = new Image(); pre.src = next;
			var show = function () {
				im.src = next; lbFit(im);
				im.animate([{ opacity: 0, transform: 'translateX(' + (dir * 80) + 'px) scale(.96)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = function () { lbBusy = false; };
			};
			(pre.decode ? pre.decode().catch(function () {}) : Promise.resolve()).then(show);
		};
		lbPaint();
	};
	var lbGo = function (d) { if (lbBusy || lbItems.length < 2) return; lbAt = (lbAt + d + lbItems.length) % lbItems.length; lbLoad(d); };
	var lbTo = function (i) { if (lbBusy || i === lbAt) return; var d = i > lbAt ? 1 : -1; lbAt = i; lbLoad(d); };
	var fly = function (im, rect, back) {
		var r = im.getBoundingClientRect(); if (!rect || !r.width) return null;
		var k = [{ transform: 'translate(' + (rect.left + rect.width / 2 - r.left - r.width / 2) + 'px,' + (rect.top + rect.height / 2 - r.top - r.height / 2) + 'px) scale(' + (rect.width / r.width) + ',' + (rect.height / r.height) + ')', borderRadius: '18px', opacity: .6 }, { transform: 'none', borderRadius: '12px', opacity: 1 }];
		return im.animate(back ? k.reverse() : k, { duration: back ? 420 : 640, easing: 'cubic-bezier(.2,.85,.15,1)', fill: 'forwards' });
	};
	/* safety net: if a browser pauses or drops an animation (busy tab, debugger, power saving), jump to the end state */
	var lbSettleT = null;
	var lbSettle = function (ms) {
		clearTimeout(lbSettleT);
		lbSettleT = setTimeout(function () {
			if (!lb || !lb.open || !lb.getAnimations) return;
			lb.getAnimations({ subtree: true }).forEach(function (a) { if (a.playState !== 'finished') try { a.finish(); } catch (e) { a.cancel(); } });
			lbBusy = false;
		}, ms);
	};
	var lbOpen = function (items, i, from, cap) {
		if (!lb) return; lbItems = items; lbAt = i; lbFrom = from || null; lbCap = cap || null;
		lb.innerHTML = '<div class="lb-stage"><img class="lb-img" alt="" draggable="false"></div>' +
			'<button class="lb-x" type="button" aria-label="' + L.close + '"><svg viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18"/></svg></button>' +
			(items.length > 1 ? '<button class="ring-btn lb-p" type="button" aria-label="' + L.prev + '"><svg viewBox="0 0 24 24"><path d="M15 5L8 12L15 19"/></svg></button>' +
			'<button class="ring-btn lb-n" type="button" aria-label="' + L.next + '"><svg viewBox="0 0 24 24"><path d="M9 5L16 12L9 19"/></svg></button>' : '') +
			'<div class="lb-foot"><div class="lb-cap"></div><span class="lb-count"></span>' +
			'</div>';
		var im = lbImg(); im.src = items[i]; im.alt = (from && from.alt) || '';
		lb.showModal(); document.body.classList.add('lb-on');
		lbPaint();
		var go = function () {
			lbFit(im);
			if (calm() || !im.animate) return;
			var src0 = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
			if (!fly(im, src0)) im.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
			[].forEach.call(lb.querySelectorAll('.lb-x,.lb-p,.lb-n,.lb-foot'), function (el, k) { el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 260 + k * 60, easing: 'ease-out', fill: 'backwards' }); });
		};
		if (im.complete && im.naturalWidth) go(); else im.onload = function () { im.onload = null; go(); };
		lbSettle(1400);
	};
	var lbClose = function () {
		if (!lb || !lb.open) return;
		var im = lbImg(), done = function () { clearTimeout(lbSettleT); if (lb.open) lb.close(); };
		if (calm() || !im || !im.animate) return done();
		var back = lbFrom && lbFrom.getBoundingClientRect && lbFrom.isConnected && lbItems[lbAt] === (lbFrom.currentSrc || lbFrom.src) ? fly(im, lbFrom.getBoundingClientRect(), true) : null;
		if (!back) back = im.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
		lb.animate([{ backgroundColor: 'rgba(22,20,16,1)' }, { backgroundColor: 'rgba(26,24,19,0)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
		[].forEach.call(lb.querySelectorAll('.lb-x,.lb-p,.lb-n,.lb-foot'), function (el) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); });
		var t = setTimeout(done, 800);
		back.onfinish = function () { clearTimeout(t); done(); };
	};
	if (lb) {
		lb.addEventListener('click', function (e) { var g = e.target.closest('.lb-go'); if (g && typeof openCase === 'function') { lb.close(); openCase(g.getAttribute('data-slug')); } });
		lb.addEventListener('close', function () { document.body.classList.remove('lb-on'); if (lb.getAnimations) lb.getAnimations().forEach(function (a) { a.cancel(); }); /* the closing fade keeps its end state; drop it so the next opening has its dark background */ lb.innerHTML = ''; });
		lb.addEventListener('cancel', function (e) { e.preventDefault(); lbClose(); });
		lb.addEventListener('click', function (e) {
			if (e.target.closest('.lb-x') || e.target === lb || e.target.classList.contains('lb-stage')) return lbClose();
			if (e.target.closest('.lb-p')) return lbGo(-1);
			if (e.target.closest('.lb-n')) return lbGo(1);
			var t = e.target.closest('.lb-t'); if (t) return lbTo(+t.getAttribute('data-k'));
		});
		lb.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowRight') { lbGo(1); e.preventDefault(); }
			if (e.key === 'ArrowLeft') { lbGo(-1); e.preventDefault(); }
		});
		hwheel(lb, lbGo);
		var sw = null;
		lb.addEventListener('pointerdown', function (e) { if (e.target.closest('.lb-stage')) sw = { x: e.clientX, y: e.clientY }; });
		lb.addEventListener('pointerup', function (e) {
			if (!sw) return; var dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
			if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) lbGo(dx < 0 ? 1 : -1);
		});
	}

	/* slider in a slider: outer = projects, inner = that project's pages */
	var arrow = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + (d < 0 ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19') + '"/></svg>'; };
	var nest = function (host, groups) {
		var gi = 0, ii = 0, n = groups.length;
		host.classList.add('nest');
		host.innerHTML = '<div class="nest-tabs" role="tablist">' + groups.map(function (g, i) { return '<button type="button" role="tab" class="nest-tab" data-g="' + i + '">' + esc(pick(g, 'title')) + '</button>'; }).join('') + '</div>' +
			'<div class="nest-head"><div class="nest-ctrl"><button class="ring-btn" type="button" data-gd="-1" aria-label="' + L.prev + ' ' + L.pj + '">' + arrow(-1) + '</button>' +
			'<span class="ring-count"><b></b> / ' + pad(n) + '</span><button class="ring-btn" type="button" data-gd="1" aria-label="' + L.next + ' ' + L.pj + '">' + arrow(1) + '</button></div>' +
			'<div class="nest-t"><h3></h3><p></p></div><span class="nest-role">' + L.fe + '</span></div>' +
			'<div class="nest-view"><div class="nest-frame"><div class="nest-bar"><i></i><i></i><i></i><span class="nest-hint">' + L.scroll + ' ↓</span></div><div class="nest-scroll"><img alt="" draggable="false"></div></div>' +
			'<button class="ring-btn nest-arr nest-l" type="button" data-id="-1" aria-label="' + L.prev + '">' + arrow(-1) + '</button>' +
			'<button class="ring-btn nest-arr nest-r" type="button" data-id="1" aria-label="' + L.next + '">' + arrow(1) + '</button></div>' +
			'<div class="nest-dots"></div>';
		var tabs = [].slice.call(host.querySelectorAll('.nest-tab')), box = host.querySelector('.nest-scroll'), img = box.querySelector('img');
		var fit = function () {
			if (!img.naturalWidth) return;
			var big = img.naturalWidth >= 900, tall = big && img.naturalHeight / img.naturalWidth > box.clientHeight / box.clientWidth + .02;
			img.style.width = big ? '' : Math.round(img.naturalWidth * 1.6) + 'px';
			box.classList.toggle('tall', tall); host.querySelector('.nest-hint').hidden = !tall;
		};
		img.addEventListener('load', fit);
		var show = function () {
			var g = groups[gi], list = g.images.map(src);
			tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === gi); });
			tabs[gi].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
			host.querySelector('.ring-count b').textContent = pad(gi + 1);
			host.querySelector('.nest-t h3').textContent = pick(g, 'title');
			host.querySelector('.nest-t p').textContent = pick(g, 'sub') + ' · ' + pad(ii + 1) + ' / ' + pad(list.length);
			box.classList.remove('tall'); box.scrollTop = 0; img.src = list[ii]; if (img.complete) fit();
			host.querySelector('.nest-dots').innerHTML = list.length > 1 ? list.map(function (_, i) { return '<button type="button" data-i="' + i + '"' + (i === ii ? ' aria-current="true"' : '') + ' aria-label="' + (i + 1) + '"></button>'; }).join('') : '';
			[].forEach.call(host.querySelectorAll('.nest-arr'), function (b) { b.hidden = list.length < 2; });
			if (list[ii + 1]) (new Image()).src = list[ii + 1];
		};
		var inner = function (d) { var k = groups[gi].images.length; ii = (ii + d + k) % k; show(); };
		var outer = function (d) { gi = (gi + d + n) % n; ii = 0; show(); };
		hwheel(host.querySelector('.nest-view'), inner);
		host.addEventListener('click', function (e) {
			var t = e.target.closest('[data-g]'); if (t) { gi = +t.getAttribute('data-g'); ii = 0; return show(); }
			t = e.target.closest('[data-gd]'); if (t) return outer(+t.getAttribute('data-gd'));
			t = e.target.closest('[data-id]'); if (t) return inner(+t.getAttribute('data-id'));
			t = e.target.closest('.nest-dots [data-i]'); if (t) { ii = +t.getAttribute('data-i'); return show(); }
			if (e.target === img) lbOpen(groups[gi].images.map(src), ii, img);
		});
		host.tabIndex = -1;
		host.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowRight') { inner(1); e.preventDefault(); }
			if (e.key === 'ArrowLeft') { inner(-1); e.preventDefault(); }
		});
		var sx = null;
		box.addEventListener('touchstart', function (e) { sx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
		box.addEventListener('touchend', function (e) {
			if (!sx) return; var dx = e.changedTouches[0].clientX - sx[0], dy = e.changedTouches[0].clientY - sx[1]; sx = null;
			if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) inner(dx < 0 ? 1 : -1);
		});
		if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
		show();
		return { stop: function () {} };
	};

	/* projects */
	var grid = document.getElementById('grid'), dlg = document.getElementById('case'), reel = document.getElementById('reel'), list = [], caseRing = null;
	var tags = function (t) {
		var a = String(t || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
		return a.length ? '<div class="tags">' + a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '';
	};
	var shots = function (p) { return [p.cover].concat(p.gallery || []).filter(Boolean).map(src); };
	var openCase = function (slug, push) {
		var p = list.filter(function (x) { return x.slug === slug; })[0];
		if (!p || !dlg) return;
		var meta = '';
		if (p.client) meta += '<div><dt>' + L.client + '</dt><dd>' + esc(p.client) + '</dd></div>';
		if (p.year) meta += '<div><dt>' + L.year + '</dt><dd>' + esc(p.year) + '</dd></div>';
		if (p.tags) meta += '<div><dt>' + L.role + '</dt><dd>' + tags(p.tags) + '</dd></div>';
		var imgs = shots(p);
		dlg.innerHTML = '<div class="wrap"><button class="x" type="button" aria-label="' + L.close + '"><svg viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18"/></svg></button>' +
			'<h2>' + esc(pick(p, 'title')) + '</h2>' +
			(pick(p, 'excerpt') ? '<p class="lead">' + esc(pick(p, 'excerpt')) + '</p>' : '') +
			(p.groups ? '<div class="case-nest"></div>' : imgs.length ? '<div class="case-ring"></div>' : '') +
			(meta ? '<dl class="meta">' + meta + '</dl>' : '') +
			(p.url ? '<div><a class="btn f" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + L.visit + ' ↗</a></div>' : '') +
			'<div class="body">' + pick(p, 'body') + '</div></div>'; /* body: owner-written HTML from the admin panel */
		[].forEach.call(dlg.querySelectorAll('.body [src], .body [poster]'), function (m) { ['src', 'poster'].forEach(function (k) { var v = m.getAttribute(k); if (v && !/^(https?:|\/|data:)/.test(v)) m.setAttribute(k, src(v)); }); });
		dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
		if (!dlg.open) dlg.showModal();
		dlg.scrollTop = 0;
		document.body.classList.add('lock');
		if (caseRing) caseRing.stop();
		caseRing = p.groups ? nest(dlg.querySelector('.case-nest'), p.groups) : imgs.length ? ring(dlg.querySelector('.case-ring'), imgs.map(function (s) { return { src: s }; }), { max: 720, open: function (i) { var f = dlg.querySelector('.case-ring .ring-item.front img'); lbOpen(imgs, i, f); } }) : null;
		if (reelRing) reelRing.stop();
		if (push !== false) history.replaceState(null, '', '#p-' + slug);
	};
	var reelRing = null;
	if (dlg) {
		dlg.addEventListener('close', function () {
			if (caseRing) caseRing.stop();
			if (reelRing) reelRing.start();
			document.body.classList.remove('lock');
			if (location.hash.indexOf('#p-') === 0) history.replaceState(null, '', location.pathname + location.search + '#proekti');
		});
		dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
	}
	if (grid) {
		fetch(base + 'content/projects.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
			list = (d.projects || []).filter(function (p) { return p && p.slug; });
			grid.innerHTML = list.length ? list.map(function (p, i) {
				var img = p.cover ? '<span class="frame"><img class="shot" src="' + esc(src(p.cover)) + '" alt="" loading="lazy"></span>' : '<span class="shot ph"></span>';
				return '<article class="card' + (p.archive ? ' archive' : (i === 0 ? ' wide' : '')) + '"><button class="card-link" type="button" data-slug="' + esc(p.slug) + '" aria-label="' + L.open + ': ' + esc(pick(p, 'title')) + '">' + img +
					'<span class="card-n">' + (p.archive ? L.old : pad(i + 1)) + '</span><h3>' + esc(pick(p, 'title')) + '</h3></button>' +
					'<p>' + esc(pick(p, 'excerpt')) + '</p>' + tags(p.tags) + '</article>';
			}).join('') : '<p class="lead">' + L.empty + '</p>';
			if (reel && list.length) {
				var picks = []; list.forEach(function (p) { [p.cover].concat(p.gallery || []).filter(Boolean).slice(0, p.archive ? 1 : 5).forEach(function (g) { picks.push({ p: p, img: g }); }); });
				reelRing = ring(reel, picks.map(function (x) { return { src: src(x.img), alt: pick(x.p, 'title') }; }), {
					max: 820, every: 3000, caption: function (i) { var p = picks[i].p; return '<span>' + esc(p.client || '') + '</span><b>' + esc(pick(p, 'title')) + '</b><em class="lk"><span>' + L.open + '</span><i class="ax" aria-hidden="true">→</i></em>'; },
					open: function (i) {
						var f = reel.querySelector('.ring-item.front img');
						lbOpen(picks.map(function (x) { return src(x.img); }), i, f, function (k) { var p = picks[k].p; return '<span>' + esc(p.client || '') + '</span><b>' + esc(pick(p, 'title')) + '</b><button type="button" class="lb-go" data-slug="' + esc(p.slug) + '">' + L.open + ' →</button>'; });
					}
				});
				reel.addEventListener('click', function (e) { if (e.target.closest('.ring-cap')) openCase(picks[+reel.querySelector('.ring-item.front').getAttribute('data-i')].p.slug); });
			}
			if (location.hash.indexOf('#p-') === 0) openCase(location.hash.slice(3), false);
		}).catch(function () { grid.innerHTML = '<p class="lead">' + L.empty + '</p>'; });
		grid.addEventListener('click', function (e) { var b = e.target.closest('.card-link'); if (b) openCase(b.getAttribute('data-slug')); });
	}

	/* contact form → FormSubmit → Gmail */
	var form = document.getElementById('form'), msg = document.getElementById('msg');
	if (form && msg) form.addEventListener('submit', function (e) {
		e.preventDefault();
		var show = function (t, cls) { msg.hidden = false; msg.textContent = t; msg.className = 'msg ' + cls; };
		var name = form.querySelector('#f-name'), mail = form.querySelector('#f-email'), text = form.querySelector('#f-msg');
		if (!name.value.trim() || !text.value.trim() || !mail.value.trim() || !mail.checkValidity()) return show(L.err, 'bad');
		var btn = form.querySelector('button[type=submit]'); btn.disabled = true; show(L.sending, 'ok');
		fetch(form.getAttribute('data-ajax'), { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) })
			.then(function (r) { return r.json().then(function (j) { return r.ok && String(j.success) === 'true'; }); })
			.then(function (ok) { if (ok) { form.reset(); show(L.ok, 'ok'); } else show(L.fail, 'bad'); })
			.catch(function () { show(L.fail, 'bad'); })
			.then(function () { btn.disabled = false; });
	});

	/* desktop hero: keep the whole sun (and its gold ring) on screen and put the e-card in the middle of the sun */
	(function () {
		var hero = document.querySelector('.hero'), pos = hero && hero.querySelector('.sunpos'), card = hero && hero.querySelector('.vchip');
		if (!pos || !card) return;
		var mq = matchMedia('(min-width:1100px) and (min-height:560px)');
		var place = function () {
			if (!mq.matches) { pos.removeAttribute('transform'); card.style.left = card.style.top = card.style.right = ''; card.classList.remove('in-sun'); return; }
			var W = hero.clientWidth, H = hero.clientHeight, s = Math.max(W / 1440, H / 900);  /* scene: xMidYMax slice */
			var y0 = 900 - H / s, x0 = 720 - W / (2 * s);                                    /* top-left of what is visible, in scene units */
			var dy = Math.max(0, y0 + 40 - 50);                                                /* ring top (300 - 250) at least 40 units below the edge */
			var dx = Math.min(0, (W / s + x0) - 40 - 1330);                                    /* ring right edge (1080 + 250) inside the screen */
			pos.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
			card.classList.add('in-sun'); card.style.right = 'auto';
			var hb = hero.getBoundingClientRect(), ob = (card.offsetParent || hero).getBoundingClientRect(); /* the card is placed inside the text column */
			card.style.left = ((1080 + dx - x0) * s + hb.left - ob.left) + 'px'; card.style.top = ((300 + dy - y0) * s + hb.top - ob.top) + 'px';
		};
		place(); addEventListener('resize', place); if (mq.addEventListener) mq.addEventListener('change', place);
	})();

	/* docked e-card button: shows above the back-to-top arrow once the card in the first section is out of sight */
	(function () {
		var card = document.querySelector('.hero .vchip'); if (!card) return;
		var en = document.documentElement.lang === 'en', a = document.createElement('a'), t = 0, seen = false;
		a.className = 'card-dock'; a.href = card.getAttribute('href'); a.setAttribute('aria-label', en ? 'Open my digital business card' : 'Отвори електронната визитка');
		a.innerHTML = '<span>' + (en ? 'Business card' : 'Визитка') + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="8.3" cy="10.6" r="1.9"/><path d="M5.2 15.8a3.1 3.1 0 0 1 6.2 0M14.5 10h4M14.5 13.5h4"/></svg>';
		document.body.appendChild(a);
		var tick = false, upd = function () {
			tick = false; var on = card.getBoundingClientRect().bottom < 0; a.classList.toggle('on', on);
			if (on && !seen) { seen = true; a.classList.add('hello'); t = setTimeout(function () { a.classList.remove('hello'); }, 4200); } /* the first time it opens with its name, then folds to a circle */
		};
		addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
	})();

	/* back to top: round arrow button, shows after the first screen */
	(function () {
		var en = document.documentElement.lang === 'en';
		var b = document.createElement('button'); b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label', en ? 'Back to top' : 'Към началото');
		b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12L12 5L19 12"/></svg>';
		document.body.appendChild(b);
		var tick = false, upd = function () { tick = false; b.classList.toggle('on', scrollY > innerHeight * .9); };
		addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
		b.addEventListener('click', function () {
			scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
			var t = document.getElementById('top') || document.body; if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
		});
	})();
})();
