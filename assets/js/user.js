/* 贴心 · 个人中心渲染。内容集中在 DATA，改数据即可更新。 */
(function () {
  'use strict';

  var DATA = {
    profile: { tier: '普通会员', joined: '2026-10-01' },
    records: [
      { date: '2026-12-02', type: '第 3 次咨询', counselor: '陈知微', summary: '围绕亲密关系中的沟通方式展开，练习表达需求而非指责。', tags: ['亲密关系', '沟通'] },
      { date: '2026-11-25', type: '第 2 次咨询', counselor: '陈知微', summary: '复盘近一周的睡眠与压力，尝试呼吸放松与睡前仪式。', tags: ['睡眠', '压力'] },
      { date: '2026-11-18', type: '初诊评估', counselor: '陈知微', summary: '主诉近期入睡困难、情绪低落、注意力下降；初步评估为轻度焦虑倾向，建议规律咨询。', tags: ['初诊', '情绪'] }
    ],
    chats: [
      {
        id: 'c1', counselor: '陈知微', status: '在线', last: '下次我们专门聊聊“半夜醒来”……',
        messages: [
          { from: 'c', text: '这周睡得怎么样？有没有按上次说的，睡前把手机放到客厅？' },
          { from: 'u', text: '有两天做到了，确实比以前快睡着一点。' },
          { from: 'c', text: '那已经很好了。不用追求每天都做到，能多一天就是进步。' },
          { from: 'u', text: '嗯……只是有时候半夜还是会醒。' },
          { from: 'c', text: '醒来之后你一般会做什么？' },
          { from: 'u', text: '躺着看天花板，越想越清醒。' },
          { from: 'c', text: '下次我们专门聊聊“半夜醒来”该怎么办。你先试着醒来时做几次缓慢的呼吸，好吗？' }
        ]
      },
      {
        id: 'c2', counselor: '林沐', status: '已结束', last: '“说不上来”本身也是一种信息。',
        messages: [
          { from: 'c', text: '你好，我是林沐。第一次沟通，先不着急解决问题，聊聊最近的状态就好。' },
          { from: 'u', text: '最近总觉得很累，但又说不上来哪里累。' },
          { from: 'c', text: '“说不上来”本身也是一种信息。我们慢慢来。' }
        ]
      }
    ],
    journal: [
      { date: '2026-12-01', title: '关于“一个人”的一点想法', body: ['今天下班走在路上，忽然觉得一个人也可以不那么慌。', '也许是这几次聊下来，开始允许自己慢一点了。'] },
      { date: '2026-11-26', title: '第一次把话说出口', body: ['我一直以为自己只是“想太多”。', '可说出口的那一刻，我发现它真的压了我很久。谢谢你没有急着给我答案。'] },
      { date: '2026-11-20', title: '夜里还是睡不着', body: ['又是两三点。手机屏幕亮着，我却不知道该点开什么。', '记下来，算是和自己打个招呼。'] }
    ]
  };

  var state = { chatId: DATA.chats[0] ? DATA.chats[0].id : '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function initials(name) { return esc(String(name || '?').charAt(0)); }

  function renderGate() {
    return '<div class="pc-gate">' +
      '<div class="pc-gate-ico"><svg viewBox="0 0 24 24" width="28" height="28"><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>' +
      '<h2>请先登录</h2>' +
      '<p>登录后可查看你的诊疗记录、私聊会话与个人日志。</p>' +
      '<button class="btn btn-primary" id="pcLoginBtn" type="button">登录查看</button>' +
      '</div>';
  }

  function recordsHtml() {
    return DATA.records.map(function (r) {
      var tags = (r.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
      return '<article class="record-item">' +
        '<div class="record-date">' + esc(r.date) + '</div>' +
        '<div class="record-body">' +
          '<div class="record-top"><span class="record-type">' + esc(r.type) + '</span>' +
          '<span class="record-counselor">咨询师 · ' + esc(r.counselor) + '</span></div>' +
          '<p class="record-summary">' + esc(r.summary) + '</p>' +
          '<div class="record-tags">' + tags + '</div>' +
        '</div></article>';
    }).join('');
  }

  function sessionsHtml(activeId) {
    return DATA.chats.map(function (c) {
      var off = c.status !== '在线' ? ' off' : '';
      return '<li class="chat-session' + (c.id === activeId ? ' active' : '') + '" data-chat="' + esc(c.id) + '">' +
        '<span class="avatar avatar-teal">' + initials(c.counselor) + '</span>' +
        '<div class="cs-main"><div class="cs-name">' + esc(c.counselor) + '</div>' +
        '<div class="cs-last">' + esc(c.last) + '</div></div>' +
        '<span class="cs-status' + off + '">' + esc(c.status) + '</span>' +
        '</li>';
    }).join('');
  }

  function chatPanelHtml(chat) {
    if (!chat) return '<div class="chat-panel"><div class="chat-panel-note">暂无会话</div></div>';
    var bubbles = chat.messages.map(function (m) {
      return '<div class="pc-bubble ' + (m.from === 'u' ? 'from-u' : 'from-c') + '">' + esc(m.text) + '</div>';
    }).join('');
    return '<div class="chat-panel">' +
      '<div class="chat-panel-head"><span class="avatar avatar-teal">' + initials(chat.counselor) + '</span>' +
      '<b>' + esc(chat.counselor) + '</b><span>' + esc(chat.status) + '</span></div>' +
      '<div class="chat-panel-body">' + bubbles + '</div>' +
      '<div class="chat-panel-note">会话为只读展示，发送功能开发中</div>' +
      '</div>';
  }

  function journalsHtml() {
    return DATA.journal.map(function (j) {
      var body = j.body.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
      return '<article class="journal-item">' +
        '<div class="journal-date">' + esc(j.date) + '</div>' +
        '<h3 class="journal-title">' + esc(j.title) + '</h3>' +
        '<div class="journal-body">' + body + '</div></article>';
    }).join('');
  }

  function renderCenter() {
    var s = window.TX.getSession();
    var username = (s && s.username) || 'user';
    var active = null;
    for (var i = 0; i < DATA.chats.length; i++) if (DATA.chats[i].id === state.chatId) active = DATA.chats[i];
    if (!active) active = DATA.chats[0];

    return '<div class="pc-head"><h1>个人中心</h1>' +
        '<button class="btn btn-ghost" id="pcLogout" type="button">退出登录</button></div>' +
      '<div class="pc-profile">' +
        '<div class="pc-avatar">' + initials(username) + '</div>' +
        '<div class="pc-id"><div class="pc-name">' + esc(username) + '</div>' +
        '<div class="pc-meta">' + esc(DATA.profile.tier) + ' · 加入于 ' + esc(DATA.profile.joined) + '</div></div>' +
        '<div class="pc-stats">' +
          '<div class="pc-stat"><b>' + DATA.records.length + '</b><span>诊疗记录</span></div>' +
          '<div class="pc-stat"><b>' + DATA.chats.length + '</b><span>私聊会话</span></div>' +
          '<div class="pc-stat"><b>' + DATA.journal.length + '</b><span>个人日志</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="pc-tabs" role="tablist">' +
        '<button class="pc-tab active" data-tab="records" role="tab">诊疗记录</button>' +
        '<button class="pc-tab" data-tab="chats" role="tab">私聊会话</button>' +
        '<button class="pc-tab" data-tab="journal" role="tab">个人日志</button>' +
      '</div>' +
      '<div class="pc-panels">' +
        '<section class="pc-panel active" data-panel="records"><div class="record-list">' + recordsHtml() + '</div></section>' +
        '<section class="pc-panel" data-panel="chats">' +
          '<div class="chat-layout">' +
            '<ul class="chat-sessions" id="chatSessions">' + sessionsHtml(active.id) + '</ul>' +
            '<div id="chatPanelWrap">' + chatPanelHtml(active) + '</div>' +
          '</div>' +
        '</section>' +
        '<section class="pc-panel" data-panel="journal"><div class="journal-list">' + journalsHtml() + '</div></section>' +
      '</div>';
  }

  function bindCenter() {
    var app = document.getElementById('pcApp');

    var logoutBtn = document.getElementById('pcLogout');
    if (logoutBtn) logoutBtn.addEventListener('click', function () {
      window.TX.logout();
      location.href = 'index.html';
    });

    app.querySelectorAll('.pc-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        app.querySelectorAll('.pc-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
        app.querySelectorAll('.pc-panel').forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-panel') === key);
        });
      });
    });

    var sessions = document.getElementById('chatSessions');
    if (sessions) sessions.addEventListener('click', function (e) {
      var li = e.target.closest ? e.target.closest('.chat-session') : null;
      if (!li) return;
      var id = li.getAttribute('data-chat');
      state.chatId = id;
      var chat = null;
      for (var i = 0; i < DATA.chats.length; i++) if (DATA.chats[i].id === id) chat = DATA.chats[i];
      app.querySelectorAll('.chat-session').forEach(function (x) { x.classList.toggle('active', x === li); });
      document.getElementById('chatPanelWrap').innerHTML = chatPanelHtml(chat);
    });
  }

  function bindGate() {
    var btn = document.getElementById('pcLoginBtn');
    if (btn) btn.addEventListener('click', function () { window.TX.openLogin(); });
  }

  function render() {
    var app = document.getElementById('pcApp');
    if (!app || !window.TX) return;
    if (!window.TX.isLoggedIn()) {
      app.innerHTML = renderGate();
      bindGate();
      return;
    }
    app.innerHTML = renderCenter();
    bindCenter();
  }

  document.addEventListener('tx:login', render);
  document.addEventListener('tx:logout', render);

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  render();
})();
