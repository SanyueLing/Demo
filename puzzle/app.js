(function () {
  'use strict';

  var PIECE_STYLE = {
    A: { color: '#e64833', name: '红色' },
    B: { color: '#ef8a5a', name: '橙色' },
    C: { color: '#57b8d9', name: '天蓝' },
    D: { color: '#a6b84e', name: '橄榄绿' },
    E: { color: '#c49be8', name: '淡紫' },
    F: { color: '#7fd3b5', name: '薄荷绿' },
    G: { color: '#b56b9f', name: '梅紫' },
    H: { color: '#f2b544', name: '琥珀黄' },
    I: { color: '#4fb3a3', name: '青绿' },
    J: { color: '#8a79e0', name: '紫色' },
    K: { color: '#5c97e8', name: '蓝色' },
    L: { color: '#86c267', name: '草绿' },
    M: { color: '#f4a58c', name: '蜜桃色' },
    N: { color: '#6f86d6', name: '靛蓝' },
    O: { color: '#c99a4a', name: '赭黄' },
    P: { color: '#57b98a', name: '翠绿' },
    Q: { color: '#d97fa6', name: '玫红' },
    R: { color: '#9b8f7a', name: '灰褐' },
    S: { color: '#6ab0a8', name: '湖蓝' },
    T: { color: '#e0a34e', name: '金黄' },
    U: { color: '#ba8ad9', name: '兰紫' },
    V: { color: '#e78fb0', name: '粉色' },
    W: { color: '#7ea1c4', name: '钢蓝' },
    X: { color: '#e08a7a', name: '珊瑚' },
    Y: { color: '#b9c4d4', name: '银灰' },
    Z: { color: '#9aa86a', name: '灰绿' }
  };
  var FALLBACK_COLORS = ['#ef8a5a', '#57b8d9', '#a6b84e', '#c49be8', '#7fd3b5', '#b56b9f'];
  var BEST_KEY = 'wig.rush.best.v1';
  var LAST_KEY = 'wig.rush.last.v1';

  var pageEl = document.getElementById('page');
  var grid = document.getElementById('grid');
  var board = document.getElementById('board');
  var stage = document.querySelector('.stage');
  var levelLabel = document.getElementById('levelLabel');
  var movesEl = document.getElementById('movesVal');
  var parEl = document.getElementById('parVal');
  var bestEl = document.getElementById('bestVal');
  var undoBtn = document.getElementById('undoBtn');
  var resetBtn = document.getElementById('resetBtn');
  var selectBtn = document.getElementById('selectBtn');
  var hintEl = document.getElementById('hintLine');
  var pieceCountEl = document.getElementById('pieceCount');
  var parSideEl = document.getElementById('parSide');
  var levelNameEl = document.getElementById('levelName');
  var levelNoteEl = document.getElementById('levelNote');
  var levelFootEl = document.getElementById('levelFoot');
  var progressTextEl = document.getElementById('progressText');
  var progressFillEl = document.getElementById('progressFill');
  var progressBarEl = document.getElementById('progressBar');
  var selectLayer = document.getElementById('selectLayer');
  var selectBody = document.getElementById('selectBody');
  var selectCloseBtn = document.getElementById('selectCloseBtn');
  var selectProgressText = document.getElementById('selectProgressText');
  var selectProgressBar = document.getElementById('selectProgressBar');
  var selectProgressFill = document.getElementById('selectProgressFill');
  var winLayer = document.getElementById('winLayer');
  var confettiEl = document.getElementById('confetti');
  var winDescEl = document.getElementById('winDesc');
  var winMovesEl = document.getElementById('winMoves');
  var winParEl = document.getElementById('winPar');
  var winBestEl = document.getElementById('winBest');
  var winPrimaryBtn = document.getElementById('winPrimaryBtn');
  var playAgainBtn = document.getElementById('playAgainBtn');
  var winSelectBtn = document.getElementById('winSelectBtn');

  var levels = Array.isArray(window.RUSH_LEVELS) ? window.RUSH_LEVELS : [];
  var packDefs = Array.isArray(window.RUSH_PACKS) ? window.RUSH_PACKS : [];
  var level = levels[0] || null;
  var currentIndex = 0;

  var N = 6;
  var pieces = [];
  var target = null;
  var phase = 'playing'; // playing | exiting | won
  var moves = 0;
  var history = [];
  var selectedId = null;
  var activeKeyMove = null; // { id, dir } — 连续同向的按键滑动合并为 1 步
  var drag = null;
  var winTimer = null;
  var cellPx = 0;
  var best = null;
  var selectOpen = false;

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------- 最佳成绩与进度存档 ---------- */

  function readStore() {
    try {
      var raw = window.localStorage.getItem(BEST_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (_) {
      return {};
    }
  }

  function writeStore(data) {
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(data));
    } catch (_) {
      /* 隐私模式或存储被禁用时忽略 */
    }
  }

  function validBest(value) {
    return Number.isInteger(value) && value > 0 ? value : null;
  }

  function getBestFor(id) {
    return validBest(readStore()[id]);
  }

  function loadBest() {
    return level ? getBestFor(level.id) : null;
  }

  function saveBest(value) {
    var data = readStore();
    data[level.id] = value;
    writeStore(data);
  }

  function completedCount() {
    var store = readStore();
    var done = 0;
    levels.forEach(function (lv) {
      if (validBest(store[lv.id]) != null) done++;
    });
    return done;
  }

  function readLast() {
    try {
      var raw = window.localStorage.getItem(LAST_KEY);
      if (raw == null) return null;
      var value = parseInt(raw, 10);
      return Number.isInteger(value) ? value : null;
    } catch (_) {
      return null;
    }
  }

  function saveLast(index) {
    try {
      window.localStorage.setItem(LAST_KEY, String(index));
    } catch (_) {
      /* 隐私模式或存储被禁用时忽略 */
    }
  }

  /* ---------- 关卡与题库 ---------- */

  function getPackDefs() {
    if (packDefs.length) return packDefs;
    var seen = {};
    var out = [];
    levels.forEach(function (lv) {
      var id = lv.pack || 'all';
      if (!seen[id]) {
        seen[id] = true;
        out.push({ id: id, label: '题库', name: '关卡', desc: '' });
      }
    });
    return out;
  }

  function packOf(lv) {
    var id = lv.pack || 'all';
    var defs = getPackDefs();
    for (var i = 0; i < defs.length; i++) {
      if (defs[i].id === id) return defs[i];
    }
    return { id: id, label: '题库', name: '关卡', desc: '' };
  }

  function getPackLevels(packId) {
    var out = [];
    levels.forEach(function (lv, i) {
      if ((lv.pack || 'all') === packId) out.push({ lv: lv, index: i });
    });
    return out;
  }

  function resolveInitialIndex() {
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = params.get('level');
      if (raw != null) {
        var n = parseInt(raw, 10);
        if (Number.isInteger(n) && n >= 1 && n <= levels.length) return n - 1;
      }
    } catch (_) { /* 忽略 */ }
    var last = readLast();
    if (last != null && last >= 0 && last < levels.length) return last;
    return 0;
  }

  function syncUrl() {
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + '?level=' + (currentIndex + 1));
      }
    } catch (_) { /* 忽略 */ }
  }

  /* ---------- 关卡解析与棋盘构建 ---------- */

  function parseLevel(lv) {
    var rows = lv.rows || [];
    N = rows.length;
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
      var orient = r0 === r1 ? 'h' : 'v';
      var len = Math.max(r1 - r0 + 1, c1 - c0 + 1);
      var style = PIECE_STYLE[id] || {
        color: FALLBACK_COLORS[fallbackIndex++ % FALLBACK_COLORS.length],
        name: '车辆 ' + id + ' '
      };
      return {
        id: id,
        orient: orient,
        len: len,
        row: r0,
        col: c0,
        startRow: r0,
        startCol: c0,
        isTarget: id === (lv.target || 'A'),
        color: style.color,
        name: style.name + (len > 2 ? '卡车' : '小车'),
        el: null
      };
    });

    target = pieces.find(function (p) { return p.isTarget; }) || pieces[0];
  }

  function describePiece(p) {
    var position = p.orient === 'h'
      ? '第 ' + (p.row + 1) + ' 行第 ' + (p.col + 1) + '–' + (p.col + p.len) + ' 列'
      : '第 ' + (p.col + 1) + ' 列第 ' + (p.row + 1) + '–' + (p.row + p.len) + ' 行';
    var move = p.orient === 'h' ? '可左右移动' : '可上下移动';
    return (p.isTarget ? '目标车：' : '') + p.name + '，' + position + '，' + move;
  }

  function buildBoard() {
    grid.innerHTML = '';

    var exit = document.createElement('div');
    exit.className = 'exit';
    exit.setAttribute('aria-hidden', 'true');
    exit.innerHTML = '<span class="exit-arrow">→</span><span class="exit-text">出口</span>';
    grid.appendChild(exit);

    pieces.forEach(function (p) {
      var el = document.createElement('div');
      el.className = 'car ' + p.orient + (p.isTarget ? ' target' : '');
      el.dataset.id = p.id;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.style.setProperty('--car', p.color);
      el.addEventListener('pointerdown', function (e) { onPointerDown(e, p); });
      el.addEventListener('focus', function () {
        if (phase === 'playing') selectPiece(p.id, false);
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
    var gap = Math.max(5, cellPx * 0.085);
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
      el.setAttribute('aria-label', describePiece(p));
    });

    if (animate === false) {
      requestAnimationFrame(function () {
        pieces.forEach(function (p) {
          if (p.el) p.el.classList.remove('no-anim');
        });
      });
    }
  }

  /* ---------- 规则 ---------- */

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

  /* ---------- 状态与界面 ---------- */

  function snapshot() {
    return {
      moves: moves,
      positions: pieces.map(function (p) { return [p.row, p.col]; })
    };
  }

  function restore(snap) {
    snap.positions.forEach(function (pos, i) {
      pieces[i].row = pos[0];
      pieces[i].col = pos[1];
    });
    moves = snap.moves;
  }

  function updateHud() {
    movesEl.textContent = String(moves);
    bestEl.textContent = best == null ? '—' : String(best);
    undoBtn.disabled = history.length === 0 || phase !== 'playing';
  }

  function updateProgress() {
    var done = completedCount();
    var total = levels.length;
    progressTextEl.textContent = done + ' / ' + total;
    progressFillEl.style.width = total ? (done / total * 100) + '%' : '0%';
    progressBarEl.setAttribute('aria-valuemax', String(total));
    progressBarEl.setAttribute('aria-valuenow', String(done));
  }

  function updateHint() {
    if (phase === 'exiting') {
      hintEl.textContent = '红色小车正在驶出出口…';
      return;
    }
    if (phase === 'won') {
      hintEl.textContent = '道路畅通，红色小车已脱困。';
      return;
    }
    if (drag && drag.moved) {
      hintEl.textContent = '松手停靠，整段滑动计 1 步。';
      return;
    }
    var p = pieces.find(function (x) { return x.id === selectedId; });
    if (p) {
      hintEl.textContent = p.isTarget
        ? '已选中红色小车：用 ← → 移动，或直接拖动。'
        : '已选中' + p.name + '：用 ' + (p.orient === 'h' ? '← →' : '↑ ↓') + ' 移动，或直接拖动。';
      return;
    }
    hintEl.textContent = '拖动车辆，或点选车辆后用方向键移动。';
  }

  function selectPiece(id, focus) {
    if (phase !== 'playing') return;
    if (selectedId !== id) activeKeyMove = null;
    selectedId = id;
    pieces.forEach(function (p) {
      if (p.el) p.el.classList.toggle('selected', p.id === id);
    });
    if (focus && id) {
      var p = pieces.find(function (x) { return x.id === id; });
      if (p && p.el) p.el.focus({ preventScroll: true });
    }
    updateHint();
  }

  /* ---------- 关卡加载 / 选关弹窗 ---------- */

  function loadLevel(index, focusBoard) {
    if (index < 0 || index >= levels.length) return;
    if (winTimer) {
      clearTimeout(winTimer);
      winTimer = null;
    }
    currentIndex = index;
    level = levels[index];
    phase = 'playing';
    moves = 0;
    history = [];
    selectedId = null;
    activeKeyMove = null;
    drag = null;

    parseLevel(level);
    best = loadBest();

    var pack = packOf(level);
    var packLevels = getPackLevels(pack.id);
    var firstIdx = packLevels.length ? packLevels[0].index : index;
    var lastIdx = packLevels.length ? packLevels[packLevels.length - 1].index : index;
    levelLabel.textContent = '第 ' + (index + 1) + ' 关 · ' + level.name;
    parEl.textContent = String(level.par);
    parSideEl.textContent = String(level.par);
    pieceCountEl.textContent = String(pieces.length);
    levelNameEl.textContent = level.name;
    levelNoteEl.textContent = level.blurb || '';
    levelFootEl.textContent = pack.label + '「' + pack.name + '」· 第 ' + (firstIdx + 1) +
      (lastIdx > firstIdx ? '–' + (lastIdx + 1) : '') + ' 关';

    grid.classList.remove('is-win');
    board.classList.remove('is-win');
    stage.classList.remove('is-win');
    winLayer.hidden = true;
    confettiEl.innerHTML = '';
    if (!selectOpen) pageEl.inert = false;

    buildBoard();
    layout(false);
    updateHud();
    updateHint();
    updateProgress();
    saveLast(index);
    syncUrl();

    if (focusBoard && target && target.el) {
      target.el.focus({ preventScroll: true });
    }
  }

  function buildLevelTile(item, store) {
    var idx = item.index;
    var lv = item.lv;
    var doneBest = validBest(store[lv.id]);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-tile' + (doneBest != null ? ' is-done' : '') + (idx === currentIndex ? ' is-current' : '');
    btn.dataset.index = String(idx);
    btn.title = '第 ' + (idx + 1) + ' 关 · ' + lv.name;
    if (idx === currentIndex) btn.setAttribute('aria-current', 'true');
    btn.setAttribute('aria-label', '第 ' + (idx + 1) + ' 关，' + lv.name + '，' +
      (doneBest != null ? '已通关，最佳 ' + doneBest + ' 步' : '未通关') + '，最少 ' + lv.par + ' 步');

    var top = document.createElement('span');
    top.className = 'tile-top';
    var no = document.createElement('span');
    no.className = 'tile-no';
    no.textContent = (idx + 1 < 10 ? '0' : '') + (idx + 1);
    top.appendChild(no);

    var check = document.createElement('span');
    check.className = 'tile-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    top.appendChild(check);

    var name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = lv.name;

    var meta = document.createElement('span');
    meta.className = 'tile-meta';
    meta.textContent = doneBest != null ? '最佳 ' + doneBest + ' 步' : '最少 ' + lv.par + ' 步';

    btn.appendChild(top);
    btn.appendChild(name);
    btn.appendChild(meta);
    btn.addEventListener('click', function () { onLevelTileClick(idx); });
    return btn;
  }

  function buildLevelSelect() {
    var store = readStore();
    var doneTotal = 0;
    levels.forEach(function (lv) {
      if (validBest(store[lv.id]) != null) doneTotal++;
    });
    selectProgressText.textContent = '已通关 ' + doneTotal + ' / ' + levels.length;
    selectProgressFill.style.width = levels.length ? (doneTotal / levels.length * 100) + '%' : '0%';
    selectProgressBar.setAttribute('aria-valuemax', String(levels.length));
    selectProgressBar.setAttribute('aria-valuenow', String(doneTotal));

    selectBody.innerHTML = '';
    var frag = document.createDocumentFragment();
    var rendered = {};

    function appendPack(pack) {
      var items = getPackLevels(pack.id);
      if (!items.length || rendered[pack.id]) return;
      rendered[pack.id] = true;
      var packDone = 0;
      items.forEach(function (it) {
        if (validBest(store[it.lv.id]) != null) packDone++;
      });

      var section = document.createElement('section');
      section.className = 'pack';
      section.setAttribute('aria-label', pack.label + ' ' + pack.name);

      var head = document.createElement('div');
      head.className = 'pack-head';
      var title = document.createElement('div');
      title.className = 'pack-title';
      var label = document.createElement('span');
      label.className = 'pack-label';
      label.textContent = pack.label;
      var name = document.createElement('h3');
      name.className = 'pack-name';
      name.textContent = pack.name;
      title.appendChild(label);
      title.appendChild(name);
      if (pack.desc) {
        var desc = document.createElement('p');
        desc.className = 'pack-desc';
        desc.textContent = pack.desc;
        title.appendChild(desc);
      }
      var count = document.createElement('span');
      count.className = 'pack-count';
      count.textContent = packDone + ' / ' + items.length;
      head.appendChild(title);
      head.appendChild(count);

      var gridEl = document.createElement('div');
      gridEl.className = 'level-grid';
      items.forEach(function (it) {
        gridEl.appendChild(buildLevelTile(it, store));
      });
      section.appendChild(head);
      section.appendChild(gridEl);
      frag.appendChild(section);
    }

    getPackDefs().forEach(appendPack);
    levels.forEach(function (lv) {
      var id = lv.pack || 'all';
      if (!rendered[id]) appendPack(packOf(lv));
    });
    selectBody.appendChild(frag);
  }

  function openSelect() {
    if (selectOpen || !levels.length) return;
    if (!winLayer.hidden) resetGame();
    buildLevelSelect();
    selectOpen = true;
    selectLayer.hidden = false;
    pageEl.inert = true;

    var currentTile = selectBody.querySelector('.level-tile.is-current');
    var focusTarget = currentTile || selectCloseBtn;
    if (focusTarget && focusTarget.focus) focusTarget.focus({ preventScroll: true });
    if (currentTile && currentTile.scrollIntoView) {
      currentTile.scrollIntoView({ block: 'nearest' });
    }
  }

  function closeSelect(restoreFocus) {
    if (!selectOpen) return;
    selectOpen = false;
    selectLayer.hidden = true;
    pageEl.inert = false;
    if (restoreFocus !== false && selectBtn) {
      selectBtn.focus({ preventScroll: true });
    }
  }

  function onLevelTileClick(index) {
    if (index === currentIndex) {
      closeSelect();
      return;
    }
    closeSelect();
    loadLevel(index);
  }

  /* ---------- 拖动 ---------- */

  function onPointerDown(e, p) {
    if (phase !== 'playing') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (drag) return;
    e.preventDefault();

    selectPiece(p.id, false);
    activeKeyMove = null;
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
      delta: 0,
      moved: false
    };
    p.el.classList.add('dragging');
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
    if (!drag.moved && Math.abs(raw) > 4) {
      drag.moved = true;
      updateHint();
    }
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
    d.el.classList.remove('dragging');
    try {
      d.el.releasePointerCapture(d.pointerId);
    } catch (_) { /* 忽略 */ }
    // 先让浏览器记录当前拖拽位置，再切到目标位置，以便产生回弹 / 停靠动画
    void d.el.offsetWidth;

    if (steps !== 0) {
      history.push(snapshot());
      moves++;
      p[axis] = startAxis + steps;
      activeKeyMove = null;
      layout();
      updateHud();
      if (isSolved()) triggerWin();
      else updateHint();
    } else {
      layout();
      updateHint();
    }
  }

  function cancelDrag() {
    if (!drag) return;
    var d = drag;
    drag = null;
    d.el.classList.remove('dragging');
    try {
      d.el.releasePointerCapture(d.pointerId);
    } catch (_) { /* 忽略 */ }
    void d.el.offsetWidth;
    layout();
    updateHint();
  }

  function onPointerCancel(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    cancelDrag();
  }

  function onGridPointerDown(e) {
    if (phase !== 'playing') return;
    if (e.target.closest && e.target.closest('.car')) return;
    selectPiece(null, false);
  }

  /* ---------- 键盘 ---------- */

  function onCarKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      var id = e.currentTarget.dataset.id;
      activeKeyMove = null;
      selectPiece(id, false);
    }
  }

  function moveByKey(p, dr, dc) {
    var occ = occupancy(p.id);
    var nr = p.row + dr;
    var nc = p.col + dc;
    if (!canPlace(p, nr, nc, occ)) return;

    var dir = dc !== 0 ? (dc > 0 ? 'R' : 'L') : (dr > 0 ? 'D' : 'U');
    var sameSlide = !!activeKeyMove && activeKeyMove.id === p.id && activeKeyMove.dir === dir;
    if (!sameSlide) {
      history.push(snapshot());
      moves++;
      activeKeyMove = { id: p.id, dir: dir };
    }

    p.row = nr;
    p.col = nc;
    layout();
    updateHud();
    if (isSolved()) triggerWin();
    else updateHint();
  }

  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (selectOpen) {
      if (e.key === 'Escape' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        closeSelect();
      }
      return;
    }
    if (phase !== 'playing') return;

    var key = e.key;
    if (key === 'l' || key === 'L') {
      e.preventDefault();
      openSelect();
      return;
    }
    if (key === 'r' || key === 'R') {
      e.preventDefault();
      resetGame();
      return;
    }
    if (key === 'u' || key === 'U' || key === 'z' || key === 'Z') {
      e.preventDefault();
      undo();
      return;
    }
    if (key === 'Escape') {
      selectPiece(null, false);
      return;
    }

    var dr = 0;
    var dc = 0;
    if (key === 'ArrowLeft') dc = -1;
    else if (key === 'ArrowRight') dc = 1;
    else if (key === 'ArrowUp') dr = -1;
    else if (key === 'ArrowDown') dr = 1;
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

  /* ---------- 撤销 / 重置 / 胜利 ---------- */

  function undo() {
    if (phase !== 'playing' || history.length === 0) return;
    restore(history.pop());
    activeKeyMove = null;
    layout();
    updateHud();
    updateHint();
  }

  function resetGame() {
    if (winTimer) {
      clearTimeout(winTimer);
      winTimer = null;
    }
    phase = 'playing';
    moves = 0;
    history = [];
    selectedId = null;
    activeKeyMove = null;
    drag = null;

    pieces.forEach(function (p) {
      p.row = p.startRow;
      p.col = p.startCol;
      if (p.el) {
        p.el.classList.add('no-anim');
        p.el.classList.remove('dragging', 'selected');
      }
    });

    grid.classList.remove('is-win');
    board.classList.remove('is-win');
    stage.classList.remove('is-win');
    winLayer.hidden = true;
    confettiEl.innerHTML = '';
    if (!selectOpen) pageEl.inert = false;

    layout();
    requestAnimationFrame(function () {
      pieces.forEach(function (p) {
        if (p.el) p.el.classList.remove('no-anim');
      });
    });
    updateHud();
    updateHint();
  }

  function triggerWin() {
    if (phase !== 'playing') return;
    phase = 'exiting';
    activeKeyMove = null;
    selectedId = null;
    pieces.forEach(function (p) {
      if (p.el) p.el.classList.remove('selected', 'dragging');
    });

    var record = best == null || moves < best;
    if (record) {
      best = moves;
      saveBest(best);
      updateProgress();
    }
    updateHud();
    updateHint();

    if (prefersReducedMotion()) {
      board.classList.add('is-win');
      grid.classList.add('is-win');
      stage.classList.add('is-win');
      winTimer = setTimeout(function () {
        if (phase === 'exiting') showWin(record);
      }, 40);
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (phase !== 'exiting') return;
          board.classList.add('is-win');
          grid.classList.add('is-win');
          stage.classList.add('is-win');
        });
      });
      winTimer = setTimeout(function () {
        if (phase === 'exiting') showWin(record);
      }, 900);
    }
  }

  function showWin(record) {
    winTimer = null;
    phase = 'won';

    var desc;
    if (moves === level.par) {
      desc = '你用了 ' + moves + ' 步，正好是最少步数，干净利落。';
    } else {
      desc = '你用了 ' + moves + ' 步，最少只需 ' + level.par + ' 步' +
        (record ? '；不过已经刷新了你的最佳记录。' : '，还能再精简一些。');
    }

    var hasNext = currentIndex < levels.length - 1;
    winPrimaryBtn.textContent = hasNext
      ? '下一关 · ' + levels[currentIndex + 1].name
      : '再玩一次';
    playAgainBtn.hidden = !hasNext;

    winDescEl.textContent = desc;
    winMovesEl.textContent = String(moves);
    winParEl.textContent = String(level.par);
    winBestEl.textContent = best == null ? '—' : String(best);
    buildConfetti();

    winLayer.hidden = false;
    pageEl.inert = true;
    winPrimaryBtn.focus({ preventScroll: true });
    updateHud();
    updateHint();
    updateProgress();
  }

  function buildConfetti() {
    confettiEl.innerHTML = '';
    if (prefersReducedMotion()) return;
    var colors = ['#e64833', '#f2b544', '#4fb3a3', '#8a79e0', '#5c97e8', '#86c267', '#e78fb0', '#fff1cf'];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 30; i++) {
      var bit = document.createElement('i');
      bit.style.setProperty('--x', (Math.random() * 100).toFixed(1) + 'vw');
      bit.style.setProperty('--w', (5 + Math.random() * 6).toFixed(1) + 'px');
      bit.style.setProperty('--h', (9 + Math.random() * 8).toFixed(1) + 'px');
      bit.style.setProperty('--c', colors[i % colors.length]);
      bit.style.setProperty('--dur', (2.3 + Math.random() * 1.6).toFixed(2) + 's');
      bit.style.setProperty('--delay', (Math.random() * 0.45).toFixed(2) + 's');
      bit.style.setProperty('--dx', ((Math.random() * 2 - 1) * 140).toFixed(0) + 'px');
      bit.style.setProperty('--rot', (Math.random() * 360).toFixed(0) + 'deg');
      frag.appendChild(bit);
    }
    confettiEl.appendChild(frag);
  }

  /* ---------- 初始化 ---------- */

  function init() {
    if (!level) {
      hintEl.textContent = '关卡数据缺失，暂时无法游玩。';
      return;
    }

    grid.addEventListener('pointerdown', onGridPointerDown);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerup', finishDrag);
    document.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('blur', cancelDrag);
    document.addEventListener('keydown', onKeyDown);
    undoBtn.addEventListener('click', undo);
    resetBtn.addEventListener('click', resetGame);
    selectBtn.addEventListener('click', openSelect);
    selectCloseBtn.addEventListener('click', function () { closeSelect(); });
    selectLayer.addEventListener('click', function (e) {
      if (e.target === selectLayer) closeSelect();
    });
    playAgainBtn.addEventListener('click', function () {
      resetGame();
      resetBtn.focus({ preventScroll: true });
    });
    winPrimaryBtn.addEventListener('click', function () {
      if (currentIndex < levels.length - 1) {
        loadLevel(currentIndex + 1, true);
      } else {
        resetGame();
        resetBtn.focus({ preventScroll: true });
      }
    });
    winSelectBtn.addEventListener('click', function () {
      resetGame();
      openSelect();
    });

    loadLevel(resolveInitialIndex());

    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (!drag) layout(false);
      }).observe(grid);
    } else {
      window.addEventListener('resize', function () {
        if (!drag) layout(false);
      });
    }
  }

  init();
})();
