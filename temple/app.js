(function () {
  'use strict';

  var STAGES = [
    {
      key: 'rush',
      rune: '壹',
      title: 'Rush Hour',
      mount: function (root, api) { return window.TempleRush.mount(root, api); }
    },
    {
      key: 'words',
      rune: '贰',
      title: '解文说字',
      mount: function (root, api) { return window.TempleWords.mount(root, api); }
    },
    {
      key: 'mirror',
      rune: '叁',
      title: '引光阵',
      mount: function (root, api) { return window.TempleMirror.mount(root, api); }
    },
    {
      key: 'treasure',
      rune: '肆',
      title: '加也笔记',
      mount: function (root, api) { return window.TempleTreasureStage.mount(root, api); }
    }
  ];

  var stageCard = document.getElementById('stageCard');
  var stageHead = document.getElementById('stageHead');
  var stageRune = document.getElementById('stageRune');
  var stageTitle = document.getElementById('stageTitle');
  var stageBody = document.getElementById('stageBody');
  var blessingEl = document.getElementById('blessing');
  var blessingVal = document.getElementById('blessingVal');

  var current = 0;
  var completed = STAGES.map(function () { return false; });
  var blessing = 0;
  var controller = null;
  var bumpTimer = null;
  var finalActive = false;

  function renderBlessing(animate) {
    blessingVal.textContent = blessing + '/' + STAGES.length;
    blessingEl.setAttribute('aria-label', '祝福点数 ' + blessing + ' / ' + STAGES.length);
    var pips = blessingEl.querySelectorAll('.blessing-pips i');
    for (var i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('is-on', i < blessing);
    }
    if (animate) {
      blessingEl.classList.remove('is-bump');
      void blessingEl.offsetWidth;
      blessingEl.classList.add('is-bump');
      if (bumpTimer) clearTimeout(bumpTimer);
      bumpTimer = setTimeout(function () {
        blessingEl.classList.remove('is-bump');
        bumpTimer = null;
      }, 720);
    }
  }

  function complete() {
    if (completed[current]) return;
    completed[current] = true;
    blessing++;
    renderBlessing(true);
  }

  function destroyController() {
    if (controller && typeof controller.destroy === 'function') {
      try { controller.destroy(); } catch (_) { /* 忽略 */ }
    }
    controller = null;
  }

  function replayEnter(el) {
    el.classList.remove('is-entering');
    void el.offsetWidth;
    el.classList.add('is-entering');
  }

  function go(index) {
    if (!Number.isInteger(index) || index < 0 || index >= STAGES.length) return;
    destroyController();
    current = index;
    finalActive = false;
    var meta = STAGES[index];
    stageCard.dataset.stage = meta.key;
    stageCard.classList.remove('is-final');
    document.body.classList.remove('is-final');
    stageHead.hidden = false;
    stageRune.textContent = meta.rune;
    stageTitle.textContent = meta.title;
    stageBody.innerHTML = '';
    replayEnter(stageBody);
    var api = {
      complete: complete,
      next: function () {
        if (current < STAGES.length - 1) go(current + 1);
      },
      final: finalScreen
    };
    try {
      controller = meta.mount(stageBody, api);
    } catch (err) {
      controller = null;
      stageBody.innerHTML = '<p class="temple-empty">—</p>';
    }
  }

  function finalScreen() {
    complete();
    destroyController();
    finalActive = true;
    stageCard.dataset.stage = 'final';
    stageCard.classList.add('is-final');
    document.body.classList.add('is-final');
    stageHead.hidden = true;
    stageBody.innerHTML =
      '<div class="final-screen">' +
        '<div class="final-halo" aria-hidden="true">' +
          '<svg viewBox="0 0 120 120" focusable="false">' +
            '<circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 7"/>' +
            '<circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
            '<path d="M60 30c4.6 12.5 9.5 17.4 22 22-12.5 4.6-17.4 9.5-22 22-4.6-12.5-9.5-17.4-22-22 12.5-4.6 17.4-9.5 22-22Z" fill="currentColor"/>' +
            '<path d="M84 74c2.3 6.3 4.7 8.7 11 11-6.3 2.3-8.7 4.7-11 11-2.3-6.3-4.7-8.7-11-11 6.3-2.3 8.7-4.7 11-11Z" fill="currentColor" opacity=".78"/>' +
            '<path d="M36 18c1.8 4.9 3.6 6.7 8.5 8.5-4.9 1.8-6.7 3.6-8.5 8.5-1.8-4.9-3.6-6.7-8.5-8.5 4.9-1.8 6.7-3.6 8.5-8.5Z" fill="currentColor" opacity=".65"/>' +
          '</svg>' +
        '</div>' +
        '<p class="final-message">恭喜你通过了所有挑战！ -- <span class="final-nowrap">一周年快乐♪٩(´ω`)و♪</span></p>' +
        '<div class="final-ornament" aria-hidden="true">' +
          '<svg viewBox="0 0 260 22" focusable="false">' +
            '<path d="M4 11h96M160 11h96" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>' +
            '<path d="M130 2c2.2 6 4.6 8.4 10.5 9-5.9.6-8.3 3-10.5 9-2.2-6-4.6-8.4-10.5-9 5.9-.6 8.3-3 10.5-9Z" fill="currentColor"/>' +
            '<circle cx="105" cy="11" r="2" fill="currentColor" opacity=".7"/>' +
            '<circle cx="155" cy="11" r="2" fill="currentColor" opacity=".7"/>' +
          '</svg>' +
        '</div>' +
      '</div>';
    replayEnter(stageBody);
  }

  renderBlessing(false);
  go(0);

  window.TempleChallenge = {
    getState: function () {
      return {
        stage: current,
        stageKey: finalActive ? 'final' : (STAGES[current] ? STAGES[current].key : 'final'),
        blessing: blessing,
        completed: completed.slice()
      };
    },
    jumpTo: function (index) {
      go(index);
    }
  };
})();
