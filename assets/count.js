/* Anonymous counting for o2rhythm.com: one count per page visit, one when someone taps into the app,
   and one when someone taps through to Plus. No cookies, nothing stored, nothing about who you are.
   A campaign code (?src=ig) is counted with the visit, cleaned to letters, numbers and hyphens. */
(function () {
  var host = location.hostname;
  var live = host === 'o2rhythm.com' || host === 'www.o2rhythm.com';
  var preview = /\.vercel\.app$/.test(host);
  if (!live && !preview) return;
  // The preview copy of the site is built to talk to the preview app instead
  var appOrigin = document.documentElement.getAttribute('data-api') || 'https://app.o2rhythm.com';
  var api = appOrigin + '/api/track';
  var path = location.pathname.replace(/index\.html$/, '');
  if (path.charAt(path.length - 1) !== '/') path += '/';
  var src = '';
  try {
    src = (new URLSearchParams(location.search).get('src') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
  } catch (e) {}

  // No link code? Name the site they clicked over from (facebook, google...). Only the site name is kept,
  // never the page, the post or the person.
  function fromSite() {
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    var has = function (re) { return re.test(ref); };
    if (!ref) {
      try { if (new URLSearchParams(location.search).has('fbclid')) return 'fb-or-instagram'; } catch (e) {}
      return '';
    }
    if (has(/(^|\.)o2rhythm\.com$/)) return 'site';
    if (has(/(^|\.)(facebook\.com|fb\.com|fb\.me)$/)) return 'facebook';
    if (has(/(^|\.)instagram\.com$/)) return 'instagram';
    if (has(/(^|\.)threads\.(net|com)$/)) return 'threads';
    if (has(/(^|\.)google\.[a-z.]+$/)) return 'google';
    if (has(/(^|\.)bing\.com$/)) return 'bing';
    if (has(/(^|\.)duckduckgo\.com$/)) return 'duckduckgo';
    if (has(/(^|\.)yahoo\.com$/)) return 'yahoo';
    if (has(/(^|\.)reddit\.com$/)) return 'reddit';
    if (has(/(^|\.)(linkedin\.com|lnkd\.in)$/)) return 'linkedin';
    if (has(/(^|\.)(t\.co|x\.com|twitter\.com)$/)) return 'x';
    if (has(/(^|\.)tiktok\.com$/)) return 'tiktok';
    if (has(/(^|\.)(youtube\.com|youtu\.be)$/)) return 'youtube';
    if (has(/(^|\.)pinterest\.[a-z.]+$/)) return 'pinterest';
    if (has(/(^|\.)producthunt\.com$/)) return 'producthunt';
    if (has(/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com)$/)) return 'ai-assistant';
    return 'other-site';
  }
  if (!src) src = fromSite();

  function send(body) {
    var json = JSON.stringify(body);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(api, json)) return;
      fetch(api, { method: 'POST', body: json, keepalive: true, mode: 'no-cors' });
    } catch (e) {}
  }

  // Count the visit only once the page is on someone's screen. Link previews, background tabs and
  // prerendered pages load it without anyone seeing it; automated browsers are skipped too.
  function countVisit() {
    // New or returning: this browser only remembers that it has visited before. Nothing identifies it.
    var ret = 'new';
    try { ret = localStorage.getItem('o2r_site_seen') ? 'returning' : 'new'; localStorage.setItem('o2r_site_seen', '1'); } catch (e) {}
    send({ type: 'page', path: path, src: src, ret: ret });
  }
  if (navigator.webdriver) return;
  function seen() { return document.visibilityState === 'visible' && !document.prerendering; }
  if (seen()) countVisit();
  else {
    var check = function () {
      if (!seen()) return;
      document.removeEventListener('visibilitychange', check);
      document.removeEventListener('prerenderingchange', check);
      countVisit();
    };
    document.addEventListener('visibilitychange', check);
    document.addEventListener('prerenderingchange', check);
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    if (link.href.indexOf(appOrigin) === 0) send({ type: 'toapp', path: path });
    if (link.hasAttribute('data-plus-link')) send({ type: 'ev', name: 'plus', p: { where: path === '/' ? 'site-home' : 'site-nav' } });
  });
})();
