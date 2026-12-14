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

  function send(body) {
    var json = JSON.stringify(body);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(api, json)) return;
      fetch(api, { method: 'POST', body: json, keepalive: true, mode: 'no-cors' });
    } catch (e) {}
  }

  // New or returning: this browser only remembers that it has visited before. Nothing identifies it.
  var ret = 'new';
  try { ret = localStorage.getItem('o2r_site_seen') ? 'returning' : 'new'; localStorage.setItem('o2r_site_seen', '1'); } catch (e) {}
  send({ type: 'page', path: path, src: src, ret: ret });
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    if (link.href.indexOf(appOrigin) === 0) send({ type: 'toapp', path: path });
    if (link.hasAttribute('data-plus-link')) send({ type: 'ev', name: 'plus', p: { where: path === '/' ? 'site-home' : 'site-nav' } });
  });
})();
