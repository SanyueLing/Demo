(function () {
  'use strict';

  var TIER_NAMES = { gold: '金宝箱', silver: '银宝箱', bronze: '铜宝箱' };

  var ICON_PLAYER =
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="15" r="7.5" fill="#ffd98a"/>' +
      '<path d="M9 42c0-9.6 6.3-16 15-16s15 6.4 15 16v1.5H9Z" fill="#5fe3c0"/>' +
      '<path d="M16 41.5c2.6-4.4 7-6.8 12.5-6.8 3 0 6 1 8.4 2.8" fill="none" stroke="rgba(10,22,32,.28)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="24" cy="15" r="7.5" fill="none" stroke="rgba(10,22,32,.25)" stroke-width="1.6"/>' +
    '</svg>';

  var ICON_ENEMY =
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<path d="M13 10.5 16.5 23M35 10.5 31.5 23" fill="none" stroke="#ff9d8a" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M11 23c0-4.4 5.8-7.5 13-7.5s13 3.1 13 7.5v7.2C37 38 31.2 43 24 43s-13-5-13-12.8Z" fill="#e25f4b"/>' +
      '<circle cx="18.5" cy="26.5" r="3.2" fill="#1a1412"/>' +
      '<circle cx="29.5" cy="26.5" r="3.2" fill="#1a1412"/>' +
      '<path d="M18 35.6c4 3 8 3 12 0" fill="none" stroke="#1a1412" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M15 24c1.8-1.5 4.2-1.5 6 0M27 24c1.8-1.5 4.2-1.5 6 0" fill="none" stroke="#ffb7a8" stroke-width="1.7" stroke-linecap="round"/>' +
    '</svg>';

  var ICON_CHEST =
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<rect x="7" y="21" width="34" height="20" rx="5" fill="var(--chest-main)"/>' +
      '<path d="M7 24c0-7 6.2-12 17-12s17 5 17 12v3H7Z" fill="var(--chest-lid)"/>' +
      '<rect x="7" y="25" width="34" height="2.6" fill="rgba(24,18,12,.28)"/>' +
      '<rect x="20.5" y="26" width="7" height="9" rx="2" fill="rgba(24,18,12,.55)"/>' +
      '<circle cx="24" cy="30" r="1.8" fill="var(--chest-lid)"/>' +
      '<path d="M11 25.2c0-4.4 4.4-8 10.5-9.2" fill="none" stroke="var(--chest-trim)" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>' +
    '</svg>';

  var ICON_TRAP =
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<path d="M10 30 15.5 16 20 30M19.5 30 25 10l6 20M30.5 30 35 17l4.5 13" fill="#ffb347" stroke="rgba(24,16,8,.25)" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<rect x="6" y="30" width="36" height="9" rx="4.5" fill="#3a2a1c"/>' +
      '<path d="M10 34.5h28" stroke="rgba(255,255,255,.14)" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  var ICON_EXIT =
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<path d="M12 41V18c0-5.6 4.7-10 12-10s12 4.4 12 10v23" fill="none" stroke="#5fe3c0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M18 41V21c0-3.6 2.5-6.3 6-6.3s6 2.7 6 6.3v20Z" fill="rgba(95,227,192,.22)"/>' +
      '<path d="M24 24.5v11m0 0-4-4M24 35.5l4-4" fill="none" stroke="#c9fff2" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="8" y="40" width="32" height="3.4" rx="1.7" fill="rgba(95,227,192,.55)"/>' +
    '</svg>';

  var ICON_GEM =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M5 4h14l3 5-10 11L2 9z" fill="currentColor"/>' +
      '<path d="M2 9h20M9 4l-2 5 5 11 5-11-2-5M12 4 9 9l3 11 3-11-3-5" fill="none" stroke="rgba(8,31,28,.35)" stroke-width="1"/>' +
    '</svg>';

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function heartSvg(filled) {
    return '<svg class="t-heart' + (filled ? '' : ' is-empty') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M12 21s-7.1-4.4-9.4-8.3C.8 9.4 2.6 5.5 6.2 5.5c2 0 3.4 1 4.4 2.5 1-1.5 2.4-2.5 4.4-2.5 3.6 0 5.4 3.9 3.6 7.2C19.1 16.6 12 21 12 21Z" fill="currentColor"/></svg>';
  }

  function mount(root, api) {
    var Engine = window.TreasureEngine;
    var DATA = window.TEMPLE_TREASURE_DATA;
    if (!Engine || !DATA) {
      root.innerHTML = '<p class="temple-empty">—</p>';
      return { destroy: function () {} };
    }

    var alive = true;
    var game = Engine.createGame({ data: DATA });
    var cellEls = [];
    var nudgeTimer = null;
    var toastTimer = null;
    var resultTimer = null;
    var hitTimer = null;
    var showToken = 0;
    var animationToken = 0;
    var isAnimating = false;
    var currentResult = null;

    root.innerHTML =
      '<div class="treasure-wrap">' +
        '<div class="treasure-hud">' +
          '<span class="treasure-turn">第 1 回合</span>' +
          '<div class="treasure-hearts" role="img" aria-label="生命 5 / 5"></div>' +
          '<div class="treasure-wealth" aria-label="宝物价值 0 / 1000，需超过 1000 才能离开">' +
            '<span class="treasure-gem" aria-hidden="true">' + ICON_GEM + '</span>' +
            '<span class="treasure-wealth-text">' +
              '<strong class="treasure-value">0/1000</strong>' +
              '<span class="treasure-goal">需超过 1000</span>' +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="treasure-arena" data-status="playing">' +
          '<div class="treasure-grid" aria-label="10 × 10 寻宝网格"></div>' +
          '<div class="treasure-toast" role="status" aria-live="polite" hidden>' +
            '<span class="treasure-toast-title"></span>' +
            '<span class="treasure-toast-sub"></span>' +
          '</div>' +
          '<div class="treasure-lose" hidden>' +
            '<div class="treasure-lose-card">' +
              '<p class="treasure-lose-title">倒在了寻宝路上</p>' +
              '<button type="button" class="temple-btn gold treasure-retry">重来</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="stage-actions">' +
          '<button type="button" class="temple-btn ghost treasure-new">新地图</button>' +
        '</div>' +
      '</div>';

    var wrap = root.querySelector('.treasure-wrap');
    var arena = root.querySelector('.treasure-arena');
    var gridEl = root.querySelector('.treasure-grid');
    var turnEl = root.querySelector('.treasure-turn');
    var hpEl = root.querySelector('.treasure-hearts');
    var valueWrapEl = root.querySelector('.treasure-wealth');
    var valueEl = root.querySelector('.treasure-value');
    var toastEl = root.querySelector('.treasure-toast');
    var toastTitleEl = root.querySelector('.treasure-toast-title');
    var toastSubEl = root.querySelector('.treasure-toast-sub');
    var loseEl = root.querySelector('.treasure-lose');
    var retryBtn = root.querySelector('.treasure-retry');
    var newBtn = root.querySelector('.treasure-new');

    function enemyAt(state, x, y) {
      for (var i = 0; i < state.enemies.length; i++) {
        if (state.enemies[i].x === x && state.enemies[i].y === y) return state.enemies[i];
      }
      return null;
    }

    function chestAt(state, x, y) {
      for (var i = 0; i < state.chests.length; i++) {
        if (state.chests[i].x === x && state.chests[i].y === y) return state.chests[i];
      }
      return null;
    }

    function trapAt(state, x, y) {
      for (var i = 0; i < state.traps.length; i++) {
        if (state.traps[i].x === x && state.traps[i].y === y) return state.traps[i];
      }
      return null;
    }

    function isReachable(state, x, y) {
      if (state.status !== 'playing') return false;
      var dx = Math.abs(state.player.x - x);
      var dy = Math.abs(state.player.y - y);
      return dx + dy === 1 && !enemyAt(state, x, y);
    }

    function buildGrid() {
      var state = game.state;
      gridEl.style.setProperty('--size', state.size);
      gridEl.setAttribute('aria-label', state.size + ' × ' + state.size + ' 寻宝网格');
      gridEl.innerHTML = '';
      cellEls = [];
      for (var row = 0; row < state.size; row++) {
        var y = state.size - 1 - row;
        for (var x = 0; x < state.size; x++) {
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 't-cell';
          cell.dataset.x = String(x);
          cell.dataset.y = String(y);
          gridEl.appendChild(cell);
          cellEls.push(cell);
        }
      }
    }

    function renderCells(state) {
      var idx = 0;
      for (var row = 0; row < state.size; row++) {
        var y = state.size - 1 - row;
        for (var x = 0; x < state.size; x++) {
          var el = cellEls[idx++];
          if (!el) continue;
          var enemy = enemyAt(state, x, y);
          var chest = chestAt(state, x, y);
          var trap = trapAt(state, x, y);
          var isExit = state.exit.x === x && state.exit.y === y;
          var isPlayer = state.player.x === x && state.player.y === y;
          var classes = ['t-cell'];
          var icon = '';
          var aria;

          if (isExit) classes.push('is-exit');
          if (chest) classes.push('is-chest', 'is-' + chest.tier);
          if (trap) classes.push('is-trap');
          if (enemy) {
            classes.push('is-enemy');
            if (enemy.rest > 0) classes.push('is-resting');
          }
          if (isPlayer) classes.push('is-player');
          if (isReachable(state, x, y)) classes.push('is-reachable');

          if (isPlayer && isExit) {
            icon = ICON_PLAYER;
            aria = '你的角色与出口 (' + x + ', ' + y + ')，宝物价值超过 1000 时可离开';
          } else if (isPlayer) {
            icon = ICON_PLAYER;
            aria = (chest ? TIER_NAMES[chest.tier] + '，' : '') + '你的角色 (' + x + ', ' + y + ')';
          } else if (enemy) {
            icon = ICON_ENEMY + (enemy.rest > 0 ? '<span class="t-rest-tag">休 ' + enemy.rest + '</span>' : '');
            aria = '敌人 (' + x + ', ' + y + ')' +
              (enemy.rest > 0 ? '，攻击后原地停留中，剩余 ' + enemy.rest + ' 回合' : '') +
              (isExit ? '，站在出口上' : '');
          } else if (chest) {
            icon = ICON_CHEST;
            aria = TIER_NAMES[chest.tier] + ' (' + x + ', ' + y + ')，未开启';
          } else if (trap) {
            icon = ICON_TRAP;
            aria = '陷阱 (' + x + ', ' + y + ')，踩中会跳过下个回合';
          } else if (isExit) {
            icon = ICON_EXIT;
            aria = '出口 (' + x + ', ' + y + ')，宝物价值超过 1000 时可离开';
          } else {
            aria = '空地 (' + x + ', ' + y + ')';
          }

          el.className = classes.join(' ');
          el.innerHTML = '<span class="t-cell-face">' + (icon ? '<span class="t-entity">' + icon + '</span>' : '') + '</span>';
          el.setAttribute('aria-label', aria);
        }
      }
    }

    function render(state) {
      state = state || game.state;
      turnEl.textContent = '第 ' + state.turn + ' 回合';

      var hearts = '';
      for (var i = 0; i < state.maxHp; i++) hearts += heartSvg(i < state.hp);
      hpEl.innerHTML = hearts;
      hpEl.setAttribute('aria-label', '生命 ' + state.hp + ' / ' + state.maxHp);

      var threshold = state.winThreshold != null ? state.winThreshold : 1000;
      valueEl.textContent = state.value + '/' + threshold;
      valueWrapEl.setAttribute('aria-label', '宝物价值 ' + state.value + ' / ' + threshold + '，需超过 ' + threshold + ' 才能离开');
      arena.dataset.status = state.status;
      renderCells(state);
    }

    function hideToast() {
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      toastEl.hidden = true;
    }

    function showToast(title, sub) {
      toastTitleEl.textContent = title || '';
      toastSubEl.textContent = sub || '';
      toastSubEl.hidden = !sub;
      if (toastEl.hidden) {
        toastEl.hidden = false;
      } else {
        toastEl.style.animation = 'none';
        void toastEl.offsetWidth;
        toastEl.style.animation = '';
      }
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.hidden = true;
        toastTimer = null;
      }, 2400);
    }

    function showChestToast(result) {
      showToast(result.chestText, '+' + result.chest.value + ' 价值 · ' + TIER_NAMES[result.chest.tier]);
    }

    function feedbackFor(res) {
      var parts = [];
      if (res.trapTriggered) parts.push('你踩中了陷阱，下个回合将被跳过。');
      if (res.exitBlocked) parts.push('宝物价值还需增加 ' + res.exitNeed + '（需超过 1000）才能离开出口。');
      var events = res.events || [];
      for (var i = 0; i < events.length; i++) {
        var kind = events[i].kind;
        if (kind === 'damage') parts.push('敌人攻击了你，生命 -1。');
        else if (kind === 'player-skip') parts.push('你被陷阱困住，跳过了一个回合。');
        else if (kind === 'stuck') parts.push('四周无路可走，自动跳过了一个回合。');
      }
      return parts.join(' ');
    }

    function nudge(el) {
      if (!el) return;
      if (nudgeTimer) clearTimeout(nudgeTimer);
      var prev = gridEl.querySelector('.t-cell.is-nudge');
      if (prev) prev.classList.remove('is-nudge');
      el.classList.remove('is-nudge');
      void el.offsetWidth;
      el.classList.add('is-nudge');
      nudgeTimer = setTimeout(function () {
        el.classList.remove('is-nudge');
        nudgeTimer = null;
      }, 420);
    }

    function cellNode(x, y) {
      var size = game.state.size;
      return cellEls[(size - 1 - y) * size + x] || null;
    }

    function wait(ms) {
      return new Promise(function (resolve) {
        setTimeout(resolve, ms);
      });
    }

    function animateMove(motion) {
      var fromCell = cellNode(motion.from.x, motion.from.y);
      var toCell = cellNode(motion.to.x, motion.to.y);
      if (!fromCell || !toCell) return;
      var entity = toCell.querySelector('.t-entity');
      if (!entity || typeof entity.animate !== 'function') return;
      var fromRect = fromCell.getBoundingClientRect();
      var toRect = toCell.getBoundingClientRect();
      var dx = fromRect.left - toRect.left;
      var dy = fromRect.top - toRect.top;
      var duration = motion.type === 'player-move' ? 200 : 150;
      entity.animate(
        [
          { transform: 'translate(' + dx + 'px, ' + dy + 'px)' },
          { transform: 'translate(0, 0)' }
        ],
        { duration: duration, easing: 'cubic-bezier(0.22, 0.82, 0.3, 1)' }
      );
    }

    function animateAttack(motion) {
      var enemyCell = cellNode(motion.from.x, motion.from.y);
      var playerCell = cellNode(motion.target.x, motion.target.y);
      var enemyEntity = enemyCell ? enemyCell.querySelector('.t-entity') : null;
      var playerEntity = playerCell ? playerCell.querySelector('.t-entity') : null;
      if (enemyEntity && playerEntity && typeof enemyEntity.animate === 'function') {
        var enemyRect = enemyCell.getBoundingClientRect();
        var playerRect = playerCell.getBoundingClientRect();
        var dx = (playerRect.left - enemyRect.left) * 0.34;
        var dy = (playerRect.top - enemyRect.top) * 0.34;
        enemyEntity.animate(
          [
            { transform: 'translate(0, 0) scale(1)' },
            { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(1.12)', offset: 0.45 },
            { transform: 'translate(0, 0) scale(1)' }
          ],
          { duration: 340, easing: 'ease-out' }
        );
      }
      if (playerEntity && typeof playerEntity.animate === 'function') {
        playerEntity.animate(
          [
            { transform: 'translate(0, 0)' },
            { transform: 'translate(-5px, 0)', offset: 0.25 },
            { transform: 'translate(5px, 0)', offset: 0.55 },
            { transform: 'translate(-3px, 0)', offset: 0.8 },
            { transform: 'translate(0, 0)' }
          ],
          { duration: 340, easing: 'ease-out' }
        );
      }
      if (playerCell) {
        playerCell.classList.add('is-hit');
        setTimeout(function () { playerCell.classList.remove('is-hit'); }, 400);
      }
      if (hitTimer) clearTimeout(hitTimer);
      hpEl.classList.add('is-hit');
      hitTimer = setTimeout(function () {
        hpEl.classList.remove('is-hit');
        hitTimer = null;
      }, 400);
    }

    async function playFrames(res, token) {
      var frames = res.frames || [];
      var chestShown = false;
      for (var i = 0; i < frames.length; i++) {
        if (!alive || token !== animationToken) return;
        var frame = frames[i];
        render(frame.state);
        var motion = frame.motion;
        var waitMs = 0;
        if (motion && (motion.type === 'player-move' || motion.type === 'move')) {
          animateMove(motion);
          waitMs = motion.type === 'player-move' ? 380 : 270;
        } else if (motion && motion.type === 'attack') {
          animateAttack(motion);
          waitMs = 480;
        } else if (motion && motion.type === 'enemy-wait') {
          waitMs = 200;
        } else if (motion && motion.type === 'turn-skip') {
          waitMs = 260;
        }
        if (motion && motion.type === 'player-move' && res.chest && !chestShown) {
          showChestToast(res);
          chestShown = true;
        }
        if (waitMs > 0) {
          await wait(waitMs);
          if (!alive || token !== animationToken) return;
        }
      }
      if (!alive || token !== animationToken) return;
      render(game.state);
      if (res.chest && !chestShown) showChestToast(res);
      else if (!res.chest) {
        var feedback = feedbackFor(res);
        if (feedback) showToast(feedback, '');
      }
      isAnimating = false;
      if (res.status === 'won') scheduleFinal();
      else if (res.status === 'lost') scheduleLose();
    }

    function showLose() {
      resultTimer = null;
      if (!alive) return;
      if (game.state.status !== 'lost') return;
      loseEl.hidden = false;
      wrap.classList.add('is-lost');
      retryBtn.focus({ preventScroll: true });
    }

    function scheduleLose() {
      if (resultTimer) clearTimeout(resultTimer);
      var token = ++showToken;
      var delay = prefersReducedMotion() ? 80 : 520;
      resultTimer = setTimeout(function () {
        resultTimer = null;
        if (!alive || token !== showToken) return;
        showLose();
      }, delay);
    }

    function scheduleFinal() {
      if (resultTimer) clearTimeout(resultTimer);
      var token = ++showToken;
      var delay = prefersReducedMotion() ? 100 : 700;
      resultTimer = setTimeout(function () {
        resultTimer = null;
        if (!alive || token !== showToken) return;
        if (game.state.status !== 'won') return;
        api.final();
      }, delay);
    }

    function finishMoveDirect(res) {
      render(game.state);
      if (res.chest) showChestToast(res);
      else {
        var feedback = feedbackFor(res);
        if (feedback) showToast(feedback, '');
      }
      if (res.status === 'won') scheduleFinal();
      else if (res.status === 'lost') scheduleLose();
    }

    function startNewMap(focus) {
      showToken++;
      animationToken++;
      isAnimating = false;
      if (resultTimer) {
        clearTimeout(resultTimer);
        resultTimer = null;
      }
      if (nudgeTimer) {
        clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      hideToast();
      loseEl.hidden = true;
      wrap.classList.remove('is-lost', 'is-won');
      currentResult = null;
      game.newMap();
      buildGrid();
      render(game.state);
      if (focus) newBtn.focus({ preventScroll: true });
    }

    gridEl.addEventListener('click', function (ev) {
      var cellEl = ev.target && ev.target.closest ? ev.target.closest('.t-cell') : null;
      if (!cellEl || !gridEl.contains(cellEl)) return;
      if (isAnimating || !loseEl.hidden) return;
      var state = game.state;
      if (state.status !== 'playing') return;
      var x = Number(cellEl.dataset.x);
      var y = Number(cellEl.dataset.y);
      var res = game.moveTo(x, y);
      if (!res.ok) {
        nudge(cellEl);
        return;
      }
      currentResult = res;
      if (prefersReducedMotion()) {
        finishMoveDirect(res);
        return;
      }
      var token = ++animationToken;
      isAnimating = true;
      playFrames(res, token).catch(function () {
        if (!alive || token !== animationToken) return;
        isAnimating = false;
        render(game.state);
      });
    });

    newBtn.addEventListener('click', function () { startNewMap(true); });
    retryBtn.addEventListener('click', function () { startNewMap(false); retryBtn.blur(); });

    buildGrid();
    render(game.state);

    var debugHandle = {
      game: game,
      refresh: function () { render(game.state); },
      isAnimating: function () { return isAnimating; },
      startNewMap: function () { startNewMap(false); }
    };
    window.TempleTreasure = debugHandle;

    return {
      destroy: function () {
        alive = false;
        showToken++;
        animationToken++;
        if (nudgeTimer) clearTimeout(nudgeTimer);
        if (toastTimer) clearTimeout(toastTimer);
        if (resultTimer) clearTimeout(resultTimer);
        if (hitTimer) clearTimeout(hitTimer);
        if (window.TempleTreasure === debugHandle) delete window.TempleTreasure;
      }
    };
  }

  window.TempleTreasureStage = { mount: mount };
})();
