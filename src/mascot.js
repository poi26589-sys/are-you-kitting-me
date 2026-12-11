/* A tiny, self-contained black cat mascot for the editorial sidebar. */
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var doc = root && root.document;
  var POKE_MESSAGE = '喵～！？';
  /* Tsundere "inner voice" lines for a poke (also mixed into the app's repeat-click pool). */
  var TSUNDERE_LINES = ['幹嘛戳我！本喵在睡覺！', '嚇死貓了，答案不在我肚子下面！', '再戳我要扣你時間囉！', '本喵的肚子不是提示按鈕！', '你戳的是貓，不是答案。', '哼！要摸請先預約。', '我、我才沒有被嚇到咧！'];
  var RAGE_LINE = '夠了沒！有這力氣還不去猜題！';
  var CELEBRATE_MAX_MS = 60000;
  var EMPTY_API = {
    win: function () {},
    reset: function () {},
    destroy: function () {},
    poke: function () {},
    tap: function () {},
    peek: function () {},
    purr: function () {},
    think: function () {},
    activity: function () {}
  };
  /* Hand-drawn illustrations (assets/images, served as images/*.png with a transparent background). They sit first in each
     pose group, so pose animations move them and the boss crown (inserted after .blackcat-head)
     still draws on top. CSS hides the vector cat parts once .blackcat-illustrated is set. */
  var ART = {
    paper: { class: 'blackcat-paper', x: '4', y: '4', width: '312', height: '212', rx: '16' },
    idle: { class: 'blackcat-art blackcat-art-idle', href: 'images/cat-idle.png', x: '21', y: '12', width: '278', height: '200', preserveAspectRatio: 'xMidYMid meet' },
    shocked: { class: 'blackcat-art blackcat-art-shocked', href: 'images/cat-shocked.png', x: '67', y: '8', width: '186', height: '206', preserveAspectRatio: 'xMidYMid meet' },
    celebrate: { class: 'blackcat-art blackcat-art-celebrate', href: 'images/cat-celebrate.png', x: '58', y: '24', width: '204', height: '186', preserveAspectRatio: 'xMidYMid meet' }
  };
  /* Everything drawn on the card (cat, hearts, confetti) is clipped to the card's inner edge,
     so jumps, squash-and-stretch and celebrate poses never poke out onto the dark sidebar. */
  var CARD_INNER = { x: '5.5', y: '5.5', width: '309', height: '209', rx: '14.5' };
  var CARD_CLIP = '<defs><clipPath id="blackcat-card-clip"><rect x="5.5" y="5.5" width="309" height="209" rx="14.5"/></clipPath></defs><g class="blackcat-card" clip-path="url(#blackcat-card-clip)">';
  function artTag(tag, attrs) {
    return '<' + tag + Object.keys(attrs).map(function (key) { return ' ' + key + '="' + attrs[key] + '"'; }).join('') + '/>';
  }
  var STATIC_SVG = '<svg class="blackcat-svg blackcat-lazy blackcat-illustrated" viewBox="0 0 320 220" preserveAspectRatio="xMidYMax meet" focusable="false" role="button" tabindex="0" aria-label="一隻正在睡覺的黑貓" data-pose="lying">' +
    '<title>懶洋洋的黑貓</title>' + artTag('rect', ART.paper) + CARD_CLIP +
    '<ellipse class="blackcat-backdrop" cx="160" cy="190" rx="145" ry="23" fill="#dfe8d5" stroke="#f6f3e9" stroke-width="2"/>' +
    '<ellipse class="blackcat-ground" cx="160" cy="194" rx="128" ry="12" fill="#f6f3e9" stroke="#252722" stroke-width="2"/>' +
    '<path class="blackcat-star" d="M274 42l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="#f9c94e" stroke="#252722" stroke-width="2"/>' +
    '<g class="blackcat-lazy-pose" data-pose="lying">' + artTag('image', ART.idle) + artTag('image', ART.shocked) +
      '<path class="blackcat-tail" d="M238 157c35 3 48 18 37 31-8 9-27 5-26-5 1-8 12-11 21-6" fill="none" stroke="#070807" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse class="blackcat-body" cx="165" cy="153" rx="91" ry="35" fill="#070807"/>' +
      '<ellipse class="blackcat-hind-paw" cx="229" cy="174" rx="25" ry="11" fill="#070807"/>' +
      '<path class="blackcat-front-paw" d="M105 156c-8 15-5 30 10 31 12 1 17-8 13-19-4-11-12-16-23-12z" fill="#070807"/>' +
      '<path class="blackcat-head" d="M59 146l1-35 18 16c8-4 17-5 26-1l15-15 4 36c0 24-14 37-32 37-19 0-32-14-32-38z" fill="#070807"/>' +
      '<path class="blackcat-ear-inner" d="M67 119l-1 17 10-10zm45 2l2 17-11-12z" fill="#f6f3e9" opacity=".3"/>' +
      '<path class="blackcat-eye" d="M66 143q8-7 17 0-8 5-17 0zm27 0q8-7 17 0-8 5-17 0z" fill="#f6f3e9"/>' +
      '<ellipse class="blackcat-pupil" cx="75" cy="143" rx="2" ry="1.5" fill="#070807"/>' +
      '<ellipse class="blackcat-pupil" cx="102" cy="143" rx="2" ry="1.5" fill="#070807"/>' +
      '<path class="blackcat-eye-lid" d="M64 141q10-6 21 0M91 141q10-6 21 0" fill="none" stroke="#070807" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path class="blackcat-mouth" d="M83 154q4 4 8 0" fill="none" stroke="#f6f3e9" stroke-width="2" stroke-linecap="round" opacity=".72"/>' +
      '<path class="blackcat-sleep-line" d="M122 121q7-6 14 0m-8-8q7-6 14 0" fill="none" stroke="#f6f3e9" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse class="blackcat-yawn-mouth" cx="87" cy="158" rx="6" ry="6" fill="#e87447" stroke="#f6f3e9" stroke-width="1.5"/>' +
      '<path class="blackcat-happy-eyes" d="M65 145q9-8 18 0M92 145q9-8 18 0" fill="none" stroke="#f6f3e9" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="blackcat-smile" d="M80 153q4 5 7 0q4 5 7 0" fill="none" stroke="#f6f3e9" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="blackcat-upright-pose" data-pose="standing">' + artTag('image', ART.celebrate) +
      '<path class="blackcat-tail blackcat-tail-upright" d="M209 146c34 11 47 34 32 45-10 7-23 0-19-10 3-6 11-8 17-3" fill="none" stroke="#070807" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse class="blackcat-body blackcat-upright-body" cx="161" cy="139" rx="48" ry="49" fill="#070807"/>' +
      '<path class="blackcat-leg" d="M133 157v32q0 7 9 7t9-7v-31zm38 0v31q0 8 9 8t9-8v-33z" fill="#070807"/>' +
      '<path class="blackcat-paw-raised blackcat-paw-left" d="M127 113c-23-10-34-27-24-34 8-6 19 2 17 10-1 5-6 7-11 5" fill="none" stroke="#070807" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="blackcat-paw-raised blackcat-paw-right" d="M195 113c23-10 34-27 24-34-8-6-19-2-17 10 1 5 6 7 11 5" fill="none" stroke="#070807" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="blackcat-head blackcat-upright-head" d="M123 92l3-38 19 18c10-5 21-5 31 0l18-18 5 38c0 25-16 40-38 40-22 0-38-15-38-40z" fill="#070807"/>' +
      '<path class="blackcat-upright-eye" d="M139 86q8-8 16 0-8 7-16 0zm28 0q8-8 16 0-8 7-16 0z" fill="#f6f3e9"/>' +
      '<circle class="blackcat-upright-pupil" cx="147" cy="85" r="2.5" fill="#070807"/><circle class="blackcat-upright-pupil" cx="175" cy="85" r="2.5" fill="#070807"/>' +
      '<path class="blackcat-mouth" d="M155 98q6 5 12 0" fill="none" stroke="#f6f3e9" stroke-width="2" stroke-linecap="round" opacity=".8"/>' +
    '</g>' +
    '<g class="blackcat-hearts" aria-hidden="true">' +
      '<g transform="translate(52 96)"><path class="blackcat-heart" d="M0 0c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z" fill="#e87447"/></g>' +
      '<g transform="translate(128 92)"><path class="blackcat-heart" d="M0 0c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z" fill="#f9c94e"/></g>' +
      '<g transform="translate(200 112)"><path class="blackcat-heart" d="M0 0c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z" fill="#e87447"/></g>' +
      '<g transform="translate(250 136)"><path class="blackcat-heart" d="M0 0c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z" fill="#f6f3e9"/></g>' +
    '</g>' +
    '<g class="blackcat-confetti" aria-hidden="true">' +
      '<rect class="blackcat-confetti-piece" x="69" y="59" width="8" height="14" fill="#f9c94e"/><circle class="blackcat-confetti-piece" cx="91" cy="39" r="5" fill="#f6f3e9"/>' +
      '<path class="blackcat-confetti-piece" d="M111 53l8-5 5 8-8 5z" fill="#a9be9d"/><rect class="blackcat-confetti-piece" x="139" y="22" width="7" height="14" fill="#e87447"/>' +
      '<circle class="blackcat-confetti-piece" cx="164" cy="17" r="4" fill="#f9c94e"/><path class="blackcat-confetti-piece" d="M184 34l8-5 5 8-8 5z" fill="#f6f3e9"/>' +
      '<rect class="blackcat-confetti-piece" x="213" y="51" width="8" height="14" fill="#a9be9d"/><circle class="blackcat-confetti-piece" cx="239" cy="42" r="5" fill="#e87447"/>' +
      '<path class="blackcat-confetti-piece" d="M252 72l8-5 5 8-8 5z" fill="#f9c94e"/><rect class="blackcat-confetti-piece" x="97" y="87" width="7" height="13" fill="#e87447"/>' +
      '<circle class="blackcat-confetti-piece" cx="221" cy="92" r="4" fill="#f6f3e9"/><path class="blackcat-confetti-piece" d="M72 89l8-5 5 8-8 5z" fill="#a9be9d"/>' +
    '</g>' +
  '</g></svg>';

  function staticSvg() {
    return STATIC_SVG;
  }

  function svgNode(tag, attrs) {
    var node = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (key) {
      node.setAttribute(key, String(attrs[key]));
    });
    return node;
  }

  function add(parent, tag, attrs) {
    var node = svgNode(tag, attrs);
    parent.appendChild(node);
    return node;
  }

  function safeClass(node, name, enabled) {
    if (!node || !node.classList) return;
    if (enabled) node.classList.add(name);
    else node.classList.remove(name);
  }

  function create(options) {
    options = options || {};
    var host = options.host && options.host.nodeType ? options.host : null;
    if (!doc || !host || typeof host.querySelector !== 'function') return EMPTY_API;

    var originalSvg = host.querySelector('svg');
    if (!originalSvg || !originalSvg.parentNode) return EMPTY_API;

    var svg = svgNode('svg', {
      class: 'blackcat-svg blackcat-lazy blackcat-illustrated',
      viewBox: '0 0 320 220',
      preserveAspectRatio: 'xMidYMax meet',
      focusable: 'false',
      role: 'button',
      tabindex: '0',
      'aria-label': '一隻正在睡覺的黑貓',
      'data-pose': 'lying'
    });
    var title = add(svg, 'title', {});
    title.textContent = '懶洋洋的黑貓';
    add(svg, 'rect', ART.paper);
    var clipDefs = add(svg, 'defs', {});
    add(add(clipDefs, 'clipPath', { id: 'blackcat-card-clip' }), 'rect', CARD_INNER);
    var card = add(svg, 'g', { class: 'blackcat-card', 'clip-path': 'url(#blackcat-card-clip)' });

    /* The pale shapes remain inside the replacement SVG so the black body
       stays readable even when the sidebar background is nearly black. */
    add(card, 'ellipse', {
      class: 'blackcat-backdrop', cx: '160', cy: '190', rx: '145', ry: '23'
    });
    add(card, 'ellipse', {
      class: 'blackcat-ground', cx: '160', cy: '194', rx: '128', ry: '12'
    });
    add(card, 'path', {
      class: 'blackcat-star',
      d: 'M274 42l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z',
      fill: '#f9c94e', stroke: '#252722', 'stroke-width': '2'
    });

    var lazy = add(card, 'g', { class: 'blackcat-lazy-pose', 'data-pose': 'lying' });
    add(lazy, 'image', ART.idle);
    add(lazy, 'image', ART.shocked);
    add(lazy, 'path', {
      class: 'blackcat-tail',
      d: 'M238 157c35 3 48 18 37 31-8 9-27 5-26-5 1-8 12-11 21-6',
      fill: 'none', stroke: '#070807', 'stroke-width': '12', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    add(lazy, 'ellipse', {
      class: 'blackcat-body', cx: '165', cy: '153', rx: '91', ry: '35', fill: '#070807'
    });
    add(lazy, 'ellipse', {
      class: 'blackcat-hind-paw', cx: '229', cy: '174', rx: '25', ry: '11', fill: '#070807'
    });
    add(lazy, 'path', {
      class: 'blackcat-front-paw',
      d: 'M105 156c-8 15-5 30 10 31 12 1 17-8 13-19-4-11-12-16-23-12z',
      fill: '#070807'
    });
    add(lazy, 'path', {
      class: 'blackcat-head',
      d: 'M59 146l1-35 18 16c8-4 17-5 26-1l15-15 4 36c0 24-14 37-32 37-19 0-32-14-32-38z',
      fill: '#070807'
    });
    add(lazy, 'path', {
      class: 'blackcat-ear-inner',
      d: 'M67 119l-1 17 10-10zm45 2l2 17-11-12z',
      fill: '#f6f3e9', opacity: '.3'
    });
    add(lazy, 'path', {
      class: 'blackcat-eye',
      d: 'M66 143q8-7 17 0-8 5-17 0zm27 0q8-7 17 0-8 5-17 0z',
      fill: '#f6f3e9'
    });
    add(lazy, 'ellipse', {
      class: 'blackcat-pupil', cx: '75', cy: '143', rx: '2', ry: '1.5', fill: '#070807'
    });
    add(lazy, 'ellipse', {
      class: 'blackcat-pupil', cx: '102', cy: '143', rx: '2', ry: '1.5', fill: '#070807'
    });
    add(lazy, 'path', {
      class: 'blackcat-eye-lid',
      d: 'M64 141q10-6 21 0M91 141q10-6 21 0',
      fill: 'none', stroke: '#070807', 'stroke-width': '3.5', 'stroke-linecap': 'round'
    });
    add(lazy, 'path', {
      class: 'blackcat-mouth',
      d: 'M83 154q4 4 8 0',
      fill: 'none', stroke: '#f6f3e9', 'stroke-width': '2', 'stroke-linecap': 'round', opacity: '.72'
    });
    add(lazy, 'path', {
      class: 'blackcat-sleep-line',
      d: 'M122 121q7-6 14 0m-8-8q7-6 14 0',
      fill: 'none', stroke: '#f6f3e9', 'stroke-width': '2', 'stroke-linecap': 'round', opacity: '.7'
    });
    /* Hidden expression layers: yawn, happy squint and smile (shown by CSS). */
    add(lazy, 'ellipse', {
      class: 'blackcat-yawn-mouth', cx: '87', cy: '158', rx: '6', ry: '6',
      fill: '#e87447', stroke: '#f6f3e9', 'stroke-width': '1.5'
    });
    add(lazy, 'path', {
      class: 'blackcat-happy-eyes',
      d: 'M65 145q9-8 18 0M92 145q9-8 18 0',
      fill: 'none', stroke: '#f6f3e9', 'stroke-width': '3', 'stroke-linecap': 'round'
    });
    add(lazy, 'path', {
      class: 'blackcat-smile',
      d: 'M80 153q4 5 7 0q4 5 7 0',
      fill: 'none', stroke: '#f6f3e9', 'stroke-width': '2', 'stroke-linecap': 'round'
    });

    var upright = add(card, 'g', { class: 'blackcat-upright-pose', 'data-pose': 'standing' });
    add(upright, 'image', ART.celebrate);
    add(upright, 'path', {
      class: 'blackcat-tail blackcat-tail-upright',
      d: 'M209 146c34 11 47 34 32 45-10 7-23 0-19-10 3-6 11-8 17-3',
      fill: 'none', stroke: '#070807', 'stroke-width': '12', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    add(upright, 'ellipse', {
      class: 'blackcat-body blackcat-upright-body', cx: '161', cy: '139', rx: '48', ry: '49', fill: '#070807'
    });
    add(upright, 'path', {
      class: 'blackcat-leg',
      d: 'M133 157v32q0 7 9 7t9-7v-31zm38 0v31q0 8 9 8t9-8v-33z',
      fill: '#070807'
    });
    add(upright, 'path', {
      class: 'blackcat-paw-raised blackcat-paw-left',
      d: 'M127 113c-23-10-34-27-24-34 8-6 19 2 17 10-1 5-6 7-11 5',
      fill: 'none', stroke: '#070807', 'stroke-width': '13', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    add(upright, 'path', {
      class: 'blackcat-paw-raised blackcat-paw-right',
      d: 'M195 113c23-10 34-27 24-34-8-6-19-2-17 10 1 5 6 7 11 5',
      fill: 'none', stroke: '#070807', 'stroke-width': '13', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    add(upright, 'path', {
      class: 'blackcat-head blackcat-upright-head',
      d: 'M123 92l3-38 19 18c10-5 21-5 31 0l18-18 5 38c0 25-16 40-38 40-22 0-38-15-38-40z',
      fill: '#070807'
    });
    add(upright, 'path', {
      class: 'blackcat-upright-eye',
      d: 'M139 86q8-8 16 0-8 7-16 0zm28 0q8-8 16 0-8 7-16 0z',
      fill: '#f6f3e9'
    });
    add(upright, 'circle', {
      class: 'blackcat-upright-pupil', cx: '147', cy: '85', r: '2.5', fill: '#070807'
    });
    add(upright, 'circle', {
      class: 'blackcat-upright-pupil', cx: '175', cy: '85', r: '2.5', fill: '#070807'
    });
    add(upright, 'path', {
      class: 'blackcat-mouth',
      d: 'M155 98q6 5 12 0',
      fill: 'none', stroke: '#f6f3e9', 'stroke-width': '2', 'stroke-linecap': 'round', opacity: '.8'
    });

    var hearts = add(card, 'g', { class: 'blackcat-hearts', 'aria-hidden': 'true' });
    [['52 96', '#e87447'], ['128 92', '#f9c94e'], ['200 112', '#e87447'], ['250 136', '#f6f3e9']].forEach(function (item) {
      var holder = add(hearts, 'g', { transform: 'translate(' + item[0] + ')' });
      add(holder, 'path', { class: 'blackcat-heart', d: 'M0 0c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z', fill: item[1] });
    });

    var confetti = add(card, 'g', { class: 'blackcat-confetti', 'aria-hidden': 'true' });
    [
      ['rect', { x: '69', y: '59', width: '8', height: '14', fill: '#f9c94e' }],
      ['circle', { cx: '91', cy: '39', r: '5', fill: '#f6f3e9' }],
      ['path', { d: 'M111 53l8-5 5 8-8 5z', fill: '#a9be9d' }],
      ['rect', { x: '139', y: '22', width: '7', height: '14', fill: '#e87447' }],
      ['circle', { cx: '164', cy: '17', r: '4', fill: '#f9c94e' }],
      ['path', { d: 'M184 34l8-5 5 8-8 5z', fill: '#f6f3e9' }],
      ['rect', { x: '213', y: '51', width: '8', height: '14', fill: '#a9be9d' }],
      ['circle', { cx: '239', cy: '42', r: '5', fill: '#e87447' }],
      ['path', { d: 'M252 72l8-5 5 8-8 5z', fill: '#f9c94e' }],
      ['rect', { x: '97', y: '87', width: '7', height: '13', fill: '#e87447' }],
      ['circle', { cx: '221', cy: '92', r: '4', fill: '#f6f3e9' }],
      ['path', { d: 'M72 89l8-5 5 8-8 5z', fill: '#a9be9d' }]
    ].forEach(function (item) { add(confetti, item[0], { class: 'blackcat-confetti-piece' });
      var attrs = item[1];
      var node = confetti.lastChild;
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    });

    var dead = false;
    var celebrating = false;
    var finishTimer = 0;
    var pokeTimer = 0;
    var flopTimer = 0;
    var visibilityHandler = null;
    var onCue = options.onCue;
    var onBubble = options.onBubble;
    var onMeow = options.onMeow;
    var onPeek = options.onPeek;
    var onPurr = options.onPurr;
    var onRage = options.onRage;
    var joltTimer = 0;
    var shockTimer = 0;
    var rageTimer = 0;
    var rageTaps = [];
    var fxNodes = [];
    var lastTsundere = -1;
    var clock = typeof options.now === 'function' ? options.now : function () {
      return root && root.performance && typeof root.performance.now === 'function' ? root.performance.now() : Date.now();
    };
    var taps = [];
    var burst = 0;
    var tapTimer = 0;
    var moodTimer = 0;
    var idleTimer = 0;
    var yawnTimer = 0;
    var thoughtTimer = 0;
    var yawning = false;
    var lastYawnLine = -1;
    var thought = doc.createElement('div');
    thought.className = 'blackcat-thought';
    thought.setAttribute('role', 'status');
    thought.setAttribute('aria-live', 'polite');
    thought.hidden = true;

    function cue(name) {
      if (typeof onCue !== 'function') return;
      try { onCue(name); } catch (_) {}
    }

    function bubble(text) {
      if (typeof onBubble !== 'function') return;
      try { onBubble(text); } catch (_) {}
    }

    function clearFinishTimer() {
      if (finishTimer) {
        if (root && typeof root.clearTimeout === 'function') root.clearTimeout(finishTimer);
        finishTimer = 0;
      }
    }

    function clearPokeTimer() {
      if (pokeTimer) {
        if (root && typeof root.clearTimeout === 'function') root.clearTimeout(pokeTimer);
        pokeTimer = 0;
      }
    }

    function clearFlopTimer() {
      if (flopTimer) {
        if (root && typeof root.clearTimeout === 'function') root.clearTimeout(flopTimer);
        flopTimer = 0;
      }
    }

    function lieDown() {
      celebrating = false;
      safeClass(svg, 'blackcat-celebrating', false);
      safeClass(svg, 'blackcat-lazy', true);
      svg.setAttribute('data-pose', 'lying');
      svg.setAttribute('aria-label', '一隻正在睡覺的黑貓');
    }

    function finishWin() {
      if (dead || !celebrating) return;
      finishTimer = 0;
      lieDown();
      safeClass(svg, 'blackcat-flopping', true);
      if (root && typeof root.setTimeout === 'function') {
        flopTimer = root.setTimeout(function () {
          flopTimer = 0;
          if (!dead) safeClass(svg, 'blackcat-flopping', false);
        }, 340);
      } else {
        safeClass(svg, 'blackcat-flopping', false);
      }
      cue('cat-flop');
    }

    function win() {
      if (dead) return;
      clearFinishTimer();
      clearFlopTimer();
      clearPokeTimer();
      safeClass(svg, 'blackcat-poked', false);
      safeClass(svg, 'blackcat-startled', false);
      clearMood();
      stopYawn();
      celebrating = true;
      safeClass(svg, 'blackcat-lazy', false);
      safeClass(svg, 'blackcat-celebrating', true);
      svg.setAttribute('data-pose', 'standing');
      svg.setAttribute('aria-label', '一隻舉起雙爪慶祝的黑貓');
      /* The cat keeps cheering until the next level starts (reset flops it back
         down with a thud). The long timer is only a safety net. */
      if (root && typeof root.setTimeout === 'function') finishTimer = root.setTimeout(finishWin, CELEBRATE_MAX_MS);
      else finishWin();
    }

    function reset() {
      if (dead) return;
      var wasCelebrating = celebrating;
      clearFinishTimer();
      clearPokeTimer();
      clearFlopTimer();
      safeClass(svg, 'blackcat-poked', false);
      safeClass(svg, 'blackcat-startled', false);
      safeClass(svg, 'blackcat-flopping', false);
      tapTimer = cancel(tapTimer);
      taps = [];
      burst = 0;
      clearMood();
      stopYawn();
      hideThought();
      /* Still cheering from the last level: flop back down with the thud cue. */
      if (wasCelebrating) finishWin();
      else lieDown();
      armIdle();
    }

    function poke() {
      if (dead) return;
      /* A startled meow with a quick fluffed-up hop; the cat never stands up
         or celebrates, it stays in its lying pose. */
      clearPokeTimer();
      safeClass(svg, 'blackcat-poked', false);
      safeClass(svg, 'blackcat-startled', false);
      if (svg.getBoundingClientRect) svg.getBoundingClientRect();
      safeClass(svg, 'blackcat-poked', true);
      if (!celebrating) safeClass(svg, 'blackcat-startled', true);
      cue('meow');
      bubble(POKE_MESSAGE);
      think(tsundere(), 3400);
      if (typeof onMeow === 'function') {
        try { onMeow(); } catch (_) {}
      }
      if (root && typeof root.setTimeout === 'function') {
        pokeTimer = root.setTimeout(function () {
          pokeTimer = 0;
          if (!dead) {
            safeClass(svg, 'blackcat-poked', false);
            safeClass(svg, 'blackcat-startled', false);
          }
        }, 850);
      }
    }

    function later(fn, ms) {
      return root && typeof root.setTimeout === 'function' ? root.setTimeout(fn, ms) : 0;
    }
    function cancel(id) {
      if (id && root && typeof root.clearTimeout === 'function') root.clearTimeout(id);
      return 0;
    }

    /* Small translucent thought bubble above the cat's head. */
    function think(text, ms) {
      if (dead) return;
      thoughtTimer = cancel(thoughtTimer);
      thought.textContent = String(text == null ? '' : text);
      thought.hidden = false;
      thoughtTimer = later(function () {
        thoughtTimer = 0;
        if (!dead) thought.hidden = true;
      }, ms || 3200);
    }
    function hideThought() {
      thoughtTimer = cancel(thoughtTimer);
      thought.hidden = true;
    }

    function clearMood() {
      moodTimer = cancel(moodTimer);
      safeClass(svg, 'blackcat-purring', false);
      safeClass(svg, 'blackcat-peeking', false);
      safeClass(svg, 'blackcat-eyeroll', false);
    }
    function mood(name, ms) {
      clearMood();
      stopYawn();
      if (celebrating) return;
      safeClass(svg, name, true);
      moodTimer = later(function () {
        moodTimer = 0;
        if (!dead) safeClass(svg, name, false);
      }, ms);
    }

    /* 4 taps within 2s: happy belly-up purr with hearts. */
    function purr() {
      if (dead) return;
      mood('blackcat-purring', 1800);
      cue('purr');
      if (typeof onPurr === 'function') {
        try { onPurr(); } catch (_) {}
      }
    }

    /* Unimpressed eye roll with a line in the thought bubble (repeat clicks). */
    function eyeRoll(text) {
      if (dead) return;
      safeClass(svg, 'blackcat-poked', false);
      safeClass(svg, 'blackcat-startled', false);
      if (!celebrating) mood('blackcat-eyeroll', 1500);
      if (text) think(text, 3800);
    }

    /* Double tap: head tilt while the game decides what the cat "saw". */
    function peek() {
      if (dead) return;
      mood('blackcat-peeking', 1600);
      if (typeof onPeek === 'function') {
        try { onPeek(); } catch (_) {}
      }
    }

    function tsundere() {
      var n = Math.floor(Math.random() * TSUNDERE_LINES.length);
      if (n === lastTsundere) n = (n + 1) % TSUNDERE_LINES.length;
      lastTsundere = n;
      return TSUNDERE_LINES[n];
    }
    function restartClass(node, name) {
      safeClass(node, name, false);
      if (node && node.getBoundingClientRect) node.getBoundingClientRect();
      safeClass(node, name, true);
    }

    /* Cartoon symbols bursting around the cat's head (HTML overlay in the host). */
    function spawnFx(items, extraClass, life) {
      var host = thought.parentNode;
      if (!host || typeof doc.createElement !== 'function') return;
      var hr = host.getBoundingClientRect ? host.getBoundingClientRect() : null;
      var sr = svg.getBoundingClientRect ? svg.getBoundingClientRect() : null;
      /* Head position inside the 320x220 viewBox: lying cat vs. cheering cat. */
      var hx = celebrating ? 160 : 210, hy = celebrating ? 40 : 60;
      var x = 0, y = 0;
      if (hr && sr && sr.width) { x = sr.left - hr.left + sr.width * hx / 320; y = sr.top - hr.top + sr.height * hy / 220; }
      items.forEach(function (text, i) {
        var node = doc.createElement('span');
        var spread = items.length > 1 ? i / (items.length - 1) : .5;
        var angle = (-160 + spread * 140 + (Math.random() * 16 - 8)) * Math.PI / 180;
        var dist = 46 + Math.random() * 18;
        node.className = 'blackcat-fx' + (extraClass ? ' ' + extraClass : '');
        node.setAttribute('aria-hidden', 'true');
        node.textContent = text;
        if (node.style && node.style.setProperty) {
          node.style.setProperty('left', Math.round(x) + 'px');
          node.style.setProperty('top', Math.round(y) + 'px');
          node.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
          node.style.setProperty('--dy', Math.round(Math.sin(angle) * dist) + 'px');
          node.style.setProperty('--r', Math.round(Math.random() * 40 - 20) + 'deg');
          node.style.setProperty('animation-delay', i * 45 + 'ms');
        }
        host.appendChild(node);
        fxNodes.push(node);
        later(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
          fxNodes = fxNodes.filter(function (other) { return other !== node; });
        }, life || 950);
      });
    }

    /* Every tap, right away: 1930s rubber-hose squash-and-stretch hop, the startled
       drawing for ~0.9s, a spring "boing" and a few surprise symbols. The gesture
       (poke / peek / purr / rage) is decided afterwards by tap(). */
    var FX_SETS = [['⁉', '⚡'], ['!', '⁉', '⚡'], ['⚡', '!?', '⚡'], ['⁉', '✶', '!']];
    function jolt() {
      if (dead) return;
      stopYawn();
      joltTimer = cancel(joltTimer);
      restartClass(svg, 'blackcat-boing');
      joltTimer = later(function () { joltTimer = 0; if (!dead) safeClass(svg, 'blackcat-boing', false); }, 760);
      if (!celebrating) {
        shockTimer = cancel(shockTimer);
        safeClass(svg, 'blackcat-shock-face', true);
        shockTimer = later(function () { shockTimer = 0; if (!dead) safeClass(svg, 'blackcat-shock-face', false); }, 900);
      }
      cue('boing');
      spawnFx(FX_SETS[Math.floor(Math.random() * FX_SETS.length)], '', 950);
    }

    /* 5+ taps within 3s: full fluffed-up meltdown - the card shakes, black smoke puffs out. */
    function rage() {
      if (dead) return;
      clearMood();
      var card = thought.parentNode;
      rageTimer = cancel(rageTimer);
      restartClass(card, 'blackcat-rage-shake');
      if (!celebrating) safeClass(svg, 'blackcat-shock-face', true);
      safeClass(svg, 'blackcat-raging', true);
      shockTimer = cancel(shockTimer);
      rageTimer = later(function () {
        rageTimer = 0;
        if (dead) return;
        safeClass(card, 'blackcat-rage-shake', false);
        safeClass(svg, 'blackcat-raging', false);
        safeClass(svg, 'blackcat-shock-face', false);
      }, 1700);
      cue('hiss');
      spawnFx(['', '', '', '', ''], 'blackcat-fx-smoke', 1500);
      spawnFx(['💢'], 'blackcat-fx-anger', 1300);
      think(RAGE_LINE, 3600);
      if (typeof onRage === 'function') {
        try { onRage(RAGE_LINE); } catch (_) {}
      }
    }

    /* Gesture classifier. Every tap is timestamped: four inside a 2s window
       purr immediately; otherwise a burst is settled once no further tap
       arrives within 250ms - one tap is a single (poke), two or more a double. */
    var TAP_GAP_MS = 250;
    var PURR_WINDOW_MS = 2000;
    var PURR_TAPS = 4;
    var RAGE_WINDOW_MS = 3000;
    var RAGE_TAPS = 5;
    var RAGE_GAP_MS = 700;
    function tap() {
      if (dead) return;
      var t = clock();
      jolt();
      /* Only a continuous spree counts: a pause longer than RAGE_GAP_MS starts over. */
      if (rageTaps.length && t - rageTaps[rageTaps.length - 1] > RAGE_GAP_MS) rageTaps = [];
      rageTaps = rageTaps.filter(function (at) { return t - at <= RAGE_WINDOW_MS; });
      rageTaps.push(t);
      if (rageTaps.length >= RAGE_TAPS) {
        rageTaps = [];
        taps = [];
        burst = 0;
        tapTimer = cancel(tapTimer);
        rage();
        return;
      }
      taps = taps.filter(function (at) { return t - at <= PURR_WINDOW_MS; });
      taps.push(t);
      tapTimer = cancel(tapTimer);
      if (taps.length >= PURR_TAPS) {
        taps = [];
        burst = 0;
        purr();
        return;
      }
      burst++;
      tapTimer = later(function () {
        var count = burst;
        tapTimer = 0;
        burst = 0;
        if (dead) return;
        if (count >= 2) peek();
        else poke();
      }, TAP_GAP_MS);
    }

    /* Idle yawn: after 12s without a key press or click anywhere. */
    var IDLE_MS = 12000;
    var YAWN_MS = 2500;
    var YAWN_LINES = ['呼啊～好睏...', '人類想太久了吧...', 'ZZZ...'];
    function stopYawn() {
      yawnTimer = cancel(yawnTimer);
      if (yawning) {
        yawning = false;
        safeClass(svg, 'blackcat-yawning', false);
        hideThought();
      }
    }
    function armIdle() {
      idleTimer = cancel(idleTimer);
      if (!dead) idleTimer = later(yawn, IDLE_MS);
    }
    function yawn() {
      idleTimer = 0;
      if (dead) return;
      if (doc.hidden || celebrating || moodTimer || pokeTimer) { armIdle(); return; }
      var pick = Math.floor(Math.random() * YAWN_LINES.length);
      if (pick === lastYawnLine) pick = (pick + 1) % YAWN_LINES.length;
      lastYawnLine = pick;
      yawning = true;
      safeClass(svg, 'blackcat-yawning', true);
      think(YAWN_LINES[pick], YAWN_MS);
      yawnTimer = later(function () {
        yawnTimer = 0;
        if (dead) return;
        yawning = false;
        safeClass(svg, 'blackcat-yawning', false);
        armIdle();
      }, YAWN_MS);
    }
    function activity() {
      if (dead) return;
      stopYawn();
      armIdle();
    }

    function onSvgClick() { tap(); }
    function onSvgKeyDown(event) {
      if (event && (event.key === 'Enter' || event.key === ' ')) {
        if (event.preventDefault) event.preventDefault();
        tap();
      }
    }

    svg.addEventListener('click', onSvgClick);
    svg.addEventListener('keydown', onSvgKeyDown);
    if (doc.addEventListener) {
      visibilityHandler = function () {
        safeClass(svg, 'blackcat-paused', !!doc.hidden);
      };
      doc.addEventListener('visibilitychange', visibilityHandler);
    }
    originalSvg.parentNode.replaceChild(svg, originalSvg);
    host.appendChild(thought);
    if (host.classList) host.classList.add('blackcat-host');
    armIdle();

    function destroy() {
      if (dead) return;
      clearFinishTimer();
      clearPokeTimer();
      clearFlopTimer();
      tapTimer = cancel(tapTimer);
      moodTimer = cancel(moodTimer);
      idleTimer = cancel(idleTimer);
      yawnTimer = cancel(yawnTimer);
      thoughtTimer = cancel(thoughtTimer);
      joltTimer = cancel(joltTimer);
      shockTimer = cancel(shockTimer);
      rageTimer = cancel(rageTimer);
      fxNodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
      fxNodes = [];
      safeClass(host, 'blackcat-rage-shake', false);
      if (thought.parentNode) thought.parentNode.removeChild(thought);
      dead = true;
      celebrating = false;
      svg.removeEventListener('click', onSvgClick);
      svg.removeEventListener('keydown', onSvgKeyDown);
      if (visibilityHandler && doc.removeEventListener) doc.removeEventListener('visibilitychange', visibilityHandler);
      if (svg.parentNode === host) host.replaceChild(originalSvg, svg);
      if (host.classList) host.classList.remove('blackcat-host');
    }

    return {
      win: win, reset: reset, destroy: destroy, poke: poke,
      tap: tap, peek: peek, purr: purr, rage: rage, think: think, activity: activity, eyeRoll: eyeRoll
    };
  }

  root.KittingMascot = { create: create, svg: staticSvg, tsundere: TSUNDERE_LINES.slice(), rageLine: RAGE_LINE };
}(typeof window === 'undefined' ? globalThis : window));
