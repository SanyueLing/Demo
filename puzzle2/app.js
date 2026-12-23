(function () {
  'use strict';

  var levels = Array.isArray(window.LIGHT_LEVELS) ? window.LIGHT_LEVELS : [];
  var BEST_KEY = 'wig.puzzle2.best.v1';
  var LAST_KEY = 'wig.puzzle2.last.v1';

  // 方向：E 向右 / N 向上 / W 向左 / S 向下（y 向上坐标系）
  var DIR_VEC = {
    E: { dx: 1, dy: 0 },
    N: { dx: 0, dy: 1 },
    W: { dx: -1, dy: 0 },
    S: { dx: 0, dy: -1 }
  };
  // SVG 坐标系 y 向下
  var SVG_VEC = {
    E: [1, 0],
    N: [0, -1],
    W: [-1, 0],
    S: [0, 1]
  };
  var MIRROR_SLASH = { E: 'N', N: 'E', W: 'S', S: 'W' };   // '/'
  var MIRROR_BACK = { E: 'S', S: 'E', W: 'N', N: 'W' };    // '\'
  var DIR_LABEL = { E: '向右', N: '向上', W: '向左', S: '向下' };
  var SIDE_LABEL = { left: '左侧', right: '右侧', top: '上侧', bottom: '下侧' };
  var EXIT_SIDE = { E: 'right', N: 'top', W: 'left', S: 'bottom' };
  var SOURCE_SIDE = { E: 'left', N: 'bottom', W: 'right', S: 'top' };
  var PORT_ROT = { E: '0deg', N: '-90deg', W: '180deg', S: '90deg' };

  var pageEl = document.getElementById('page');
  var grid = document.getElementById('grid');
  var board = document.getElementById('board');
  var arena = document.getElementById('arena');
  var beamSvg = document.getElementById('beamSvg');
  var beamGroup = document.getElementById('beamGroup');
  var sourcePort = document.getElementById('sourcePort');
  var exitPort = document.getElementById('exitPort');

  var levelLabel = document.getElementById('levelLabel');
  var checkVal = document.getElementById('checkVal');
  var mirrorVal = document.getElementById('mirrorVal');
  var bestVal = document.getElementById('bestVal');
  var hintEl = document.getElementById('hintLine');
  var prevBtn = document.getElementById('prevBtn');
  var resetBtn = document.getElementById('resetBtn');
  var nextBtn = document.getElementById('nextBtn');

  var levelNameEl = document.getElementById('levelName');
  var levelNoteEl = document.getElementById('levelNote');
  var sizeFactEl = document.getElementById('sizeFact');
  var cpFactEl = document.getElementById('cpFact');
  var limitFactEl = document.getElementById('limitFact');
  var bestFactEl = document.getElementById('bestFact');
  var sourceFactEl = document.getElementById('sourceFact');
  var exitFactEl = document.getElementById('exitFact');
  var obstacleFactEl = document.getElementById('obstacleFact');
  var progressTextEl = document.getElementById('progressText');
  var progressBarEl = document.getElementById('progressBar');
  var progressFillEl = document.getElementById('progressFill');
  var levelListEl = document.getElementById('levelList');

  var winLayer = document.getElementById('winLayer');
  var sparksEl = document.getElementById('sparks');
  var winDescEl = document.getElementById('winDesc');
  var winUsedEl = document.getElementById('winUsed');
  var winLimitEl = document.getElementById('winLimit');
  var winChecksEl = document.getElementById('winChecks');
  var winBestEl = document.getElementById('winBest');
  var winPrimaryBtn = document.getElementById('winPrimaryBtn');
  var playAgainBtn = document.getElementById('playAgainBtn');

  var currentIndex = 0;
  var level = levels[0] || null;
  var placements = new Map();   // "x,y" -> '\' | '/'
  var gridCells = new Map();    // "x,y" -> cell button
  var checkpointKeys = new Set();
  var obstacleKeys = new Set();
  var notice = null;            // { text } 临时提示（检查点 / 障碍物 / 达上限）
  var lastResult = null;
  var won = false;
  var pendingWin = false;
  var winTimer = 0;

  /* ---------- 偏好 ---------- */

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
    return Number.isInteger(value) && value >= 0 ? value : null;
  }

  function getBestFor(id) {
    return validBest(readStore()[id]);
  }

  function saveBest(id, value) {
    var data = readStore();
    var prev = validBest(data[id]);
    if (prev == null || value < prev) {
      data[id] = value;
      writeStore(data);
    }
  }

  function solvedCount() {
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

  /* ---------- 光线模拟 ---------- */

  function cellKey(x, y) {
    return x + ',' + y;
  }

  function simulate() {
    var x = level.source.x;
    var y = level.source.y;
    var dir = level.source.dir;
    var hit = new Set();
    var visited = new Set();
    var cells = [];
    var maxSteps = level.width * level.height * 4 + 16;

    for (var guard = 0; guard < maxSteps; guard++) {
      var key = cellKey(x, y);
      var stateKey = key + ':' + dir;
      if (visited.has(stateKey)) {
        return { status: 'loop', cells: cells, hit: hit, exit: null };
      }
      visited.add(stateKey);
      cells.push({ x: x, y: y });
      if (checkpointKeys.has(key)) hit.add(key);

      var mirror = placements.get(key);
      if (mirror === '/') dir = MIRROR_SLASH[dir];
      else if (mirror === '\\') dir = MIRROR_BACK[dir];

      var vec = DIR_VEC[dir];
      var nx = x + vec.dx;
      var ny = y + vec.dy;
      if (nx < 0 || nx >= level.width || ny < 0 || ny >= level.height) {
        var exit = { x: x, y: y, dir: dir };
        var viaExit = level.exit.x === x && level.exit.y === y && level.exit.dir === dir;
        if (!viaExit) return { status: 'wrongExit', cells: cells, hit: hit, exit: exit };
        if (hit.size !== checkpointKeys.size) return { status: 'notAll', cells: cells, hit: hit, exit: exit };
        return { status: 'win', cells: cells, hit: hit, exit: exit };
      }
      if (obstacleKeys.has(cellKey(nx, ny))) {
        return { status: 'blocked', cells: cells, hit: hit, exit: null, blocked: { x: x, y: y, dir: dir, cellX: nx, cellY: ny } };
      }
      x = nx;
      y = ny;
    }
    return { status: 'loop', cells: cells, hit: hit, exit: null };
  }

  function buildBeamPoints(res) {
    var H = level.height;
    var pts = [];
    var sv = SVG_VEC[level.source.dir];
    var sx = level.source.x + 0.5;
    var sy = H - 1 - level.source.y + 0.5;
    pts.push([sx - sv[0] * 0.5, sy - sv[1] * 0.5]);
    res.cells.forEach(function (c) {
      pts.push([c.x + 0.5, H - 1 - c.y + 0.5]);
    });
    if (res.exit) {
      var ev = SVG_VEC[res.exit.dir];
      var last = pts[pts.length - 1];
      pts.push([last[0] + ev[0] * 0.5, last[1] + ev[1] * 0.5]);
    } else if (res.blocked) {
      var bv = SVG_VEC[res.blocked.dir];
      var bLast = pts[pts.length - 1];
      pts.push([bLast[0] + bv[0] * 0.5, bLast[1] + bv[1] * 0.5]);
    }
    return pts;
  }

  /* ---------- 界面构建 ---------- */

  function mirrorAria(x, y, state) {
    if (state === '\\') return '反光镜 (' + x + ', ' + y + ')，左上到右下，点击旋转';
    if (state === '/') return '反光镜 (' + x + ', ' + y + ')，左下到右上，点击清空';
    return '空格 (' + x + ', ' + y + ')，点击放置反光镜';
  }

  function checkpointAria(x, y, lit) {
    return '检查点 (' + x + ', ' + y + ')，' + (lit ? '已点亮' : '未点亮');
  }

  function obstacleAria(x, y) {
    return '障碍物 (' + x + ', ' + y + ')，光线无法通过，不能放置镜子';
  }

  function buildGrid() {
    var W = level.width;
    var H = level.height;
    grid.textContent = '';
    grid.style.setProperty('--cols', String(W));
    grid.style.setProperty('--rows', String(H));
    grid.setAttribute('aria-label', W + ' × ' + H + ' 光路网格');
    board.style.aspectRatio = W + ' / ' + H;
    beamSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    beamGroup.textContent = '';

    gridCells = new Map();
    checkpointKeys = new Set();
    obstacleKeys = new Set();
    level.checkpoints.forEach(function (p) {
      checkpointKeys.add(cellKey(p[0], p[1]));
    });
    (level.obstacles || []).forEach(function (p) {
      obstacleKeys.add(cellKey(p[0], p[1]));
    });

    // 视觉上从上往下排列（数据坐标 y 向上，(0,0) 在左下角）
    for (var y = H - 1; y >= 0; y--) {
      for (var x = 0; x < W; x++) {
        var key = cellKey(x, y);
        var isObs = obstacleKeys.has(key);
        var isCp = !isObs && checkpointKeys.has(key);
        var cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cell' + (isObs ? ' is-obstacle' : isCp ? ' is-checkpoint' : '');
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);

        var face = document.createElement('span');
        face.className = 'cell-face';
        face.setAttribute('aria-hidden', 'true');

        if (isObs) {
          cell.setAttribute('aria-disabled', 'true');
          face.innerHTML = '<span class="obstacle"></span>';
          cell.setAttribute('aria-label', obstacleAria(x, y));
        } else if (isCp) {
          cell.setAttribute('aria-disabled', 'true');
          cell.dataset.lit = '0';
          face.innerHTML = '<span class="checkpoint"><i class="checkpoint-core"></i></span>';
          cell.setAttribute('aria-label', checkpointAria(x, y, false));
        } else {
          cell.dataset.mirror = '';
          face.innerHTML = '<span class="mirror"><i class="mirror-blade"></i></span>';
          cell.setAttribute('aria-label', mirrorAria(x, y, ''));
        }

        cell.appendChild(face);
        grid.appendChild(cell);
        gridCells.set(key, cell);
      }
    }
  }

  function placePort(el, kind, cell, side) {
    var W = level.width;
    var H = level.height;
    var xPct;
    var yPct;
    if (side === 'left') {
      xPct = (cell.x / W) * 100;
      yPct = (1 - (cell.y + 0.5) / H) * 100;
    } else if (side === 'right') {
      xPct = ((cell.x + 1) / W) * 100;
      yPct = (1 - (cell.y + 0.5) / H) * 100;
    } else if (side === 'top') {
      xPct = ((cell.x + 0.5) / W) * 100;
      yPct = (1 - (cell.y + 1) / H) * 100;
    } else {
      xPct = ((cell.x + 0.5) / W) * 100;
      yPct = (1 - cell.y / H) * 100;
    }
    el.style.left = xPct + '%';
    el.style.top = yPct + '%';
    el.className = 'port port-' + kind + ' is-' + side;

    var dir = kind === 'source' ? level.source.dir : level.exit.dir;
    var label = kind === 'source' ? '光源' : '出口';
    el.innerHTML =
      '<span class="port-icon" style="--rot:' + PORT_ROT[dir] + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
          '<path d="M6 12h10m0 0-3.6-3.6M16 12l-3.6 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</span>' +
      '<span class="port-label" aria-hidden="true">' + label + '</span>';

    var aria = kind === 'source'
      ? '光源：' + SIDE_LABEL[side] + ' (' + cell.x + ', ' + cell.y + ')，光线' + DIR_LABEL[dir]
      : '出口：' + SIDE_LABEL[side] + ' (' + cell.x + ', ' + cell.y + ')，光线须' + DIR_LABEL[dir] + '射出';
    el.setAttribute('aria-label', aria);
  }

  function placePorts() {
    placePort(sourcePort, 'source', level.source, SOURCE_SIDE[level.source.dir]);
    placePort(exitPort, 'exit', level.exit, EXIT_SIDE[level.exit.dir]);
  }

  function bestText(best) {
    return best == null ? '—' : best + ' 面';
  }

  function buildLevelList() {
    var store = readStore();
    levelListEl.textContent = '';
    levels.forEach(function (lv, i) {
      var best = validBest(store[lv.id]);
      var done = best != null;
      var isCurrent = i === currentIndex;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-row' + (isCurrent ? ' is-current' : '') + (done ? ' is-done' : '');
      btn.dataset.index = String(i);
      if (isCurrent) btn.setAttribute('aria-current', 'true');
      btn.setAttribute('aria-label',
        '第 ' + (i + 1) + ' 关，' + lv.name + '，' +
        (done ? '已通关，最佳 ' + best + ' 面镜子' : '未通关') +
        (isCurrent ? '，当前关卡' : ''));

      var no = document.createElement('span');
      no.className = 'row-no';
      no.textContent = String(i + 1).padStart(2, '0');

      var name = document.createElement('span');
      name.className = 'row-name';
      name.textContent = lv.name;

      var meta = document.createElement('span');
      meta.className = 'row-meta';
      meta.textContent = done ? '最佳 ' + best + ' 面' : '未通关';

      var check = document.createElement('span');
      check.className = 'row-check';
      check.setAttribute('aria-hidden', 'true');
      check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

      btn.appendChild(no);
      btn.appendChild(name);
      btn.appendChild(meta);
      btn.appendChild(check);

      btn.addEventListener('click', function () {
        if (i === currentIndex) return;
        loadLevel(i, true);
      });
      levelListEl.appendChild(btn);
    });
  }

  function updateSide() {
    var best = getBestFor(level.id);
    levelNameEl.textContent = level.name;
    levelNoteEl.textContent = level.blurb;
    sizeFactEl.textContent = level.width + ' × ' + level.height;
    cpFactEl.textContent = level.checkpoints.length + ' 个';
    limitFactEl.textContent = level.limit + ' 面';
    bestFactEl.textContent = bestText(best);

    sourceFactEl.textContent = '(' + level.source.x + ', ' + level.source.y + ') ' +
      SIDE_LABEL[SOURCE_SIDE[level.source.dir]] + ' · ' + DIR_LABEL[level.source.dir];
    exitFactEl.textContent = '(' + level.exit.x + ', ' + level.exit.y + ') ' +
      SIDE_LABEL[EXIT_SIDE[level.exit.dir]] + ' · ' + DIR_LABEL[level.exit.dir];
    obstacleFactEl.textContent = ((level.obstacles && level.obstacles.length) || 0) + ' 格';

    var solved = solvedCount();
    progressTextEl.textContent = solved + ' / ' + levels.length;
    progressBarEl.setAttribute('aria-valuemax', String(levels.length));
    progressBarEl.setAttribute('aria-valuenow', String(solved));
    progressFillEl.style.width = (levels.length ? (solved / levels.length) * 100 : 0) + '%';

    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= levels.length - 1;
  }

  function updateHud(res) {
    levelLabel.textContent = '第 ' + (currentIndex + 1) + ' 关 · ' + level.name;
    checkVal.textContent = res.hit.size + ' / ' + level.checkpoints.length;
    mirrorVal.textContent = placements.size + ' / ' + level.limit;
    mirrorVal.classList.toggle('is-full', placements.size >= level.limit);
    bestVal.textContent = bestText(getBestFor(level.id));
  }

  function hintFor(res) {
    if (notice) return { text: notice.text, tone: 'warn' };
    if (res.status === 'win') {
      return { text: '光束点亮全部 ' + level.checkpoints.length + ' 个检查点，并从出口射出。', tone: 'win' };
    }
    if (res.status === 'notAll') {
      return { text: '光束已从出口射出，但还有 ' + (level.checkpoints.length - res.hit.size) + ' 个检查点未点亮。', tone: 'warn' };
    }
    if (res.status === 'blocked') {
      return { text: '光线撞上了障碍物，无法通过。', tone: 'warn' };
    }
    if (res.status === 'wrongExit') {
      if (res.exit.x === level.exit.x && res.exit.y === level.exit.y) {
        return { text: '光束经过了出口格，但应从「' + DIR_LABEL[level.exit.dir] + '」射出。', tone: 'warn' };
      }
      return { text: '光束从网格' + SIDE_LABEL[EXIT_SIDE[res.exit.dir]] + '离开了，需要让它从指定出口射出。', tone: 'warn' };
    }
    if (res.status === 'loop') {
      return { text: '光线在镜面之间绕成了循环，没能离开网格。', tone: 'warn' };
    }
    return { text: '点击空格放置反光镜，把光束引向检查点。', tone: 'info' };
  }

  function updateHint(res) {
    var hint = hintFor(res);
    if (hintEl.textContent !== hint.text) hintEl.textContent = hint.text;
    hintEl.classList.toggle('is-warn', hint.tone === 'warn');
    hintEl.classList.toggle('is-win', hint.tone === 'win');
  }

  function renderCells(res) {
    gridCells.forEach(function (cell, key) {
      var x = Number(cell.dataset.x);
      var y = Number(cell.dataset.y);
      if (cell.classList.contains('is-obstacle')) {
        return;
      }
      if (cell.classList.contains('is-checkpoint')) {
        var lit = res.hit.has(key);
        cell.classList.toggle('is-lit', lit);
        cell.dataset.lit = lit ? '1' : '0';
        cell.setAttribute('aria-label', checkpointAria(x, y, lit));
      } else {
        var state = placements.get(key) || '';
        cell.dataset.mirror = state;
        cell.setAttribute('aria-label', mirrorAria(x, y, state));
      }
    });
  }

  function renderBeam(res) {
    var pts = buildBeamPoints(res);
    var status = res.status === 'wrongExit' ? 'wrong' : res.status === 'notAll' ? 'notAll' : res.status;
    arena.dataset.status = status;
    if (!pts.length) {
      beamGroup.textContent = '';
      return;
    }
    var str = pts.map(function (p) {
      return p[0].toFixed(3) + ',' + p[1].toFixed(3);
    }).join(' ');
    var start = pts[0];
    var end = pts[pts.length - 1];
    beamGroup.innerHTML =
      '<polyline class="beam-glow" points="' + str + '"/>' +
      '<polyline class="beam-core" points="' + str + '"/>' +
      '<polyline class="beam-flow" points="' + str + '"/>' +
      '<circle class="beam-dot beam-dot-start" cx="' + start[0].toFixed(3) + '" cy="' + start[1].toFixed(3) + '" r="0.05"/>' +
      '<circle class="beam-dot beam-dot-end" cx="' + end[0].toFixed(3) + '" cy="' + end[1].toFixed(3) + '" r="0.075"/>';
  }

  /* ---------- 结算 ---------- */

  function buildSparks() {
    sparksEl.textContent = '';
    if (prefersReducedMotion()) return;
    var colors = ['#ffcf6a', '#5fe3c0', '#ffe9b0', '#8fd8ff'];
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      var size = 4 + (i % 4) * 1.5;
      s.style.left = ((i * 37 + 11) % 100) + '%';
      s.style.top = (22 + ((i * 53) % 68)) + '%';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', ((i % 7) - 3) * 16 + 'px');
      s.style.setProperty('--dur', (1.5 + (i % 5) * 0.28) + 's');
      s.style.setProperty('--delay', ((i % 6) * 0.1) + 's');
      sparksEl.appendChild(s);
    }
  }

  function showWin(used, isRecord) {
    var lv = level;
    var hasNext = currentIndex < levels.length - 1;
    var best = getBestFor(lv.id);
    winDescEl.textContent = isRecord
      ? '用 ' + used + ' 面镜子点亮了 ' + lv.checkpoints.length + ' 个检查点，并刷新了本关的最佳纪录。'
      : '用 ' + used + ' 面镜子点亮了 ' + lv.checkpoints.length + ' 个检查点，光束从指定出口顺利射出。';
    winUsedEl.textContent = used + ' 面';
    winLimitEl.textContent = lv.limit + ' 面';
    winChecksEl.textContent = lv.checkpoints.length + ' / ' + lv.checkpoints.length;
    winBestEl.textContent = bestText(best);
    winPrimaryBtn.textContent = hasNext ? '下一关 · ' + levels[currentIndex + 1].name : '再玩一次';
    playAgainBtn.hidden = !hasNext;
    buildSparks();
    winLayer.hidden = false;
    pageEl.inert = true;
    winPrimaryBtn.focus({ preventScroll: true });
  }

  function triggerWin() {
    pendingWin = true;
    var used = placements.size;
    var prevBest = getBestFor(level.id);
    saveBest(level.id, used);
    var isRecord = prevBest == null || used < prevBest;
    updateHud(lastResult);
    updateSide();
    buildLevelList();
    var delay = prefersReducedMotion() ? 60 : 700;
    clearTimeout(winTimer);
    winTimer = setTimeout(function () {
      pendingWin = false;
      won = true;
      showWin(used, isRecord);
    }, delay);
  }

  function refresh() {
    var res = simulate();
    lastResult = res;
    renderBeam(res);
    renderCells(res);
    updateHud(res);
    updateHint(res);
    if (res.status === 'win' && !won && !pendingWin && winLayer.hidden) {
      triggerWin();
    }
  }

  /* ---------- 交互 ---------- */

  function handleCell(cell) {
    if (won || pendingWin) return;

    if (cell.classList.contains('is-obstacle')) {
      notice = { text: '障碍物挡住了去路，不能放置镜子。' };
      cell.classList.remove('is-nudge');
      void cell.offsetWidth;
      cell.classList.add('is-nudge');
      if (lastResult) updateHint(lastResult);
      return;
    }

    if (cell.classList.contains('is-checkpoint')) {
      notice = { text: '检查点是固定点位，不能放置镜子。' };
      cell.classList.remove('is-nudge');
      void cell.offsetWidth;
      cell.classList.add('is-nudge');
      if (lastResult) updateHint(lastResult);
      return;
    }

    var key = cellKey(Number(cell.dataset.x), Number(cell.dataset.y));
    var state = placements.get(key) || '';
    notice = null;

    if (state === '') {
      if (placements.size >= level.limit) {
        notice = { text: '已到上限，最多放置 ' + level.limit + ' 面镜子。' };
        if (lastResult) updateHint(lastResult);
        return;
      }
      placements.set(key, '\\');
    } else if (state === '\\') {
      placements.set(key, '/');
    } else {
      placements.delete(key);
    }
    refresh();
  }

  function focusBoard() {
    var first = grid.querySelector('.cell:not(.is-checkpoint):not(.is-obstacle)');
    if (first) first.focus({ preventScroll: true });
  }

  function clearWinState() {
    clearTimeout(winTimer);
    pendingWin = false;
    won = false;
    notice = null;
    winLayer.hidden = true;
    sparksEl.textContent = '';
    pageEl.inert = false;
  }

  function resetBoard(shouldFocus) {
    clearWinState();
    placements.clear();
    refresh();
    if (shouldFocus) focusBoard();
  }

  function loadLevel(index, shouldFocus) {
    clearWinState();
    placements.clear();
    lastResult = null;
    currentIndex = Math.max(0, Math.min(levels.length - 1, index));
    level = levels[currentIndex];
    buildGrid();
    placePorts();
    buildLevelList();
    updateSide();
    saveLast(currentIndex);
    syncUrl();
    refresh();
    if (shouldFocus) focusBoard();
  }

  /* ---------- 初始化 ---------- */

  function init() {
    if (!levels.length) {
      hintEl.textContent = '关卡数据加载失败。';
      return;
    }

    grid.addEventListener('click', function (e) {
      var cell = e.target.closest ? e.target.closest('.cell') : null;
      if (!cell || !grid.contains(cell)) return;
      handleCell(cell);
    });

    resetBtn.addEventListener('click', function () {
      resetBoard(true);
    });
    prevBtn.addEventListener('click', function () {
      if (currentIndex > 0) loadLevel(currentIndex - 1, true);
    });
    nextBtn.addEventListener('click', function () {
      if (currentIndex < levels.length - 1) loadLevel(currentIndex + 1, true);
    });

    winPrimaryBtn.addEventListener('click', function () {
      if (currentIndex < levels.length - 1) loadLevel(currentIndex + 1, true);
      else resetBoard(true);
    });
    playAgainBtn.addEventListener('click', function () {
      resetBoard(true);
    });

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'r' && e.key !== 'R') return;
      if (won || pendingWin || !winLayer.hidden) return;
      e.preventDefault();
      resetBoard(true);
    });

    loadLevel(resolveInitialIndex(), false);
  }

  init();
})();
