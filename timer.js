(function () {
  var params = new URLSearchParams(location.search);
  var task = params.get('k');
  if (!task) return;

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
