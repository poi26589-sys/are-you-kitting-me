/* Small, dependency-free effects layer for Are You KITTING Me? */
(function (root) {
  'use strict';
  var doc = root && root.document;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var colors = ['#ed764a', '#f9c94e', '#9fbea0', '#eea6a0', '#252722'];

  function emptyApi() {
    var api = { confetti: function () {}, spill: function () {}, clearBeans: function () {}, spit: function () {}, cat: function () {}, reset: function () {}, destroy: function () {} };
    Object.defineProperty(api, 'hasBeans', { get: function () { return false; } });
    return api;
  }

  function create(options) {
    options = options || {};
    if (!doc || !doc.body) return emptyApi();

    var input = options.input && options.input.nodeType ? options.input : null;
    var form = options.form && options.form.nodeType ? options.form : null;
    var catHost = options.catHost && options.catHost.nodeType ? options.catHost : null;
    var onCue = options.onCue;
    var onBubble = options.onBubble;
    var onInteract = options.onInteract;
    var confettiLayer = null, spillLayer = null, spitLayer = null;
    var confettiTimer = 0, spitTimer = 0, shakeTimer = 0, catTimer = 0;
    var beans = [], clearButton = null, catNodes = [], catHandlers = [];
    var dead = false, reduced = false;
    try { reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) {}

    function make(tag, className, parent) {
      var node = doc.createElement(tag);
      if (className) node.className = className;
      if (parent) parent.appendChild(node);
      return node;
    }
    function remove(node) {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    }
    function cue(name) { if (typeof onCue === 'function') { try { onCue(name); } catch (_) {} } }
    function bubble(text) { if (typeof onBubble === 'function') { try { onBubble(text); } catch (_) {} } }
    function interact(name) { if (typeof onInteract === 'function') { try { onInteract(name); } catch (_) {} } }
    function clearTimer(timer) { if (timer) root.clearTimeout(timer); }
    function bounds() {
      if (!input || typeof input.getBoundingClientRect !== 'function') return null;
      try { return input.getBoundingClientRect(); } catch (_) { return null; }
    }
    function viewport() {
      return { w: root.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 900, h: root.innerHeight || (doc.documentElement && doc.documentElement.clientHeight) || 700 };
    }
    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
    function layer(className, zIndex) {
      var node = make('div', className, doc.body);
      node.setAttribute('aria-hidden', 'true');
      node.style.zIndex = zIndex;
      return node;
    }

    function removeConfetti() {
      clearTimer(confettiTimer); confettiTimer = 0;
      remove(confettiLayer); confettiLayer = null;
    }
    function confetti() {
      if (dead) return;
      removeConfetti();
      confettiLayer = layer('kfx-confetti-layer', 70);
      if (reduced) confettiLayer.classList.add('kfx-reduced');
      var count = reduced ? 16 : 72;
      for (var i = 0; i < count; i += 1) {
        var piece = make('i', 'kfx-confetti-piece', confettiLayer);
        piece.style.left = reduced ? (Math.random() * 100) + '%' : '50%';
        if (!reduced) piece.style.top = '42%';
        var view = viewport(), dx = (Math.random() - 0.5) * view.w * 1.5;
        piece.style.setProperty('--kfx-peak-x', (dx * .55) + 'px');
        piece.style.setProperty('--kfx-peak-y', (-view.h * (.15 + Math.random() * .45)) + 'px');
        piece.style.setProperty('--kfx-end-x', dx + 'px');
        piece.style.setProperty('--kfx-drift', ((Math.random() - 0.5) * 260) + 'px');
        piece.style.setProperty('--kfx-spin', ((Math.random() - 0.5) * 900) + 'deg');
        piece.style.setProperty('--kfx-delay', (Math.random() * 180) + 'ms');
        piece.style.backgroundColor = colors[i % colors.length];
        if (reduced) {
          piece.style.top = (18 + Math.random() * 57) + '%';
          piece.style.transform = 'rotate(' + ((Math.random() - 0.5) * 70) + 'deg)';
        }
      }
      cue('pop');
      confettiTimer = root.setTimeout(removeConfetti, 2400);
    }

    // Rubber-hose kidney bean drawn to match the hand-drawn level-03 picture: thick ink outline,
    // tomato-red body, halftone dots, a cream highlight, pie-cut eyes and a grin (no flat pastel blobs).
    function beanSvg(index) {
      var svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('class', 'kfx-bean-art');
      function add(tag, attrs) { var el = doc.createElementNS(SVG_NS, tag); for (var k in attrs) el.setAttribute(k, attrs[k]); svg.appendChild(el); return el; }
      var id = 'kfx-dots-' + index, shape = 'M33 4C19 2 8 13 9 27c1 7 6 10 5 17-1 10 8 17 20 16 14-1 23-10 21-22-1-7-6-10-5-16 1-11-6-17-17-18Z';
      var defs = add('defs', {}), pattern = doc.createElementNS(SVG_NS, 'pattern');
      pattern.setAttribute('id', id); pattern.setAttribute('width', '4'); pattern.setAttribute('height', '4'); pattern.setAttribute('patternUnits', 'userSpaceOnUse');
      var dot = doc.createElementNS(SVG_NS, 'circle'); dot.setAttribute('cx', '1'); dot.setAttribute('cy', '1'); dot.setAttribute('r', '.75'); dot.setAttribute('fill', '#8f2416');
      pattern.appendChild(dot); defs.appendChild(pattern);
      add('path', { d: shape, fill: index % 3 === 1 ? '#e5533a' : '#e04a32' });
      add('path', { d: 'M47 22c4 9 2 22-6 29-7 5-17 6-24 3 9 0 21-4 26-14 3-6 4-12 4-18Z', fill: 'url(#' + id + ')', opacity: '.55' });
      add('path', { d: 'M18 13c4-5 10-6 14-5-6 2-10 5-12 10Z', fill: '#f6e7c9' });
      add('path', { d: shape, fill: 'none', stroke: '#1a1918', 'stroke-width': '3.4', 'stroke-linejoin': 'round' });
      [[25, 27], [38, 26]].forEach(function (p, n) {
        add('ellipse', { cx: p[0], cy: p[1], rx: '4.6', ry: '6', fill: '#fbf4e4', stroke: '#1a1918', 'stroke-width': '2' });
        add('path', { d: 'M' + (p[0] - 2.4) + ' ' + (p[1] - 1) + 'a2.6 3.2 0 1 0 4.8 0l-2.4 1.6Z', fill: '#1a1918', transform: index % 2 && n ? 'translate(1 1)' : '' });
      });
      add('path', { d: index % 2 ? 'M23 38q8 9 17 0q-8 3-17 0Z' : 'M24 39q7 6 14 0', fill: index % 2 ? '#5c1a12' : 'none', stroke: '#1a1918', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      return svg;
    }

    function beanPosition(index, rect) {
      var view = viewport(), x, y;
      if (rect && index < 3) {
        x = rect.left + rect.width * [0.16, 0.5, 0.84][index] - 24;
        y = rect.top + rect.height * 0.5 - 24 + (index === 1 ? 3 : 0);
      } else {
        var spots = [[0.12, 0.22], [0.85, 0.18], [0.25, 0.42], [0.74, 0.41], [0.08, 0.69], [0.9, 0.67], [0.38, 0.82], [0.62, 0.84], [0.5, 0.13], [0.3, 0.72], [0.7, 0.75]];
        var spot = spots[(index - 3) % spots.length];
        x = view.w * spot[0] - 24; y = view.h * spot[1] - 24;
      }
      return { left: clamp(x, 4, Math.max(4, view.w - 52)), top: clamp(y, 4, Math.max(4, view.h - 52)) };
    }
    function setReadOnly(value) {
      if (!input) return;
      input.readOnly = !!value;
      if (value) input.setAttribute('aria-readonly', 'true'); else input.removeAttribute('aria-readonly');
    }
    function unbindBean(bean) {
      if (!bean || !bean._kfx) return;
      Object.keys(bean._kfx).forEach(function (eventName) { bean.removeEventListener(eventName, bean._kfx[eventName]); });
      delete bean._kfx;
    }
    function clearOne(bean) {
      var index = beans.indexOf(bean);
      if (index < 0) return;
      beans.splice(index, 1); unbindBean(bean); remove(bean); interact('bean'); cue('pop');
      if (!beans.length) clearBeans();
      else setReadOnly(beans.some(function (item) { return item._kfxBlocksInput; }));
    }
    function mountClearButton() {
      if (clearButton || !beans.length) return;
      clearButton = make('button', 'kfx-clear-button');
      clearButton.type = 'button'; clearButton.textContent = '撥開紅豆／全部清掉';
      clearButton.setAttribute('aria-label', '撥開紅豆或全部清掉');
      clearButton._kfxClick = function () { clearBeans(); };
      clearButton.addEventListener('click', clearButton._kfxClick);
      var anchor = input && input.parentNode;
      var parent = form || (anchor && anchor.parentNode) || doc.body;
      if (anchor && anchor.parentNode === parent) parent.insertBefore(clearButton, anchor.nextSibling); else parent.appendChild(clearButton);
    }
    function removeClearButton() {
      if (!clearButton) return;
      clearButton.removeEventListener('click', clearButton._kfxClick);
      remove(clearButton); clearButton = null;
    }
    function bindBean(bean) {
      function down(event) {
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault();
        var rect = bean.getBoundingClientRect();
        bean._kfxDrag = { id: event.pointerId, dx: event.clientX - rect.left, dy: event.clientY - rect.top, moved: false };
        if (bean.setPointerCapture) { try { bean.setPointerCapture(event.pointerId); } catch (_) {} }
      }
      function move(event) {
        var drag = bean._kfxDrag;
        if (!drag || drag.id !== event.pointerId) return;
        var view = viewport();
        var left = clamp(event.clientX - drag.dx, 4, Math.max(4, view.w - 52));
        var top = clamp(event.clientY - drag.dy, 4, Math.max(4, view.h - 52));
        if (Math.abs(left - parseFloat(bean.style.left)) > 3 || Math.abs(top - parseFloat(bean.style.top)) > 3) drag.moved = true;
        bean.style.left = left + 'px'; bean.style.top = top + 'px';
      }
      function up(event) {
        var drag = bean._kfxDrag;
        if (!drag || drag.id !== event.pointerId) return;
        bean._kfxDrag = null;
        if (bean.releasePointerCapture) { try { bean.releasePointerCapture(event.pointerId); } catch (_) {} }
        if (drag.moved && event.type !== 'pointercancel') clearOne(bean);
      }
      function click() {
        if (bean._kfxSuppressClick) { bean._kfxSuppressClick = false; return; }
        clearOne(bean);
      }
      function key(event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); clearOne(bean); }
      }
      bean._kfx = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, click: click, keydown: key };
      Object.keys(bean._kfx).forEach(function (eventName) { bean.addEventListener(eventName, bean._kfx[eventName]); });
    }
    function clearBeans() {
      while (beans.length) { var bean = beans.pop(); unbindBean(bean); remove(bean); }
      remove(spillLayer); spillLayer = null; removeClearButton(); setReadOnly(false);
    }
    function spill() {
      if (dead) return;
      clearBeans();
      spillLayer = layer('kfx-spill-layer', 60);
      spillLayer.removeAttribute('aria-hidden');
      if (input && typeof input.scrollIntoView === 'function') input.scrollIntoView({block:'nearest',behavior:'auto'});
      var rect = bounds();
      setReadOnly(true);
      for (var i = 0; i < 14; i += 1) {
        var bean = make('button', 'kfx-bean', spillLayer), pos = beanPosition(i, rect);
        bean.type = 'button'; bean.setAttribute('aria-label', '撥開第 ' + (i + 1) + ' 顆紅豆');
        bean._kfxBlocksInput = i < 3;
        if (bean._kfxBlocksInput) bean.setAttribute('data-input-bean', 'true');
        bean.style.zIndex = bean._kfxBlocksInput ? '2' : '1';
        bean.style.left = pos.left + 'px'; bean.style.top = pos.top + 'px';
        bean.style.setProperty('--kfx-tilt', ((i * 19) % 34 - 17) + 'deg');
        bean.appendChild(beanSvg(i)); bindBean(bean); beans.push(bean);
      }
      mountClearButton(); cue('spill');
    }

    function removeSpit() {
      clearTimer(spitTimer); spitTimer = 0; clearTimer(shakeTimer); shakeTimer = 0;
      remove(spitLayer); spitLayer = null;
      if (input && input.classList) input.classList.remove('kfx-shake');
    }
    function spit(text) {
      if (dead) return;
      removeSpit();
      if (input) {
        input.value = '';
        if (input.classList) { input.classList.remove('kfx-shake'); void input.offsetWidth; input.classList.add('kfx-shake'); }
        shakeTimer = root.setTimeout(function () { if (input && input.classList) input.classList.remove('kfx-shake'); }, 420);
      }
      spitLayer = layer('kfx-spit-layer', 71);
      var node = make('span', 'kfx-spit', spitLayer);
      node.textContent = text == null ? '…' : String(text);
      var rect = bounds(), view = viewport();
      node.style.left = clamp(rect ? rect.left + rect.width * 0.55 : view.w * 0.5, 28, view.w - 28) + 'px';
      node.style.top = clamp(rect ? rect.top - 8 : view.h * 0.5, 24, view.h - 30) + 'px';
      cue('pop'); spitTimer = root.setTimeout(removeSpit, 900);
    }

    function svgNode(tag, attrs) {
      var node = doc.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
      return node;
    }
    function addCatNode(node) { if (catHost) { catHost.appendChild(node); catNodes.push(node); } return node; }
    function setupCat() {
      if (!catHost || !catHost.querySelector || !catHost.querySelector('svg')) return;
      catHost.classList.add('cat-interactive');
      var catSvg = catHost.querySelector('svg');
      catSvg.removeAttribute('aria-hidden');catSvg.setAttribute('aria-label','欠揍橘貓：戳鼻子或肚子');
      var body = svgNode('ellipse', {cx:'45',cy:'73',rx:'18',ry:'14',fill:'transparent',class:'cat-svg-hotspot cat-hotspot-body',tabindex:'0',role:'button','aria-label':'戳貓咪的肚子，測試驚喜'});
      var nose = svgNode('ellipse', {cx:'45',cy:'54',rx:'9',ry:'8',fill:'transparent',class:'cat-svg-hotspot cat-hotspot-nose',tabindex:'0',role:'button','aria-label':'戳貓咪的鼻子，測試驚喜'});
      catSvg.appendChild(body);catSvg.appendChild(nose);catNodes.push(body,nose);
      function bodyClick() { cat('body'); }
      function noseClick() { cat('nose'); }
      function bodyKey(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();bodyClick();} }
      function noseKey(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();noseClick();} }
      body.addEventListener('click', bodyClick); nose.addEventListener('click', noseClick);
      body.addEventListener('keydown',bodyKey);nose.addEventListener('keydown',noseKey);
      catHandlers.push([body, 'click', bodyClick], [nose, 'click', noseClick], [body,'keydown',bodyKey], [nose,'keydown',noseKey]);
      var mug = make('span', 'cat-mug'); mug.setAttribute('aria-hidden', 'true');
      var mugSvg = svgNode('svg', { viewBox: '0 0 70 56', focusable: 'false' });
      mugSvg.appendChild(svgNode('path', { d: 'M12 15h39v28q-20 10-39 0Z', fill: '#f9c94e', stroke: '#252722', 'stroke-width': '3' }));
      mugSvg.appendChild(svgNode('path', { d: 'M51 22q18-5 13 10-3 8-13 5', fill: 'none', stroke: '#252722', 'stroke-width': '3' }));
      mugSvg.appendChild(svgNode('path', { d: 'M19 10q-4-8 2-11m12 11q-4-8 2-11', fill: 'none', stroke: '#ed764a', 'stroke-width': '2.5' }));
      mug.appendChild(mugSvg); addCatNode(mug);
      var label = make('span', 'cat-surprise-label'); label.setAttribute('aria-hidden', 'true'); addCatNode(label);
      var bubbleNode = make('span', 'cat-bubble'); bubbleNode.setAttribute('role', 'status'); bubbleNode.setAttribute('aria-live', 'polite'); addCatNode(bubbleNode);
      var eye = svgNode('g',{class:'cat-eye-visual','aria-hidden':'true'});
      [37.35,52.65].forEach(function(x){eye.appendChild(svgNode('ellipse',{cx:String(x),cy:'47',rx:'3',ry:'4',fill:'#fffcf2',stroke:'#252722','stroke-width':'1'}));eye.appendChild(svgNode('circle',{cx:String(x),cy:'44.5',r:'1.2',fill:'#252722'}));});
      catSvg.appendChild(eye);catNodes.push(eye);
      var weird = make('span', 'cat-weird-overlay'); weird.textContent = '♪?'; weird.setAttribute('aria-hidden', 'true'); addCatNode(weird);
      var invitation=make('span','cat-invitation');invitation.textContent='一秒測試驚喜 · 戳鼻子／肚子';addCatNode(invitation);
      catNodes.label = label; catNodes.bubble = bubbleNode; catNodes.mug = mug;
    }
    function clearCat() {
      clearTimer(catTimer); catTimer = 0;
      if (!catHost) return;
      ['cat-reacting', 'cat-eye', 'cat-coffee', 'cat-weird'].forEach(function (name) { catHost.classList.remove(name); });
      if (catNodes.label) catNodes.label.textContent = ''; if (catNodes.bubble) catNodes.bubble.textContent = '';
    }
    function cat(kind) {
      if (dead || !catHost || !catNodes.label) return;
      var chosen = kind === 'coffee' || kind === 'coffee-tip' ? 'coffee' : kind === 'eye' || kind === 'eye-roll' ? 'eye' : kind === 'weird' || kind === 'weird-sound' ? 'weird' : ['eye', 'coffee', 'weird'][Math.floor(Math.random() * 3)];
      var jokes = {
        eye: ['我不是翻白眼，我在檢查天花板。', '這個問題，貓決定先已讀。'],
        coffee: ['先喝咖啡，再假裝有方向。', '咖啡不會解題，但會讓你看起來很努力。'],
        weird: ['喵……這個音效沒有列入預算。', '那不是怪聲，是貓的會議。']
      };
      clearCat(); catHost.classList.add('cat-reacting', 'cat-' + chosen);
      var joke = jokes[chosen][Math.floor(Math.random() * jokes[chosen].length)];
      catNodes.label.textContent = chosen === 'coffee' ? 'COFFEE TIP' : chosen === 'weird' ? 'BEEP?' : 'EYE ROLL';
      catNodes.bubble.textContent = joke; cue('cat'); bubble(joke);
      catTimer = root.setTimeout(clearCat, 1000);
    }
    setupCat();

    function reset() { if (dead) return; clearBeans(); removeConfetti(); removeSpit(); clearCat(); }
    function destroy() {
      if (dead) return; reset(); dead = true;
      catHandlers.forEach(function (entry) { entry[0].removeEventListener(entry[1], entry[2]); }); catHandlers = [];
      catNodes.forEach(function (node) { if (node && node.nodeType) remove(node); }); catNodes = [];
      if (catHost) catHost.classList.remove('cat-interactive');
    }
    var api = { confetti: confetti, spill: spill, clearBeans: clearBeans, spit: spit, cat: cat, reset: reset, destroy: destroy };
    Object.defineProperty(api, 'hasBeans', { get: function () { return beans.some(function (bean) { return bean._kfxBlocksInput; }); } });
    return api;
  }

  root.KittingEffects = { create: create };
}(typeof window === 'undefined' ? globalThis : window));
