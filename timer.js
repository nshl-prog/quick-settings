(function () {
  var params = new URLSearchParams(location.search);
  var task = params.get('k');
  if (!task) return;

  // Records first-event times for k1, k2 and k3 in this browser only, for the code on ?k=9
  var KEY = 'qs1';
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Date.now() - d.s < 3 * 3600 * 1000) return d;
    } catch (_) {}
    return { s: Date.now() };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} }
  if (task === '0') { try { localStorage.removeItem(KEY); } catch (_) {} return; }
  if (task === '9') { showCode(); return; }
  var known = task === '1' || task === '2' || task === '3';
  if (known) {
    var start = load();
    if (start[task]) start[task].n++;
    else start[task] = { t: Date.now(), f: {}, x: 0, n: 0 };
    save(start);
  }
  function record(code) {
    if (!known) return;
    var d = load(), r = d[task], goal = task === '1' ? 'i' : 'v';
    if (!r) return;
    var done = r.f[goal] !== undefined;
    if (code === 'x') { if (!done) r.x++; }
    else if ((code === 'a' || code === 'h') && done) { return; }
    else if (r.f[code] === undefined) r.f[code] = Math.floor((Date.now() - r.t) / 1000);
    save(d);
  }
  function makeCode() {
    var d = load(), bits = '';
    function put(v, n) { var s = v.toString(2); while (s.length < n) s = '0' + s; bits += s; }
    function has(r, c) { return r && r.f[c] !== undefined ? 1 : 0; }
    function time(r, c) { return has(r, c) ? Math.min(r.f[c] + 1, 511) : 0; }
    var a = d['1'], b = d['2'], c = d['3'], i;
    put(1, 2);
    put(a && a.n ? 1 : 0, 1); put(b && b.n ? 1 : 0, 1); put(c && c.n ? 1 : 0, 1);
    put(a ? 1 : 0, 1); put(time(a, 'i'), 9); put(time(a, 'r2'), 9); put(time(a, 'r5'), 9);
    put(has(a, 'h'), 1); put(has(a, 'o'), 1);
    for (i = 1; i <= 5; i++) put(has(a, 'r' + i), 1);
    put(a ? Math.min(a.x, 3) : 0, 2); put(has(a, 'v'), 1);
    put(c ? 1 : 0, 1); put(has(c, 'o'), 1); put(has(c, 'w'), 1); put(has(c, 'a'), 1); put(has(c, 'i'), 1); put(time(c, 'v'), 9);
    put(b ? 1 : 0, 1); put(has(b, 'o'), 1); put(has(b, 'w'), 1); put(has(b, 'a'), 1); put(has(b, 'i'), 1);
    put(time(b, 'v'), 9); put(time(b, 'e1'), 9); put(b ? Math.min(b.x, 3) : 0, 2);
    var sum = 1;
    for (i = 0; i < bits.length; i++) sum = (sum * 31 + Number(bits[i]) + i) % 251;
    put(sum, 8);
    var abc = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', out = '';
    for (i = 0; i < 90; i += 5) {
      if (i === 30 || i === 60) out += '-';
      out += abc[parseInt(bits.substr(i, 5), 2)];
    }
    return out;
  }
  function showCode() {
    var code = makeCode();
    var page = document.createElement('div');
    page.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;color:#222;font:18px/1.5 Segoe UI,Arial,sans-serif';
    page.innerHTML = '<div style="position:absolute;top:60px;right:40px;width:400px;box-sizing:border-box;padding:28px;border:1px solid #b5b5b5;border-radius:10px;background:#f7f7f7">' +
      '<div>Your task code:</div><div id="qs-code" style="margin:8px 0 18px;font:600 24px/1.4 Consolas,Menlo,monospace;white-space:nowrap;user-select:all"></div>' +
      '<button id="qs-copy" type="button" style="padding:10px 22px;border:0;border-radius:6px;background:#1f4fd8;color:#fff;font:600 17px Segoe UI,Arial,sans-serif;cursor:pointer">Copy task code</button>' +
      '<span id="qs-ok" role="status" style="margin-left:14px"></span></div>';
    document.body.appendChild(page);
    document.getElementById('qs-code').textContent = code;
    var ok = document.getElementById('qs-ok');
    function select() {
      var range = document.createRange(), s = getSelection();
      range.selectNodeContents(document.getElementById('qs-code'));
      s.removeAllRanges(); s.addRange(range);
      ok.textContent = document.execCommand('copy') ? 'Copied' : 'Press Ctrl+C to copy';
    }
    document.getElementById('qs-copy').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { ok.textContent = 'Copied'; }, select);
      } else select();
    });
  }
  var t0 = performance.now();
  var log = [];
  window.__log = log;

  function stamp() {
    var s = (performance.now() - t0) / 1000;
    var m = Math.floor(s / 60);
    var rest = (s - m * 60).toFixed(1);
    return m + ':' + (rest < 10 ? '0' : '') + rest;
  }

  var box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = [
    'position:fixed', 'top:6px', 'right:8px', 'z-index:2147483647',
    'pointer-events:none', 'user-select:none',
    'font:11px/1.35 Consolas,Menlo,monospace', 'color:rgba(255,255,255,.55)',
    'text-shadow:0 0 2px rgba(0,0,0,.8)', 'text-align:right', 'white-space:pre'
  ].join(';');

  function render() {
    var shown = log.slice(-8).map(function (e) { return e.code + ' ' + e.t; });
    box.textContent = 'k' + task + '\n' + shown.join('\n');
  }

  function add(code) {
    var e = { code: code, t: stamp() };
    log.push(e);
    record(code);
    try { console.log('[log]', e.code, e.t); } catch (_) {}
    render();
  }

  function attach() {
    if (!document.body) { return setTimeout(attach, 50); }
    document.body.appendChild(box);
    render();
  }
  attach();

  var SEL = {
    main: '[role="dialog"][aria-label$="uick controls"]',
    info: 'button[aria-label="About these settings"]',
    infoPanel: 'section[aria-label="About these settings"]',
    next: 'button[aria-label="Show more battery settings"]',
    prev: 'button[aria-label="Show previous battery settings"]',
    edge: 'button[aria-label^="Edge dimmer:"]',
    dots: '[class*="_dot_"]'
  };
  var ROWS = ['Charge Limit', 'Adaptive Charging', 'Edge Dimming', 'Sound Mode', 'Mic Noise Cancelling'];

  // First hover over the panel (o), the right arrow (w) and the (i) (h)
  var hovered = {};
  function firstHover(ev, code, sel) {
    if (!hovered[code] && ev.target.closest && ev.target.closest(sel)) { hovered[code] = true; add(code); }
  }
  document.addEventListener('pointerover', function (ev) {
    firstHover(ev, 'o', SEL.main);
    firstHover(ev, 'w', SEL.next);
    firstHover(ev, 'h', SEL.info);
  }, true);

  // Clicks: arrows, info rows, missed clicks
  function near(el, x, y, pad) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return false;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t.closest) return;
    if (t.closest(SEL.next)) return add('a');
    if (t.closest(SEL.prev)) return add('p');
    var panel = t.closest(SEL.infoPanel);
    if (panel) {
      var header = t.closest('button');
      if (header) {
        var text = header.textContent || '';
        for (var i = 0; i < ROWS.length; i++) {
          if (text.indexOf(ROWS[i]) !== -1) return add('r' + (i + 1));
        }
      }
      return;
    }
    if (t.closest('button,[role="button"],input')) return;
    var x = ev.clientX, y = ev.clientY;
    var targets = [document.querySelector(SEL.info), document.querySelector(SEL.next)];
    var dots = document.querySelectorAll(SEL.dots);
    for (var d = 0; d < dots.length; d++) targets.push(dots[d]);
    for (var k = 0; k < targets.length; k++) {
      if (near(targets[k], x, y, 12)) return add('x');
    }
  }, true);

  // State polling: info panel open, Edge dimmer mode, third tile in view
  var infoOpen = false, edgeMode = null, edgeSeen = false;
  function tileVisible(btn) {
    var tile = btn.closest('[class*="_slot_"]') || btn;
    var sec = btn.closest('section');
    if (!sec) return false;
    var r = tile.getBoundingClientRect(), s = sec.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    return r.width > 0 && cx > s.left && cx < s.right;
  }
  setInterval(function () {
    var open = !!document.querySelector(SEL.infoPanel);
    if (open !== infoOpen) { infoOpen = open; add(open ? 'i' : 'i-'); }

    var edge = document.querySelector(SEL.edge);
    if (edge) {
      var m = /Edge dimmer:\s*(\w+)/.exec(edge.getAttribute('aria-label') || '');
      var mode = m ? m[1] : null;
      if (edgeMode === null) edgeMode = mode;
      else if (mode !== edgeMode) {
        edgeMode = mode;
        add(mode === 'Off' ? 'e0' : mode === 'On' ? 'e1' : 'e2');
      }
      var vis = tileVisible(edge);
      if (vis && !edgeSeen) { edgeSeen = true; add('v'); }
      if (!vis) edgeSeen = false;
    }
  }, 150);
})();
