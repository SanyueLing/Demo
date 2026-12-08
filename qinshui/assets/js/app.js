/* 秦山小说网 · 渲染与交互。零依赖。
   内容全部来自 window.QS_DATA（data/*.js），此文件只负责展示与交互。 */
(function () {
  'use strict';

  var D = window.QS_DATA || {};
  var SITE = D.site || { name: '秦山小说网', nav: [], categories: [], announcements: [] };
  var BOOKS = D.books || [];
  var BOARDS = D.boards || [];
  var SEED_THREADS = D.threads || [];

  var LS_USERS = 'qs_users', LS_CUR = 'qs_current', LS_THREADS = 'qs_new_threads', LS_REPLIES = 'qs_replies';

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(s) {
    return esc(s).split(/\n{2,}/).map(function (p) {
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  function fmtNum(n) {
    n = n || 0;
    return n >= 10000 ? (n / 10000).toFixed(1) + '万' : String(n);
  }
  function trunc(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n) + '…' : s; }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) { if (arr[i].id === id) return arr[i]; } return null; }
  function readJSON(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function writeJSON(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nowStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  /* ---------------- 账号（localStorage 模拟） ---------------- */
  function getUsers() { return readJSON(LS_USERS, []); }
  function saveUsers(a) { writeJSON(LS_USERS, a); }
  function curName() { return localStorage.getItem(LS_CUR) || ''; }
  function curUser() {
    var n = curName(); if (!n) return null;
    var a = getUsers();
    for (var i = 0; i < a.length; i++) { if (a[i].username === n) return a[i]; }
    return null;
  }
  function saveCur(u) {
    var a = getUsers(), found = false;
    for (var i = 0; i < a.length; i++) { if (a[i].username === u.username) { a[i] = u; found = true; } }
    if (!found) a.push(u);
    saveUsers(a);
  }
  function register(name, pass) {
    name = (name || '').trim();
    if (!name || !pass) return { ok: false, msg: '请填写用户名和密码' };
    var a = getUsers();
    for (var i = 0; i < a.length; i++) { if (a[i].username === name) return { ok: false, msg: '该用户名已被注册' }; }
    var u = { username: name, password: pass, beans: 200, joined: today(), unlocked: {}, posts: [], replies: [] };
    a.push(u); saveUsers(a); localStorage.setItem(LS_CUR, name);
    return { ok: true };
  }
  function login(name, pass) {
    var a = getUsers(), name2 = (name || '').trim();
    for (var i = 0; i < a.length; i++) {
      if (a[i].username === name2) {
        if (a[i].password === pass) { localStorage.setItem(LS_CUR, a[i].username); return { ok: true }; }
        return { ok: false, msg: '密码错误' };
      }
    }
    return { ok: false, msg: '用户名或密码错误' };
  }
  function logout() { localStorage.removeItem(LS_CUR); }

  /* ---------------- 论坛数据合并（种子 + 本地新增） ---------------- */
  function storedThreads() { return readJSON(LS_THREADS, []); }
  function storedReplies() { return readJSON(LS_REPLIES, {}); }
  function allThreads() { return SEED_THREADS.concat(storedThreads()); }
  function threadById(id) { var t = allThreads(); for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i]; return null; }
  function threadPosts(t) { return (t.posts || []).concat(storedReplies()[t.id] || []); }
  function replyCount(t) { return (t.posts ? t.posts.length : 0) + ((storedReplies()[t.id] || []).length); }
  function addReply(tid, text) {
    var u = curUser(); if (!u) return false;
    var r = storedReplies(); r[tid] = r[tid] || [];
    r[tid].push({ author: u.username, time: nowStr(), content: text });
    writeJSON(LS_REPLIES, r); return true;
  }
  function createThread(boardId, title, text) {
    var u = curUser(); if (!u) return null;
    var t = { id: 'u' + Date.now(), boardId: boardId, title: title, author: u.username, time: nowStr(), pinned: false, essence: false, views: 0, posts: [{ author: u.username, time: nowStr(), content: text }] };
    var s = storedThreads(); s.push(t); writeJSON(LS_THREADS, s); return t;
  }

  /* ---------------- 花豆解锁 ---------------- */
  function isVipLocked(book, ch) {
    if (!ch.vip) return false;
    var u = curUser(); if (!u) return true;
    return !u.unlocked[book.id + ':' + ch.id];
  }
  function unlockChapter(book, ch) {
    var u = curUser(); if (!u) return { ok: false, msg: '请先登录' };
    var key = book.id + ':' + ch.id;
    if (u.unlocked[key]) return { ok: true };
    var price = ch.price || 0;
    if (u.beans < price) return { ok: false, msg: '豆子不足，无法解锁' };
    u.beans -= price; u.unlocked[key] = true; saveCur(u);
    return { ok: true };
  }

  /* ---------------- 公共片段 ---------------- */
  function cover(b) {
    return '<div class="cover" style="--h:' + (b.coverHue || 200) + '">' +
      '<span class="cover-title">' + esc(b.title) + '</span>' +
      '<span class="cover-author">' + esc(b.author) + '</span></div>';
  }
  function badge(b) {
    return b.readable ? '' : '<span class="badge badge-off">暂未上架</span>';
  }
  function crumb(parts) {
    var html = parts.map(function (p, i) {
      if (!p.href) return '<span>' + esc(p.text) + '</span>';
      return '<a href="' + p.href + '">' + esc(p.text) + '</a>';
    }).join('<i class="sep">›</i>');
    return '<div class="crumb">' + html + '</div>';
  }
  function bookCard(b) {
    var href = b.readable ? 'book.html?id=' + b.id : '#';
    var act = b.readable ? '' : ' data-action="locked-book"';
    return '<article class="book-card">' +
      '<a class="book-link" href="' + href + '"' + act + '>' + cover(b) +
      '<div class="book-body"><h3>' + esc(b.title) + (b.vip ? ' <span class="badge badge-vip">VIP</span>' : '') + badge(b) + '</h3>' +
      '<div class="book-sub">' + esc(b.author) + '</div>' +
      '<div class="book-meta">' + esc(b.category) + ' · ' + esc(b.status) + '</div></div></a></article>';
  }
  function rankList(books, metric, unit) {
    return '<ol class="rank-list">' + books.map(function (b, i) {
      var href = b.readable ? 'book.html?id=' + b.id : '#';
      var act = b.readable ? '' : ' data-action="locked-book"';
      return '<li><span class="rk' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>' +
        '<a href="' + href + '"' + act + '>' + esc(b.title) + '</a>' +
        '<span class="rk-author">' + esc(b.author) + '</span>' +
        '<span class="rk-num">' + fmtNum(b[metric]) + '</span></li>';
    }).join('') + '</ol>';
  }
  function threadRow(t) {
    var bd = byId(BOARDS, t.boardId);
    var tag = (t.pinned ? '<span class="badge badge-pin">置顶</span>' : '') + (t.essence ? '<span class="badge badge-essence">精华</span>' : '');
    return '<li class="thread-row">' +
      '<a class="thread-title" href="thread.html?id=' + t.id + '">' + tag + esc(t.title) + '</a>' +
      '<span class="thread-author">' + esc(t.author) + '</span>' +
      '<span class="thread-num">' + replyCount(t) + '</span>' +
      '<span class="thread-num">' + fmtNum(t.views) + '</span>' +
      '<span class="thread-time">' + esc(t.time) + '</span>' +
      '</li>';
  }
  function notice(title, msg, backHref, backText) {
    return '<div class="notice"><div class="notice-ico">!</div><h2>' + esc(title) + '</h2><p>' + esc(msg) + '</p>' +
      (backHref ? '<a class="btn btn-primary" href="' + backHref + '">' + esc(backText || '返回') + '</a>' : '') + '</div>';
  }
  function sidebarAnnounce() {
    return '<section class="panel"><div class="panel-head"><h3>站内公告</h3></div><ul class="notice-list">' +
      (SITE.announcements || []).map(function (a) {
        return '<li><span class="dot"></span><a href="#">' + esc(a.text) + '</a><em>' + esc(a.date) + '</em></li>';
      }).join('') + '</ul></section>';
  }
  function hotThreads(limit) {
    var list = allThreads().slice().sort(function (a, b) { return replyCount(b) - replyCount(a); }).slice(0, limit || 6);
    return '<ul class="hot-threads">' + list.map(function (t) {
      return '<li><a href="thread.html?id=' + t.id + '">' + (t.essence ? '<span class="badge badge-essence">精</span>' : '') + esc(trunc(t.title, 22)) + '</a></li>';
    }).join('') + '</ul>';
  }

  /* ---------------- 布局 ---------------- */
  function authArea() {
    var u = curUser();
    if (u) {
      return '<span class="hi">你好，<a href="user.html">' + esc(u.username) + '</a></span>' +
        '<a href="user.html">个人中心</a><a href="#" data-action="logout">退出</a>';
    }
    return '<a href="login.html">登录</a><a href="login.html#register">注册</a>';
  }
  function shell(inner) {
    var nav = (SITE.nav || []).map(function (n) {
      return '<a href="' + n.href + '" data-nav="' + n.href + '">' + esc(n.text) + '</a>';
    }).join('');
    return '' +
      '<div class="topbar"><div class="wrap topbar-inner"><span class="tb-left">欢迎来到 ' + esc(SITE.name) + '</span><span class="tb-right">' + authArea() + '</span></div></div>' +
      '<header class="site-head"><div class="wrap head-inner">' +
      '<a class="brand" href="index.html"><span class="brand-mark">秦</span><span class="brand-text"><b>' + esc(SITE.name) + '</b><i>QINSHAN NOVEL</i></span></a>' +
      '<form class="search" onsubmit="return false"><input type="text" placeholder="搜索书名 / 作者" aria-label="搜索"><button type="submit">搜索</button></form>' +
      '</div></header>' +
      '<nav class="mainnav"><div class="wrap nav-inner">' + nav + '</div></nav>' +
      '<div class="wrap main-wrap"><div id="view">' + inner + '</div></div>' +
      '<footer class="site-foot"><div class="wrap foot-inner">' +
      '<div class="foot-col foot-brand"><div class="foot-logo">' + esc(SITE.name) + '</div><p>' + esc(SITE.slogan || '') + '</p></div>' +
      '<div class="foot-col"><h4>关于</h4><a href="#">关于我们</a><a href="#">联系方式</a><a href="#">帮助中心</a></div>' +
      '<div class="foot-col"><h4>社区</h4><a href="forum.html">论坛首页</a><a href="#">发言规范</a><a href="#">版主申请</a></div>' +
      '<div class="foot-col"><h4>声明</h4><p class="foot-note">本站为虚构作品平台，所有书名、人物与情节均为演绎，如有雷同纯属巧合。</p></div>' +
      '<div class="foot-bottom">© 2026 ' + esc(SITE.name) + ' QINSHAN NOVEL · 示例站点 · 京ICP备00000000号</div>' +
      '</div></footer>';
  }
  function setActiveNav(pageKey) {
    var map = { home: 'index.html', library: 'library.html', book: 'library.html', read: 'library.html', ranking: 'ranking.html', forum: 'forum.html', board: 'forum.html', thread: 'forum.html' };
    var target = map[pageKey];
    if (!target) return;
    var links = document.querySelectorAll('.mainnav a[data-nav]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-nav') === target) links[i].className = 'active';
    }
  }

  /* ---------------- 页面：首页 ---------------- */
  function pageHome() {
    var readable = BOOKS.filter(function (b) { return b.readable; });
    var feat = readable[0] || BOOKS[0] || { title: '', intro: '', author: '', category: '', status: '连载中', id: '' };
    var rec = readable.slice(0, 4);
    var clickRank = BOOKS.slice().sort(function (a, b) { return b.clicks - a.clicks; }).slice(0, 8);
    var newBooks = BOOKS.slice(0, 4);
    var html = '' +
      '<section class="hero"><div class="hero-main">' +
      '<span class="hero-tag">编辑推荐</span>' +
      '<h1>' + esc(feat.title) + '</h1>' +
      '<p class="hero-intro">' + esc(trunc(feat.intro, 96)) + '</p>' +
      '<div class="hero-meta">' + esc(feat.author) + ' · ' + esc(feat.category) + ' · ' + esc(feat.status) + '</div>' +
      (feat.readable ? '<a class="btn btn-primary" href="book.html?id=' + feat.id + '">开始阅读</a>' : '<a class="btn btn-primary" href="library.html">进入书库</a>') +
      '</div><div class="hero-aside"><div class="hero-aside-t">本周热读</div>' + rankList(clickRank.slice(0, 5), 'clicks') + '</div></section>' +
      '<div class="cols"><main class="col-main">' +
      '<section class="panel"><div class="panel-head"><h2>编辑推荐</h2><a class="more" href="library.html">更多 »</a></div><div class="book-grid">' + rec.map(bookCard).join('') + '</div></section>' +
      '<section class="panel"><div class="panel-head"><h2>点击榜单</h2><a class="more" href="ranking.html">完整榜单 »</a></div>' + rankList(clickRank, 'clicks') + '</section>' +
      '<section class="panel"><div class="panel-head"><h2>新书速递</h2><a class="more" href="library.html">进入书库 »</a></div><div class="book-grid">' + newBooks.map(bookCard).join('') + '</div></section>' +
      '</main><aside class="col-side">' +
      sidebarAnnounce() +
      '<section class="panel"><div class="panel-head"><h3>热门讨论</h3><a class="more" href="forum.html">论坛 »</a></div>' + hotThreads(6) + '</section>' +
      '<section class="panel tip"><p>温馨提示：为保护作者权益，部分作品仅开放线上展示，暂不支持在线阅读。</p></section>' +
      '</aside></div>';
    return { render: function () { return html; } };
  }

  /* ---------------- 页面：书库 ---------------- */
  function pageLibrary() {
    var cat = param('cat');
    var list = cat ? BOOKS.filter(function (b) { return b.categoryId === cat; }) : BOOKS;
    var tabs = '<a class="' + (!cat ? 'on' : '') + '" href="library.html">全部</a>' +
      (SITE.categories || []).map(function (c) {
        return '<a class="' + (cat === c.id ? 'on' : '') + '" href="library.html?cat=' + c.id + '">' + esc(c.name) + '</a>';
      }).join('');
    var rows = list.map(function (b) {
      var href = b.readable ? 'book.html?id=' + b.id : '#';
      var act = b.readable ? '' : ' data-action="locked-book"';
      var btn = b.readable
        ? '<a class="btn btn-sm btn-primary" href="read.html?book=' + b.id + '&chapter=' + (b.chapters && b.chapters[0] ? b.chapters[0].id : '') + '">开始阅读</a>'
        : '<span class="btn btn-sm disabled">暂未上架</span>';
      return '<li class="book-row"><a class="book-row-cover" href="' + href + '"' + act + '>' + cover(b) + '</a>' +
        '<div class="book-row-main"><h3><a href="' + href + '"' + act + '>' + esc(b.title) + '</a>' + badge(b) + '</h3>' +
        '<div class="book-row-meta">作者：' + esc(b.author) + '　分类：' + esc(b.category) + '　状态：' + esc(b.status) + '　字数：' + esc(b.words) + '</div>' +
        '<p class="book-row-intro">' + esc(trunc(b.intro, 120)) + '</p>' +
        '<div class="book-row-stats">点击 ' + fmtNum(b.clicks) + '　推荐 ' + fmtNum(b.recommend) + '　收藏 ' + fmtNum(b.collect) + '</div></div>' +
        '<div class="book-row-act">' + btn + '</div></li>';
    }).join('');
    var catName = '';
    (SITE.categories || []).forEach(function (c) { if (c.id === cat) catName = c.name; });
    return {
      render: function () {
        return crumb([{ text: '首页', href: 'index.html' }, { text: '书库' + (catName ? ' · ' + catName : ''), href: '' }]) +
          '<div class="filter-tabs">' + tabs + '</div>' +
          '<section class="panel"><div class="panel-head"><h2>全部作品 <small>共 ' + list.length + ' 部</small></h2></div>' +
          '<ul class="book-list">' + rows + '</ul></section>';
      }
    };
  }

  /* ---------------- 页面：排行榜 ---------------- */
  function pageRanking() {
    var click = BOOKS.slice().sort(function (a, b) { return b.clicks - a.clicks; }).slice(0, 10);
    var rec = BOOKS.slice().sort(function (a, b) { return b.recommend - a.recommend; }).slice(0, 10);
    var col = BOOKS.slice().sort(function (a, b) { return b.collect - a.collect; }).slice(0, 10);
    return {
      render: function () {
        return crumb([{ text: '首页', href: 'index.html' }, { text: '排行榜', href: '' }]) +
          '<div class="rank-cols">' +
          '<section class="panel"><div class="panel-head"><h2>点击榜</h2><span class="panel-hint">近 30 天</span></div>' + rankList(click, 'clicks') + '</section>' +
          '<section class="panel"><div class="panel-head"><h2>推荐榜</h2><span class="panel-hint">读者推荐</span></div>' + rankList(rec, 'recommend') + '</section>' +
          '<section class="panel"><div class="panel-head"><h2>收藏榜</h2><span class="panel-hint">总收藏</span></div>' + rankList(col, 'collect') + '</section>' +
          '</div>';
      }
    };
  }

  /* ---------------- 页面：书籍详情 ---------------- */
  function pageBook() {
    var b = byId(BOOKS, param('id'));
    return {
      render: function () {
        if (!b || !b.readable) {
          return crumb([{ text: '首页', href: 'index.html' }, { text: '书库', href: 'library.html' }, { text: b ? b.title : '作品', href: '' }]) +
            notice('本书暂未上架', '目前仅部分作品支持在线阅读，敬请期待。', 'library.html', '返回书库');
        }
        var chapters = b.chapters || [];
        var first = chapters[0];
        var toc = chapters.map(function (c) {
          return '<li><a href="read.html?book=' + b.id + '&chapter=' + c.id + '">' + esc(c.title) + '</a>' +
            (c.vip ? '<span class="badge badge-vip">VIP ' + (c.price || 0) + '豆</span>' : '') +
            '<span class="ch-words">约 ' + ((c.content || '').length) + ' 字</span></li>';
        }).join('');
        return crumb([{ text: '首页', href: 'index.html' }, { text: '书库', href: 'library.html' }, { text: b.title, href: '' }]) +
          '<section class="book-detail"><div class="bd-cover">' + cover(b) + '</div>' +
          '<div class="bd-info"><h1>' + esc(b.title) + (b.vip ? ' <span class="badge badge-vip">VIP</span>' : '') + '</h1>' +
          '<div class="bd-meta">作者：<b>' + esc(b.author) + '</b>　分类：' + esc(b.category) + '　状态：' + esc(b.status) + '　字数：' + esc(b.words) + '</div>' +
          '<div class="bd-stats">点击 ' + fmtNum(b.clicks) + '　推荐 ' + fmtNum(b.recommend) + '　收藏 ' + fmtNum(b.collect) + '</div>' +
          '<p class="bd-intro">' + esc(b.intro) + '</p>' +
          (first ? '<a class="btn btn-primary" href="read.html?book=' + b.id + '&chapter=' + first.id + '">开始阅读</a>' : '') +
          '</div></section>' +
          '<section class="panel"><div class="panel-head"><h2>目录 <small>共 ' + chapters.length + ' 章</small></h2></div>' +
          '<ul class="chapter-list">' + toc + '</ul></section>';
      }
    };
  }

  /* ---------------- 页面：阅读 ---------------- */
  function pageRead() {
    var bookId = param('book');
    var b = byId(BOOKS, bookId);
    var chId = param('chapter');
    return {
      render: function () {
        if (!b || !b.readable) {
          return notice('无法阅读', '本书暂未上架或暂不开放在线阅读。', 'library.html', '返回书库');
        }
        var chapters = b.chapters || [];
        var idx = -1;
        for (var i = 0; i < chapters.length; i++) if (chapters[i].id === chId) idx = i;
        if (idx < 0) idx = 0;
        var ch = chapters[idx];
        var prev = chapters[idx - 1], next = chapters[idx + 1];
        var locked = isVipLocked(b, ch);
        var u = curUser();
        var body;
        if (locked) {
          body = '<div class="lock-box"><div class="lock-ico">🔒</div><h3>本章为 VIP 章节</h3>' +
            '<p>解锁本章需 <b>' + (ch.price || 0) + '</b> 豆</p>' +
            (u
              ? '<button class="btn btn-primary" data-action="unlock" data-book="' + b.id + '" data-chapter="' + ch.id + '">花费 ' + (ch.price || 0) + ' 豆解锁本章</button>' +
                '<p class="muted">当前余额：' + u.beans + ' 豆</p>'
              : '<a class="btn btn-primary" href="login.html?redirect=' + encodeURIComponent(location.pathname + location.search) + '">登录后解锁</a>') +
            '</div>';
        } else {
          body = '<div class="reader">' + fmt(ch.content) + '</div>';
        }
        return crumb([{ text: '首页', href: 'index.html' }, { text: '书库', href: 'library.html' }, { text: b.title, href: 'book.html?id=' + b.id }, { text: ch.title, href: '' }]) +
          '<article class="read-panel"><div class="read-top"><a class="read-book" href="book.html?id=' + b.id + '">' + esc(b.title) + '</a><span class="read-ch">' + esc(ch.title) + '</span></div>' + body + '</article>' +
          '<div class="read-nav">' +
          (prev ? '<a class="btn" href="read.html?book=' + b.id + '&chapter=' + prev.id + '">« 上一章</a>' : '<span class="btn disabled">« 上一章</span>') +
          '<a class="btn" href="book.html?id=' + b.id + '">目录</a>' +
          (next ? '<a class="btn" href="read.html?book=' + b.id + '&chapter=' + next.id + '">下一章 »</a>' : '<span class="btn disabled">下一章 »</span>') +
          '</div>';
      }
    };
  }

  /* ---------------- 页面：论坛 ---------------- */
  function pageForum() {
    var boardCards = BOARDS.map(function (bd) {
      var latest = allThreads().filter(function (t) { return t.boardId === bd.id; })[0];
      return '<a class="board-card" href="board.html?id=' + bd.id + '">' +
        '<div class="board-ico">' + esc(bd.name.slice(0, 1)) + '</div>' +
        '<div class="board-main"><h3>' + esc(bd.name) + '</h3><p>' + esc(bd.desc) + '</p>' +
        '<div class="board-latest">最新：' + (latest ? esc(trunc(latest.title, 16)) : '暂无') + '</div></div>' +
        '<div class="board-stats"><b>' + bd.today + '</b><span>今日</span><b>' + bd.topics + '</b><span>主题</span></div>' +
        '</a>';
    }).join('');
    var latest = allThreads().slice().sort(function (a, b) { return a.time < b.time ? 1 : -1; }).slice(0, 8);
    return {
      render: function () {
        return crumb([{ text: '首页', href: 'index.html' }, { text: '论坛', href: '' }]) +
          '<div class="cols"><main class="col-main">' +
          '<section class="panel"><div class="panel-head"><h2>论坛版块</h2></div><div class="board-grid">' + boardCards + '</div></section>' +
          '<section class="panel"><div class="panel-head"><h2>最新主题</h2></div><ul class="thread-list"><li class="thread-row head"><span class="thread-title">主题</span><span class="thread-author">作者</span><span class="thread-num">回复</span><span class="thread-num">查看</span><span class="thread-time">最后回复</span></li>' +
          latest.map(function (t) { return threadRow(t); }).join('') + '</ul></section>' +
          '</main><aside class="col-side">' +
          sidebarAnnounce() +
          '<section class="panel"><div class="panel-head"><h3>热帖</h3></div>' + hotThreads(6) + '</section>' +
          '</aside></div>';
      }
    };
  }

  /* ---------------- 页面：板块 ---------------- */
  function pageBoard() {
    var id = param('id');
    var bd = byId(BOARDS, id);
    return {
      render: function () {
        if (!bd) return notice('板块不存在', '该版块可能已被删除。', 'forum.html', '返回论坛');
        var u = curUser();
        var threads = allThreads().filter(function (t) { return t.boardId === id; });
        threads.sort(function (a, b) {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return (b.posts ? b.posts.length : 0) - (a.posts ? a.posts.length : 0);
        });
        var toolbar = u
          ? '<button class="btn btn-primary" data-action="toggle-new">发表新帖</button>'
          : '<a class="btn btn-primary" href="login.html?redirect=' + encodeURIComponent('board.html?id=' + id) + '">登录后发帖</a>';
        var form = u ? '<form id="newThreadForm" class="new-thread" hidden>' +
          '<input id="ntTitle" type="text" placeholder="请输入帖子标题" required maxlength="60">' +
          '<textarea id="ntBody" rows="5" placeholder="请输入帖子内容" required></textarea>' +
          '<div class="form-actions"><button class="btn btn-primary" type="submit">发表</button></div></form>' : '';
        var rows = threads.map(function (t) { return threadRow(t); }).join('');
        return crumb([{ text: '首页', href: 'index.html' }, { text: '论坛', href: 'forum.html' }, { text: bd.name, href: '' }]) +
          '<div class="board-head"><div class="board-head-ico">' + esc(bd.name.slice(0, 1)) + '</div>' +
          '<div><h1>' + esc(bd.name) + '</h1><p>' + esc(bd.desc) + '　今日 ' + bd.today + ' 帖　主题 ' + bd.topics + '</p></div>' +
          '<div class="board-head-act">' + toolbar + '</div></div>' +
          form +
          '<section class="panel"><ul class="thread-list"><li class="thread-row head"><span class="thread-title">主题</span><span class="thread-author">作者</span><span class="thread-num">回复</span><span class="thread-num">查看</span><span class="thread-time">最后回复</span></li>' +
          (rows || '<li class="empty">本版块还没有主题，来发第一帖吧。</li>') + '</ul></section>';
      },
      init: function () {
        var nf = document.getElementById('newThreadForm');
        if (nf) nf.addEventListener('submit', function (e) {
          e.preventDefault();
          var title = document.getElementById('ntTitle').value.trim();
          var body = document.getElementById('ntBody').value.trim();
          if (!title || !body) return;
          var t = createThread(id, title, body);
          if (t) location.href = 'thread.html?id=' + t.id;
        });
      }
    };
  }

  /* ---------------- 页面：帖子 ---------------- */
  function pageThread() {
    var id = param('id');
    var t = threadById(id);
    return {
      render: function () {
        if (!t) return notice('帖子不存在', '该帖子可能已被删除。', 'forum.html', '返回论坛');
        var bd = byId(BOARDS, t.boardId);
        var u = curUser();
        var head = crumb([{ text: '首页', href: 'index.html' }, { text: '论坛', href: 'forum.html' }, { text: bd ? bd.name : '版块', href: bd ? 'board.html?id=' + bd.id : 'forum.html' }, { text: '帖子', href: '' }]);
        var threadHead = '<div class="thread-head"><h1>' + (t.essence ? '<span class="badge badge-essence">精华</span>' : '') + (t.pinned ? '<span class="badge badge-pin">置顶</span>' : '') + esc(t.title) + '</h1>' +
          '<div class="thread-head-meta">楼主：' + esc(t.author) + '　发表于 ' + esc(t.time) + '　查看 ' + fmtNum(t.views) + '</div></div>';

        if (t.essence && !u) {
          return head + threadHead +
            '<div class="essence-gate"><div class="lock-ico">🔒</div><h3>本帖为精华帖</h3><p>登录后即可查看本帖内容与全部回复。</p>' +
            '<a class="btn btn-primary" href="login.html?redirect=' + encodeURIComponent('thread.html?id=' + id) + '">登录查看</a>' +
            '<a class="btn btn-ghost" href="login.html#register">注册新账号</a></div>';
        }

        var posts = threadPosts(t);
        var postsHtml = posts.map(function (p, i) {
          var role = i === 0 ? '楼主' : (i === 1 ? '沙发' : i === 2 ? '板凳' : i === 3 ? '地板' : i + '楼');
          return '<article class="post"><div class="post-side"><span class="post-avatar">' + esc((p.author || '?').slice(0, 1)) + '</span><span class="post-name">' + esc(p.author) + '</span></div>' +
            '<div class="post-main"><div class="post-bar"><span class="post-floor">' + role + '</span><span class="post-time">' + esc(p.time) + '</span></div>' +
            '<div class="post-body">' + fmt(p.content) + '</div></div></article>';
        }).join('');

        var replyBox = u
          ? '<form id="replyForm" class="reply-box"><textarea id="replyBody" rows="4" placeholder="写下你的回复…" required></textarea><div class="form-actions"><button class="btn btn-primary" type="submit">发表回复</button></div></form>'
          : '<div class="reply-guest">登录后即可参与回复。　<a class="btn btn-sm btn-primary" href="login.html?redirect=' + encodeURIComponent('thread.html?id=' + id) + '">去登录</a></div>';

        return head + threadHead + '<div class="post-list">' + postsHtml + '</div>' + replyBox;
      },
      init: function () {
        var rf = document.getElementById('replyForm');
        if (rf) rf.addEventListener('submit', function (e) {
          e.preventDefault();
          var txt = document.getElementById('replyBody').value.trim();
          if (!txt) return;
          addReply(id, txt);
          location.reload();
        });
      }
    };
  }

  /* ---------------- 页面：登录/注册 ---------------- */
  function pageLogin() {
    return {
      render: function () {
        var u = curUser();
        if (u) {
          return '<div class="auth-wrap"><div class="panel auth-panel"><h1>你已登录</h1><p class="muted">当前账号：<b>' + esc(u.username) + '</b></p>' +
            '<a class="btn btn-primary" href="user.html">进入个人中心</a> <a class="btn" href="#" data-action="logout">退出登录</a></div></div>';
        }
        return crumb([{ text: '首页', href: 'index.html' }, { text: '登录 / 注册', href: '' }]) +
          '<div class="auth-wrap"><div class="auth-grid">' +
          '<section class="panel auth-panel"><h2>会员登录</h2>' +
          '<form id="loginForm" class="auth-form"><label>账号<input id="loginUser" type="text" autocomplete="username" required></label>' +
          '<label>密码<input id="loginPass" type="password" autocomplete="current-password" required></label>' +
          '<div class="form-msg" id="loginMsg"></div><button class="btn btn-primary btn-block" type="submit">登 录</button></form>' +
          '<p class="auth-hint">演示账号：<b>demo</b> / 密码 <b>123456</b></p></section>' +
          '<section class="panel auth-panel" id="register"><h2>注册新账号</h2>' +
          '<form id="registerForm" class="auth-form"><label>账号<input id="regUser" type="text" autocomplete="username" required maxlength="16"></label>' +
          '<label>密码<input id="regPass" type="password" autocomplete="new-password" required></label>' +
          '<div class="form-msg" id="regMsg"></div><button class="btn btn-primary btn-block" type="submit">注 册</button></form>' +
          '<p class="auth-hint">注册即赠 200 豆，可用于解锁作品章节。</p></section>' +
          '</div></div>';
      },
      init: function () {
        var lf = document.getElementById('loginForm');
        if (lf) lf.addEventListener('submit', function (e) {
          e.preventDefault();
          var r = login(document.getElementById('loginUser').value, document.getElementById('loginPass').value);
          if (!r.ok) { document.getElementById('loginMsg').textContent = r.msg; return; }
          location.href = param('redirect') || 'index.html';
        });
        var rf = document.getElementById('registerForm');
        if (rf) rf.addEventListener('submit', function (e) {
          e.preventDefault();
          var r = register(document.getElementById('regUser').value, document.getElementById('regPass').value);
          if (!r.ok) { document.getElementById('regMsg').textContent = r.msg; return; }
          location.href = param('redirect') || 'user.html';
        });
      }
    };
  }

  /* ---------------- 页面：个人中心 ---------------- */
  function pageUser() {
    return {
      render: function () {
        var u = curUser();
        if (!u) return notice('请先登录', '登录后即可查看个人信息、豆余额与我的帖子。', 'login.html', '去登录');
        var unlockedList = [];
        Object.keys(u.unlocked || {}).forEach(function (key) {
          var parts = key.split(':');
          var bk = byId(BOOKS, parts[0]);
          if (!bk) return;
          var ch = null;
          (bk.chapters || []).forEach(function (c) { if (c.id === parts[1]) ch = c; });
          if (ch) unlockedList.push({ book: bk, ch: ch });
        });
        var myThreads = allThreads().filter(function (t) { return t.author === u.username; });
        var myReplies = [];
        allThreads().forEach(function (t) {
          threadPosts(t).forEach(function (p, i) {
            if (i > 0 && p.author === u.username) myReplies.push({ thread: t, post: p });
          });
        });
        var unlockedHtml = unlockedList.length
          ? '<ul class="mini-list">' + unlockedList.map(function (x) {
              return '<li><a href="read.html?book=' + x.book.id + '&chapter=' + x.ch.id + '">《' + esc(x.book.title) + '》 ' + esc(x.ch.title) + '</a></li>';
            }).join('') + '</ul>'
          : '<p class="muted">还没有解锁的章节。</p>';
        var threadsHtml = myThreads.length
          ? '<ul class="mini-list">' + myThreads.map(function (t) {
              return '<li><a href="thread.html?id=' + t.id + '">' + esc(t.title) + '</a></li>';
            }).join('') + '</ul>'
          : '<p class="muted">还没有发过帖子。</p>';
        var repliesHtml = myReplies.length
          ? '<ul class="mini-list">' + myReplies.map(function (r) {
              return '<li><a href="thread.html?id=' + r.thread.id + '">' + esc(trunc(r.post.content, 28)) + '</a><em>· ' + esc(r.post.time) + '</em></li>';
            }).join('') + '</ul>'
          : '<p class="muted">还没有回复过帖子。</p>';
        return '<div class="user-grid"><aside class="user-card panel">' +
          '<div class="user-avatar">' + esc(u.username.slice(0, 1)) + '</div>' +
          '<h1 class="user-name">' + esc(u.username) + '</h1>' +
          '<p class="muted">加入于 ' + esc(u.joined) + '</p>' +
          '<div class="bean-box"><span>我的豆</span><b>' + u.beans + '</b></div>' +
          '<a class="btn btn-primary btn-block" href="#" data-action="charge">充值豆子</a>' +
          '<a class="btn btn-ghost btn-block" href="#" data-action="logout">退出登录</a>' +
          '</aside><main class="user-main">' +
          '<section class="panel"><div class="panel-head"><h2>我解锁的章节</h2></div>' + unlockedHtml + '</section>' +
          '<section class="panel"><div class="panel-head"><h2>我的发帖</h2></div>' + threadsHtml + '</section>' +
          '<section class="panel"><div class="panel-head"><h2>我的回复</h2></div>' + repliesHtml + '</section>' +
          '<section class="panel"><div class="panel-head"><h2>我的作品</h2></div><p class="muted">创作中心尚未开放，敬请期待。</p></section>' +
          '</main></div>';
      }
    };
  }

  /* ---------------- 全局交互 ---------------- */
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('show'); }, 10);
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300); }, 2000);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!a) return;
    var act = a.getAttribute('data-action');
    if (act === 'logout') { e.preventDefault(); logout(); location.href = 'index.html'; }
    else if (act === 'locked-book') { e.preventDefault(); toast('本书暂未上架，敬请期待'); }
    else if (act === 'charge') { e.preventDefault(); toast('充值功能即将开放'); }
    else if (act === 'toggle-new') {
      e.preventDefault();
      var f = document.getElementById('newThreadForm');
      if (f) { f.hidden = !f.hidden; if (!f.hidden) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); var ti = document.getElementById('ntTitle'); if (ti) ti.focus(); } }
    } else if (act === 'unlock') {
      e.preventDefault();
      var b = byId(BOOKS, a.getAttribute('data-book'));
      if (!b) return;
      var ch = null;
      (b.chapters || []).forEach(function (c) { if (c.id === a.getAttribute('data-chapter')) ch = c; });
      if (!ch) return;
      var r = unlockChapter(b, ch);
      if (r.ok) location.reload(); else toast(r.msg);
    }
  });

  /* ---------------- 演示账号 & 启动 ---------------- */
  (function seedDemo() {
    if (getUsers().length === 0) {
      saveUsers([{ username: 'demo', password: '123456', beans: 520, joined: today(), unlocked: {}, posts: [], replies: [] }]);
    }
  })();

  var pageMap = {
    home: pageHome, library: pageLibrary, ranking: pageRanking, book: pageBook, read: pageRead,
    forum: pageForum, board: pageBoard, thread: pageThread, login: pageLogin, user: pageUser
  };
  var key = document.body.getAttribute('data-page') || 'home';
  var factory = pageMap[key] || pageHome;
  var page = factory();
  document.getElementById('app').innerHTML = shell(page.render());
  setActiveNav(key);
  if (page.init) page.init();
})();
