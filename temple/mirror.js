(function () {
  'use strict';

  var DIR_VEC = {
    E: { dx: 1, dy: 0 },
    N: { dx: 0, dy: 1 },
    W: { dx: -1, dy: 0 },
    S: { dx: 0, dy: -1 }
  };
  var SVG_VEC = {
    E: [1, 0],
    N: [0, -1],
    W: [-1, 0],
    S: [0, 1]
  };
  var MIRROR_SLASH = { E: 'N', N: 'E', W: 'S', S: 'W' };
  var MIRROR_BACK = { E: 'S', S: 'E', W: 'N', N: 'W' };
  var EXIT_SIDE = { E: 'right', N: 'top', W: 'left', S: 'bottom' };
  var SOURCE_SIDE = { E: 'left', N: 'bottom', W: 'right', S: 'top' };
  var PORT_ROT = { E: '0deg', N: '-90deg', W: '180deg', S: '90deg' };

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function mount(root, api) {
    var levels = (window.TEMPLE_DATA && window.TEMPLE_DATA.lightLevels) || [];
    var levelIndex = 0;
    var level = levels[0] || null;
    var placements = new Map();
    var gridCells = new Map();
    var checkpointKeys = new Set();
    var obstacleKeys = new Set();
    var lastResult = null;
    var won = false;
    var pendingWin = false;
    var winTimer = null;
    var nudgeTimer = null;
    var alive = true;

    root.innerHTML =
      '<div class="mirror-wrap">' +
        '<div class="mirror-arena" data-status="idle">' +
          '<div class="mirror-grid"></div>' +
          '<svg class="mirror-beam" viewBox="0 0 6 9" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
            '<g class="mirror-beam-group"></g>' +
          '</svg>' +
          '<div class="mirror-port is-source"></div>' +
          '<div class="mirror-port is-exit"></div>' +
        '</div>' +
        '<div class="stage-actions">' +
          '<button type="button" class="temple-btn ghost mirror-reset">重置</button>' +
          '<button type="button" class="temple-btn gold mirror-next" hidden>下一关</button>' +
        '</div>' +
      '</div>';

    var wrap = root.querySelector('.mirror-wrap');
    var arena = root.querySelector('.mirror-arena');
    var grid = root.querySelector('.mirror-grid');
    var beamSvg = root.querySelector('.mirror-beam');
    var beamGroup = root.querySelector('.mirror-beam-group');
    var sourcePort = root.querySelector('.mirror-port.is-source');
    var exitPort = root.querySelector('.mirror-port.is-exit');
    var resetBtn = root.querySelector('.mirror-reset');
    var nextBtn = root.querySelector('.mirror-next');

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
          return { status: 'blocked', cells: cells, hit: hit, exit: null };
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
      }
      return pts;
    }

    function cellAria(x, y, state) {
      if (state === '\\' || state === '/') return '反光镜 (' + x + ', ' + y + ')';
      return '空格 (' + x + ', ' + y + ')';
    }

    function buildGrid() {
      var W = level.width;
      var H = level.height;
      grid.textContent = '';
      grid.style.setProperty('--cols', String(W));
      grid.style.setProperty('--rows', String(H));
      grid.setAttribute('aria-label', W + ' × ' + H + ' 网格');
      arena.style.aspectRatio = W + ' / ' + H;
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

      for (var y = H - 1; y >= 0; y--) {
        for (var x = 0; x < W; x++) {
          var key = cellKey(x, y);
          var isObs = obstacleKeys.has(key);
          var isCp = !isObs && checkpointKeys.has(key);
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'lm-cell' + (isObs ? ' is-obstacle' : isCp ? ' is-checkpoint' : '');
          cell.dataset.x = String(x);
          cell.dataset.y = String(y);

          var face = document.createElement('span');
          face.className = 'lm-cell-face';
          face.setAttribute('aria-hidden', 'true');

          if (isObs) {
            cell.setAttribute('aria-disabled', 'true');
            face.innerHTML = '<span class="lm-obstacle"></span>';
            cell.setAttribute('aria-label', '障碍物 (' + x + ', ' + y + ')');
          } else if (isCp) {
            cell.setAttribute('aria-disabled', 'true');
            cell.dataset.lit = '0';
            face.innerHTML = '<span class="lm-checkpoint"><i class="lm-checkpoint-core"></i></span>';
            cell.setAttribute('aria-label', '检查点 (' + x + ', ' + y + ')，未点亮');
          } else {
            cell.dataset.mirror = '';
            face.innerHTML = '<span class="lm-mirror"><i class="lm-mirror-blade"></i></span>';
            cell.setAttribute('aria-label', cellAria(x, y, ''));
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
      el.className = 'mirror-port is-' + kind + ' is-' + side;

      var dir = kind === 'source' ? level.source.dir : level.exit.dir;
      el.innerHTML =
        '<span class="port-icon" style="--rot:' + PORT_ROT[dir] + '" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" focusable="false">' +
            '<path d="M5 12h13m0 0-4.4-4.4M18 12l-4.4 4.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</span>';
      el.setAttribute('aria-label', kind === 'source' ? '光源' : '出口');
    }

    function placePorts() {
      placePort(sourcePort, 'source', level.source, SOURCE_SIDE[level.source.dir]);
      placePort(exitPort, 'exit', level.exit, EXIT_SIDE[level.exit.dir]);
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

    function renderCells(res) {
      gridCells.forEach(function (cell, key) {
        var x = Number(cell.dataset.x);
        var y = Number(cell.dataset.y);
        if (cell.classList.contains('is-obstacle')) return;
        if (cell.classList.contains('is-checkpoint')) {
          var lit = res.hit.has(key);
          cell.classList.toggle('is-lit', lit);
          cell.dataset.lit = lit ? '1' : '0';
          cell.setAttribute('aria-label', '检查点 (' + x + ', ' + y + ')，' + (lit ? '已点亮' : '未点亮'));
        } else {
          var state = placements.get(key) || '';
          cell.dataset.mirror = state;
          cell.classList.toggle('is-back', state === '\\');
          cell.classList.toggle('is-slash', state === '/');
          cell.setAttribute('aria-label', cellAria(x, y, state));
        }
      });
    }

    function clearWinState() {
      if (winTimer) {
        clearTimeout(winTimer);
        winTimer = null;
      }
      pendingWin = false;
      won = false;
      arena.classList.remove('is-win');
      wrap.classList.remove('is-won');
      nextBtn.hidden = true;
    }

    function showWin() {
      winTimer = null;
      if (!alive) return;
      pendingWin = false;
      won = true;
      if (levelIndex === levels.length - 1) api.complete();
      wrap.classList.add('is-won');
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }

    function triggerWin() {
      if (pendingWin || won) return;
      pendingWin = true;
      arena.classList.add('is-win');
      var delay = prefersReducedMotion() ? 60 : 680;
      winTimer = setTimeout(showWin, delay);
    }

    function refresh() {
      var res = simulate();
      lastResult = res;
      renderBeam(res);
      renderCells(res);
      if (res.status === 'win' && !won && !pendingWin) triggerWin();
    }

    function nudge(cell) {
      if (!cell) return;
      if (nudgeTimer) clearTimeout(nudgeTimer);
      var prev = grid.querySelector('.lm-cell.is-nudge');
      if (prev) prev.classList.remove('is-nudge');
      cell.classList.remove('is-nudge');
      void cell.offsetWidth;
      cell.classList.add('is-nudge');
      nudgeTimer = setTimeout(function () {
        cell.classList.remove('is-nudge');
        nudgeTimer = null;
      }, 420);
    }

    function handleCell(cell) {
      if (won || pendingWin || !level) return;
      if (cell.classList.contains('is-obstacle') || cell.classList.contains('is-checkpoint')) {
        nudge(cell);
        return;
      }
      var key = cellKey(Number(cell.dataset.x), Number(cell.dataset.y));
      var state = placements.get(key) || '';
      if (state === '' && placements.size >= level.limit) {
        nudge(cell);
        return;
      }
      if (state === '') placements.set(key, '\\');
      else if (state === '\\') placements.set(key, '/');
      else placements.delete(key);
      refresh();
    }

    function resetBoard() {
      if (!level) return;
      clearWinState();
      placements.clear();
      refresh();
    }

    function loadLevel(index) {
      clearWinState();
      placements.clear();
      lastResult = null;
      levelIndex = Math.max(0, Math.min(levels.length - 1, index));
      level = levels[levelIndex];
      if (!level) return;
      buildGrid();
      placePorts();
      refresh();
    }

    grid.addEventListener('click', function (e) {
      var cell = e.target.closest ? e.target.closest('.lm-cell') : null;
      if (!cell || !grid.contains(cell)) return;
      handleCell(cell);
    });

    resetBtn.addEventListener('click', resetBoard);
    nextBtn.addEventListener('click', function () {
      if (!won) return;
      if (levelIndex < levels.length - 1) {
        loadLevel(levelIndex + 1);
        var first = grid.querySelector('.lm-cell:not(.is-obstacle):not(.is-checkpoint)');
        if (first) first.focus({ preventScroll: true });
      } else {
        api.next();
      }
    });

    if (!levels.length) {
      grid.innerHTML = '<p class="temple-empty">—</p>';
    } else {
      loadLevel(0);
    }

    return {
      destroy: function () {
        alive = false;
        if (winTimer) clearTimeout(winTimer);
        if (nudgeTimer) clearTimeout(nudgeTimer);
      }
    };
  }

  window.TempleMirror = { mount: mount };
})();
