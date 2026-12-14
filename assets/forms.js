/* Plus early-access list and partner interest form. Sends to the O2 Rhythm app's /api/interest.
   Nothing here creates an account or a subscription. */
(function () {
  var appOrigin = document.documentElement.getAttribute('data-api') || 'https://app.o2rhythm.com';
  var src = '';
  try { src = (new URLSearchParams(location.search).get('src') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32); } catch (e) {}

  document.querySelectorAll('form[data-interest]').forEach(function (form) {
    var msg = form.querySelector('.v2Msg');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var kind = form.getAttribute('data-interest');
      var data = new FormData(form);
      var body = { kind: kind, email: data.get('email'), website: data.get('website'), src: src || (location.pathname.replace(/\//g, '') || 'home') };
      if (kind === 'waitlist') {
        body.adult = data.get('adult') === 'yes';
        body.features = data.getAll('features');
        body.plan = data.get('plan') || 'undecided';
        if (!body.adult) { msg.className = 'v2Msg err'; msg.textContent = 'Plus accounts will be for people 18 and older.'; return; }
      } else {
        body.name = data.get('name'); body.org = data.get('org'); body.orgType = data.get('orgType');
        body.size = data.get('size'); body.note = data.get('note');
      }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true;
      msg.className = 'v2Msg';
      msg.textContent = 'Sending...';
      try {
        var res = await fetch(appOrigin + '/api/interest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        var out = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
        var done = document.getElementById(form.getAttribute('data-done'));
        form.hidden = true;
        if (done) { done.hidden = false; done.focus(); }
      } catch (err) {
        msg.className = 'v2Msg err';
        msg.textContent = err.message;
        btn.disabled = false;
      }
    });
  });
})();
