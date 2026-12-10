/* Kodeva online business card: flip, save to contacts (vCard), share sheet, QR sheet. */
(function () {
	var K = window.KC || {}, enc = encodeURIComponent, mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
	var scene = document.querySelector('.scene');
	if (scene) {
		var flip = function () { scene.classList.toggle('on'); };
		scene.addEventListener('click', flip);
		scene.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
	}
	var last = null;
	var open = function (id) { var s = document.getElementById(id); last = document.activeElement; s.hidden = false; requestAnimationFrame(function () { s.classList.add('open'); }); s.querySelector('[data-close]').focus(); };
	var close = function (s) { s.classList.remove('open'); setTimeout(function () { s.hidden = true; }, 300); if (last) last.focus(); };
	[].forEach.call(document.querySelectorAll('.sheet'), function (s) { s.addEventListener('click', function (e) { if (e.target === s || e.target.closest('[data-close]')) close(s); }); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') [].forEach.call(document.querySelectorAll('.sheet.open'), close); });
	var toast = function (t) { var el = document.querySelector('.toast'); el.textContent = t; el.hidden = false; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 1800); };
	var text = K.name + ' · ' + K.org;
	var nets = { viber: 'viber://forward?text=' + enc(text + ' ' + K.url), whatsapp: 'https://wa.me/?text=' + enc(text + ' ' + K.url),
		messenger: mobile ? 'fb-messenger://share/?link=' + enc(K.url) : 'https://www.facebook.com/sharer/sharer.php?u=' + enc(K.url),
		facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + enc(K.url), linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + enc(K.url),
		email: 'mailto:?subject=' + enc(text) + '&body=' + enc(K.url) };
	[].forEach.call(document.querySelectorAll('[data-net]'), function (a) { a.href = nets[a.getAttribute('data-net')]; if (/^(viber|mailto|fb-)/.test(a.href)) a.removeAttribute('target'); });
	var q = function (s) { return document.querySelector(s); };
	q('[data-share]').addEventListener('click', function () {
		if (navigator.share && mobile) navigator.share({ title: text, url: K.url }).catch(function (e) { if (e && e.name !== 'AbortError') open('s-share'); });
		else open('s-share');
	});
	q('[data-qr]').addEventListener('click', function () { open('s-qr'); });
	q('[data-copy]').addEventListener('click', function () {
		(navigator.clipboard ? navigator.clipboard.writeText(K.url) : Promise.reject()).then(function () { toast(K.copied); }, function () { prompt('', K.url); });
	});
	q('[data-save]').addEventListener('click', function () {
		var n = K.name.split(' '), v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + (n[1] || '') + ';' + n[0] + ';;;', 'FN:' + K.name, 'ORG:' + K.org, 'TITLE:' + K.role,
			'EMAIL;TYPE=INTERNET:' + K.email, K.phone ? 'TEL;TYPE=CELL:' + K.phone.replace(/\s/g, '') : '', 'URL:' + K.site, 'URL:' + K.li, 'END:VCARD'].filter(Boolean).join('\r\n');
		var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard;charset=utf-8' })); a.download = 'Kodeva.vcf';
		document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
	});
	var exit = q('[data-exit]');
	if (exit) exit.addEventListener('click', function (e) { var r = document.referrer; if (r && r.indexOf(location.origin) === 0 && r.indexOf('/vizitka') < 0 && history.length > 1) { e.preventDefault(); history.back(); } });
})();
