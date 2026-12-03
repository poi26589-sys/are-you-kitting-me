/* A tiny, self-contained black cat mascot for the editorial sidebar. */
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var doc = root && root.document;
  var POKE_MESSAGE = '喵～！？';
  var EMPTY_API = {
    win: function () {},
    reset: function () {},
    destroy: function () {},
    poke: function () {}
  };
  var STATIC_SVG = '<svg class="blackcat-svg blackcat-lazy" viewBox="0 0 320 220" preserveAspectRatio="xMidYMax meet" focusable="false" role="button" tabindex="0" aria-label="一隻正在睡覺的黑貓" data-pose="lying">' +
    '<title>懶洋洋的黑貓</title>' +
    '<ellipse class="blackcat-backdrop" cx="160" cy="190" rx="145" ry="23" fill="#dfe8d5" stroke="#f6f3e9" stroke-width="2"/>' +
    '<ellipse class="blackcat-ground" cx="160" cy="194" rx="128" ry="12" fill="#f6f3e9" stroke="#252722" stroke-width="2"/>' +
    '<path class="blackcat-star" d="M274 42l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="#f9c94e" stroke="#252722" stroke-width="2"/>' +
    '<g class="blackcat-lazy-pose" data-pose="lying">' +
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
    '</g>' +
    '<g class="blackcat-upright-pose" data-pose="standing">' +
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
    '<g class="blackcat-confetti" aria-hidden="true">' +
      '<rect class="blackcat-confetti-piece" x="69" y="59" width="8" height="14" fill="#f9c94e"/><circle class="blackcat-confetti-piece" cx="91" cy="39" r="5" fill="#f6f3e9"/>' +
      '<path class="blackcat-confetti-piece" d="M111 53l8-5 5 8-8 5z" fill="#a9be9d"/><rect class="blackcat-confetti-piece" x="139" y="22" width="7" height="14" fill="#e87447"/>' +
      '<circle class="blackcat-confetti-piece" cx="164" cy="17" r="4" fill="#f9c94e"/><path class="blackcat-confetti-piece" d="M184 34l8-5 5 8-8 5z" fill="#f6f3e9"/>' +
      '<rect class="blackcat-confetti-piece" x="213" y="51" width="8" height="14" fill="#a9be9d"/><circle class="blackcat-confetti-piece" cx="239" cy="42" r="5" fill="#e87447"/>' +
      '<path class="blackcat-confetti-piece" d="M252 72l8-5 5 8-8 5z" fill="#f9c94e"/><rect class="blackcat-confetti-piece" x="97" y="87" width="7" height="13" fill="#e87447"/>' +
      '<circle class="blackcat-confetti-piece" cx="221" cy="92" r="4" fill="#f6f3e9"/><path class="blackcat-confetti-piece" d="M72 89l8-5 5 8-8 5z" fill="#a9be9d"/>' +
    '</g>' +
  '</svg>';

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
      class: 'blackcat-svg blackcat-lazy',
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

    /* The pale shapes remain inside the replacement SVG so the black body
       stays readable even when the sidebar background is nearly black. */
    add(svg, 'ellipse', {
      class: 'blackcat-backdrop', cx: '160', cy: '190', rx: '145', ry: '23'
    });
    add(svg, 'ellipse', {
      class: 'blackcat-ground', cx: '160', cy: '194', rx: '128', ry: '12'
    });
    add(svg, 'path', {
      class: 'blackcat-star',
      d: 'M274 42l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z',
      fill: '#f9c94e', stroke: '#252722', 'stroke-width': '2'
    });

    var lazy = add(svg, 'g', { class: 'blackcat-lazy-pose', 'data-pose': 'lying' });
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

    var upright = add(svg, 'g', { class: 'blackcat-upright-pose', 'data-pose': 'standing' });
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

    var confetti = add(svg, 'g', { class: 'blackcat-confetti', 'aria-hidden': 'true' });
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
        }, 150);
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
      celebrating = true;
      safeClass(svg, 'blackcat-lazy', false);
      safeClass(svg, 'blackcat-celebrating', true);
      svg.setAttribute('data-pose', 'standing');
      svg.setAttribute('aria-label', '一隻舉起雙爪慶祝的黑貓');
      if (root && typeof root.setTimeout === 'function') finishTimer = root.setTimeout(finishWin, 2000);
      else finishWin();
    }

    function reset() {
      if (dead) return;
      clearFinishTimer();
      clearPokeTimer();
      clearFlopTimer();
      safeClass(svg, 'blackcat-poked', false);
      safeClass(svg, 'blackcat-startled', false);
      safeClass(svg, 'blackcat-flopping', false);
      lieDown();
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

    function onSvgClick() { poke(); }
    function onSvgKeyDown(event) {
      if (event && (event.key === 'Enter' || event.key === ' ')) {
        if (event.preventDefault) event.preventDefault();
        poke();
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
    if (host.classList) host.classList.add('blackcat-host');

    function destroy() {
      if (dead) return;
      clearFinishTimer();
      clearPokeTimer();
      clearFlopTimer();
      dead = true;
      celebrating = false;
      svg.removeEventListener('click', onSvgClick);
      svg.removeEventListener('keydown', onSvgKeyDown);
      if (visibilityHandler && doc.removeEventListener) doc.removeEventListener('visibilitychange', visibilityHandler);
      if (svg.parentNode === host) host.replaceChild(originalSvg, svg);
      if (host.classList) host.classList.remove('blackcat-host');
    }

    return { win: win, reset: reset, destroy: destroy, poke: poke };
  }

  root.KittingMascot = { create: create, svg: staticSvg };
}(typeof window === 'undefined' ? globalThis : window));
