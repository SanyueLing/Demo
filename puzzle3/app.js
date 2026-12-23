(function () {
  'use strict';

  var Engine = window.TreasureEngine;
  var DATA = window.TREASURE_DATA;
  var TIER_NAMES = { gold: '金宝箱', silver: '银宝箱', bronze: '铜宝箱' };
  var DEFAULT_HINT = '点击自己上下左右相邻的格子移动（每回合 1 步）。';
  var ENDED_HINT = '本局已结束，点击「新地图」再来一局。';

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

  var BADGE_WIN =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/>' +
      '<path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>' +
    '</svg>';

  var BADGE_LOSE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M12 21s-7.1-4.4-9.4-8.3C.8 9.4 2.6 5.5 6.2 5.5c2 0 3.4 1 4.4 2.5 1-1.5 2.4-2.5 4.4-2.5 3.6 0 5.4 3.9 3.6 7.2C19.1 16.6 12 21 12 21Z"/>' +
      '<path d="M4.5 4.5 19.5 19.5"/>' +
    '</svg>';

  var els = {
    page: document.getElementById('page'),
    arena: document.getElementById('arena'),
    grid: document.getElementById('grid'),
    turnVal: document.getElementById('turnVal'),
    hpVal: document.getElementById('hpVal'),
    valueVal: document.getElementById('valueVal'),
    chestToast: document.getElementById('chestToast'),
    chestToastTitle: document.getElementById('chestToastTitle'),
    chestToastSub: document.getElementById('chestToastSub'),
    newMapBtn: document.getElementById('newMapBtn'),
    hintLine: document.getElementById('hintLine'),
    enemyFact: document.getElementById('enemyFact'),
    trapFact: document.getElementById('trapFact'),
    chestFact: document.getElementById('chestFact'),
    wealthValue: document.getElementById('wealthValue'),
    wealthMeter: document.getElementById('wealthMeter'),
    wealthBar: document.getElementById('wealthBar'),
    wealthNote: document.getElementById('wealthNote'),
    lootList: document.getElementById('lootList'),
    lootEmpty: document.getElementById('lootEmpty'),
    logList: document.getElementById('logList'),
    logEmpty: document.getElementById('logEmpty'),
    resultLayer: document.getElementById('resultLayer'),
    resultBadge: document.getElementById('resultBadge'),
    resultEyebrow: document.getElementById('resultEyebrow'),
    resultTitle: document.getElementById('resultTitle'),
    resultDesc: document.getElementById('resultDesc'),
    resValue: document.getElementById('resValue'),
    resTurn: document.getElementById('resTurn'),
    resChests: document.getElementById('resChests'),
    resHp: document.getElementById('resHp'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    dismissBtn: document.getElementById('dismissBtn')
  };

  var game = Engine.createGame({ data: DATA });
  var cellEls = [];
  var nudgeTimer = null;
  var toastTimer = null;
  var resultTimer = null;
  var showToken = 0;
  var animationToken = 0;
  var isAnimating = false;
  var currentResult = null;

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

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

  function heartSvg(filled) {
    return '<svg class="heart' + (filled ? '' : ' is-empty') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M12 21s-7.1-4.4-9.4-8.3C.8 9.4 2.6 5.5 6.2 5.5c2 0 3.4 1 4.4 2.5 1-1.5 2.4-2.5 4.4-2.5 3.6 0 5.4 3.9 3.6 7.2C19.1 16.6 12 21 12 21Z" fill="currentColor"/></svg>';
  }

  function buildGrid() {
    var state = game.state;
    els.grid.style.setProperty('--size', state.size);
    els.grid.setAttribute('aria-label', state.size + ' × ' + state.size + ' 寻宝网格');
    els.grid.innerHTML = '';
    cellEls = [];
    for (var row = 0; row < state.size; row++) {
      var y = state.size - 1 - row;
      for (var x = 0; x < state.size; x++) {
        var cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cell';
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        els.grid.appendChild(cell);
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
        var classes = ['cell'];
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
          icon = ICON_ENEMY + (enemy.rest > 0 ? '<span class="rest-tag">休 ' + enemy.rest + '</span>' : '');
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
        el.innerHTML = '<span class="cell-face">' + (icon ? '<span class="entity">' + icon + '</span>' : '') + '</span>';
        el.setAttribute('aria-label', aria);
      }
    }
  }

  function renderLoot(state) {
    if (!state.loot.length) {
      els.lootList.innerHTML = '';
      els.lootEmpty.hidden = false;
      return;
    }
    els.lootEmpty.hidden = true;
    var html = '';
    for (var i = state.loot.length - 1; i >= 0; i--) {
      var it = state.loot[i];
      html += '<li class="loot-item">' +
        '<span class="loot-dot is-' + it.tier + '" aria-hidden="true"></span>' +
        '<span class="loot-info"><span class="loot-name">' + escapeHtml(it.item) + '</span>' +
        '<span class="loot-tier">' + TIER_NAMES[it.tier] + '</span></span>' +
        '<span class="loot-val">+' + it.value + '</span></li>';
    }
    els.lootList.innerHTML = html;
  }

  function renderLog(state) {
    if (!state.log.length) {
      els.logList.innerHTML = '';
      els.logEmpty.hidden = false;
      return;
    }
    els.logEmpty.hidden = true;
    var slice = state.log.slice(-40).reverse();
    var html = '';
    for (var i = 0; i < slice.length; i++) {
      var e = slice[i];
      html += '<li class="log-item kind-' + e.kind + '">' +
        '<span class="log-turn">第 ' + e.turn + ' 回合</span>' +
        '<span class="log-text">' + escapeHtml(e.text) + '</span></li>';
    }
    els.logList.innerHTML = html;
  }

  function render(state) {
    state = state || game.state;
    els.turnVal.textContent = '第 ' + state.turn + ' 回合';

    var hearts = '';
    for (var i = 0; i < state.maxHp; i++) hearts += heartSvg(i < state.hp);
    els.hpVal.innerHTML = hearts;
    els.hpVal.setAttribute('aria-label', '生命 ' + state.hp + ' / ' + state.maxHp);

    els.valueVal.textContent = String(state.value);
    els.enemyFact.textContent = String(state.enemies.length);
    els.trapFact.textContent = String(state.traps.length);
    els.chestFact.textContent = state.openedCount + ' / ' + state.totalChests;

    var target = state.winThreshold + 1;
    var reached = state.value > state.winThreshold;
    var need = Math.max(0, target - state.value);
    els.wealthValue.textContent = state.value + ' / ' + target;
    els.wealthBar.style.width = Math.min(100, (state.value / target) * 100).toFixed(1) + '%';
    els.wealthMeter.classList.toggle('is-full', reached);
    els.wealthNote.classList.toggle('is-full', reached);
    els.wealthNote.textContent = reached ? '已达标，快去出口！' : '还差 ' + need + ' 达到 ' + target + '（需超过 ' + state.winThreshold + '）';
    els.wealthMeter.setAttribute('aria-valuemax', String(target));
    els.wealthMeter.setAttribute('aria-valuenow', String(Math.min(state.value, target)));
    els.wealthMeter.setAttribute('aria-valuetext', reached ? '已达标，快去出口' : '还差 ' + need + ' 达到 ' + target);

    els.arena.dataset.status = state.status;
    renderLoot(state);
    renderLog(state);
    renderCells(state);
  }

  function setHint(text, tone) {
    els.hintLine.textContent = text;
    els.hintLine.className = 'hint-line' + (tone ? ' is-' + tone : '');
  }

  function hideToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    els.chestToast.hidden = true;
  }

  function showChestToast(result) {
    els.chestToastTitle.textContent = result.chestText;
    els.chestToastSub.textContent = '+' + result.chest.value + ' 价值 · ' + TIER_NAMES[result.chest.tier];
    if (els.chestToast.hidden) {
      els.chestToast.hidden = false;
    } else {
      els.chestToast.style.animation = 'none';
      void els.chestToast.offsetWidth;
      els.chestToast.style.animation = '';
    }
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.chestToast.hidden = true;
      toastTimer = null;
    }, 2400);
  }

  function nudge(el) {
    if (!el) return;
    if (nudgeTimer) clearTimeout(nudgeTimer);
    var prev = els.grid.querySelector('.cell.is-nudge');
    if (prev) prev.classList.remove('is-nudge');
    el.classList.remove('is-nudge');
    void el.offsetWidth;
    el.classList.add('is-nudge');
    nudgeTimer = setTimeout(function () {
      el.classList.remove('is-nudge');
      nudgeTimer = null;
    }, 420);
  }

  function hintForResult(res) {
    if (res.status === 'won') return { text: '带着宝物成功脱出！', tone: 'win' };
    if (res.status === 'lost') return { text: '你被敌人击倒了。', tone: 'warn' };
    var parts = [];
    if (res.chestText) parts.push(res.chestText + '（+' + res.chest.value + ' 价值）。');
    if (res.trapTriggered) parts.push('你踩中了陷阱，下个回合将被跳过。');
    if (res.exitBlocked) parts.push('宝物价值还需增加 ' + res.exitNeed + '（需超过 1000）才能离开出口。');
    var events = res.events || [];
    var damaged = false;
    for (var i = 0; i < events.length; i++) {
      if (events[i].kind === 'damage') damaged = true;
    }
    if (damaged) parts.push('敌人攻击了你，生命 -1。');
    if (!parts.length) return { text: '已移动一格，点击相邻格子继续。', tone: '' };
    var tone = (res.exitBlocked || res.trapTriggered || damaged) ? 'warn' : 'good';
    return { text: parts.join(' '), tone: tone };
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
    var entity = toCell.querySelector('.entity');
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
    var enemyEntity = enemyCell ? enemyCell.querySelector('.entity') : null;
    var playerEntity = playerCell ? playerCell.querySelector('.entity') : null;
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
    els.hpVal.classList.add('is-hit');
    setTimeout(function () { els.hpVal.classList.remove('is-hit'); }, 400);
  }

  async function playFrames(res, token) {
    var frames = res.frames || [];
    var chestShown = false;
    for (var i = 0; i < frames.length; i++) {
      if (token !== animationToken) return;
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
        if (token !== animationToken) return;
      }
    }
    if (token !== animationToken) return;
    render(game.state);
    if (res.chest && !chestShown) showChestToast(res);
    var hint = hintForResult(res);
    setHint(hint.text, hint.tone);
    isAnimating = false;
    if (res.status === 'won' || res.status === 'lost') scheduleResult(res);
  }

  function openResult() {    var state = game.state;
    var won = state.status === 'won';
    els.resultLayer.dataset.status = won ? 'won' : 'lost';
    els.resultBadge.innerHTML = won ? BADGE_WIN : BADGE_LOSE;
    els.resultEyebrow.textContent = won ? '寻宝成功' : '寻宝失败';
    els.resultTitle.textContent = won ? '带着宝物成功脱出！' : '倒在了寻宝路上';
    els.resultDesc.textContent = won
      ? '带着 ' + state.value + ' 价值的宝物，你成功抵达了出口。'
      : '生命值归零，你在第 ' + state.turn + ' 回合倒下了。';
    els.resValue.textContent = String(state.value);
    els.resTurn.textContent = String(state.turn);
    els.resChests.textContent = state.openedCount + ' / ' + state.totalChests;
    els.resHp.textContent = state.hp + ' / ' + state.maxHp;
    els.resultLayer.hidden = false;
    els.page.inert = true;
    els.playAgainBtn.focus();
  }

  function scheduleResult(res) {
    currentResult = res;
    if (resultTimer) clearTimeout(resultTimer);
    var token = ++showToken;
    var delay = prefersReducedMotion() ? 80 : 600;
    resultTimer = setTimeout(function () {
      resultTimer = null;
      if (token !== showToken) return;
      if (game.state.status === 'playing') return;
      openResult();
    }, delay);
  }

  function dismissResult() {
    if (els.resultLayer.hidden) return;
    els.resultLayer.hidden = true;
    els.page.inert = false;
    setHint(ENDED_HINT, 'warn');
    els.newMapBtn.focus();
  }

  function startNewMap() {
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
    els.resultLayer.hidden = true;
    els.page.inert = false;
    currentResult = null;
    game.newMap();
    buildGrid();
    render(game.state);
    setHint(DEFAULT_HINT, '');
    els.newMapBtn.focus();
  }

  els.grid.addEventListener('click', function (ev) {
    var cellEl = ev.target && ev.target.closest ? ev.target.closest('.cell') : null;
    if (!cellEl || !els.grid.contains(cellEl)) return;
    if (isAnimating) return;
    var state = game.state;
    if (state.status !== 'playing') {
      setHint(ENDED_HINT, 'warn');
      return;
    }
    var x = Number(cellEl.dataset.x);
    var y = Number(cellEl.dataset.y);
    var res = game.moveTo(x, y);
    if (!res.ok) {
      setHint(res.message || '无法移动到那一格。', 'warn');
      nudge(cellEl);
      return;
    }
    currentResult = res;
    if (prefersReducedMotion()) {
      render(game.state);
      if (res.chest) showChestToast(res);
      var hint = hintForResult(res);
      setHint(hint.text, hint.tone);
      if (res.status === 'won' || res.status === 'lost') scheduleResult(res);
      return;
    }
    var token = ++animationToken;
    isAnimating = true;
    playFrames(res, token).catch(function () {
      if (token !== animationToken) return;
      isAnimating = false;
      render(game.state);
    });
  });

  els.newMapBtn.addEventListener('click', startNewMap);
  els.playAgainBtn.addEventListener('click', startNewMap);
  els.dismissBtn.addEventListener('click', dismissResult);

  els.resultLayer.addEventListener('keydown', function (ev) {
    if (els.resultLayer.hidden) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      dismissResult();
      return;
    }
    if (ev.key === 'Tab') {
      var first = els.playAgainBtn;
      var last = els.dismissBtn;
      var active = document.activeElement;
      if (ev.shiftKey && active === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && active === last) {
        ev.preventDefault();
        first.focus();
      } else if (!els.resultLayer.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    }
  });

  buildGrid();
  render(game.state);
  setHint(DEFAULT_HINT, '');

  window.TreasureRun = {
    game: game,
    refresh: function () { render(game.state); },
    isAnimating: function () { return isAnimating; }
  };
})();
