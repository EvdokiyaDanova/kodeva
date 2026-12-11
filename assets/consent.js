/* Kodeva: cookie banner + Google Analytics. Analytics loads only after "Приемам" / "Accept".
   The id (G-... for Analytics or GTM-... for a Google tag container) comes from data-ga on this script tag (content/analytics.json via the builders); empty id = nothing happens.
   The choice is kept in localStorage "kConsent" (yes/no). The footer gets a "Бисквитки" link to change it. */
(function () {
	var me = document.currentScript, id = me && me.getAttribute('data-ga');
	if (!id) return;
	var en = document.documentElement.lang === 'en', KEY = 'kConsent';
	var T = en ? { t: 'Cookies', p: 'I use Google Analytics cookies to see how many people visit the site and where they come from. No ads and nothing personal.', y: 'Accept', n: 'Decline', l: 'Cookies' }
		: { t: 'Бисквитки', p: 'Използвам бисквитки на Google Analytics, за да виждам колко хора посещават сайта и откъде идват. Без реклами и без лични данни.', y: 'Приемам', n: 'Отказвам', l: 'Бисквитки' };
	var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
	var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
	var loaded = false;
	var load = function () {
		if (loaded) return; loaded = true;
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () { dataLayer.push(arguments); };
		gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
		gtag('js', new Date());
		var s = document.createElement('script'); s.async = true;
		if (/^GTM-/.test(id)) { dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id); } /* Google tag / Tag Manager container */
		else { gtag('config', id); s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id); } /* Analytics measurement id G-... */
		document.head.appendChild(s);
	};
	var off = function () { /* remove Analytics cookies after "Decline" */
		document.cookie.split(';').forEach(function (c) { var n = c.split('=')[0].trim(); if (/^_ga/.test(n)) ['', '.' + location.hostname].forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); }); });
		window['ga-disable-' + id] = true;
	};
	var css = document.createElement('style');
	css.textContent = '.kc-ban{position:fixed;z-index:80;right:18px;bottom:18px;max-width:420px;background:#25231d;color:#f2ece2;border:1px solid rgba(210,180,140,.45);border-radius:20px;padding:18px 20px;box-shadow:0 18px 50px rgba(0,0,0,.35);font:15px/1.5 Manrope,sans-serif;transform:translateY(20px);opacity:0;transition:transform .35s,opacity .35s}'
		+ '.kc-ban.on{transform:none;opacity:1}.kc-ban b{display:block;font:500 13px Jura,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#d2b48c;margin-bottom:6px}.kc-ban p{margin:0 0 14px}'
		+ '.kc-ban .r{display:flex;gap:10px;flex-wrap:wrap}.kc-ban button{min-height:44px;padding:0 20px;border-radius:999px;font:600 15px Manrope,sans-serif;cursor:pointer;border:1px solid #d2b48c}'
		+ '.kc-ban .y{background:#d2b48c;color:#2f2c25}.kc-ban .n{background:transparent;color:#f2ece2}.kc-ban button:focus-visible{outline:2px solid #f3d6a6;outline-offset:3px}'
		+ '@media(max-width:600px){.kc-ban{left:10px;right:10px;bottom:10px;max-width:none}.kc-ban .r button{flex:1}}@media(prefers-reduced-motion:reduce){.kc-ban{transition:none}}'
		+ 'body:has(.kc-ban.on) .a11y-b{opacity:0;pointer-events:none}';
	document.head.appendChild(css);
	var ask = function () {
		if (document.querySelector('.kc-ban')) return;
		var d = document.createElement('div'); d.className = 'kc-ban'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', T.t);
		d.innerHTML = '<b>' + T.t + '</b><p>' + T.p + '</p><div class="r"><button type="button" class="y">' + T.y + '</button><button type="button" class="n">' + T.n + '</button></div>';
		document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
		var close = function () { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 350); };
		d.querySelector('.y').onclick = function () { set('yes'); load(); close(); };
		d.querySelector('.n').onclick = function () { set('no'); off(); close(); };
	};
	var start = function () {
		var c = get();
		if (c === 'yes') load(); else if (c !== 'no') setTimeout(ask, 1200);
		var f = document.querySelector('.foot .in');
		if (f) { var a = document.createElement('a'); a.href = '#'; a.textContent = T.l; a.onclick = function (e) { e.preventDefault(); ask(); }; f.appendChild(a); }
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
