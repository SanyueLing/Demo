/*
 * 寻宝小径 · 游戏引擎（不依赖 DOM）
 *
 * 坐标约定：x 向右、y 向上，(0,0) 为左下角格子。
 * 地图随机生成：1–2 金宝箱、2–5 银宝箱、2–5 铜宝箱、1 敌人（远离玩家）、4–7 陷阱、1 玩家、1 出口。
 * 玩家每回合 1 步；敌人每回合 2 个行动点（相邻优先攻击并结束该敌人回合，否则向玩家移动）；
 * 敌人攻击后原地停留 data.enemyAttackRestTurns 个回合，期间不移动也不攻击。
 * 可选 data.enemyIdleChance：敌人可行动时按该概率本回合原地不动（默认 0）。
 * moveTo 的结果附带 frames 时间线，供界面按顺序播放玩家 / 敌人移动与攻击动画。
 */
(function (global) {
  'use strict';

  var DIRS = [
    { dx: 0, dy: 1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: -1 },
    { dx: -1, dy: 0 }
  ];

  function randInt(random, min, max) {
    return min + Math.floor(random() * (max - min + 1));
  }

  function shuffle(random, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function manhattan(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  function inBounds(state, x, y) {
    return x >= 0 && y >= 0 && x < state.size && y < state.size;
  }

  function takeCell(pool, pred) {
    for (var i = 0; i < pool.length; i++) {
      if (pred(pool[i])) return pool.splice(i, 1)[0];
    }
    return null;
  }

  function chestIndexAt(state, x, y) {
    for (var i = 0; i < state.chests.length; i++) {
      if (state.chests[i].x === x && state.chests[i].y === y) return i;
    }
    return -1;
  }

  function trapIndexAt(state, x, y) {
    for (var i = 0; i < state.traps.length; i++) {
      if (state.traps[i].x === x && state.traps[i].y === y) return i;
    }
    return -1;
  }

  function enemyAt(state, x, y, exclude) {
    for (var i = 0; i < state.enemies.length; i++) {
      var e = state.enemies[i];
      if (e !== exclude && e.x === x && e.y === y) return e;
    }
    return null;
  }

  function addLog(state, text, kind) {
    state.log.push({ turn: state.turn, text: text, kind: kind || 'info' });
  }

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function pushFrame(frames, state, motion) {
    if (!frames) return;
    frames.push({ state: cloneState(state), motion: motion || null });
  }

  function rollLoot(random, data, chests, threshold) {
    var total = 0;
    var attempt, i;
    for (attempt = 0; attempt < 600; attempt++) {
      total = 0;
      for (i = 0; i < chests.length; i++) {
        var ch = chests[i];
        var tier = data.chestTiers[ch.tier];
        ch.item = tier.items[randInt(random, 0, tier.items.length - 1)];
        ch.value = randInt(random, tier.valueMin, tier.valueMax);
        total += ch.value;
      }
      if (total > threshold) return total;
    }
    // 极端随机下仍未超过目标时，在范围内补足金宝箱价值，保证地图理论上可通关。
    for (i = 0; i < chests.length && total <= threshold; i++) {
      var c = chests[i];
      if (c.tier !== 'gold') continue;
      var t = data.chestTiers[c.tier];
      var add = Math.min(t.valueMax - c.value, threshold + 1 - total);
      c.value += add;
      total += add;
    }
    return total > threshold ? total : null;
  }

  function generateMap(random, data) {
    var size = data.gridSize;
    var threshold = data.winThreshold;
    var enemyMinDistance = data.enemyStartMinDistance != null ? data.enemyStartMinDistance : 4;
    var attempt;

    for (attempt = 0; attempt < 200; attempt++) {
      var pool = [];
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) pool.push({ x: x, y: y });
      }
      shuffle(random, pool);

      var playerCell = pool.pop();
      var exitCell = takeCell(pool, function (c) {
        return manhattan(c, playerCell) >= 5;
      });
      if (!exitCell) continue;

      var enemyCount = randInt(random, data.enemyCountMin, data.enemyCountMax);
      var enemies = [];
      var ok = true;
      for (var ei = 0; ei < enemyCount; ei++) {
        var ec = takeCell(pool, function (c) {
          return manhattan(c, playerCell) >= enemyMinDistance && manhattan(c, exitCell) >= 2;
        });
        if (!ec) { ok = false; break; }
        enemies.push({ x: ec.x, y: ec.y, skip: 0, rest: 0 });
      }
      if (!ok) continue;

      var chests = [];
      var tiers = ['gold', 'silver', 'bronze'];
      for (var ti = 0; ti < tiers.length && ok; ti++) {
        var tierName = tiers[ti];
        var tier = data.chestTiers[tierName];
        var count = randInt(random, tier.countMin, tier.countMax);
        for (var ci = 0; ci < count; ci++) {
          var cc = takeCell(pool, function () { return true; });
          if (!cc) { ok = false; break; }
          chests.push({ x: cc.x, y: cc.y, tier: tierName, item: '', value: 0 });
        }
      }
      if (!ok) continue;

      if (rollLoot(random, data, chests, threshold) === null) continue;

      var trapCount = randInt(random, data.trapCountMin, data.trapCountMax);
      var traps = [];
      for (var tr = 0; tr < trapCount; tr++) {
        var tc = takeCell(pool, function () { return true; });
        if (!tc) { ok = false; break; }
        traps.push({ x: tc.x, y: tc.y });
      }
      if (!ok) continue;

      return {
        size: size,
        turn: 1,
        hp: data.playerHp,
        maxHp: data.playerHp,
        value: 0,
        winThreshold: threshold,
        status: 'playing',
        player: { x: playerCell.x, y: playerCell.y, skip: 0 },
        enemies: enemies,
        chests: chests,
        traps: traps,
        exit: { x: exitCell.x, y: exitCell.y },
        openedCount: 0,
        totalChests: chests.length,
        loot: [],
        log: []
      };
    }
    throw new Error('地图生成失败');
  }

  function legalMoves(state) {
    var moves = [];
    var p = state.player;
    for (var i = 0; i < DIRS.length; i++) {
      var nx = p.x + DIRS[i].dx;
      var ny = p.y + DIRS[i].dy;
      if (!inBounds(state, nx, ny)) continue;
      if (enemyAt(state, nx, ny)) continue;
      moves.push({ x: nx, y: ny });
    }
    return moves;
  }

  function bfsNextStep(state, enemy) {
    var p = state.player;
    if (isAdjacent(enemy, p)) return null;
    var start = { x: enemy.x, y: enemy.y, parent: null };
    var queue = [start];
    var visited = {};
    visited[enemy.x + ',' + enemy.y] = true;
    var targetKey = p.x + ',' + p.y;
    var head = 0;

    while (head < queue.length) {
      var cur = queue[head++];
      if (cur.x === p.x && cur.y === p.y) {
        var node = cur;
        while (node.parent && !(node.parent.x === enemy.x && node.parent.y === enemy.y)) {
          node = node.parent;
        }
        return node.parent ? { x: node.x, y: node.y } : null;
      }
      for (var i = 0; i < DIRS.length; i++) {
        var nx = cur.x + DIRS[i].dx;
        var ny = cur.y + DIRS[i].dy;
        if (!inBounds(state, nx, ny)) continue;
        var key = nx + ',' + ny;
        if (visited[key]) continue;
        var isPlayer = nx === p.x && ny === p.y;
        if (!isPlayer) {
          if (chestIndexAt(state, nx, ny) >= 0) continue;
          if (enemyAt(state, nx, ny, enemy)) continue;
        }
        visited[key] = true;
        queue.push({ x: nx, y: ny, parent: cur });
      }
    }

    var best = null;
    var bestDist = manhattan(enemy, p);
    for (var j = 0; j < DIRS.length; j++) {
      var gx = enemy.x + DIRS[j].dx;
      var gy = enemy.y + DIRS[j].dy;
      if (!inBounds(state, gx, gy)) continue;
      if (gx === p.x && gy === p.y) continue;
      if (chestIndexAt(state, gx, gy) >= 0) continue;
      if (enemyAt(state, gx, gy, enemy)) continue;
      var dist = manhattan({ x: gx, y: gy }, p);
      if (dist < bestDist) {
        bestDist = dist;
        best = { x: gx, y: gy };
      }
    }
    return best;
  }

  function isAdjacent(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
  }

  function resolveEnemyPhase(state, frames, data, random) {
    random = random || Math.random;
    var idleChance = data && data.enemyIdleChance ? data.enemyIdleChance : 0;
    for (var i = 0; i < state.enemies.length; i++) {
      if (state.status !== 'playing') return;
      var e = state.enemies[i];
      if (e.skip > 0) {
        e.skip--;
        addLog(state, '敌人被陷阱困住，本回合无法行动。', 'enemy-skip');
        pushFrame(frames, state, { type: 'enemy-wait', enemyIndex: i, reason: 'trap' });
        continue;
      }
      if (e.rest > 0) {
        var restAfter = e.rest - 1;
        addLog(
          state,
          restAfter > 0
            ? '敌人攻击后原地停留，本回合不行动（剩余 ' + restAfter + ' 回合）。'
            : '敌人攻击后原地停留，本回合不行动，下回合恢复行动。',
          'enemy-rest'
        );
        e.rest = restAfter;
        pushFrame(frames, state, { type: 'enemy-wait', enemyIndex: i, reason: 'rest' });
        continue;
      }
      if (idleChance > 0 && random() < idleChance) {
        addLog(state, '敌人原地不动，没有采取行动。', 'enemy-idle');
        pushFrame(frames, state, { type: 'enemy-wait', enemyIndex: i, reason: 'idle' });
        continue;
      }
      for (var ap = 0; ap < 2; ap++) {
        if (state.status !== 'playing') return;
        if (isAdjacent(e, state.player)) {
          state.hp = Math.max(0, state.hp - 1);
          e.rest = data.enemyAttackRestTurns != null ? data.enemyAttackRestTurns : 5;
          addLog(state, '敌人发动攻击，你受到了 1 点伤害（剩余生命 ' + state.hp + '）。', 'damage');
          if (state.hp <= 0) {
            state.status = 'lost';
            addLog(state, '你被敌人击倒了。', 'lose');
          }
          pushFrame(frames, state, {
            type: 'attack',
            enemyIndex: i,
            from: { x: e.x, y: e.y },
            target: { x: state.player.x, y: state.player.y },
            hpAfter: state.hp,
            status: state.status
          });
          break;
        }
        var step = bfsNextStep(state, e);
        if (!step) break;
        var from = { x: e.x, y: e.y };
        e.x = step.x;
        e.y = step.y;
        var ti = trapIndexAt(state, e.x, e.y);
        if (ti >= 0) {
          state.traps.splice(ti, 1);
          e.skip = 1;
          addLog(state, '敌人踩中了陷阱，本回合剩余行动中止，下个回合跳过。', 'enemy-trap');
          pushFrame(frames, state, {
            type: 'move',
            enemyIndex: i,
            from: from,
            to: { x: e.x, y: e.y },
            trapTriggered: true
          });
          break;
        }
        pushFrame(frames, state, {
          type: 'move',
          enemyIndex: i,
          from: from,
          to: { x: e.x, y: e.y },
          trapTriggered: false
        });
      }
    }
  }

  function settleTurnStart(state, frames, data, random) {
    var guard = 0;
    while (state.status === 'playing' && guard++ < 60) {
      if (state.player.skip > 0) {
        state.player.skip--;
        addLog(state, '你被陷阱困住，跳过第 ' + state.turn + ' 回合。', 'player-skip');
        pushFrame(frames, state, { type: 'turn-skip', actor: 'player', reason: 'trap' });
        resolveEnemyPhase(state, frames, data, random);
        if (state.status !== 'playing') return;
        state.turn++;
        continue;
      }
      if (legalMoves(state).length === 0) {
        addLog(state, '四周被敌人堵住，第 ' + state.turn + ' 回合无法移动，自动跳过。', 'stuck');
        pushFrame(frames, state, { type: 'turn-skip', actor: 'player', reason: 'stuck' });
        resolveEnemyPhase(state, frames, data, random);
        if (state.status !== 'playing') return;
        state.turn++;
        continue;
      }
      break;
    }
  }

  function moveToImpl(state, x, y, data, random) {
    if (state.status !== 'playing') {
      return { ok: false, reason: 'ended', message: '本局已结束，请点击「新地图」再来一局。' };
    }
    if (!inBounds(state, x, y)) {
      return { ok: false, reason: 'out-of-bounds', message: '目标格不在网格内。' };
    }
    var p = state.player;
    var dx = x - p.x;
    var dy = y - p.y;
    if (Math.abs(dx) + Math.abs(dy) !== 1) {
      return { ok: false, reason: 'not-adjacent', message: '只能点击自己上下左右相邻的一格移动。' };
    }
    if (enemyAt(state, x, y)) {
      return { ok: false, reason: 'enemy-blocking', message: '那个格子有敌人，无法移动过去。' };
    }

    var frames = [];
    var playerFrom = { x: p.x, y: p.y };
    var logStart = state.log.length;
    var result = {
      ok: true,
      chest: null,
      chestText: null,
      trapTriggered: false,
      exitBlocked: false,
      exitNeed: null,
      status: state.status,
      events: [],
      frames: frames
    };

    p.x = x;
    p.y = y;

    var ci = chestIndexAt(state, x, y);
    if (ci >= 0) {
      var chest = state.chests.splice(ci, 1)[0];
      state.value += chest.value;
      state.openedCount++;
      state.loot.push({ item: chest.item, value: chest.value, tier: chest.tier, turn: state.turn });
      result.chest = chest;
      result.chestText = '恭喜你，获得了 ' + chest.item;
      addLog(state, result.chestText + '（+' + chest.value + ' 价值）。', 'chest');
    }

    var ti = trapIndexAt(state, x, y);
    if (ti >= 0) {
      state.traps.splice(ti, 1);
      state.player.skip = 1;
      result.trapTriggered = true;
      addLog(state, '你踩中了陷阱，陷阱消失，下个回合将被跳过。', 'trap');
    }

    var playerMotion = {
      type: 'player-move',
      actor: 'player',
      from: playerFrom,
      to: { x: x, y: y },
      chest: !!result.chest,
      trapTriggered: result.trapTriggered,
      exitBlocked: false
    };

    if (x === state.exit.x && y === state.exit.y) {
      if (state.value > state.winThreshold) {
        state.status = 'won';
        addLog(state, '带着 ' + state.value + ' 价值的宝物抵达出口，成功脱出！', 'win');
        pushFrame(frames, state, playerMotion);
        result.status = state.status;
        result.events = state.log.slice(logStart);
        return result;
      }
      result.exitBlocked = true;
      result.exitNeed = state.winThreshold - state.value + 1;
      playerMotion.exitBlocked = true;
      addLog(state, '宝物价值还需增加 ' + result.exitNeed + '（需超过 ' + state.winThreshold + '）才能从出口离开。', 'exit');
    }

    pushFrame(frames, state, playerMotion);
    resolveEnemyPhase(state, frames, data, random);
    if (state.status === 'playing') {
      state.turn++;
      settleTurnStart(state, frames, data, random);
    }
    pushFrame(frames, state, null);
    result.status = state.status;
    result.events = state.log.slice(logStart);
    return result;
  }

  function createGame(options) {
    options = options || {};
    var data = options.data || global.TREASURE_DATA;
    var random = options.random || Math.random;
    var game = {
      state: null,
      newMap: function () {
        game.state = generateMap(random, data);
        return game.state;
      },
      moveTo: function (x, y) {
        return moveToImpl(game.state, x, y, data, random);
      },
      legalMoves: function () {
        return legalMoves(game.state);
      }
    };
    game.newMap();
    return game;
  }

  global.TreasureEngine = {
    createGame: createGame,
    generateMap: generateMap,
    legalMoves: legalMoves
  };
})(typeof window !== 'undefined' ? window : globalThis);
