(function () {
  'use strict';

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function mount(root, api) {
    var lines = (window.TEMPLE_DATA && window.TEMPLE_DATA.words && window.TEMPLE_DATA.words.lines) || [];
    var maxLen = lines.reduce(function (m, line) { return Math.max(m, line.chars.length); }, 0);
    var phase = 'fill'; // fill | slide | done
    var alive = true;
    var completing = false;
    var solved = false;
    var inputs = [];
    var lineEls = [];
    var trackEls = [];
    var offsets = [];
    var charWidths = [];
    var drag = null;
    var carEl = null;
    var fillTimer = null;
    var carTimer = null;
    var nextTimer = null;

    root.innerHTML =
      '<div class="words-wrap" data-phase="fill">' +
        '<div class="words-board" role="group" aria-label="解文说字" style="--max-len:' + maxLen + '"></div>' +
        '<div class="stage-actions">' +
          '<button type="button" class="temple-btn gold words-next" hidden>下一关</button>' +
        '</div>' +
      '</div>';

    var wrap = root.querySelector('.words-wrap');
    var board = root.querySelector('.words-board');
    var nextBtn = root.querySelector('.words-next');

    function cellEl(tag, className) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      return el;
    }

    function renderFill() {
      phase = 'fill';
      wrap.dataset.phase = 'fill';
      board.className = 'words-board';
      board.innerHTML = '';
      board.style.setProperty('--max-len', String(maxLen));
      inputs = [];

      lines.forEach(function (line, lineIndex) {
        var lineEl = cellEl('div', 'lyric-line');
        lineEl.dataset.line = String(lineIndex);
        lineEl.style.setProperty('--len', String(line.chars.length));

        var viewport = cellEl('div', 'lyric-viewport');
        var track = cellEl('div', 'lyric-track');

        line.chars.forEach(function (ch, pos) {
          if (line.given[pos]) {
            var given = cellEl('span', 'glyph is-given');
            given.textContent = ch;
            track.appendChild(given);
          } else {
            var slot = cellEl('span', 'glyph is-blank');
            var input = document.createElement('input');
            input.type = 'text';
            input.className = 'glyph-input';
            input.autocomplete = 'off';
            input.autocorrect = 'off';
            input.autocapitalize = 'off';
            input.spellcheck = false;
            input.setAttribute('enterkeyhint', 'next');
            input.setAttribute('aria-label', '第 ' + (lineIndex + 1) + ' 行第 ' + (pos + 1) + ' 字');
            input.dataset.line = String(lineIndex);
            input.dataset.pos = String(pos);
            input.dataset.filled = '0';
            input._line = lineIndex;
            input._pos = pos;
            input._composing = false;

            input.addEventListener('compositionstart', function () {
              input._composing = true;
            });
            input.addEventListener('compositionend', function () {
              input._composing = false;
              handleInput(input);
            });
            input.addEventListener('input', function () {
              if (input._composing) return;
              handleInput(input);
            });
            input.addEventListener('keydown', function (e) {
              onInputKeyDown(e, input);
            });
            input.addEventListener('paste', function (e) {
              onPaste(e, input);
            });
            input.addEventListener('focus', function () {
              input.select();
            });

            slot.appendChild(input);
            track.appendChild(slot);
            inputs.push(input);
          }
        });

        viewport.appendChild(track);
        lineEl.appendChild(viewport);
        board.appendChild(lineEl);
      });
    }

    function expectedOf(input) {
      return lines[input._line].chars[input._pos];
    }

    function applyChar(input, ch) {
      var expected = expectedOf(input);
      if (!ch) {
        input.value = '';
        input.dataset.filled = '0';
        input.classList.remove('is-correct', 'is-wrong');
        return;
      }
      input.value = ch;
      if (ch === expected) {
        input.dataset.filled = '1';
        input.classList.remove('is-wrong');
        input.classList.add('is-correct');
      } else {
        input.dataset.filled = '0';
        input.classList.remove('is-correct');
        input.classList.add('is-wrong');
      }
    }

    function inputIndex(input) {
      return inputs.indexOf(input);
    }

    function focusInput(input) {
      if (!input || phase !== 'fill') return;
      input.focus({ preventScroll: true });
      input.select();
    }

    function focusNextAfter(input) {
      var start = inputIndex(input);
      for (var i = start + 1; i < inputs.length; i++) {
        if (inputs[i].dataset.filled !== '1') {
          focusInput(inputs[i]);
          return true;
        }
      }
      for (var j = 0; j <= start; j++) {
        if (inputs[j].dataset.filled !== '1') {
          focusInput(inputs[j]);
          return true;
        }
      }
      return false;
    }

    function allCorrect() {
      if (!inputs.length) return false;
      for (var i = 0; i < inputs.length; i++) {
        if (inputs[i].value !== expectedOf(inputs[i])) return false;
      }
      return true;
    }

    function handleInput(input) {
      if (phase !== 'fill' || completing) return;
      var raw = input.value || '';
      var chars = Array.from(raw.replace(/\s+/g, ''));
      var ch = chars.length ? chars[chars.length - 1] : '';
      applyChar(input, ch);
      if (ch && ch === expectedOf(input)) {
        focusNextAfter(input);
      } else if (ch) {
        input.select();
      }
      if (allCorrect()) completeFill();
    }

    function onInputKeyDown(e, input) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = inputs[inputIndex(input) - 1];
        if (prev) focusInput(prev);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var next = inputs[inputIndex(input) + 1];
        if (next) focusInput(next);
        return;
      }
      if (e.key === 'Backspace' && input.value === '') {
        e.preventDefault();
        var p = inputs[inputIndex(input) - 1];
        if (p) {
          applyChar(p, '');
          var empty = p;
          e.preventDefault();
          setTimeout(function () {
            if (alive && phase === 'fill') focusInput(empty);
          }, 0);
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        focusNextAfter(input);
      }
    }

    function onPaste(e, input) {
      e.preventDefault();
      if (phase !== 'fill' || completing) return;
      var text = '';
      try {
        text = (e.clipboardData || window.clipboardData).getData('text') || '';
      } catch (_) {
        text = '';
      }
      var chars = Array.from(text.replace(/\s+/g, ''));
      if (!chars.length) return;
      var start = inputIndex(input);
      var last = input;
      for (var i = 0; i < chars.length && start + i < inputs.length; i++) {
        var target = inputs[start + i];
        applyChar(target, chars[i]);
        last = target;
      }
      if (last.classList.contains('is-correct')) focusNextAfter(last);
      else focusInput(last);
      if (allCorrect()) completeFill();
    }

    function completeFill() {
      if (completing || phase !== 'fill') return;
      completing = true;
      board.classList.add('is-filled');
      inputs.forEach(function (input) { input.disabled = true; });
      var delay = prefersReducedMotion() ? 120 : 560;
      fillTimer = setTimeout(function () {
        fillTimer = null;
        if (alive) enterSlide();
      }, delay);
    }

    function renderSlideLine(line, lineIndex) {
      var lineEl = cellEl('div', 'lyric-line');
      lineEl.dataset.line = String(lineIndex);
      lineEl.dataset.len = String(line.chars.length);
      lineEl.dataset.slidable = line.slideMax > 0 ? '1' : '0';
      lineEl.style.setProperty('--len', String(line.chars.length));

      var viewport = cellEl('div', 'lyric-viewport');
      var track = cellEl('div', 'lyric-track');
      track.style.setProperty('--offset', '0');

      line.chars.forEach(function (ch) {
        var glyph = cellEl('span', 'glyph');
        glyph.textContent = ch;
        track.appendChild(glyph);
      });

      viewport.appendChild(track);
      lineEl.appendChild(viewport);

      if (line.slideMax > 0) {
        lineEl.classList.add('is-slidable');
        lineEl.tabIndex = 0;
        lineEl.setAttribute('role', 'group');
        lineEl.setAttribute('aria-label', '第 ' + (lineIndex + 1) + ' 行文字');
        lineEl.addEventListener('pointerdown', function (e) {
          onLinePointerDown(e, lineIndex);
        });
        lineEl.addEventListener('keydown', function (e) {
          onLineKeyDown(e, lineIndex);
        });
      }

      trackEls[lineIndex] = track;
      lineEls[lineIndex] = lineEl;
      return lineEl;
    }

    function enterSlide() {
      phase = 'slide';
      completing = false;
      wrap.dataset.phase = 'slide';
      board.className = 'words-board is-slide';
      board.innerHTML = '';
      board.style.setProperty('--max-len', String(maxLen));
      lineEls = [];
      trackEls = [];
      offsets = lines.map(function () { return 0; });
      charWidths = lines.map(function () { return 0; });

      lines.forEach(function (line, i) {
        board.appendChild(renderSlideLine(line, i));
      });

      carEl = cellEl('div', 'words-car');
      carEl.setAttribute('aria-hidden', 'true');
      carEl.innerHTML = '<span class="words-car-window"></span>';
      board.appendChild(carEl);

      board.querySelectorAll('.lyric-line').forEach(function (lineEl, i) {
        lineEl.classList.add('is-entering');
        lineEl.style.setProperty('--enter-delay', (i * 0.045) + 's');
      });

      document.addEventListener('pointermove', onDocPointerMove, { passive: true });
      document.addEventListener('pointerup', onDocPointerUp);
      document.addEventListener('pointercancel', onDocPointerCancel);
    }

    function measureLine(i) {
      var track = trackEls[i];
      if (!track) return 0;
      var glyph = track.querySelector('.glyph');
      if (!glyph) return 0;
      return glyph.getBoundingClientRect().width;
    }

    function setOffset(i, value) {
      offsets[i] = value;
      if (trackEls[i]) {
        trackEls[i].style.setProperty('--offset', String(value));
      }
    }

    function onLinePointerDown(e, i) {
      if (phase !== 'slide' || solved) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (drag) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      var cw = measureLine(i);
      if (!cw) return;
      charWidths[i] = cw;
      drag = {
        i: i,
        pointerId: e.pointerId,
        startX: e.clientX,
        startOffset: offsets[i],
        charW: cw,
        max: lines[i].slideMax,
        line: lineEls[i],
        moved: false
      };
      lineEls[i].classList.add('is-dragging');
      try {
        lineEls[i].setPointerCapture(e.pointerId);
      } catch (_) { /* 忽略 */ }
    }

    function onDocPointerMove(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var delta = (drag.startX - e.clientX) / drag.charW;
      var value = Math.max(0, Math.min(drag.max, drag.startOffset + delta));
      if (Math.abs(delta) > 0.04) drag.moved = true;
      setOffset(drag.i, value);
    }

    function onDocPointerUp(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var d = drag;
      drag = null;
      d.line.classList.remove('is-dragging');
      try {
        d.line.releasePointerCapture(d.pointerId);
      } catch (_) { /* 忽略 */ }
      var snapped = Math.round(offsets[d.i]);
      snapped = Math.max(0, Math.min(d.max, snapped));
      setOffset(d.i, snapped);
      checkSolved();
    }

    function onDocPointerCancel(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var d = drag;
      drag = null;
      d.line.classList.remove('is-dragging');
      try {
        d.line.releasePointerCapture(d.pointerId);
      } catch (_) { /* 忽略 */ }
      setOffset(d.i, Math.round(d.startOffset));
    }

    function onLineKeyDown(e, i) {
      if (phase !== 'slide' || solved) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var next = null;
      if (e.key === 'ArrowLeft') next = Math.min(lines[i].slideMax, offsets[i] + 1);
      else if (e.key === 'ArrowRight') next = Math.max(0, offsets[i] - 1);
      else return;
      e.preventDefault();
      if (next === offsets[i]) return;
      setOffset(i, next);
      checkSolved();
    }

    function lockLines() {
      lineEls.forEach(function (lineEl) {
        lineEl.classList.remove('is-dragging');
        lineEl.classList.add('is-locked');
        lineEl.tabIndex = -1;
        if (document.activeElement === lineEl) lineEl.blur();
      });
    }

    function checkSolved() {
      if (solved || phase !== 'slide') return;
      for (var i = 0; i < lines.length; i++) {
        if (offsets[i] !== lines[i].slideMax) return;
      }
      startCarExit();
    }

    function startCarExit() {
      if (solved || phase !== 'slide') return;
      phase = 'car';
      wrap.dataset.phase = 'car';
      board.classList.add('is-car-exit');
      lockLines();
      if (!carEl) {
        finishAcrostic();
        return;
      }
      var distance = board.clientHeight + (carEl.offsetHeight || 40) + 12;
      carEl.style.setProperty('--drive-y', distance + 'px');
      carEl.classList.add('is-driving');
      var delay = prefersReducedMotion() ? 130 : 900;
      carTimer = setTimeout(function () {
        carTimer = null;
        if (!alive) return;
        if (carEl && carEl.parentNode) carEl.parentNode.removeChild(carEl);
        carEl = null;
        finishAcrostic();
      }, delay);
    }

    function finishAcrostic() {
      if (solved) return;
      solved = true;
      phase = 'done';
      wrap.dataset.phase = 'done';
      board.classList.add('is-acrostic');
      wrap.classList.add('is-acrostic');
      lockLines();

      lineEls.forEach(function (lineEl, i) {
        var glyphs = lineEl.querySelectorAll('.glyph');
        var first = glyphs[offsets[i]] || glyphs[0];
        if (first) {
          first.classList.add('is-acrostic-first');
          first.style.setProperty('--ac-delay', (i * 0.13) + 's');
        }
      });

      api.complete();
      var delay = prefersReducedMotion() ? 80 : 1250;
      nextTimer = setTimeout(function () {
        nextTimer = null;
        if (!alive) return;
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
      }, delay);
    }

    nextBtn.addEventListener('click', function () {
      if (!solved) return;
      api.next();
    });

    renderFill();

    return {
      destroy: function () {
        alive = false;
        if (fillTimer) clearTimeout(fillTimer);
        if (carTimer) clearTimeout(carTimer);
        if (nextTimer) clearTimeout(nextTimer);
        document.removeEventListener('pointermove', onDocPointerMove);
        document.removeEventListener('pointerup', onDocPointerUp);
        document.removeEventListener('pointercancel', onDocPointerCancel);
      }
    };
  }

  window.TempleWords = { mount: mount };
})();
