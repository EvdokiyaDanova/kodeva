/* Kodeva: a tap on an email or phone link opens a small sheet: call / write, share, copy. Used by the site and the business card. */
(function () {
	var bg = document.documentElement.lang !== 'en';
	var T = bg
		? { call: 'Обади се', mail: 'Пиши имейл', share: 'Сподели', copy: 'Копирай', copied: 'Копирано', cancel: 'Отказ', tel: 'Телефон', email: 'Имейл' }
		: { call: 'Call', mail: 'Write an email', share: 'Share', copy: 'Copy', copied: 'Copied', cancel: 'Cancel', tel: 'Phone', email: 'Email' };
	var css = '.cs{margin:auto auto 0;width:min(440px,100%);max-width:100%;padding:0;border:0;border-radius:22px 22px 0 0;background:#2f2c25;color:#f2ece2;font:16px/1.4 Manrope,system-ui,sans-serif;box-shadow:0 -20px 60px rgba(0,0,0,.35)}' +
		'.cs::backdrop{background:rgba(22,20,16,.6)}' +
		'.cs[open]{animation:csUp .35s cubic-bezier(.2,.8,.2,1)}@keyframes csUp{from{transform:translateY(40px);opacity:0}}' +
		'.cs-in{padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));display:grid;gap:8px}' +
		'.cs-k{font:400 12px Jura,sans-serif;letter-spacing:.25em;text-transform:uppercase;color:#d2b48c}' +
		'.cs-v{font:400 22px Jura,sans-serif;margin:0 0 10px;word-break:break-all}' +
		'.cs button,.cs a{display:flex;align-items:center;gap:14px;width:100%;min-height:52px;padding:0 18px;border:1px solid rgba(242,236,226,.18);border-radius:14px;background:rgba(242,236,226,.04);color:inherit;font:600 16px Manrope,system-ui,sans-serif;text-decoration:none;cursor:pointer;text-align:left}' +
		'.cs button:hover,.cs a:hover{border-color:#d2b48c;color:#d2b48c}' +
		'.cs .cs-main{background:#d2b48c;border-color:#d2b48c;color:#2f2c25}.cs .cs-main:hover{color:#2f2c25;filter:brightness(1.05)}' +
		'.cs .cs-x{justify-content:center;border:0;background:none;color:rgba(242,236,226,.65);font-weight:500}' +
		'.cs svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
		'@media(min-width:600px){.cs{margin:auto;border-radius:22px}.cs-in{padding:26px}}' +
		'@media(prefers-reduced-motion:reduce){.cs[open]{animation:none}}';
	var I = {
		call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
		mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
		share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
		copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'
	};
	var ico = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };
	var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
	var dlg = null;
	var sheet = function (href, shown) {
		if (!window.HTMLDialogElement) return false;
		var tel = href.indexOf('tel:') === 0, value = decodeURIComponent(href.replace(/^(mailto|tel):/, '').split('?')[0]);
		if (!dlg) {
			var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
			dlg = document.createElement('dialog'); dlg.className = 'cs'; document.body.appendChild(dlg);
			dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
		}
		var canShare = !!navigator.share;
		dlg.innerHTML = '<div class="cs-in"><span class="cs-k">' + (tel ? T.tel : T.email) + '</span><p class="cs-v">' + esc(shown || value) + '</p>' +
			'<a class="cs-main" href="' + esc(href) + '">' + ico(tel ? 'call' : 'mail') + (tel ? T.call : T.mail) + '</a>' +
			(canShare ? '<button type="button" data-a="share">' + ico('share') + T.share + '</button>' : '') +
			'<button type="button" data-a="copy">' + ico('copy') + '<span>' + T.copy + '</span></button>' +
			'<button type="button" class="cs-x" data-a="x">' + T.cancel + '</button></div>';
		dlg.onclick = function (e) {
			var b = e.target.closest('[data-a]'), m = e.target.closest('.cs-main');
			if (m) { setTimeout(function () { dlg.close(); }, 300); return; }
			if (!b) return;
			var a = b.getAttribute('data-a');
			if (a === 'x') dlg.close();
			if (a === 'share') navigator.share({ text: value }).then(function () { dlg.close(); }, function () {});
			if (a === 'copy') {
				var done = function () { b.querySelector('span').textContent = T.copied + ' ✓'; setTimeout(function () { dlg.close(); }, 900); };
				if (navigator.clipboard) navigator.clipboard.writeText(value).then(done, function () { prompt('', value); });
				else { prompt('', value); }
			}
		};
		dlg.showModal();
		return true;
	};
	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a[href^="mailto:"],a[href^="tel:"]');
		if (!a || a.closest('.cs') || e.ctrlKey || e.metaKey || e.shiftKey) return;
		var h = a.getAttribute('href');
		if (!/^(mailto|tel):[^?]/.test(h)) return; /* share-by-email links have no address */
		var m = (a.textContent || '').match(/[\w.+-]+@[\w.-]+\.\w+|\+?\d[\d\s]{6,}\d/);
		if (sheet(h, m ? m[0] : '')) e.preventDefault();
	});
})();
