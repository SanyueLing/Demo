/* 贴心 · 登录状态与页头用户态（开发阶段前端模拟）。零依赖。 */
(function () {
  'use strict';

  var KEY = 'tx_session';
  // 开发阶段唯一账号（演示性质，非真实鉴权）
  var CREDENTIALS = { user: '000000' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function readSession() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function writeSession(username) {
    localStorage.setItem(KEY, JSON.stringify({ username: username, loginAt: Date.now() }));
  }
  function getSession() { return readSession(); }
  function isLoggedIn() { return !!readSession(); }

  function login(username, password) {
    username = (username || '').trim();
    if (Object.prototype.hasOwnProperty.call(CREDENTIALS, username) && CREDENTIALS[username] === password) {
      writeSession(username);
      return { ok: true };
    }
    return { ok: false, msg: '用户名或密码错误' };
  }
  function logout() {
    localStorage.removeItem(KEY);
    renderHeader();
    document.dispatchEvent(new CustomEvent('tx:logout'));
  }

  // ---------- 页头用户态 ----------
  function renderHeader() {
    var slot = document.getElementById('authArea');
    if (!slot) return;
    var s = readSession();
    if (s) {
      slot.innerHTML =
        '<a class="auth-user" href="user.html" title="进入个人中心">' +
          '<span class="auth-avatar" aria-hidden="true">' + esc((s.username || 'u').charAt(0)) + '</span>' +
          '<span class="auth-name">' + esc(s.username) + '</span>' +
          '<svg class="auth-caret" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>';
    } else {
      slot.innerHTML = '<button class="auth-login" type="button" data-action="open-login">登录</button>';
    }
  }

  // ---------- 登录弹窗 ----------
  var modalEl = null;
  var onSuccessCb = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'auth-modal';
    modalEl.setAttribute('hidden', '');
    modalEl.innerHTML =
      '<div class="auth-backdrop" data-action="close-login"></div>' +
      '<div class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="authTitle">' +
        '<button class="auth-close" type="button" aria-label="关闭" data-action="close-login">&times;</button>' +
        '<h2 class="auth-title" id="authTitle">登录贴心</h2>' +
        '<p class="auth-sub">登录后可查看诊疗记录、私聊会话与个人日志。</p>' +
        '<form class="auth-form" id="authForm" novalidate>' +
          '<label class="auth-field"><span>用户名</span><input id="authUser" type="text" autocomplete="username" placeholder="请输入用户名"></label>' +
          '<label class="auth-field"><span>密码</span><input id="authPass" type="password" autocomplete="current-password" placeholder="请输入密码"></label>' +
          '<p class="auth-error" id="authError" role="alert"></p>' +
          '<button class="btn btn-primary auth-submit" type="submit">登 录</button>' +
        '</form>' +
        '<p class="auth-hint">开发阶段账号：<b>user</b> ／ 密码 <b>000000</b></p>' +
      '</div>';
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!t) return;
      if (t.getAttribute('data-action') === 'close-login') closeLogin();
    });

    modalEl.querySelector('#authForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var u = modalEl.querySelector('#authUser').value;
      var p = modalEl.querySelector('#authPass').value;
      var r = login(u, p);
      if (!r.ok) {
        modalEl.querySelector('#authError').textContent = r.msg;
        return;
      }
      modalEl.querySelector('#authError').textContent = '';
      closeLogin();
      renderHeader();
      document.dispatchEvent(new CustomEvent('tx:login'));
      var cb = onSuccessCb; onSuccessCb = null;
      if (cb) cb();
    });
    return modalEl;
  }

  function openLogin(cb) {
    ensureModal();
    onSuccessCb = cb || null;
    modalEl.querySelector('#authError').textContent = '';
    modalEl.querySelector('#authPass').value = '';
    modalEl.removeAttribute('hidden');
    document.body.classList.add('auth-open');
    setTimeout(function () {
      var input = modalEl.querySelector('#authUser');
      if (input) input.focus();
    }, 30);
  }
  function closeLogin() {
    if (!modalEl) return;
    modalEl.setAttribute('hidden', '');
    document.body.classList.remove('auth-open');
  }

  // ---------- 全局绑定 ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-action="open-login"]') : null;
    if (t) { e.preventDefault(); openLogin(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLogin();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) renderHeader();
  });

  window.TX = {
    KEY: KEY,
    getSession: getSession,
    isLoggedIn: isLoggedIn,
    login: login,
    logout: logout,
    openLogin: openLogin,
    closeLogin: closeLogin,
    renderHeader: renderHeader
  };

  renderHeader();
})();
