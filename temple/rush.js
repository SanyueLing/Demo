(function () {
  'use strict';

  var PIECE_STYLE = {
    A: { color: '#e64833', name: '红色车' },
    B: { color: '#ef8a5a', name: '橙色车' },
    C: { color: '#57b8d9', name: '天蓝车' },
    D: { color: '#a6b84e', name: '橄榄绿车' },
    E: { color: '#c49be8', name: '淡紫车' },
    F: { color: '#7fd3b5', name: '薄荷绿车' },
    G: { color: '#b56b9f', name: '梅紫车' },
    H: { color: '#f2b544', name: '琥珀黄车' },
    I: { color: '#4fb3a3', name: '青绿车' },
    J: { color: '#8a79e0', name: '紫色车' },
    K: { color: '#5c97e8', name: '蓝色车' },
    L: { color: '#86c267', name: '草绿车' },
    M: { color: '#f4a58c', name: '蜜桃色车' },
    N: { color: '#6f86d6', name: '靛蓝车' },
    O: { color: '#c99a4a', name: '赭黄车' },
    P: { color: '#57b98a', name: '翠绿车' },
    Q: { color: '#d97fa6', name: '玫红车' },
    R: { color: '#9b8f7a', name: '灰褐车' },
    S: { color: '#6ab0a8', name: '湖蓝车' },
    T: { color: '#e0a34e', name: '金黄车' },
    U: { color: '#ba8ad9', name: '兰紫车' },
    V: { color: '#e78fb0', name: '粉色车' },
    W: { color: '#7ea1c4', name: '钢蓝车' },
    X: { color: '#e08a7a', name: '珊瑚车' },
    Y: { color: '#b9c4d4', name: '银灰车' },
    Z: { color: '#9aa86a', name: '灰绿车' }
  };
  var FALLBACK_COLORS = ['#ef8a5a', '#57b8d9', '#a6b84e', '#c49be8', '#7fd3b5', '#b56b9f'];

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function mount(root, api) {
    var levels = (window.TEMPLE_DATA && window.TEMPLE_DATA.rushLevels) || [];
    var N = 6;
    var levelIndex = 0;
    var pieces = [];
    var target = null;
    var phase = 'playing'; // playing | exiting | won
    var selectedId = null;
    var drag = null;
    var cellPx = 0;
    var winTimer = null;
    var alive = true;

    root.innerHTML =
      '<div class="rush-wrap">' +
        '<div class="rush-board">' +
          '<div class="rush-grid" aria-label="Rush Hour 棋盘"></div>' +
        '</div>' +
        '<div class="stage-actions">' +
          '<button type="button" class="temple-btn ghost rush-reset">重置</button>' +
          '<button type="button" class="temple-btn gold rush-next" hidden>下一关</button>' +
        '</div>' +
      '</div>';

    var wrap = root.querySelector('.rush-wrap');
    var grid = root.querySelector('.rush-grid');
    var resetBtn = root.querySelector('.rush-reset');
    var nextBtn = root.querySelector('.rush-next');

    function parseLevel(lv) {
      var rows = lv.rows || [];
      N = rows.length || 6;
      var map = new Map();
      rows.forEach(function (line, r) {
        for (var c = 0; c < line.length; c++) {
          var ch = line[c];
          if (ch === '.' || ch === ' ') continue;
          if (!map.has(ch)) map.set(ch, []);
          map.get(ch).push([r, c]);
        }
      });

      var fallbackIndex = 0;
      pieces = Array.from(map.keys()).sort().map(function (id) {
        var cells = map.get(id);
        var r0 = Math.min.apply(null, cells.map(function (x) { return x[0]; }));
        var c0 = Math.min.apply(null, cells.map(function (x) { return x[1]; }));
        var r1 = Math.max.apply(null, cells.map(function (x) { return x[0]; }));
        var c1 = Math.max.apply(null, cells.map(function (x) { return x[1]; }));
        var style = PIECE_STYLE[id] || {
          color: FALLBACK_COLORS[fallbackIndex++ % FALLBACK_COLORS.length],
          name: '车辆 ' + id
        };
        return {
          id: id,
          orient: r0 === r1 ? 'h' : 'v',
          len: Math.max(r1 - r0 + 1, c1 - c0 + 1),
          row: r0,
          col: c0,
          startRow: r0,
          startCol: c0,
          isTarget: id === 'A',
          color: style.color,
          name: style.name,
          el: null
        };
      });

      target = pieces.find(function (p) { return p.isTarget; }) || pieces[0];
    }

    function buildBoard() {
      grid.innerHTML = '';

      var exit = document.createElement('div');
      exit.className = 'rush-exit';
      exit.setAttribute('aria-hidden', 'true');
      exit.style.top = (((target ? target.startRow : 2) + 0.5) / N * 100) + '%';
      exit.innerHTML =
        '<svg viewBox="0 0 28 28" focusable="false">' +
          '<path d="M6 14h13m0 0-4.6-4.6M19 14l-4.6 4.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
      grid.appendChild(exit);

      pieces.forEach(function (p) {
        var el = document.createElement('div');
        el.className = 'rush-car ' + p.orient + (p.isTarget ? ' is-target' : '');
        el.dataset.id = p.id;
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.style.setProperty('--car', p.color);
        el.addEventListener('pointerdown', function (e) { onPointerDown(e, p); });
        el.addEventListener('focus', function () {
          if (phase === 'playing') selectPiece(p.id);
        });
        el.addEventListener('keydown', onCarKeyDown);
        p.el = el;
        grid.appendChild(el);
      });
    }

    function layout(animate) {
      var width = grid.clientWidth;
      if (!width) return;
      cellPx = width / N;
      var gap = Math.max(4, cellPx * 0.085);
      grid.style.setProperty('--cell', cellPx + 'px');

      pieces.forEach(function (p) {
        var el = p.el;
        if (!el) return;
        if (animate === false) el.classList.add('no-anim');
        el.style.left = (p.col * cellPx + gap / 2) + 'px';
        el.style.top = (p.row * cellPx + gap / 2) + 'px';
        el.style.width = ((p.orient === 'h' ? p.len : 1) * cellPx - gap) + 'px';
        el.style.height = ((p.orient === 'v' ? p.len : 1) * cellPx - gap) + 'px';
        el.dataset.row = String(p.row);
        el.dataset.col = String(p.col);
        el.dataset.orient = p.orient;
        el.dataset.len = String(p.len);
        el.setAttribute('aria-label', p.name + '，第 ' + (p.row + 1) + ' 行第 ' + (p.col + 1) + ' 列');
      });

      if (animate === false) {
        requestAnimationFrame(function () {
          if (!alive) return;
          pieces.forEach(function (p) {
            if (p.el) p.el.classList.remove('no-anim');
          });
        });
      }
    }

    function occupancy(exceptId) {
      var occ = new Set();
      pieces.forEach(function (p) {
        if (p.id === exceptId) return;
        for (var i = 0; i < p.len; i++) {
          var r = p.row + (p.orient === 'v' ? i : 0);
          var c = p.col + (p.orient === 'h' ? i : 0);
          occ.add(r * N + c);
        }
      });
      return occ;
    }

    function reach(p) {
      var occ = occupancy(p.id);
      if (p.orient === 'h') {
        var minC = p.col;
        var maxC = p.col;
        while (minC > 0 && !occ.has(p.row * N + (minC - 1))) minC--;
        while (maxC + p.len < N && !occ.has(p.row * N + (maxC + p.len))) maxC++;
        return { min: minC, max: maxC };
      }
      var minR = p.row;
      var maxR = p.row;
      while (minR > 0 && !occ.has((minR - 1) * N + p.col)) minR--;
      while (maxR + p.len < N && !occ.has((maxR + p.len) * N + p.col)) maxR++;
      return { min: minR, max: maxR };
    }

    function canPlace(p, row, col, occ) {
      for (var i = 0; i < p.len; i++) {
        var r = row + (p.orient === 'v' ? i : 0);
        var c = col + (p.orient === 'h' ? i : 0);
        if (r < 0 || r >= N || c < 0 || c >= N) return false;
        if (occ.has(r * N + c)) return false;
      }
      return true;
    }

    function isSolved() {
      return !!target && target.col + target.len === N;
    }

    function selectPiece(id) {
      if (phase !== 'playing') return;
      selectedId = id;
      pieces.forEach(function (p) {
        if (p.el) p.el.classList.toggle('is-selected', p.id === id);
      });
    }

    function addWinClasses() {
      wrap.classList.add('is-win');
      grid.classList.add('is-win');
    }

    function clearWinClasses() {
      wrap.classList.remove('is-win');
      grid.classList.remove('is-win');
    }

    function showWin() {
      winTimer = null;
      phase = 'won';
      if (levelIndex === levels.length - 1) api.complete();
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }

    function triggerWin() {
      if (phase !== 'playing') return;
      phase = 'exiting';
      selectedId = null;
      drag = null;
      pieces.forEach(function (p) {
        if (p.el) p.el.classList.remove('is-selected', 'is-dragging');
      });

      if (prefersReducedMotion()) {
        addWinClasses();
        winTimer = setTimeout(function () {
          if (alive && phase === 'exiting') showWin();
        }, 40);
      } else {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (!alive || phase !== 'exiting') return;
            addWinClasses();
          });
        });
        winTimer = setTimeout(function () {
          if (alive && phase === 'exiting') showWin();
        }, 900);
      }
    }

    function moveByKey(p, dr, dc) {
      var occ = occupancy(p.id);
      var nr = p.row + dr;
      var nc = p.col + dc;
      if (!canPlace(p, nr, nc, occ)) return;
      p.row = nr;
      p.col = nc;
      layout();
      if (isSolved()) triggerWin();
    }

    function onKeyDown(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (phase !== 'playing') return;

      if (e.key === 'Escape') {
        selectPiece(null);
        return;
      }

      var dr = 0;
      var dc = 0;
      if (e.key === 'ArrowLeft') dc = -1;
      else if (e.key === 'ArrowRight') dc = 1;
      else if (e.key === 'ArrowUp') dr = -1;
      else if (e.key === 'ArrowDown') dr = 1;
      else return;

      if (!selectedId) return;
      var p = pieces.find(function (x) { return x.id === selectedId; });
      if (!p) return;

      if (p.orient === 'h') {
        if (dr !== 0) return;
        e.preventDefault();
        moveByKey(p, 0, dc);
      } else {
        if (dc !== 0) return;
        e.preventDefault();
        moveByKey(p, dr, 0);
      }
    }

    function onCarKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPiece(e.currentTarget.dataset.id);
      }
    }

    function onPointerDown(e, p) {
      if (phase !== 'playing') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (drag) return;
      e.preventDefault();

      selectPiece(p.id);
      if (p.el && document.activeElement !== p.el) {
        p.el.focus({ preventScroll: true });
      }

      drag = {
        p: p,
        el: p.el,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        baseLeft: parseFloat(p.el.style.left),
        baseTop: parseFloat(p.el.style.top),
        cell: cellPx,
        range: reach(p),
        delta: 0
      };
      p.el.classList.add('is-dragging');
      try {
        p.el.setPointerCapture(e.pointerId);
      } catch (_) { /* 忽略 */ }
    }

    function onPointerMove(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var p = drag.p;
      var raw = p.orient === 'h' ? e.clientX - drag.startX : e.clientY - drag.startY;
      var startAxis = p.orient === 'h' ? p.col : p.row;
      var minOff = (drag.range.min - startAxis) * drag.cell;
      var maxOff = (drag.range.max - startAxis) * drag.cell;
      var delta = Math.max(minOff, Math.min(maxOff, raw));
      drag.delta = delta;
      if (p.orient === 'h') drag.el.style.left = (drag.baseLeft + delta) + 'px';
      else drag.el.style.top = (drag.baseTop + delta) + 'px';
    }

    function finishDrag(e) {
      if (!drag) return;
      if (e && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;

      var d = drag;
      var p = d.p;
      var axis = p.orient === 'h' ? 'col' : 'row';
      var startAxis = p[axis];
      var steps = Math.round(d.delta / d.cell);
      steps = Math.max(d.range.min - startAxis, Math.min(d.range.max - startAxis, steps));

      drag = null;
      d.el.classList.remove('is-dragging');
      try {
        d.el.releasePointerCapture(d.pointerId);
      } catch (_) { /* 忽略 */ }
      void d.el.offsetWidth;

      if (steps !== 0) {
        p[axis] = startAxis + steps;
        layout();
        if (isSolved()) triggerWin();
      } else {
        layout();
      }
    }

    function cancelDrag() {
      if (!drag) return;
      var d = drag;
      drag = null;
      d.el.classList.remove('is-dragging');
      try {
        d.el.releasePointerCapture(d.pointerId);
      } catch (_) { /* 忽略 */ }
      void d.el.offsetWidth;
      layout();
    }

    function onPointerCancel(e) {
      if (drag && e.pointerId === drag.pointerId) cancelDrag();
    }

    function onGridPointerDown(e) {
      if (phase !== 'playing') return;
      if (e.target.closest && e.target.closest('.rush-car')) return;
      selectPiece(null);
    }

    function resetLevel() {
      if (winTimer) {
        clearTimeout(winTimer);
        winTimer = null;
      }
      drag = null;
      phase = 'playing';
      selectedId = null;
      clearWinClasses();
      nextBtn.hidden = true;

      pieces.forEach(function (p) {
        p.row = p.startRow;
        p.col = p.startCol;
        if (p.el) {
          p.el.classList.add('no-anim');
          p.el.classList.remove('is-dragging', 'is-selected');
        }
      });

      layout(false);
    }

    function loadLevel(index) {
      if (winTimer) {
        clearTimeout(winTimer);
        winTimer = null;
      }
      drag = null;
      phase = 'playing';
      selectedId = null;
      levelIndex = Math.max(0, Math.min(levels.length - 1, index));
      clearWinClasses();
      nextBtn.hidden = true;
      parseLevel(levels[levelIndex]);
      buildBoard();
      layout(false);
    }

    grid.addEventListener('pointerdown', onGridPointerDown);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerup', finishDrag);
    document.addEventListener('pointercancel', onPointerCancel);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', cancelDrag);

    resetBtn.addEventListener('click', resetLevel);
    nextBtn.addEventListener('click', function () {
      if (phase !== 'won') return;
      if (levelIndex < levels.length - 1) {
        loadLevel(levelIndex + 1);
        var first = pieces.find(function (p) { return p.isTarget; });
        if (first && first.el) first.el.focus({ preventScroll: true });
      } else {
        api.next();
      }
    });

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () {
        if (!drag && alive) layout(false);
      });
      ro.observe(grid);
    } else {
      window.addEventListener('resize', onResize);
    }
    function onResize() {
      if (!drag && alive) layout(false);
    }

    if (!levels.length) {
      grid.innerHTML = '<p class="temple-empty">—</p>';
    } else {
      loadLevel(0);
    }

    return {
      destroy: function () {
        alive = false;
        if (winTimer) clearTimeout(winTimer);
        if (ro) ro.disconnect();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', finishDrag);
        document.removeEventListener('pointercancel', onPointerCancel);
        document.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('blur', cancelDrag);
      }
    };
  }

  window.TempleRush = { mount: mount };
})();
