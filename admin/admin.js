/* Kodeva content admin.
   Reads and writes content/projects.json, content/site.json and pictures in images/projects of the GitHub repo,
   using a fine-grained GitHub token (Contents: read and write, kodeva repo only) kept in this browser.
   Project changes show on the site about a minute after saving; text changes are rebuilt by .github/workflows/build.yml (1-2 min).
   Local test: open /admin/?local=1 on localhost - files are read from the folder and saves are only logged. */
(function () {
	'use strict';
	var REPO = 'EvdokiyaDanova/kodeva', BR = 'main', API = 'https://api.github.com/repos/' + REPO;
	var RAW = 'https://raw.githubusercontent.com/' + REPO + '/' + BR + '/';
	var SITE = 'https://evdokiyadanova.github.io/kodeva/';
	var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]local=1/.test(location.search);
	var app = document.getElementById('app');
	var tok = localStorage.getItem('kAdminToken') || '';
	var files = {}, view = 'projects', editing = null, blobs = {};

	/* ---------- help texts and pictures for the "i" buttons ---------- */
	var HELP = {
		p_card: ['Картата в списъка с проекти', 'Заглавието и краткото описание се показват в картата на проекта в секция „Проекти“. Главната снимка (първата в слайдера) е картинката на картата.'],
		p_title: ['Заглавие на проекта', 'Голямото заглавие горе, когато някой отвори проекта. Показва се и в картата в списъка и под снимките в слайдера на началната секция.'],
		p_excerpt: ['Кратко описание', 'Едно-две изречения. Стоят под заглавието в отворения проект и в картата в списъка.'],
		p_images: ['Снимки за слайдера', 'Въртящият се слайдер в отворения проект. Първата снимка е главната: тя е и картинката на картата в списъка. Плъзгайте снимките, за да смените реда.'],
		p_reel: ['Слайдерът в секция „Проекти“', 'Първите 5 снимки от всеки проект (от архива: само първата) се показват и в големия слайдер в началото на секция „Проекти“.'],
		p_meta: ['Клиент, година и какво направих', 'Редът с данни в отворения проект: „Клиент“, „Година“ и етикетите „Какво направих“. Етикетите се показват и в картата в списъка.'],
		p_url: ['Линк към сайта', 'Бутонът „Посетете сайта ↗“ в отворения проект. Оставете празно, ако няма публичен сайт.'],
		p_body: ['Подробен текст', 'Текстът най-долу в отворения проект: задачата, какво направих, резултатът. Ползвайте бутоните над полето за заглавия, абзаци и списъци.'],
		nav: ['Менюто', 'Думите в голямото меню, което се отваря от бутона горе вдясно.'], menu: ['Бутон „Меню“', 'Текстът, който четците за незрящи казват за бутона на менюто (на екрана се вижда само иконката).'],
		avail: ['Надпис над заглавието', 'Малкият надпис със зелената точка най-горе.'], h1: ['Главно заглавие', 'Голямото заглавие в началото. Частта в квадратни скоби [ ] се оцветява в бронзово.'],
		hero: ['Текст под заглавието', 'Абзацът под голямото заглавие в началото.'], cta: ['Тъмният бутон', 'Главният бутон в началото. Води към формата за контакт.'], cta2: ['Светлият бутон', 'Вторият бутон в началото. Води към проектите.'],
		card: ['Визитката в началото', 'Картата „Електронна визитка“ вдясно в началото. Същият текст е и връзката под имейла в секция „Контакт“.'], cardSub: ['Визитката в началото', 'Малкият текст под „Електронна визитка“ в картата вдясно.'],
		work: ['Заглавие на секция „Проекти“', 'Заглавието над слайдера и списъка с проекти.'], workAll: ['Заглавие над списъка', 'Заглавието между слайдера и списъка с всички проекти.', false], secs: ['Малките надписи на секциите', 'Номерираните надписи над заглавията на секциите: 01 Проекти, 02 Услуги и т.н.'],
		svcT: ['Заглавие на „Услуги“', 'Заглавието на секцията с услугите.'], svcL: ['Текст до заглавието', 'Абзацът до заглавието на „Услуги“.'], svc: ['Четирите услуги', 'Четирите карти с иконки. Иконките са фиксирани, затова услугите са точно 4.'],
		digT: ['Заглавие на „Дигитални решения“', 'Заглавието на секцията с холограмите.', false], digL: ['Текст до заглавието', 'Абзацът до заглавието на „Дигитални решения“.', false], dig: ['Петте решения', 'Списъкът вляво от холограмата. Фигурите са фиксирани, затова решенията са точно 5.', false],
		appTag: ['Надпис над проекта', 'Малкият надпис в рамка над програмата.', false], appT: ['Заглавие на проекта', 'Името на програмата.', false], appL: ['Текст за проекта', 'Абзацът под името на програмата.', false], appS: ['Трите екрана', 'Текстът до всеки екран на холограмата.', false],
		appH: ['Заглавие на ползите', 'Заглавието над трите ползи.', false], appB: ['Трите ползи', 'Трите колони под холограмата.', false], appC: ['Последният ред', 'Връзката към формата за контакт под ползите.', false],
		procT: ['Заглавие на „Как работим“', 'Заглавието на тъмната секция със стъпките.'], procL: ['Текст до заглавието', 'Абзацът до заглавието на „Как работим“.'], proc: ['Стъпките', 'Четирите номерирани стъпки.'],
		aboutT: ['Заглавие „За мен“', 'Заглавието на секцията за вас.'], years: ['Под числото 10+', 'Текстът под голямото число 10+.'],
		a1: ['Първи абзац', 'Първият абзац в „За мен“.'], a3: ['Втори абзац', 'Вторият абзац в „За мен“.'], a2: ['Трети абзац', 'Третият абзац в „За мен“.'],
		xpT: ['Заглавие „Опит в ИТ“', 'Малкото заглавие над списъка с опит.'], xp: ['Опит', 'Списъкът с периоди и фирми.'], edT: ['Заглавие „Образование“', 'Малкото заглавие над образованието.'], ed: ['Образование', 'Списъкът с образование.'],
		skT: ['Заглавие „Инструменти“', 'Малкото заглавие над етикетите с инструменти.'], sk: ['Инструменти', 'Етикетите с инструменти и умения.'], nameBtn: ['Бутонът под името', 'Бутонът в тъмната кутия с името Kodevá, който маха чертата.'],
		cT: ['Заглавие на „Контакт“', 'Заглавието на секцията за контакт.'], cL: ['Текст в „Контакт“', 'Абзацът под заглавието на „Контакт“.'], f: ['Полетата на формата', 'Надписите над полетата и текстът на бутона за изпращане.'], types: ['Избор „Какво ви трябва“', 'Бутоните за избор във формата.'],
		subj: ['Тема на имейла', 'Темата на имейла, който получавате, когато някой изпрати формата. Не се вижда на сайта.', false],
		cardLink: ['Връзка „Визитка“', 'Връзката към визитката в долния край на сайта и в менюто.'], foot: ['Текст в долния край', 'Текстът след © 2026 Kodevá в най-долната лента.'],
		skip: ['„Към съдържанието“', 'Скрита връзка за хора, които ползват клавиатура или четец: появява се при първото натискане на Tab.', false],
		title: ['Заглавие в Google', 'Заглавието на сайта в резултатите на Google, в раздела на браузъра и при споделяне във Facebook/Viber.', false],
		desc: ['Описание в Google', 'Описанието под заглавието в резултатите на Google и при споделяне. Около 150 знака.', false]
	};
	/* site texts: section title, intro, fields [key, label, kind, extra] */
	var TEXTS = [
		['Начало', 'Най-горната част на сайта.', [['avail', 'Надпис над заглавието'], ['h1', 'Главно заглавие', 'h1'], ['hero', 'Текст под заглавието', 'area'], ['cta', 'Тъмният бутон'], ['cta2', 'Светлият бутон'], ['card', 'Визитка: заглавие'], ['cardSub', 'Визитка: малък текст', 'area']]],
		['Проекти', 'Само заглавието. Самите проекти са в раздел „Проекти“ горе.', [['work', 'Заглавие на секцията'], ['workAll', 'Заглавие над списъка под слайдера']]],
		['Услуги', '', [['svcT', 'Заглавие'], ['svcL', 'Текст до заглавието', 'area'], ['svc', 'Услугите', 'pairs', { fixed: true, keys: [['title', 'Заглавие'], ['text', 'Текст', 'area']], item: 'Услуга' }]]],
		['Дигитални решения', 'Секцията с холограмите: решенията и проектът под тях.', [['digT', 'Заглавие'], ['digL', 'Текст до заглавието', 'area'], ['dig', 'Решенията', 'pairs', { fixed: true, keys: [['title', 'Заглавие'], ['text', 'Текст', 'area'], ['ex', 'Пример', 'area']], item: 'Решение' }], ['appTag', 'Надпис над проекта'], ['appT', 'Заглавие на проекта'], ['appL', 'Текст за проекта', 'area'], ['appS', 'Екраните', 'pairs', { fixed: true, keys: [['title', 'Заглавие'], ['text', 'Текст', 'area']], item: 'Екран' }], ['appH', 'Заглавие на ползите'], ['appB', 'Ползите', 'pairs', { fixed: true, keys: [['title', 'Заглавие'], ['text', 'Текст', 'area']], item: 'Полза' }], ['appC', 'Последният ред (връзка към контакт)', 'area']]],
		['Как работим', '', [['procT', 'Заглавие'], ['procL', 'Текст до заглавието', 'area'], ['proc', 'Стъпките', 'pairs', { fixed: true, keys: [['title', 'Заглавие'], ['text', 'Текст', 'area']], item: 'Стъпка' }]]],
		['За мен', '', [['aboutT', 'Заглавие'], ['years', 'Текст под 10+'], ['a1', 'Първи абзац', 'area'], ['a3', 'Втори абзац', 'area'], ['a2', 'Трети абзац', 'area'],
			['xpT', 'Заглавие на опита'], ['xp', 'Опит', 'pairs', { keys: [['when', 'Период'], ['title', 'Фирма'], ['text', 'Какво правих', 'area']], item: 'Ред' }],
			['edT', 'Заглавие на образованието'], ['ed', 'Образование', 'pairs', { keys: [['when', 'Кратко име'], ['title', 'Пълно име'], ['text', 'Специалност', 'area']], item: 'Ред' }],
			['skT', 'Заглавие на инструментите'], ['sk', 'Инструменти', 'list', { item: 'Инструмент' }], ['nameBtn', 'Бутонът под името']]],
		['Контакт', '', [['cT', 'Заглавие'], ['cL', 'Текст', 'area'], ['f', 'Полетата на формата', 'list', { fixed: true, names: ['Поле „Име“', 'Поле „Имейл“', 'Надпис над избора', 'Поле „Съобщение“', 'Бутон за изпращане'] }], ['types', 'Избор „Какво ви трябва“', 'list', { item: 'Избор' }], ['subj', 'Тема на имейла, който получавате']]],
		['Меню и долен край', '', [['nav', 'Думите в менюто', 'list', { fixed: true, names: ['Проекти', 'Услуги', 'За мен', 'Контакт'] }], ['cardLink', 'Връзка „Визитка“'], ['secs', 'Малките надписи на секциите', 'list', { fixed: true, names: ['01', '02', '03', '04', '05', '06'] }], ['foot', 'Текст в долния край'], ['menu', 'Бутон „Меню“ (за четци)'], ['skip', '„Към съдържанието“ (за клавиатура)']]],
		['Google и споделяне', 'Как изглежда сайтът в Google и когато се сподели линк.', [['title', 'Заглавие'], ['desc', 'Описание', 'area']]]
	];

	/* ---------- helpers ---------- */
	var h = function (tag, attrs, kids) {
		var el = document.createElement(tag);
		if (attrs) Object.keys(attrs).forEach(function (k) {
			var v = attrs[k]; if (v == null || v === false) return;
			if (k === 'text') el.textContent = v; else if (k === 'html') el.innerHTML = v;
			else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else if (k === 'value') el.value = v; else el.setAttribute(k, v === true ? '' : v);
		});
		(kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
		return el;
	};
	var toast = function (msg, kind, ms) { var t = h('div', { class: 'toast ' + (kind || ''), role: 'status', text: msg }); document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 3500); };
	var enc = function (s) { var b = new TextEncoder().encode(s), out = ''; for (var i = 0; i < b.length; i += 0x8000) out += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(out); };
	var dec = function (b64) { var bin = atob(b64.replace(/\n/g, '')), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); };
	var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
	var imgUrl = function (p) { return !p ? '' : blobs[p] || (/^https?:/.test(p) ? p : (LOCAL ? '../' : RAW) + p); };

	var gh = function (path, opt) {
		opt = opt || {};
		return fetch(API + path, { method: opt.method || 'GET', headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
			.then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; } return j; }); });
	};
	var load = function (path) {
		if (LOCAL) return fetch('../' + path + '?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) { files[path] = { data: d, saved: JSON.stringify(d) }; });
		return gh('/contents/' + path + '?ref=' + BR).then(function (j) { var d = JSON.parse(dec(j.content)); files[path] = { data: d, sha: j.sha, saved: JSON.stringify(d) }; });
	};
	var save = function (path, msg) {
		var f = files[path], text = JSON.stringify(f.data, null, 1) + '\n';
		if (LOCAL) { console.log('[local] would save', path, f.data); f.saved = JSON.stringify(f.data); return Promise.resolve(); }
		return gh('/contents/' + path, { method: 'PUT', body: { message: msg, content: enc(text), sha: f.sha, branch: BR } }).then(function (j) { f.sha = j.content.sha; f.saved = JSON.stringify(f.data); });
	};
	var dirty = function (path) { var f = files[path]; return f && JSON.stringify(f.data) !== f.saved; };

	/* pictures: shrink big ones in the browser, then upload to images/projects */
	var shrink = function (file) {
		return new Promise(function (res) {
			if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
			var url = URL.createObjectURL(file), im = new Image();
			im.onload = function () {
				var max = 2200, w = im.naturalWidth, hh = im.naturalHeight;
				if (w <= max && file.size < 1.2e6) { URL.revokeObjectURL(url); return res(file); }
				var k = Math.min(1, max / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
				c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
				c.toBlob(function (b) { res(b || file); }, file.type === 'image/png' && file.size < 1.2e6 ? 'image/png' : 'image/jpeg', .86);
			};
			im.onerror = function () { res(file); }; im.src = url;
		});
	};
	var upload = function (file, slug) {
		return shrink(file).then(function (blob) {
			var ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/gif' ? 'gif' : 'jpg';
			var base = (file.name || 'snimka').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'snimka';
			var path = 'images/projects/' + (slug || 'proekt') + '-' + base + '-' + Date.now().toString(36) + '.' + ext;
			blobs[path] = URL.createObjectURL(blob);
			if (LOCAL) return path;
			return blob.arrayBuffer().then(function (buf) {
				var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
				return gh('/contents/' + path, { method: 'PUT', body: { message: 'Admin: add picture ' + path.split('/').pop(), content: btoa(s), branch: BR } }).then(function () { return path; });
			});
		});
	};

	/* drag to reorder: mouse anywhere on the item, touch only on the handle */
	var sortable = function (box, sel, done) {
		box.addEventListener('pointerdown', function (e) {
			var it = e.target.closest(sel); if (!it || it.parentNode !== box || e.button) return;
			if (e.target.closest('button:not(.grip),input,textarea,a')) return;
			if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
			var sx = e.clientX, sy = e.clientY, on = false;
			var move = function (ev) {
				if (!on) { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 8) return; on = true; it.classList.add('dragging'); }
				ev.preventDefault();
				var o = document.elementFromPoint(ev.clientX, ev.clientY); o = o && o.closest(sel);
				if (o && o !== it && o.parentNode === box) { var r = o.getBoundingClientRect(); box.insertBefore(it, ev.clientX > r.left + r.width / 2 ? o.nextSibling : o); }
			};
			var up = function () {
				removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
				if (!on) return; it.classList.remove('dragging'); box._moved = Date.now();
				done([].map.call(box.querySelectorAll(':scope > ' + sel), function (x) { return +x.getAttribute('data-i'); }));
			};
			addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
		});
	};
	var reorder = function (arr, order) { var c = arr.slice(); order.forEach(function (from, to) { arr[to] = c[from]; }); };

	/* help modal */
	var help = function (key) {
		var x = HELP[key]; if (!x) return;
		var d = h('dialog', { class: 'help', 'aria-label': x[0] }, [
			h('button', { class: 'x', type: 'button', 'aria-label': 'Затвори', text: '×', onclick: function () { d.close(); } }),
			x[2] === false ? null : h('img', { src: 'help/' + key + '.jpg', alt: 'Къде се показва: ' + x[0] }),
			h('div', { class: 'hb' }, [h('h3', { text: x[0] }), h('p', { text: x[1] })])
		]);
		d.addEventListener('close', function () { d.remove(); });
		d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
		document.body.appendChild(d); d.showModal();
	};
	var infoBtn = function (key) { return h('button', { class: 'info', type: 'button', title: 'Къде се показва?', 'aria-label': 'Къде се показва?', text: 'i', onclick: function () { help(key); } }); };
	var label = function (text, key, where) { return [h('div', { class: 'lab' }, [h('span', { text: text }), key && HELP[key] ? infoBtn(key) : null]), where ? h('p', { class: 'where', text: where }) : null]; };

	var input = function (val, on, kind, ph) {
		var el = kind === 'area' ? h('textarea', { value: val || '', placeholder: ph || '' }) : h('input', { type: 'text', value: val || '', placeholder: ph || '' });
		el.addEventListener('input', function () { on(el.value); bar(); });
		if (kind === 'area') { var fit = function () { el.style.height = 'auto'; el.style.height = Math.max(90, el.scrollHeight + 4) + 'px'; }; el.addEventListener('input', fit); requestAnimationFrame(fit); }
		return el;
	};
	var pair = function (obj, kBg, kEn, kind, wrapBg, wrapEn) {
		return h('div', { class: 'two' }, [
			h('label', {}, [h('span', { class: 'lg', text: 'БЪЛГАРСКИ' }), input(wrapBg ? wrapBg.get(obj[kBg]) : obj[kBg], function (v) { obj[kBg] = wrapBg ? wrapBg.set(v) : v; }, kind)]),
			h('label', {}, [h('span', { class: 'lg', text: 'ENGLISH' }), input(wrapEn ? wrapEn.get(obj[kEn]) : obj[kEn], function (v) { obj[kEn] = wrapEn ? wrapEn.set(v) : v; }, kind)])
		]);
	};

	/* simple rich text editor (headings, paragraphs, lists, bold, links); stores clean HTML */
	var clean = function (html) {
		var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'), ok = { H3: 1, P: 1, UL: 1, OL: 1, LI: 1, B: 1, STRONG: 1, I: 1, EM: 1, A: 1, BR: 1 };
		var walk = function (n) {
			[].slice.call(n.childNodes).forEach(function (c) {
				if (c.nodeType === 3) return; if (c.nodeType !== 1) return c.remove();
				walk(c);
				var t = c.tagName;
				if (t === 'DIV') { var p = doc.createElement('p'); while (c.firstChild) p.appendChild(c.firstChild); c.replaceWith(p); return; }
				if (/^H[1-6]$/.test(t) && t !== 'H3') { var h3 = doc.createElement('h3'); while (c.firstChild) h3.appendChild(c.firstChild); c.replaceWith(h3); return; }
				if (!ok[t]) { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; }
				[].slice.call(c.attributes).forEach(function (a) { if (!(t === 'A' && a.name === 'href')) c.removeAttribute(a.name); });
				if (t === 'A') { c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener'); }
			});
		};
		var root = doc.body.firstChild; walk(root);
		return root.innerHTML.replace(/<p>(\s|<br>)*<\/p>/g, '').trim();
	};
	var rich = function (obj, key) {
		var ed = h('div', { class: 'rich', contenteditable: 'true', html: obj[key] || '<p></p>' });
		var cmd = function (c, v) { return function () { ed.focus(); document.execCommand(c, false, v); sync(); }; };
		var sync = function () { obj[key] = clean(ed.innerHTML); bar(); };
		ed.addEventListener('input', sync);
		ed.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
		var b = function (t, title, fn) { return h('button', { type: 'button', title: title, html: t, onmousedown: function (e) { e.preventDefault(); }, onclick: fn }); };
		return h('div', { class: 'rt' }, [h('div', { class: 'bar' }, [
			b('Заглавие', 'Малко заглавие', cmd('formatBlock', 'h3')), b('Абзац', 'Обикновен текст', cmd('formatBlock', 'p')), b('• Списък', 'Списък с точки', cmd('insertUnorderedList')),
			b('<b>Удебелен</b>', 'Удебелен текст', cmd('bold')), b('Връзка', 'Добави линк към маркирания текст', function () { var u = prompt('Адрес на връзката (https://…)'); if (u) cmd('createLink', u)(); }),
			b('Изчисти', 'Махни форматирането', cmd('removeFormat'))]), ed]);
	};

	/* ---------- save bar ---------- */
	var saveBar = h('div', { class: 'save' }, [h('span', { class: 'msg', text: 'Имате незапазени промени.' }), h('button', { class: 'btn ghost', type: 'button', text: 'Откажи промените', onclick: function () { if (!confirm('Да се откажат ли всички незапазени промени?')) return; Object.keys(files).forEach(function (k) { files[k].data = JSON.parse(files[k].saved); }); render(); } }), h('button', { class: 'btn', type: 'button', text: 'Запази', onclick: function () { doSave(this); } })]);
	document.body.appendChild(saveBar);
	var bar = function () { saveBar.classList.toggle('on', dirty('content/projects.json') || dirty('content/site.json')); };
	var doSave = function (btn) {
		var ps = [];
		var pj = files['content/projects.json'];
		if (dirty('content/projects.json')) {
			var bad = pj.data.projects.filter(function (p) { return !p.slug || !/^[a-z0-9-]+$/.test(p.slug); })[0];
			if (bad) return toast('Проектът „' + (bad.title_bg || '?') + '“ няма правилно кратко име за адреса (само латиница, цифри и тирета).', 'bad', 6000);
			var seen = {}, dup = pj.data.projects.filter(function (p) { var d = seen[p.slug]; seen[p.slug] = 1; return d; })[0];
			if (dup) return toast('Две проекта имат едно и също кратко име: ' + dup.slug, 'bad', 6000);
			ps.push(function () { return save('content/projects.json', 'Admin: update projects'); });
		}
		var texts = dirty('content/site.json');
		if (texts) ps.push(function () { return save('content/site.json', 'Admin: update site texts'); });
		if (!ps.length) return;
		btn.disabled = true; btn.textContent = 'Запазва се…';
		ps.reduce(function (a, f) { return a.then(f); }, Promise.resolve()).then(function () {
			toast(texts ? 'Запазено. Текстовете се появяват на сайта до 2 минути.' : 'Запазено. Промените се появяват на сайта до около минута.', 'ok', 6000); bar();
		}).catch(function (e) {
			toast(e.status === 409 || e.status === 422 ? 'Файлът е променен междувременно от другаде. Презаредете страницата и направете промяната отново.' : 'Не се запази: ' + e.message, 'bad', 8000);
		}).then(function () { btn.disabled = false; btn.textContent = 'Запази'; });
	};
	addEventListener('beforeunload', function (e) { if (saveBar.classList.contains('on')) { e.preventDefault(); e.returnValue = ''; } });

	/* ---------- screens ---------- */
	var shell = function (body) {
		app.innerHTML = '';
		var tab = function (id, t) { return h('button', { type: 'button', 'aria-current': view === id ? 'page' : null, text: t, onclick: function () { view = id; editing = null; render(); scrollTo(0, 0); } }); };
		app.appendChild(h('header', { class: 'top' }, [
			h('div', { class: 'brand' }, [h('img', { src: '../assets/favicon.svg', alt: '' }), h('span', { text: 'KODEVÁ · АДМИН' })]),
			h('nav', { class: 'tabs', 'aria-label': 'Раздели' }, [tab('projects', 'Проекти'), tab('texts', 'Текстове на сайта'), tab('brand', 'Лого и файлове'), tab('stats', 'Статистика')]),
			h('span', { class: 'sp' }),
			h('a', { class: 'site', href: 'guide.html', target: '_blank', rel: 'noopener', text: '📘 Ръководство', title: 'Ръководство за ползване' }),
			h('a', { class: 'site', href: SITE, target: '_blank', rel: 'noopener', text: 'Виж сайта ↗' }),
			LOCAL ? null : h('button', { class: 'out', type: 'button', text: 'Изход', onclick: function () { if (saveBar.classList.contains('on') && !confirm('Има незапазени промени. Изход все пак?')) return; localStorage.removeItem('kAdminToken'); location.reload(); } })
		]));
		var m = h('main'); body.forEach(function (x) { if (x) m.appendChild(x); }); app.appendChild(m); bar();
	};

	var projectList = function () {
		var P = files['content/projects.json'].data.projects;
		var list = h('div', { class: 'plist' });
		P.forEach(function (p, i) {
			var cover = p.cover || (p.groups && p.groups[0] && p.groups[0].images[0]) || '';
			list.appendChild(h('article', { class: 'pc', 'data-i': i, tabindex: '0', onclick: function () { if (list._moved && Date.now() - list._moved < 300) return; editing = i; render(); scrollTo(0, 0); }, onkeydown: function (e) { if (e.key === 'Enter') { editing = i; render(); } } }, [
				h('div', { class: 'th', style: cover ? 'background-image:url("' + imgUrl(cover) + '")' : null }),
				h('span', { class: 'n', text: p.archive ? 'АРХИВ' : String(i + 1).padStart(2, '0') }),
				h('div', { class: 'tx' }, [h('h3', { text: p.title_bg || 'Без заглавие' }), h('p', { text: [p.client, p.year].filter(Boolean).join(' · ') || ' ' }), h('p', { text: (p.groups ? p.groups.reduce(function (a, g) { return a + g.images.length; }, 0) : [p.cover].concat(p.gallery || []).filter(Boolean).length) + ' снимки' })]),
				h('button', { class: 'grip', type: 'button', 'aria-label': 'Плъзни, за да смениш реда', title: 'Плъзни, за да смениш реда', text: '⠿ плъзни', style: 'border:0;background:none;cursor:grab;touch-action:none' })
			]));
		});
		list.appendChild(h('button', { class: 'pc add', type: 'button', text: '+ Нов проект', onclick: function () {
			var n = 1; while (P.some(function (p) { return p.slug === 'nov-proekt-' + n; })) n++;
			var at = P.filter(function (p) { return !p.archive; }).length;
			P.splice(at, 0, { slug: 'nov-proekt-' + n, title_bg: 'Нов проект', title_en: 'New project', excerpt_bg: '', excerpt_en: '', body_bg: '', body_en: '', client: '', year: String(new Date().getFullYear()), url: '', tags: '', cover: '', gallery: [] });
			editing = at; render(); scrollTo(0, 0); toast('Добавен е нов проект. Попълнете полетата и натиснете „Запази“.');
		} }));
		sortable(list, '.pc[data-i]', function (order) { reorder(P, order); render(); });
		shell([h('h1', { text: 'Проекти' }), h('p', { class: 'intro', text: 'Това са проектите на сайта в реда, в който се показват. Натиснете проект, за да го редактирате. Плъзнете карта, за да смените реда. Първият проект е голямата карта в списъка.' }), list]);
	};

	var imageGrid = function (arr, slug, onChange, firstLabel) {
		var wrap = h('div');
		var draw = function () {
			wrap.innerHTML = '';
			var grid = h('div', { class: 'imgs' });
			arr.forEach(function (src, i) {
				var mv = function (d) { return function () { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; onChange(); draw(); }; };
				grid.appendChild(h('div', { class: 'im' + (i === 0 && firstLabel ? ' first' : '') + (src.indexOf('uploading:') === 0 ? ' up' : ''), 'data-i': i }, [
					h('img', { src: imgUrl(src.replace(/^uploading:/, '')), alt: '', loading: 'lazy' }),
					h('span', { class: 'badge', text: i === 0 && firstLabel ? firstLabel : String(i + 1) }),
					h('div', { class: 'tools' }, [h('button', { class: 'del', type: 'button', title: 'Махни снимката', 'aria-label': 'Махни снимка ' + (i + 1), text: '×', onclick: function () { if (!confirm('Да се махне ли тази снимка от слайдера?')) return; arr.splice(i, 1); onChange(); draw(); } })]),
					h('div', { class: 'mv' }, [h('button', { type: 'button', 'aria-label': 'Премести наляво', title: 'Наляво', text: '‹', onclick: mv(-1) }), h('button', { class: 'grip', type: 'button', 'aria-label': 'Плъзни', title: 'Плъзни', text: '⠿', style: 'touch-action:none;cursor:grab' }), h('button', { type: 'button', 'aria-label': 'Премести надясно', title: 'Надясно', text: '›', onclick: mv(1) })])
				]));
			});
			sortable(grid, '.im', function (order) { reorder(arr, order); onChange(); draw(); });
			var pick = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
			var add = function (fl) {
				[].slice.call(fl).filter(function (f) { return /^image\//.test(f.type); }).forEach(function (f) {
					var tmp = 'uploading:' + Math.random(); arr.push(tmp); var at = arr.length - 1; draw();
					upload(f, slug).then(function (path) { var k = arr.indexOf(tmp); if (k > -1) arr[k] = path; onChange(); draw(); })
						.catch(function (e) { var k = arr.indexOf(tmp); if (k > -1) arr.splice(k, 1); draw(); toast('Снимката „' + f.name + '“ не се качи: ' + e.message, 'bad', 7000); });
				});
			};
			pick.addEventListener('change', function () { add(pick.files); pick.value = ''; });
			var drop = h('div', { class: 'drop', role: 'button', tabindex: '0', onclick: function () { pick.click(); }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick.click(); } } }, [h('span', { html: '<b>+ Добави снимки</b>' }), h('span', { text: 'Пуснете снимки тук или натиснете, за да ги изберете. Големите снимки се смаляват автоматично.' })]);
			['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
			['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
			drop.addEventListener('drop', function (e) { add(e.dataTransfer.files); });
			wrap.appendChild(grid); wrap.appendChild(drop); wrap.appendChild(pick);
		};
		draw(); return wrap;
	};

	var projectEdit = function () {
		var P = files['content/projects.json'].data.projects, p = P[editing];
		if (!p) { editing = null; return projectList(); }
		var sec = function (title, sh, kids) { return h('section', { class: 'sec' }, [h('h2', { text: title }), sh ? h('p', { class: 'sh', text: sh }) : null].concat(kids)); };
		var fld = function (lab, key, where, el) { return h('div', { class: 'fld' }, label(lab, key, where).concat([el])); };
		var one = function (k, kind, ph) { return input(p[k], function (v) { p[k] = v; }, kind, ph); };

		var pics;
		if (p.groups) {
			var gw = h('div');
			var drawGroups = function () {
				gw.innerHTML = '';
				p.groups.forEach(function (g, gi) {
					gw.appendChild(h('div', { class: 'item', style: 'margin-top:14px' }, [
						h('div', { class: 'ih' }, [h('span', { text: 'ГРУПА ' + (gi + 1) }), h('span', { class: 'sp' }), h('button', { type: 'button', text: '↑', title: 'Нагоре', onclick: function () { if (gi) { P[editing].groups.splice(gi - 1, 0, p.groups.splice(gi, 1)[0]); bar(); drawGroups(); } } }), h('button', { type: 'button', text: '↓', title: 'Надолу', onclick: function () { if (gi < p.groups.length - 1) { p.groups.splice(gi + 1, 0, p.groups.splice(gi, 1)[0]); bar(); drawGroups(); } } }), h('button', { type: 'button', text: 'Изтрий групата', onclick: function () { if (confirm('Да се изтрие ли групата „' + g.title_bg + '“?')) { p.groups.splice(gi, 1); bar(); drawGroups(); } } })]),
						h('div', { class: 'lab', text: 'Заглавие на групата' }), pair(g, 'title_bg', 'title_en'),
						h('div', { class: 'lab', style: 'margin-top:10px', text: 'Подзаглавие' }), pair(g, 'sub_bg', 'sub_en'),
						h('div', { class: 'lab', style: 'margin-top:10px', text: 'Снимки' }), imageGrid(g.images, p.slug, bar)
					]));
				});
				gw.appendChild(h('button', { class: 'btn ghost', type: 'button', style: 'margin-top:14px', text: '+ Нова група', onclick: function () { p.groups.push({ title_bg: 'Нова група', title_en: 'New group', sub_bg: '', sub_en: '', images: [] }); bar(); drawGroups(); } }));
			};
			drawGroups();
			pics = sec('Снимки', 'Този проект показва снимките на групи (раздели с бутони). Всяка група има свои снимки.', [h('div', { class: 'fld' }, label('Групи снимки', 'p_images').concat([gw]))]);
		} else {
			var arr = [p.cover].concat(p.gallery || []).filter(Boolean);
			var sync = function () { var a = arr.filter(function (s) { return s.indexOf('uploading:') !== 0; }); p.cover = a[0] || ''; p.gallery = a.slice(1); bar(); };
			pics = sec('Снимки за слайдера', 'Подредете снимките с плъзгане (или със стрелките ‹ ›). Първата е главната снимка на проекта.', [
				h('div', { class: 'fld' }, label('Снимки', 'p_images', 'Показват се във въртящия се слайдер, когато някой отвори проекта.').concat([imageGrid(arr, p.slug, sync, 'ГЛАВНА')])),
				h('div', { class: 'fld' }, label('Слайдерът в секция „Проекти“', 'p_reel', 'Първите 5 снимки се показват и в големия слайдер на началната страница.'))
			]);
		}

		shell([
			h('button', { class: 'back', type: 'button', text: '← Всички проекти', onclick: function () { editing = null; render(); scrollTo(0, 0); } }),
			h('h1', { text: p.title_bg || 'Проект' }),
			h('p', { class: 'intro', text: 'Попълнете текстовете на двата езика. Бутонът ⓘ до всяко поле показва къде се вижда то на сайта.' }),
			sec('Заглавие и кратко описание', 'Това вижда човек в списъка с проекти и най-горе в отворения проект.', [
				fld('Заглавие', 'p_title', 'Голямото заглавие на проекта.', pair(p, 'title_bg', 'title_en')),
				fld('Кратко описание', 'p_excerpt', 'Едно-две изречения под заглавието и в картата в списъка.', pair(p, 'excerpt_bg', 'excerpt_en', 'area')),
				fld('Как изглежда картата в списъка', 'p_card', '', h('span'))
			]),
			pics,
			sec('Данни за проекта', 'Редът с данни в отворения проект.', [
				h('div', { class: 'two' }, [h('div', { class: 'fld' }, label('Клиент', 'p_meta').concat([one('client')])), h('div', { class: 'fld' }, label('Година', 'p_meta').concat([one('year', null, '2026')]))]),
				fld('Какво направих (етикети)', 'p_meta', 'Разделете етикетите със запетая, например: WordPress, Онлайн магазин, Лого', one('tags')),
				fld('Линк към сайта', 'p_url', 'Пълен адрес, например https://example.com. Оставете празно, ако няма.', one('url', null, 'https://'))
			]),
			sec('Подробен текст', 'Текстът най-долу в отворения проект.', [
				h('div', { class: 'fld' }, label('На български', 'p_body').concat([rich(p, 'body_bg')])),
				h('div', { class: 'fld' }, label('In English', 'p_body').concat([rich(p, 'body_en')]))
			]),
			sec('Настройки', '', [
				fld('Кратко име за адреса', null, 'Използва се в линка към проекта (…/#p-' + p.slug + '). Само малки латински букви, цифри и тирета. Не го сменяйте, ако вече сте пращали линк към проекта.', one('slug')),
				h('div', { class: 'fld' }, [h('label', { class: 'chk' }, [h('input', { type: 'checkbox', checked: p.archive ? true : null, onchange: function () { if (this.checked) p.archive = true; else delete p.archive; bar(); } }), 'По-стар проект (архив): показва се в края на списъка с надпис „Архив“'])]),
				h('div', { class: 'fld row' }, [h('button', { class: 'btn danger', type: 'button', text: 'Изтрий проекта', onclick: function () { if (!confirm('Да се изтрие ли проектът „' + p.title_bg + '“? След това натиснете „Запази“.')) return; P.splice(editing, 1); editing = null; render(); bar(); } })])
			])
		]);
	};

	var texts = function () {
		var S = files['content/site.json'].data, B = S.bg, E = S.en;
		var h1w = {
			get: function (v) { return String(v || '').replace(/<b>(.*?)<\/b>/g, '[$1]').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); },
			set: function (v) { return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\[(.*?)\]/g, '<b>$1</b>'); }
		};
		var both = { bg: B, en: E };
		var field = function (f) {
			var key = f[0], lab = f[1], kind = f[2], o = f[3] || {};
			var head = label(lab, key, HELP[key] ? HELP[key][1] : '');
			if (!kind || kind === 'area' || kind === 'h1') {
				var row = h('div', { class: 'two' }, ['bg', 'en'].map(function (lg) {
					var w = kind === 'h1' ? h1w : null;
					return h('label', {}, [h('span', { class: 'lg', text: lg === 'bg' ? 'БЪЛГАРСКИ' : 'ENGLISH' }), input(w ? w.get(both[lg][key]) : both[lg][key], function (v) { both[lg][key] = w ? w.set(v) : v; }, kind === 'area' ? 'area' : null)]);
				}));
				return h('div', { class: 'fld' }, head.concat([row]));
			}
			var items = h('div', { class: 'items' });
			var draw = function () {
				items.innerHTML = '';
				var n = Math.max(B[key].length, E[key].length);
				for (var i = 0; i < n; i++) (function (i) {
					var ctl = o.fixed ? [] : [
						h('button', { type: 'button', text: '↑', title: 'Нагоре', onclick: function () { if (!i) return; ['bg', 'en'].forEach(function (lg) { var a = both[lg][key]; a.splice(i - 1, 0, a.splice(i, 1)[0]); }); bar(); draw(); } }),
						h('button', { type: 'button', text: '↓', title: 'Надолу', onclick: function () { if (i >= n - 1) return; ['bg', 'en'].forEach(function (lg) { var a = both[lg][key]; a.splice(i + 1, 0, a.splice(i, 1)[0]); }); bar(); draw(); } }),
						h('button', { type: 'button', text: 'Изтрий', onclick: function () { if (!confirm('Да се изтрие ли този ред и на двата езика?')) return; ['bg', 'en'].forEach(function (lg) { both[lg][key].splice(i, 1); }); bar(); draw(); } })];
					var title = (o.names && o.names[i]) || ((o.item || 'Ред') + ' ' + (i + 1));
					var body;
					if (kind === 'list') body = h('div', { class: 'two' }, ['bg', 'en'].map(function (lg) { var a = both[lg][key]; return h('label', {}, [h('span', { class: 'lg', text: lg === 'bg' ? 'БЪЛГАРСКИ' : 'ENGLISH' }), input(a[i], function (v) { a[i] = v; })]); }));
					else body = h('div', {}, o.keys.map(function (k) {
						return h('div', { style: 'margin-top:6px' }, [h('div', { class: 'lab', style: 'font-size:14px', text: k[1] }), h('div', { class: 'two' }, ['bg', 'en'].map(function (lg) { var it = both[lg][key][i]; return h('label', {}, [h('span', { class: 'lg', text: lg === 'bg' ? 'БЪЛГАРСКИ' : 'ENGLISH' }), input(it[k[0]], function (v) { it[k[0]] = v; }, k[2])]); }))]);
					}));
					items.appendChild(h('div', { class: 'item' }, [h('div', { class: 'ih' }, [h('span', { text: title.toUpperCase() }), h('span', { class: 'sp' })].concat(ctl)), body]));
				})(i);
				if (!o.fixed) items.appendChild(h('div', {}, [h('button', { class: 'btn ghost', type: 'button', text: '+ Добави ' + (o.item || 'ред').toLowerCase(), onclick: function () {
					['bg', 'en'].forEach(function (lg) { var x = kind === 'list' ? '' : {}; if (kind !== 'list') o.keys.forEach(function (k) { x[k[0]] = ''; }); both[lg][key].push(x); }); bar(); draw();
				} })]));
			};
			draw();
			return h('div', { class: 'fld' }, head.concat([items]));
		};
		var secs = TEXTS.map(function (s) { return h('section', { class: 'sec' }, [h('h2', { text: s[0] }), s[1] ? h('p', { class: 'sh', text: s[1] }) : null].concat(s[2].map(field))); });
		shell([h('h1', { text: 'Текстове на сайта' }), h('p', { class: 'intro', text: 'Всички текстове на сайта, подредени по секции, на двата езика. Бутонът ⓘ показва къде се вижда текстът. След „Запази“ сайтът се обновява сам до 2 минути.' })].concat(secs));
	};

	/* ---------- logo and files: look at each file and download only what you need ---------- */
	var KIT = '../dizain-i-brandirane/';
	var WORDS = [['vsichki-loga-i-monogrami', 'всички лога и монограми'], ['dizain-sistema', 'дизайн система'], ['za-svetal-fon', 'за светъл фон'], ['za-tamen-fon', 'за тъмен фон'],
		['monogram', 'монограм'], ['ikonka', 'иконка'], ['vizitka', 'визитка'], ['pregled', 'как изглежда'], ['cherno', 'черно'], ['byalo', 'бяло'], ['cvetno', 'цветно'],
		['tamna', 'тъмна'], ['svetla', 'светла'], ['logo', 'лого'], ['-bg', ' · български'], ['-en', ' · английски']];
	var nice = function (stem) { var t = stem.replace(/^kodeva-/, '-'); WORDS.forEach(function (w) { t = t.split(w[0]).join(' ' + w[1]); }); t = t.replace(/-/g, ' ').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
	var kitUrl = function (p) { return KIT + p.split('/').map(encodeURIComponent).join('/'); };
	var brand = function () {
		var box = h('div', {}, [h('p', { class: 'muted', text: 'Зареждане…' })]);
		shell([h('h1', { text: 'Лого и файлове' }),
			h('p', { class: 'intro', text: 'Логото, монограмът, визитките за печат и дизайн системата. Разгледайте ги и свалете само това, което ви трябва. SVG е за печатница и дизайнер (без загуба при уголемяване), PNG е за Word, имейл и социални мрежи.' }),
			h('div', { class: 'row', style: 'gap:10px;flex-wrap:wrap;margin:6px 0 22px' }, [
				h('a', { class: 'btn', href: KIT + 'kodeva-dizain-i-brandirane.zip', download: '', text: '⬇ Свали всичко (ZIP)' }),
				h('a', { class: 'btn ghost', href: 'guide.html', target: '_blank', rel: 'noopener', text: '📘 Ръководство' })]),
			box]);
		fetch(KIT + 'files.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
			var folders = {};
			j.files.forEach(function (p) {
				var parts = p.split('/'), name = parts.pop(), folder = parts.length > 1 ? parts[parts.length - 1] : '99 Ръководство', m = name.match(/^(.*)\.([a-z0-9]+)$/i);
				var stem = m ? m[1] : name, ext = m ? m[2].toLowerCase() : '';
				(folders[folder] = folders[folder] || {});
				var g = folders[folder][stem] = folders[folder][stem] || { stem: stem, f: {} }; g.f[ext] = p;
			});
			box.innerHTML = '';
			Object.keys(folders).sort().forEach(function (folder) {
				var grid = h('div', { class: 'bk-grid' });
				Object.keys(folders[folder]).sort().forEach(function (k) {
					var g = folders[folder][k], f = g.f, img = f.png || f.svg, dark = /byalo|tamen|tamna/.test(g.stem);
					var pv = img ? h('a', { class: 'bk-pv' + (dark ? ' dark' : ''), href: kitUrl(img), target: '_blank', rel: 'noopener', title: 'Отвори в голям размер' }, [h('img', { src: kitUrl(img), alt: nice(g.stem), loading: 'lazy' })])
						: h('a', { class: 'bk-pv doc', href: kitUrl(f.pdf || f.txt), target: '_blank', rel: 'noopener' }, [h('span', { text: f.pdf ? 'PDF' : 'TXT' })]);
					var btns = ['svg', 'png', 'pdf', 'txt'].filter(function (x) { return f[x]; }).map(function (x) { return h('a', { class: 'bk-dl', href: kitUrl(f[x]), download: '', text: '⬇ ' + x.toUpperCase() }); });
					if (f.pdf) btns.unshift(h('a', { class: 'bk-dl ghost', href: kitUrl(f.pdf), target: '_blank', rel: 'noopener', text: 'Отвори' }));
					grid.appendChild(h('figure', { class: 'bk' }, [pv, h('figcaption', {}, [h('b', { text: /[а-я]/i.test(g.stem) && !/^kodeva/.test(g.stem) ? g.stem : nice(g.stem) }), h('div', { class: 'bk-btns' }, btns)])]));
				});
				box.appendChild(h('section', { class: 'sec' }, [h('h2', { text: folder.replace(/^\d+\s*/, '') }), grid]));
			});
		}).catch(function () { box.innerHTML = ''; box.appendChild(h('p', { style: 'color:var(--bad)', text: 'Файловете не се заредиха. Опитайте пак след малко.' })); });
	};
	/* ---------- statistics: Google Analytics report (Looker Studio) shown inside the admin ---------- */
	var stats = function () {
		var box = h('div', {}, [h('p', { class: 'muted', text: 'Зареждане…' })]);
		shell([h('h1', { text: 'Статистика' }),
			h('p', { class: 'intro', text: 'Колко хора посещават сайта, откъде идват и колко време стоят. Броят се само посетителите, които са натиснали „Приемам“ в банера за бисквитки. Данните идват от Google Analytics и се обновяват на няколко часа.' }),
			h('div', { class: 'row', style: 'gap:10px;flex-wrap:wrap;margin:6px 0 22px' }, [
				h('a', { class: 'btn', href: 'https://analytics.google.com/analytics/web/', target: '_blank', rel: 'noopener', text: 'Отвори Google Analytics ↗' }),
				h('a', { class: 'btn ghost', href: 'https://analytics.google.com/analytics/web/#/realtime', target: '_blank', rel: 'noopener', text: 'Кой е в сайта сега ↗' })]),
			box]);
		fetch('../content/analytics.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
			box.innerHTML = '';
			if (j.report) {
				box.appendChild(h('section', { class: 'sec' }, [h('h2', { text: 'Отчет' }),
					h('p', { class: 'muted', text: 'Ако отчетът не се вижда, влезте в същия Google профил в този браузър или го отворете от бутона.' }),
					h('div', { class: 'st-frame' }, [h('iframe', { src: j.report, title: 'Отчет от Google Analytics', loading: 'lazy', allowfullscreen: true })]),
					h('a', { class: 'btn ghost', href: j.report.replace('/embed/', '/'), target: '_blank', rel: 'noopener', style: 'margin-top:12px', text: 'Отвори отчета на цял екран ↗' })]));
			} else {
				box.appendChild(h('section', { class: 'sec' }, [h('h2', { text: 'Как да видите отчета тук' }),
					h('ol', { class: 'st-steps', html: '<li>Отворете <a href="https://lookerstudio.google.com/gallery?category=marketing" target="_blank" rel="noopener">Looker Studio</a> със същия Google профил.</li>'
						+ '<li>Изберете готовия шаблон <b>„GA4 Report“</b> (или „Празен отчет“) и като източник на данни изберете <b>Google Analytics → Kodeva</b>.</li>'
						+ '<li>Горе вдясно: <b>Споделяне → Вграждане на отчет</b>, отметнете „Активиране на вграждането“ и копирайте адреса.</li>'
						+ '<li>Пратете адреса в чата с Claude. Той ще го сложи и отчетът ще се появи тук.</li>' })]));
			}
		}).catch(function () { box.innerHTML = ''; });
	};
	var render = function () { if (view === 'texts') texts(); else if (view === 'brand') brand(); else if (view === 'stats') stats(); else if (editing != null) projectEdit(); else projectList(); };

	/* ---------- sign in ---------- */
	var login = function (err) {
		app.innerHTML = '';
		var inp = h('input', { type: 'text', placeholder: 'github_pat_…', autocomplete: 'off', spellcheck: 'false' });
		var go = function () { var v = inp.value.trim(); if (!v) return; tok = v; start(true); };
		inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
		app.appendChild(h('div', { class: 'login' }, [
			h('h1', { text: 'Kodevá · Админ' }),
			h('p', { class: 'muted', text: 'Тук редактирате проектите и текстовете на сайта. За вход трябва ключ (токен) от GitHub, който се пази само в този браузър.' }),
			err ? h('p', { style: 'color:var(--bad);font-weight:600', text: err }) : null,
			h('label', { class: 'lab', text: 'Ключ от GitHub' }), inp,
			h('div', { class: 'row', style: 'margin-top:14px' }, [h('button', { class: 'btn', type: 'button', text: 'Вход', onclick: go })]),
			h('h3', { style: 'margin-top:28px;font-size:18px', text: 'Как се прави ключ (веднъж на 90 дни)' }),
			h('p', { html: 'Подробно, със снимки: <a href="guide.html" target="_blank" rel="noopener">Ръководство за админ панела</a>' }),
			h('ol', { html: '<li>Отворете <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → нов ключ</a>.</li><li><b>Repository access</b>: „Only select repositories“ → <code>kodeva</code>.</li><li><b>Permissions</b> → „Add permissions“ → напишете <code>Contents</code> → изберете <b>Read and write</b>.</li><li>Натиснете <b>Generate token</b>, копирайте ключа и го поставете тук.</li>' })
		]));
		inp.focus();
	};
	var start = function (fresh) {
		app.innerHTML = '<p class="loading">Зарежда се…</p>';
		var chk = LOCAL ? Promise.resolve({ permissions: { push: true } }) : gh('');
		chk.then(function (r) {
			if (!r.permissions || !r.permissions.push) throw Object.assign(new Error('Ключът няма право да записва. Проверете, че Contents е „Read and write“.'), { status: 403 });
			if (fresh && !LOCAL) localStorage.setItem('kAdminToken', tok);
			return Promise.all([load('content/projects.json'), load('content/site.json')]);
		}).then(render).catch(function (e) {
			if (e.status === 401 || e.status === 403 || e.status === 404) { localStorage.removeItem('kAdminToken'); login(e.status === 401 ? 'Ключът не е валиден или е изтекъл. Направете нов.' : e.message); }
			else app.innerHTML = '<p class="loading">Не може да се зареди: ' + e.message + '</p>';
		});
	};
	if (LOCAL || tok) start(false); else login();
})();
