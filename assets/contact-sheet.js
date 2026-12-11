/* Kodeva: a tap on an email or phone link opens a small sheet: call / write, share, copy.
   "Share" opens our own list (Viber, WhatsApp, Telegram, email, SMS) so the slow system share window is not needed;
   "More" still offers the system share where the device has it. Used by the site and the business card. */
(function () {
	var bg = document.documentElement.lang !== 'en';
	var T = bg
		? { call: 'Обади се', mail: 'Пиши имейл', gmail: 'Пиши в Gmail', app: 'Отвори в имейл програма', share: 'Сподели', copy: 'Копирай', copied: 'Копирано', close: 'Затвори', back: 'Назад', tel: 'Телефон', email: 'Имейл', shareT: 'Сподели контакта', more: 'Още', sms: 'SMS', name: 'Евдокия Коцева · Kodeva' }
		: { call: 'Call', mail: 'Write an email', gmail: 'Write in Gmail', app: 'Open in an email app', share: 'Share', copy: 'Copy', copied: 'Copied', close: 'Close', back: 'Back', tel: 'Phone', email: 'Email', shareT: 'Share the contact', more: 'More', sms: 'SMS', name: 'Evdokiya Kotseva · Kodeva' };
	var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
	var css = '.cs{margin:auto auto 0;width:min(460px,100%);max-width:100%;padding:0;border:0;border-radius:26px 26px 0 0;background:radial-gradient(120% 70% at 100% 110%,rgba(154,106,64,.38),transparent 60%),linear-gradient(160deg,#3a362c,#25231d 70%);color:#f2ece2;font:16px/1.4 Manrope,system-ui,sans-serif;box-shadow:0 -20px 60px rgba(0,0,0,.4),inset 0 0 0 1px rgba(210,180,140,.28);overflow:hidden}' +
		'.cs::backdrop{background:rgba(22,20,16,.62);backdrop-filter:blur(4px)}' +
		'.cs::before{content:"";position:absolute;left:0;right:0;top:0;height:1.5px;background:linear-gradient(90deg,transparent,#fff6e6 50%,transparent);opacity:.8}' +
		'.cs::after{content:"";position:absolute;left:0;right:0;bottom:0;height:70px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 460 70%27 preserveAspectRatio=%27none%27%3E%3Cpath d=%27M0 50C90 26 170 30 250 46S390 60 460 34V70H0Z%27 fill=%27%23d2b48c%27 opacity=%27.07%27/%3E%3C/svg%3E") bottom/100% 100% no-repeat}' +
		'.cs[open]{animation:csUp .4s cubic-bezier(.2,.8,.2,1)}@keyframes csUp{from{transform:translateY(40px);opacity:0}}' +
		'.cs-in{position:relative;z-index:1;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px))}' +
		'.cs-h{display:flex;align-items:center;gap:14px;margin-bottom:20px}' +
		'.cs-badge{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:1px solid rgba(210,180,140,.55);color:#d2b48c;background:radial-gradient(circle at 30% 25%,rgba(255,246,230,.14),transparent 60%)}' +
		'.cs-k{display:block;font:500 12px Jura,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#d2b48c}' +
		'.cs-v{display:block;font:400 21px/1.25 Jura,sans-serif;margin-top:3px;word-break:break-all}' +
		'.cs-xx{margin-left:auto;align-self:flex-start;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(242,236,226,.2);background:none;color:inherit;cursor:pointer}' +
		'.cs-xx:hover{border-color:#d2b48c;color:#d2b48c}' +
		'.cs-g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}' +
		'.cs-g a,.cs-g button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;min-height:96px;padding:12px 6px;border:1px solid rgba(242,236,226,.16);border-radius:18px;background:rgba(242,236,226,.05);color:inherit;font:600 14px/1.2 Manrope,system-ui,sans-serif;text-decoration:none;text-align:center;cursor:pointer;transition:border-color .2s,background .2s,transform .2s}' +
		'.cs-g a:hover,.cs-g button:hover{border-color:#d2b48c;background:rgba(210,180,140,.1);transform:translateY(-2px)}' +
		'.cs-g .cs-main{background:linear-gradient(150deg,#e2c9a2,#c9a678);border-color:transparent;color:#2b2720}.cs-g .cs-main:hover{background:linear-gradient(150deg,#ead5b3,#d2b48c)}' +
		'.cs-g .cs-ok{border-color:#8fd19b;color:#bfe8c6}' +
		'.cs svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
		'.cs-back{display:inline-flex;text-decoration:none;align-items:center;gap:8px;margin-top:16px;padding:8px 2px;border:0;background:none;color:rgba(242,236,226,.8);font:500 15px Manrope,system-ui,sans-serif;cursor:pointer}.cs-back:hover{color:#d2b48c}' +
		'.cs-back svg{width:18px;height:18px}' +
		'.cs :focus-visible{outline:2px solid #d2b48c;outline-offset:3px}' +
		'@media(min-width:600px){.cs{margin:auto;border-radius:26px}.cs-in{padding:30px 28px 28px}}' +
		'@media(max-width:360px){.cs-g{grid-template-columns:repeat(2,1fr)}}' +
		'@media(prefers-reduced-motion:reduce){.cs[open]{animation:none}.cs-g a,.cs-g button{transition:none}}';
	var I = {
		call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
		mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
		share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
		copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
		ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		x: '<path d="M6 6l12 12M18 6L6 18"/>',
		back: '<path d="M15 5l-7 7 7 7"/>',
		viber: '<path d="M12 3c5 0 8 2.6 8 7.6S17 18 12 18c-.8 0-1.6-.1-2.3-.2L6.5 20.5V17C4.9 15.7 4 13.6 4 10.6 4 5.6 7 3 12 3z"/><path d="M9.3 8.2c.3 2.6 2 4.4 4.6 5M12.5 7.2a3 3 0 0 1 3 3M12.8 5.4a5 5 0 0 1 4.6 4.7"/>',
		wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8.3 19z"/><path d="M9 8.5c0 3.3 3.1 6.5 6.5 6.5l1-1.6-2-1-.9.8a4 4 0 0 1-2.3-2.3l.8-.9-1-2z"/>',
		tg: '<path d="M21 4L3 11l5.5 2L18 7l-7.5 7.5V20l3.3-3.6L18 20z"/>',
		sms: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
		more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
	};
	var ico = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };
	var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
	var enc = encodeURIComponent;
	var dlg = null, ctx = null;
	var head = function () {
		return '<div class="cs-h"><span class="cs-badge">' + ico(ctx.tel ? 'call' : 'mail') + '</span><span><span class="cs-k">' + (ctx.tel ? T.tel : T.email) + '</span><span class="cs-v">' + esc(ctx.shown) + '</span></span>' +
			'<button type="button" class="cs-xx" data-a="x" aria-label="' + T.close + '">' + ico('x') + '</button></div>';
	};
	var main = function () {
		dlg.innerHTML = '<div class="cs-in">' + head() + '<div class="cs-g">' +
			(!ctx.tel && !mobile
				? '<a class="cs-main" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(ctx.value) + '" target="_blank" rel="noopener" data-go>' + ico('mail') + T.gmail + '</a>'
				: '<a class="cs-main" href="' + esc(ctx.href) + '" data-go>' + ico(ctx.tel ? 'call' : 'mail') + (ctx.tel ? T.call : T.mail) + '</a>') +
			'<button type="button" data-a="share">' + ico('share') + T.share + '</button>' +
			'<button type="button" data-a="copy">' + ico('copy') + '<span>' + T.copy + '</span></button></div>' +
			(!ctx.tel && !mobile ? '<a class="cs-back" href="' + esc(ctx.href) + '" data-go>' + ico('mail') + T.app + '</a>' : '') + '</div>';
	};
	var share = function () {
		var txt = T.name + ': ' + ctx.shown, t = enc(txt);
		var items = [
			['viber', 'Viber', 'viber://forward?text=' + t],
			['wa', 'WhatsApp', 'https://wa.me/?text=' + t],
			['tg', 'Telegram', 'https://t.me/share/url?url=' + enc(ctx.shown) + '&text=' + enc(T.name)],
			['mail', T.email, 'mailto:?subject=' + enc(T.name) + '&body=' + t]
		];
		if (mobile) items.push(['sms', T.sms, 'sms:?&body=' + t]);
		dlg.innerHTML = '<div class="cs-in">' + head() + '<span class="cs-k" style="margin-bottom:12px">' + T.shareT + '</span><div class="cs-g">' +
			items.map(function (x) { return '<a href="' + esc(x[2]) + '"' + (/^https/.test(x[2]) ? ' target="_blank" rel="noopener"' : '') + ' data-go>' + ico(x[0]) + x[1] + '</a>'; }).join('') +
			(navigator.share ? '<button type="button" data-a="native">' + ico('more') + T.more + '</button>' : '') +
			'</div><button type="button" class="cs-back" data-a="back">' + ico('back') + T.back + '</button></div>';
		var f = dlg.querySelector('.cs-g a'); if (f) f.focus();
	};
	var sheet = function (href, shown) {
		if (!window.HTMLDialogElement) return false;
		var tel = href.indexOf('tel:') === 0, value = decodeURIComponent(href.replace(/^(mailto|tel):/, '').split('?')[0]);
		ctx = { href: href, tel: tel, value: value, shown: shown || value };
		if (!dlg) {
			var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
			dlg = document.createElement('dialog'); dlg.className = 'cs'; document.body.appendChild(dlg);
			dlg.addEventListener('click', function (e) {
				if (e.target === dlg) { dlg.close(); return; }
				if (e.target.closest('[data-go]')) { setTimeout(function () { dlg.close(); }, 300); return; }
				var b = e.target.closest('[data-a]'); if (!b) return;
				var a = b.getAttribute('data-a');
				if (a === 'x') dlg.close();
				if (a === 'share') share();
				if (a === 'back') { main(); dlg.querySelector('[data-a=share]').focus(); }
				if (a === 'native') navigator.share({ title: T.name, text: ctx.shown }).then(function () { dlg.close(); }, function () {});
				if (a === 'copy') {
					var done = function () { b.classList.add('cs-ok'); b.innerHTML = ico('ok') + '<span>' + T.copied + '</span>'; setTimeout(function () { dlg.close(); }, 1000); };
					if (navigator.clipboard) navigator.clipboard.writeText(ctx.value).then(done, function () { prompt('', ctx.value); });
					else prompt('', ctx.value);
				}
			});
		}
		main();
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
