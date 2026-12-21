(function () {
  var S = window.SITE || {};
  var $ = function (id) { return document.getElementById(id); };
  var svg = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };

  /* config */
  document.querySelectorAll('[data-cur]').forEach(function (e) { e.textContent = S.currency || ''; });
  $('f-ver').textContent = 'v' + (S.version || '1.0.0');
  $('f-size').textContent = S.size || '';
  $('f-hash').textContent = S.sha256 || '';
  var dl = S.downloadUrl;
  document.querySelectorAll('[data-dl]').forEach(function (a) { if (dl) { a.href = dl; } });
  if (S.donateUrl) { ['donate', 'nav-donate', 'foot-donate'].forEach(function (id) { $(id).hidden = false; }); $('donate-btn').href = S.donateUrl; $('reg-donate').href = S.donateUrl; $('reg-donate').hidden = false; }
  if (!dl) { $('dl-status').textContent = 'The download link will appear here once the file is uploaded.'; }
  if (S.proPrice) {
    $('pro-price').innerHTML = (S.currency || '') + ' ' + S.proPrice + '<small>' + (S.proPriceNote || '') + '</small>';
    if (S.payUrl) { $('buy').textContent = 'Buy Pro'; $('buy').href = S.payUrl; }
  } else {
    $('pro-price').innerHTML = 'Request a quote<small>one key per organisation</small>';
  }
  var mail = 'mailto:' + (S.supportEmail || '') + '?subject=' + encodeURIComponent('HSE Manager Pro key');
  if (!S.proPrice || !S.payUrl) { $('buy').href = mail; if (!S.proPrice) { $('buy').textContent = 'Request a Pro key'; } }
  $('mail').href = 'mailto:' + (S.supportEmail || ''); $('mail').textContent = 'Email ' + (S.supportEmail || 'us');
  if (S.whatsapp) { $('wa').hidden = false; $('wa').href = S.whatsapp; }

  /* download form: saves details to your Google Sheet, then starts the download */
  var dlg = $('reg'), form = $('reg-form'), err = $('reg-err');
  function startDownload() { var a = document.createElement('a'); a.href = dl; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); }
  if (dl && S.formUrl && dlg && dlg.showModal) {
    document.querySelectorAll('[data-dl]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); form.hidden = false; $('reg-done').hidden = true; err.textContent = ''; dlg.showModal(); });
    });
    $('reg-x').addEventListener('click', function () { dlg.close(); });
    $('reg-close').addEventListener('click', function () { dlg.close(); });
    $('reg-retry').addEventListener('click', function (e) { e.preventDefault(); startDownload(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      if (f.website.value) { return; }
      if (!f.name.value.trim() || !f.org.value.trim() || !f.country.value.trim()) { err.textContent = 'Please fill in your name, organisation and country.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) { err.textContent = 'Please enter a valid email address.'; return; }
      if (!f.consent.checked) { err.textContent = 'Please tick the box to agree.'; return; }
      err.textContent = ''; $('reg-go').disabled = true; $('reg-go').textContent = 'Sending...';
      var body = new URLSearchParams({ name: f.name.value.trim(), email: f.email.value.trim(), org: f.org.value.trim(), country: f.country.value.trim(), role: f.role.value, version: S.version || '', consent: 'yes' });
      fetch(S.formUrl, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        form.hidden = true; $('reg-done').hidden = false; $('reg-go').disabled = false; $('reg-go').textContent = 'Start download';
        startDownload();
      }).catch(function () {
        err.textContent = 'Could not send your details. Check your internet connection and try again.';
        $('reg-go').disabled = false; $('reg-go').textContent = 'Start download';
      });
    });
  }

  /* Pro key request: a form that saves to the same Google Sheet (a mail link does nothing on a PC with no mail app) */
  var qd = $('quote'), qf = $('q-form'), qerr = $('q-err');
  function openQuote(e) {
    if (e) { e.preventDefault(); }
    if (!qd || !qd.showModal) { window.location.href = mail; return; }
    qf.hidden = !S.formUrl; $('q-done').hidden = true; $('q-direct').hidden = !!S.formUrl; qerr.textContent = '';
    if (!S.formUrl) {
      $('q-mail').textContent = S.supportEmail || '';
      if (S.whatsapp) { $('q-wa').hidden = false; $('q-wa').href = S.whatsapp; }
    }
    qd.showModal();
  }
  var payDirect = S.proPrice && S.payUrl;
  if (!payDirect) { $('buy').addEventListener('click', openQuote); }
  if (qd) {
    [$('q-x'), $('q-close'), $('q-close2')].forEach(function (b) { if (b) { b.addEventListener('click', function () { qd.close(); }); } });
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = qf.elements;
      if (f.website.value) { return; }
      if (!f.name.value.trim() || !f.org.value.trim() || !f.country.value.trim()) { qerr.textContent = 'Please fill in your name, organisation and country.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) { qerr.textContent = 'Please enter a valid email address.'; return; }
      if (!f.consent.checked) { qerr.textContent = 'Please tick the box to agree.'; return; }
      qerr.textContent = ''; $('q-go').disabled = true; $('q-go').textContent = 'Sending...';
      var note = 'Pro key request. Users: ' + (f.users.value || 'not said') + (f.msg.value.trim() ? '. Note: ' + f.msg.value.trim() : '');
      var body = new URLSearchParams({ type: 'quote', name: f.name.value.trim(), email: f.email.value.trim(), org: f.org.value.trim(), country: f.country.value.trim(), role: note, users: f.users.value, message: f.msg.value.trim(), version: S.version || '', consent: 'yes' });
      fetch(S.formUrl, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        qf.hidden = true; $('q-done').hidden = false; $('q-go').disabled = false; $('q-go').textContent = 'Send request';
      }).catch(function () {
        qerr.textContent = 'Could not send your request. Check your internet connection, or email ' + (S.supportEmail || 'us') + '.';
        $('q-go').disabled = false; $('q-go').textContent = 'Send request';
      });
    });
  }

  /* menu */
  var menu = $('menu'), nav = $('nav');
  menu.addEventListener('click', function () { var o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });

  /* pro tabs */
  var mods = [
    { k: 'hira', icon: 'shield', t: 'HIRA', s: 'Hazards, risk before and after controls', img: 'img/hira.jpg', alt: 'HIRA page with a risk heat map and summary tiles', cap: '<b>HIRA with a live heat map.</b> Rate each hazard, record the controls and see every open risk on your matrix, before and after controls.' },
    { k: 'matrix', icon: 'grid', t: 'Risk matrix editor', s: 'Your levels, your limits', img: 'img/matrix.jpg', alt: 'Risk matrix editor with likelihood and severity levels', cap: '<b>Customise the matrix.</b> Rename levels, add or remove them and set the score limits and wording for each risk level.' },
    { k: 'jsa', icon: 'clip', t: 'Job Safety Analysis', s: 'Steps, hazards, controls, approval', img: 'img/jsa.jpg', alt: 'JSA form with a button to create a permit from the JSA', cap: '<b>JSA linked to permits.</b> Approve a JSA, then create a Permit to Work from it in one click. The JSA shows which permits use it.' },
    { k: 'ptw', icon: 'permit', t: 'Permit to Work', s: 'Seven steps with built-in checks', img: 'img/ptw.jpg', alt: 'Permit to Work form with the lifecycle progress strip', cap: '<b>Permit to Work.</b> A progress strip, gas test results and the checks that must pass before a permit is issued or closed.' },
    { k: 'kpi', icon: 'chart', t: 'KPI Dashboard', s: 'LTIFR, TRIR, incidents, risk', img: 'img/kpi.jpg', alt: 'KPI dashboard in dark mode with LTIFR and TRIR', cap: '<b>KPI Dashboard.</b> LTIFR and TRIR calculated from your incidents and hours worked, with a list of everything that needs attention.' }
  ];
  var tabs = $('tabs');
  mods.forEach(function (m, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.innerHTML = svg(m.icon) + '<div>' + m.t + '<span>' + m.s + '</span></div>';
    b.addEventListener('click', function () { show(i); });
    tabs.appendChild(b);
  });
  function show(i) {
    var m = mods[i];
    $('pv-img').src = m.img; $('pv-img').alt = m.alt; $('pv-cap').innerHTML = m.cap;
    Array.prototype.forEach.call(tabs.children, function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
  }
  show(0);
  tabs.addEventListener('keydown', function (e) {
    var cur = Array.prototype.findIndex.call(tabs.children, function (t) { return t.getAttribute('aria-selected') === 'true'; });
    var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); var n = (cur + d + mods.length) % mods.length; show(n); tabs.children[n].focus(); }
  });

  /* matrix demo */
  var presets = {
    3: { bands: [['Low', 2], ['Medium', 4], ['High', 6], ['Extreme', 9]] },
    4: { bands: [['Low', 3], ['Medium', 6], ['High', 9], ['Extreme', 16]] },
    5: { bands: [['Low', 4], ['Medium', 9], ['High', 16], ['Extreme', 25]] }
  };
  function drawMx(n) {
    var p = presets[n], g = $('mx');
    g.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
    var h = '';
    for (var l = n; l >= 1; l--) {
      for (var s = 1; s <= n; s++) {
        var sc = l * s, b = 0;
        while (b < 3 && sc > p.bands[b][1]) { b++; }
        h += '<div class="b' + b + '" title="Likelihood ' + l + ' x severity ' + s + '">' + sc + '</div>';
      }
    }
    g.innerHTML = h;
    var lg = '', prev = 0;
    p.bands.forEach(function (b, i) { lg += '<span><i class="b' + i + '"></i>' + b[0] + ' ' + (prev + 1) + ' to ' + b[1] + '</span>'; prev = b[1]; });
    $('mx-legend').innerHTML = lg;
    document.querySelectorAll('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.n == n ? 'true' : 'false'); });
  }
  document.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { drawMx(Number(b.dataset.n)); }); });
  drawMx(5);

  /* comparison */
  var rows = [
    ['g', 'Inspections and follow-up'],
    ['Inspections: ladders, harnesses, extinguishers, hydrants', 1, 1],
    ['Build your own inspections from blank or a template', 1, 1],
    ['Record inspections with no signal and upload later', 1, 1],
    ['Action Tracker with owners and due dates', 1, 1],
    ['Close-out record on every action: what was done, who checked, did it work', 1, 1],
    ['Drills, inductions and training records', 1, 1],
    ['PDF and Word reports', 1, 1],
    ['Light and dark themes, accent colours', 1, 1],
    ['Guided welcome tour, page guides and a Getting started checklist', 1, 1],
    ['Rename or hide menu items to match your company', 1, 1],
    ['g', 'Risk and permits'],
    ['HIRA with heat map and custom risk matrix', 0, 1],
    ['Job Safety Analysis (JSA)', 0, 1],
    ['Permit to Work with seven-step checks, linked to JSA', 0, 1],
    ['Incident and near-miss register, also offline', 0, 1],
    ['Incidents close only after root cause and corrective actions are done', 0, 1],
    ['Hide, rename or add your own fields on every register', 0, 1],
    ['Your own choices in every drop-down, such as incident types and departments', 0, 1],
    ['Set how early reminders warn you', 0, 1],
    ['Reminders for expired permits, overdue reviews and out-of-date safety data sheets', 0, 1],
    ['KPI dashboard: LTIFR and TRIR', 0, 1],
    ['g', 'Compliance registers'],
    ['Environmental aspects', 0, 1],
    ['Legal and compliance register', 0, 1],
    ['PPE register', 0, 1],
    ['Chemicals and SDS register', 0, 1],
    ['g', 'Team and access'],
    ['QR labels for equipment', 0, 1],
    ['Users and roles (administrator, inspector, viewer)', 0, 1],
    ['Excel export', 0, 1],
    ['Google Drive backup', 0, 1],
    ['Permanent remote link for phones', 0, 1]
  ];
  var out = '';
  rows.forEach(function (r) {
    if (r[0] === 'g') { out += '<tr class="grp"><td colspan="3">' + r[1] + '</td></tr>'; return; }
    var cell = function (v) { return '<td class="' + (v ? 'yes' : 'no') + '">' + svg(v ? 'check' : 'x') + '<span class="sr" style="position:absolute;left:-9999px">' + (v ? 'Included' : 'Not included') + '</span></td>'; };
    out += '<tr><td>' + r[0] + '</td>' + cell(r[1]) + cell(r[2]) + '</tr>';
  });
  $('cmp').innerHTML = out;
})();
