/* Kodeva accessibility button: text size, contrast, readable font, link underlines, spacing, motion.
   Choices are kept in localStorage 'kA11y' and set as classes on <html> (a tiny inline script in <head> applies them before paint).
   Used by the site and the business card. */
(function () {
	var root = document.documentElement, bg = root.lang !== 'en', KEY = 'kA11y';
	var T = bg
		? { btn: 'Достъпност', title: 'Настройки за достъпност', size: 'Размер на текста', contrast: 'Висок контраст', font: 'Лесен за четене шрифт', links: 'Подчертай връзките', space: 'По-голямо разстояние', motion: 'Спри анимациите', reset: 'Нулирай', close: 'Затвори' }
		: { btn: 'Accessibility', title: 'Accessibility settings', size: 'Text size', contrast: 'High contrast', font: 'Easy-to-read font', links: 'Underline links', space: 'More spacing', motion: 'Stop animations', reset: 'Reset', close: 'Close' };
	var load = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
	var st = load();
	var apply = function () {
		['contrast', 'font', 'links', 'space', 'motion'].forEach(function (k) { root.classList.toggle('a11y-' + k, !!st[k]); });
		root.classList.remove('a11y-z1', 'a11y-z2', 'a11y-z3');
		if (st.size) root.classList.add('a11y-z' + st.size);
		try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
	};
	var css = '.a11y-b{position:fixed;left:18px;bottom:18px;z-index:60;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;border:1px solid rgba(210,180,140,.6);background:#2f2c25;color:#f2ece2;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}' +
		'.a11y-b:hover{background:#3d392f}.a11y-b:focus-visible,.a11y-p :focus-visible{outline:3px solid #d2b48c;outline-offset:3px}' +
		'.a11y-b svg{width:26px;height:26px}' +
		'body.menu-open .a11y-b{display:none}' +
		'.a11y-p{position:fixed;left:18px;bottom:80px;z-index:61;width:min(320px,calc(100vw - 36px));max-height:calc(100svh - 110px);overflow:auto;padding:18px;border-radius:18px;background:#2f2c25;color:#f2ece2;border:1px solid rgba(210,180,140,.45);box-shadow:0 20px 60px rgba(0,0,0,.4);font:16px/1.4 Manrope,system-ui,sans-serif}' +
		'.a11y-p[hidden]{display:none}' +
		'.a11y-p h2{margin:0 0 12px;font:600 17px Manrope,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#f2ece2}' +
		'.a11y-p .row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}' +
		'.a11y-p .sz{display:flex;gap:6px}' +
		'.a11y-p button{font:600 15px Manrope,system-ui,sans-serif;color:#f2ece2;background:rgba(242,236,226,.06);border:1px solid rgba(242,236,226,.3);border-radius:12px;cursor:pointer;min-height:44px}' +
		'.a11y-p .sz button{width:46px}' +
		'.a11y-p .t{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 14px;margin-bottom:8px;text-align:left}' +
		'.a11y-p .t::after{content:"";flex:none;width:38px;height:22px;border-radius:99px;background:rgba(242,236,226,.25) radial-gradient(circle at 11px 50%,#f2ece2 7px,transparent 7.5px);transition:background .2s}' +
		'.a11y-p [aria-pressed=true]{border-color:#d2b48c;background:rgba(210,180,140,.16)}' +
		'.a11y-p .t[aria-pressed=true]::after{background:#d2b48c radial-gradient(circle at 27px 50%,#2f2c25 7px,transparent 7.5px)}' +
		'.a11y-p .ft{display:flex;gap:8px;margin-top:6px}.a11y-p .ft button{flex:1;padding:0 12px}';
	var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
	var b = document.createElement('button');
	b.type = 'button'; b.className = 'a11y-b'; b.setAttribute('aria-label', T.btn); b.title = T.btn;
	b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'a11y-p');
	b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="6.8" r="1.3" fill="currentColor" stroke="none"/><path d="M7 9.5l5 1 5-1M12 10.5v3.5l-2.5 4.5M12 14l2.5 4.5"/></svg>';
	var p = document.createElement('div');
	p.className = 'a11y-p'; p.id = 'a11y-p'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', T.title);
	var tog = function (k) { return '<button type="button" class="t" data-k="' + k + '" aria-pressed="false">' + T[k] + '</button>'; };
	p.innerHTML = '<h2>' + T.title + '</h2>' +
		'<div class="row"><span id="a11y-sz">' + T.size + '</span><div class="sz" role="group" aria-labelledby="a11y-sz">' +
		'<button type="button" data-z="0" aria-label="100%">A</button><button type="button" data-z="1" aria-label="115%" style="font-size:17px">A</button><button type="button" data-z="2" aria-label="130%" style="font-size:19px">A</button><button type="button" data-z="3" aria-label="150%" style="font-size:21px">A</button></div></div>' +
		tog('contrast') + tog('font') + tog('links') + tog('space') + tog('motion') +
		'<div class="ft"><button type="button" data-r>' + T.reset + '</button><button type="button" data-x>' + T.close + '</button></div>';
	var sync = function () {
		p.querySelectorAll('[data-k]').forEach(function (x) { x.setAttribute('aria-pressed', st[x.getAttribute('data-k')] ? 'true' : 'false'); });
		p.querySelectorAll('[data-z]').forEach(function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-z') === (st.size || 0))); });
	};
	var open = function (on) {
		p.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false');
		if (on) { sync(); p.querySelector('button').focus(); }
	};
	b.addEventListener('click', function () { open(p.hidden); });
	p.addEventListener('click', function (e) {
		var x = e.target.closest('button'); if (!x) return;
		if (x.hasAttribute('data-k')) { var k = x.getAttribute('data-k'); st[k] = !st[k]; }
		else if (x.hasAttribute('data-z')) { st.size = +x.getAttribute('data-z'); }
		else if (x.hasAttribute('data-r')) { st = {}; }
		else if (x.hasAttribute('data-x')) { open(false); b.focus(); return; }
		apply(); sync();
	});
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) { open(false); b.focus(); } });
	document.addEventListener('click', function (e) { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) open(false); });
	document.body.appendChild(p); document.body.appendChild(b);
	apply();
})();
