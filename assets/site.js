/* Kodeva static site: menu, stars, name toggle, projects from content/projects.json, contact form. */
(function () {
	var root = document.documentElement;
	var base = root.getAttribute('data-base') || '';
	var lang = root.lang === 'en' ? 'en' : 'bg';
	var L = {
		bg: { remove: 'Махни чертата', back: 'Върни чертата', client: 'Клиент', year: 'Година', role: 'Какво направих', visit: 'Отвори сайта', close: 'Затвори', open: 'Виж проекта', empty: 'Скоро тук ще има проекти.', sending: 'Изпращане…', ok: 'Благодаря! Съобщението е изпратено, ще ви отговоря скоро.', err: 'Моля, попълнете име, валиден имейл и съобщение.', fail: 'Съобщението не можа да бъде изпратено. Пишете ми директно на имейла.' },
		en: { remove: 'Remove the line', back: 'Bring it back', client: 'Client', year: 'Year', role: 'What I did', visit: 'Visit the site', close: 'Close', open: 'View project', empty: 'Projects are coming soon.', sending: 'Sending…', ok: 'Thank you! Your message was sent, I will reply soon.', err: 'Please fill in your name, a valid email and a message.', fail: 'The message could not be sent. Please email me directly.' }
	}[lang];
	var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
	var src = function (p) { return /^https?:/.test(p) ? p : base + String(p || '').replace(/^\//, ''); };
	var pick = function (p, k) { return p[k + '_' + lang] || p[k + '_bg'] || ''; };

	/* menu */
	var menu = document.getElementById('menu'), links = document.getElementById('links');
	if (menu && links) {
		menu.addEventListener('click', function () { menu.setAttribute('aria-expanded', links.classList.toggle('open')); });
		links.addEventListener('click', function (e) { if (e.target.tagName === 'A') { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
	}

	/* stars */
	var stars = document.getElementById('stars');
	if (stars) {
		var s = 7, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, h = '';
		for (var i = 0; i < 90; i++) h += '<circle cx="' + (r() * 1440).toFixed(0) + '" cy="' + (r() * 480).toFixed(0) + '" r="' + (r() * 1.3 + .3).toFixed(2) + '" opacity="' + (r() * .6 + .2).toFixed(2) + '"/>';
		stars.innerHTML = h;
	}

	/* name toggle */
	var art = document.getElementById('nameart'), flip = document.getElementById('flip');
	if (art && flip) flip.addEventListener('click', function () {
		var c = art.classList.toggle('c');
		flip.setAttribute('aria-pressed', c);
		flip.textContent = c ? L.back : L.remove;
	});

	/* projects */
	var grid = document.getElementById('grid'), dlg = document.getElementById('case'), list = [];
	var tags = function (t) {
		var a = String(t || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
		return a.length ? '<div class="tags">' + a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '';
	};
	var openCase = function (slug, push) {
		var p = list.filter(function (x) { return x.slug === slug; })[0];
		if (!p || !dlg) return;
		var meta = '';
		if (p.client) meta += '<div><dt>' + L.client + '</dt><dd>' + esc(p.client) + '</dd></div>';
		if (p.year) meta += '<div><dt>' + L.year + '</dt><dd>' + esc(p.year) + '</dd></div>';
		if (p.tags) meta += '<div><dt>' + L.role + '</dt><dd>' + tags(p.tags) + '</dd></div>';
		var gal = (p.gallery || []).filter(Boolean).map(function (g) { return '<img src="' + esc(src(g)) + '" alt="" loading="lazy">'; }).join('');
		dlg.innerHTML = '<div class="wrap"><button class="x" type="button" aria-label="' + L.close + '">×</button>' +
			'<h2>' + esc(pick(p, 'title')) + '</h2>' +
			(pick(p, 'excerpt') ? '<p class="lead">' + esc(pick(p, 'excerpt')) + '</p>' : '') +
			(meta ? '<dl class="meta">' + meta + '</dl>' : '') +
			(p.url ? '<div><a class="btn f" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + L.visit + ' ↗</a></div>' : '') +
			(p.cover ? '<img class="shot" src="' + esc(src(p.cover)) + '" alt="">' : '') +
			'<div class="body">' + pick(p, 'body') + '</div>' + /* owner-written HTML from the admin panel */
			(gal ? '<div class="gal">' + gal + '</div>' : '') + '</div>';
		dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
		if (!dlg.open) dlg.showModal();
		document.body.classList.add('lock');
		if (push !== false) history.replaceState(null, '', '#p-' + slug);
	};
	if (dlg) {
		dlg.addEventListener('close', function () {
			document.body.classList.remove('lock');
			if (location.hash.indexOf('#p-') === 0) history.replaceState(null, '', location.pathname + location.search + '#proekti');
		});
		dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
	}
	if (grid) {
		fetch(base + 'content/projects.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
			list = (d.projects || []).filter(function (p) { return p && p.slug; });
			grid.innerHTML = list.length ? list.map(function (p) {
				var img = p.cover ? '<img class="shot" src="' + esc(src(p.cover)) + '" alt="" loading="lazy">' : '<span class="shot ph"></span>';
				return '<article class="card"><button class="card-link" type="button" data-slug="' + esc(p.slug) + '" aria-label="' + L.open + ': ' + esc(pick(p, 'title')) + '">' + img + '<h3>' + esc(pick(p, 'title')) + '</h3></button>' +
					'<p>' + esc(pick(p, 'excerpt')) + '</p>' + tags(p.tags) + '</article>';
			}).join('') : '<p class="lead">' + L.empty + '</p>';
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
})();
