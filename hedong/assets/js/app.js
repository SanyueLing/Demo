/* 河东传媒大学 · 页面渲染与交互。零依赖。
   内容全部来自 window.HD_SITE / HD_NEWS / HD_NOTICES，此文件只负责展示与交互。 */
(function () {
  'use strict';

  var SITE = window.HD_SITE || { name: '河东传媒大学', en: '', nav: [], banners: [] };
  var NEWS = window.HD_NEWS || [];
  var NOTICES = window.HD_NOTICES || [];
  var DEPTS = SITE.departments || [];
  var CN = { noticeCats: SITE.noticeCats || [] };

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function dateParts(s) {
    var a = String(s || '').split('-');
    return { y: a[0] || '', m: a[1] || '', d: a[2] || '' };
  }
  function sortedNews() { return NEWS.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function sortedNotices() { return NOTICES.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function findItem(id) {
    for (var i = 0; i < NEWS.length; i++) if (NEWS[i].id === id) return NEWS[i];
    for (var j = 0; j < NOTICES.length; j++) if (NOTICES[j].id === id) return NOTICES[j];
    return null;
  }
  function isNews(item) { return NEWS.indexOf(item) > -1; }

  var ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    cap: '<path d="M3 9l9-4 9 4-9 4-9-4z"/><path d="M7 11.2V15c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-3.8"/>',
    book: '<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4z"/><path d="M5 18a2 2 0 0 1 2-2h11"/>',
    briefcase: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    library: '<path d="M4 20V9l8-4 8 4v11"/><path d="M4 20h16M9 20v-5h6v5M12 3v2"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>'
  };
  function icon(name, size) {
    var s = size || 22;
    return '<svg class="i" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- 提示 ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2600);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!t) return;
    if (t.getAttribute('data-action') === 'soon') {
      e.preventDefault();
      toast('「' + (t.getAttribute('data-label') || t.textContent.trim()) + '」功能正在建设中，敬请期待。');
    }
  });

  /* ---------------- 公共布局 ---------------- */
  function header(active) {
    var nav = (SITE.nav || []).map(function (n) {
      return '<a class="nav-link' + (n.key === active ? ' is-active' : '') + '" href="' + n.href + '"' +
        (n.key === active ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
    }).join('');

    var util = (SITE.utility || []).map(function (u) {
      return '<a href="#" data-action="soon" data-label="' + esc(u.label) + '">' + esc(u.label) + '</a>';
    }).join('');

    return '<a class="skip-link" href="#main">跳到主要内容</a>' +
      '<div class="utility"><div class="container utility-inner">' +
        '<span class="utility-note">' + esc(SITE.name) + ' · 官方网站</span>' +
        '<nav class="utility-links" aria-label="辅助导航">' + util + '</nav>' +
      '</div></div>' +
      '<header class="masthead"><div class="container masthead-inner">' +
        '<a class="brand" href="index.html">' +
          '<span class="brand-logo" aria-hidden="true"></span>' +
          '<span class="brand-text">' +
            '<span class="brand-name">' + esc(SITE.name) + '</span>' +
            '<span class="brand-en">' + esc(SITE.en) + '</span>' +
          '</span>' +
        '</a>' +
        '<form class="site-search" action="search.html" method="get" role="search">' +
          '<label class="sr-only" for="siteQ">站内搜索</label>' +
          '<input id="siteQ" type="search" name="q" placeholder="搜索新闻、通知…" autocomplete="off" />' +
          '<button type="submit" aria-label="搜索">' + icon('search', 19) + '</button>' +
        '</form>' +
      '</div></header>' +
      '<nav class="main-nav" aria-label="主导航"><div class="container nav-inner">' + nav + '</div></nav>';
  }

  function footer() {
    var ct = SITE.contact || {};
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
        '<div class="footer-brand">' +
          '<div class="footer-name">' + esc(SITE.name) + '</div>' +
          '<div class="footer-en">' + esc(SITE.en) + '</div>' +
          '<p class="footer-motto">' + esc(SITE.motto) + '</p>' +
        '</div>' +
        '<div class="footer-col"><h3>快速导航</h3>' +
          '<a href="about.html">学校概况</a><a href="news.html">新闻中心</a><a href="notice.html">通知公告</a><a href="departments.html">院系设置</a>' +
        '</div>' +
        '<div class="footer-col"><h3>服务入口</h3>' +
          '<a href="notice.html?cat=' + encodeURIComponent('招生') + '">本科招生</a>' +
          '<a href="notice.html?cat=' + encodeURIComponent('招生') + '">研究生招生</a>' +
          '<a href="notice.html?cat=' + encodeURIComponent('就业') + '">就业信息</a>' +
          '<a href="#" data-action="soon" data-label="校园邮箱">校园邮箱</a>' +
        '</div>' +
        '<div class="footer-col footer-contact"><h3>联系我们</h3>' +
          '<p><span class="ft-ico">' + icon('pin', 15) + '</span>' + esc(ct.address) + '</p>' +
          '<p><span class="ft-ico">邮编</span>' + esc(ct.zip) + '</p>' +
          '<p><span class="ft-ico">' + icon('phone', 15) + '</span>' + esc(ct.phone) + '</p>' +
          '<p><span class="ft-ico">' + icon('mail', 15) + '</span>' + esc(ct.email) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>© ' + new Date().getFullYear() + ' ' + esc(SITE.name) + ' 版权所有</span>' +
        '<span>河东ICP备00000000号（示例）</span>' +
        '<span>建议使用 Chrome / Edge 浏览器访问</span>' +
      '</div>' +
    '</div></footer>' +
    '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
  }

  function pageHead(title, en, crumbParts) {
    var crumbs = '<a href="index.html">首页</a>';
    (crumbParts || []).forEach(function (p) {
      crumbs += '<span class="sep">/</span>' + (p.href ? '<a href="' + p.href + '">' + esc(p.label) + '</a>' : '<span>' + esc(p.label) + '</span>');
    });
    return '<section class="page-head"><div class="container page-head-inner">' +
      '<nav class="breadcrumb" aria-label="当前位置">' + crumbs + '</nav>' +
      '<h1>' + esc(title) + '</h1>' +
      '<span class="page-en" aria-hidden="true">' + esc(en) + '</span>' +
    '</div></section>';
  }

  function sectionHead(title, en, moreHref, moreLabel) {
    return '<div class="section-head"><div class="section-head-main">' +
      '<h2>' + esc(title) + '</h2><span class="section-en">' + esc(en) + '</span>' +
      '</div>' + (moreHref ? '<a class="more-link" href="' + moreHref + '">' + esc(moreLabel || '更多') + ' ' +
        '<span aria-hidden="true">→</span></a>' : '') + '</div>';
  }

  function thumb(item, cls) {
    var marks = { '学校要闻': '闻', '综合新闻': '讯', '媒体聚焦': '媒', '学术动态': '学' };
    return '<span class="thumb tone-' + (item.tone || 1) + (cls ? ' ' + cls : '') + '" aria-hidden="true">' +
      '<span class="thumb-mark">' + (marks[item.cat] || '闻') + '</span>' +
      '<span class="thumb-tag">' + esc(item.cat) + '</span></span>';
  }

  /* ---------------- 首页 ---------------- */
  function bannerHtml() {
    var slides = (SITE.banners || []).map(function (b, i) {
      return '<article class="hero-slide ' + b.theme + (i === 0 ? ' is-active' : '') + '" aria-hidden="' + (i === 0 ? 'false' : 'true') + '">' +
        '<div class="container hero-inner">' +
          '<div class="hero-copy">' +
            '<span class="hero-kicker">' + esc(b.kicker) + '</span>' +
            '<h1>' + esc(b.title) + '</h1>' +
            '<p>' + esc(b.sub) + '</p>' +
            '<a class="btn-hero" href="' + b.href + '"' + (i === 0 ? '' : ' tabindex="-1"') + '>' + esc(b.linkLabel) + '<span aria-hidden="true">→</span></a>' +
          '</div>' +
          '<div class="hero-art" aria-hidden="true">' +
            '<span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>' +
            '<span class="hero-mark">' + esc(b.mark || '') + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    var dots = (SITE.banners || []).map(function (b, i) {
      return '<button type="button" class="hero-dot' + (i === 0 ? ' is-active' : '') + '" data-slide="' + i + '" aria-label="第 ' + (i + 1) + ' 张焦点图"></button>';
    }).join('');

    return '<section class="hero" aria-label="焦点图">' +
      '<div class="hero-track">' + slides + '</div>' +
      '<div class="hero-dots">' + dots + '</div>' +
    '</section>';
  }

  function quickHtml() {
    var items = (SITE.quick || []).map(function (q) {
      var attr = q.soon ? 'href="#" data-action="soon" data-label="' + esc(q.label) + '"' : 'href="' + q.href + '"';
      return '<a class="quick-item" ' + attr + '>' +
        '<span class="quick-icon">' + icon(q.icon, 24) + '</span>' +
        '<span class="quick-text"><b>' + esc(q.label) + '</b><small>' + esc(q.desc) + '</small></span>' +
      '</a>';
    }).join('');
    return '<section class="quick-wrap" aria-label="快速入口"><div class="container"><div class="quick-strip">' + items + '</div></div></section>';
  }

  function featureHtml(item) {
    return '<a class="feature" href="article.html?id=' + encodeURIComponent(item.id) + '">' +
      thumb(item, 'feature-thumb') +
      '<span class="feature-body">' +
        '<span class="feature-title">' + esc(item.title) + '</span>' +
        '<span class="feature-sum">' + esc(item.summary) + '</span>' +
        '<span class="feature-meta">' + esc(item.date) + ' · ' + esc(item.source) + '</span>' +
      '</span>' +
    '</a>';
  }

  function newsBrief(item) {
    var d = dateParts(item.date);
    return '<a class="brief" href="article.html?id=' + encodeURIComponent(item.id) + '">' +
      '<span class="brief-date"><b>' + esc(d.m) + '-' + esc(d.d) + '</b><i>' + esc(d.y) + '</i></span>' +
      '<span class="brief-title">' + esc(item.title) + '</span>' +
    '</a>';
  }

  function noticeBrief(item) {
    return '<a class="notice-brief" href="article.html?id=' + encodeURIComponent(item.id) + '" title="' + esc(item.date) + '">' +
      '<span class="nb-cat">' + esc(item.cat) + '</span>' +
      '<span class="nb-title">' + esc(item.title) + '</span>' +
      '<span class="nb-date">' + esc(item.date.slice(5)) + '</span>' +
    '</a>';
  }

  function miniNews(item) {
    return '<a class="mini-news" href="article.html?id=' + encodeURIComponent(item.id) + '">' +
      '<span class="mn-date">' + esc(item.date) + '</span>' +
      '<span class="mn-body"><b>' + esc(item.title) + '</b><small>' + esc(item.source) + '</small></span>' +
    '</a>';
  }

  function homePage() {
    var news = sortedNews();
    var featured = news.filter(function (n) { return n.featured; })[0] || news[0];
    var briefs = news.filter(function (n) { return n.id !== featured.id && (n.cat === '学校要闻' || n.cat === '综合新闻'); }).slice(0, 4);
    var academic = news.filter(function (n) { return n.cat === '学术动态'; }).slice(0, 3);
    var media = news.filter(function (n) { return n.cat === '媒体聚焦'; }).slice(0, 3);
    var notices = sortedNotices().slice(0, 6);

    var stats = (SITE.stats || []).map(function (s) {
      return '<div class="stat"><span class="stat-num">' + esc(s.num) + '<i>' + esc(s.unit) + '</i></span><span class="stat-label">' + esc(s.label) + '</span></div>';
    }).join('');

    var topics = (SITE.topics || []).map(function (t) {
      var attr = t.soon ? 'href="#" data-action="soon" data-label="' + esc(t.title) + '"' : 'href="' + t.href + '"';
      return '<a class="topic ' + t.theme + '" ' + attr + '>' +
        '<span class="topic-title">' + esc(t.title) + '</span>' +
        '<span class="topic-desc">' + esc(t.desc) + '</span>' +
        '<span class="topic-go">' + esc(t.actionLabel || '进入专题') + ' <span aria-hidden="true">→</span></span>' +
      '</a>';
    }).join('');

    var about = SITE.about || { intro: [] };

    return bannerHtml() + quickHtml() +
      '<div class="container">' +
        '<section class="home-main">' +
          '<div class="home-left">' +
            sectionHead('学校要闻', 'NEWS', 'news.html') +
            featureHtml(featured) +
            '<div class="brief-list">' + briefs.map(newsBrief).join('') + '</div>' +
          '</div>' +
          '<aside class="home-side">' +
            '<div class="notice-panel">' +
              '<div class="notice-head"><h2>通知公告</h2><span>NOTICE</span><a href="notice.html">更多 →</a></div>' +
              '<div class="notice-list">' + notices.map(noticeBrief).join('') + '</div>' +
            '</div>' +
          '</aside>' +
        '</section>' +

        '<section class="home-two">' +
          '<div class="home-col">' +
            sectionHead('学术动态', 'ACADEMIC', 'news.html?cat=' + encodeURIComponent('学术动态')) +
            '<div class="mini-list">' + academic.map(miniNews).join('') + '</div>' +
          '</div>' +
          '<div class="home-col">' +
            sectionHead('媒体聚焦', 'MEDIA', 'news.html?cat=' + encodeURIComponent('媒体聚焦')) +
            '<div class="mini-list">' + media.map(miniNews).join('') + '</div>' +
          '</div>' +
        '</section>' +

        '<section class="topics-section">' +
          sectionHead('专题专栏', 'TOPICS') +
          '<div class="topic-grid">' + topics + '</div>' +
        '</section>' +

        '<section class="info-band">' +
          '<div class="info-copy">' +
            '<span class="info-kicker">' + esc(SITE.motto) + '</span>' +
            '<h2>六十八载，传声立言</h2>' +
            '<p>' + esc((about.intro || [])[0] || '') + '</p>' +
            '<a class="btn-outline-light" href="about.html">了解学校 <span aria-hidden="true">→</span></a>' +
          '</div>' +
          '<div class="info-stats">' + stats + '</div>' +
        '</section>' +
      '</div>';
  }

  function initHero() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
    if (slides.length < 2) return;
    var idx = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === idx;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        var a = s.querySelector('a');
        if (a) a.tabIndex = on ? 0 : -1;
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduce || document.hidden) return;
      timer = setInterval(function () { go(idx + 1); }, 5500);
    }
    function restart() { stop(); start(); }

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); restart(); });
    });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

    go(0); start();
  }

  /* ---------------- 新闻中心 ---------------- */
  function newsPage() {
    var cats = ['学校要闻', '综合新闻', '媒体聚焦', '学术动态'];
    var cur = param('cat') || '全部';
    if (cats.indexOf(cur) < 0) cur = '全部';
    var list = sortedNews().filter(function (n) { return cur === '全部' || n.cat === cur; });

    var tabs = ['全部'].concat(cats).map(function (c) {
      var href = 'news.html' + (c === '全部' ? '' : '?cat=' + encodeURIComponent(c));
      return '<a class="tab' + (c === cur ? ' is-active' : '') + '" href="' + href + '">' + esc(c) + '</a>';
    }).join('');

    var rows = list.map(function (n) {
      var d = dateParts(n.date);
      return '<a class="list-row" href="article.html?id=' + encodeURIComponent(n.id) + '">' +
        '<span class="row-date"><b>' + esc(d.d) + '</b><i>' + esc(d.y) + '.' + esc(d.m) + '</i></span>' +
        '<span class="row-body">' +
          '<span class="row-title">' + esc(n.title) + '</span>' +
          '<span class="row-sum">' + esc(n.summary) + '</span>' +
          '<span class="row-meta">' + esc(n.cat) + ' · ' + esc(n.source) + '</span>' +
        '</span>' +
        '<span class="row-arrow" aria-hidden="true">→</span>' +
      '</a>';
    }).join('');

    return pageHead('新闻中心', 'NEWS', [{ label: '新闻中心' }]) +
      '<div class="container page-body">' +
        '<div class="tabs" role="navigation" aria-label="新闻分类">' + tabs + '</div>' +
        '<div class="list-meta">共 <b>' + list.length + '</b> 条内容</div>' +
        '<div class="news-list">' + rows + '</div>' +
      '</div>';
  }

  /* ---------------- 通知公告 ---------------- */
  function noticePage() {
    var cats = CN.noticeCats.length ? CN.noticeCats : ['教务', '招生', '科研', '学生', '后勤', '就业', '校务'];
    var cur = param('cat') || '全部';
    if (cats.indexOf(cur) < 0) cur = '全部';
    var list = sortedNotices().filter(function (n) { return cur === '全部' || n.cat === cur; });

    var tabs = ['全部'].concat(cats).map(function (c) {
      var href = 'notice.html' + (c === '全部' ? '' : '?cat=' + encodeURIComponent(c));
      return '<a class="tab' + (c === cur ? ' is-active' : '') + '" href="' + href + '">' + esc(c) + '</a>';
    }).join('');

    var rows = list.map(function (n) {
      return '<a class="notice-row" href="article.html?id=' + encodeURIComponent(n.id) + '">' +
        '<span class="nr-cat">' + esc(n.cat) + '</span>' +
        '<span class="nr-title">' + esc(n.title) + '</span>' +
        '<span class="nr-dept">' + esc(n.dept) + '</span>' +
        '<span class="nr-date">' + esc(n.date) + '</span>' +
      '</a>';
    }).join('');

    return pageHead('通知公告', 'NOTICE', [{ label: '通知公告' }]) +
      '<div class="container page-body">' +
        '<div class="tabs" role="navigation" aria-label="公告分类">' + tabs + '</div>' +
        '<div class="list-meta">共 <b>' + list.length + '</b> 条通知</div>' +
        '<div class="notice-rows">' + rows + '</div>' +
      '</div>';
  }

  /* ---------------- 内容详情 ---------------- */
  function articlePage() {
    var id = param('id');
    var item = findItem(id);
    if (!item) {
      return {
        active: '', title: '内容未找到',
        html: pageHead('内容未找到', 'NOT FOUND', [{ label: '内容未找到' }]) +
          '<div class="container page-body"><div class="empty-state">' +
            '<p class="empty-title">抱歉，没有找到相关内容</p>' +
            '<p class="empty-sub">链接可能已失效，或内容已被移动。</p>' +
            '<a class="btn-red" href="index.html">返回首页</a>' +
          '</div></div>'
      };
    }

    var news = isNews(item);
    var list = news ? sortedNews() : sortedNotices();
    var idx = list.indexOf(item);
    var prev = idx > 0 ? list[idx - 1] : null;
    var next = idx < list.length - 1 ? list[idx + 1] : null;
    var back = news ? 'news.html' : 'notice.html';
    var sectionName = news ? '新闻中心' : '通知公告';

    var paragraphs = (item.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var meta = news
      ? '<span>发布时间：' + esc(item.date) + '</span><span>来源：' + esc(item.source) + '</span><span>分类：' + esc(item.cat) + '</span>'
      : '<span>发布时间：' + esc(item.date) + '</span><span>发布单位：' + esc(item.dept) + '</span><span>分类：' + esc(item.cat) + '</span>';

    var pager = '';
    if (prev || next) {
      pager = '<div class="article-pager">' +
        (prev ? '<a href="article.html?id=' + encodeURIComponent(prev.id) + '"><span>上一篇</span>' + esc(prev.title) + '</a>' : '<span></span>') +
        (next ? '<a href="article.html?id=' + encodeURIComponent(next.id) + '"><span>下一篇</span>' + esc(next.title) + '</a>' : '<span></span>') +
      '</div>';
    }

    return {
      active: news ? 'news' : 'notice',
      title: item.title,
      html: pageHead(sectionName, news ? 'NEWS' : 'NOTICE', [
        { label: sectionName, href: back }, { label: '正文' }
      ]) +
        '<div class="container page-body">' +
          '<article class="article">' +
            '<div class="article-cat">' + esc(item.cat) + '</div>' +
            '<h1>' + esc(item.title) + '</h1>' +
            '<div class="article-meta">' + meta + '</div>' +
            '<div class="article-body">' + paragraphs + '</div>' +
            '<div class="article-foot"><a class="btn-outline" href="' + back + '">← 返回' + sectionName + '</a></div>' +
            pager +
          '</article>' +
        '</div>'
    };
  }

  /* ---------------- 学校概况 ---------------- */
  function aboutPage() {
    var a = SITE.about || {};
    var intro = (a.intro || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var facts = (a.facts || []).map(function (f) {
      return '<div class="fact"><span>' + esc(f.k) + '</span><b>' + esc(f.v) + '</b></div>';
    }).join('');
    var timeline = (a.timeline || []).map(function (t) {
      return '<li><span class="tl-year">' + esc(t.year) + '</span><span class="tl-text">' + esc(t.text) + '</span></li>';
    }).join('');
    var ct = SITE.contact || {};

    return pageHead('学校概况', 'ABOUT', [{ label: '学校概况' }]) +
      '<div class="container page-body">' +
        '<section class="about-intro">' +
          '<div class="about-text">' +
            '<h2>走进河东传媒大学</h2>' +
            intro +
            '<p class="about-motto">校训：<b>' + esc(SITE.motto) + '</b></p>' +
          '</div>' +
          '<aside class="about-facts">' + facts +
            '<div class="fact-address"><span>' + icon('pin', 15) + ' 校址</span><b>' + esc(ct.address) + '</b></div>' +
          '</aside>' +
        '</section>' +

        '<section class="about-timeline">' +
          sectionHead('历史沿革', 'HISTORY') +
          '<ol class="tl-list">' + timeline + '</ol>' +
        '</section>' +
      '</div>';
  }

  /* ---------------- 院系设置 ---------------- */
  function departmentsPage() {
    var cards = DEPTS.map(function (d, i) {
      var tags = (d.tags || []).map(function (t) { return '<span class="dept-tag">' + esc(t) + '</span>'; }).join('');
      return '<article class="dept-card">' +
        '<span class="dept-index">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<h2>' + esc(d.name) + '</h2>' +
        '<p>' + esc(d.desc) + '</p>' +
        '<div class="dept-tags">' + tags + '</div>' +
      '</article>';
    }).join('');

    return pageHead('院系设置', 'SCHOOLS', [{ label: '院系设置' }]) +
      '<div class="container page-body">' +
        '<p class="page-lead">学校现设 16 个二级学院（教学部），覆盖新闻传播、广播电视、影视艺术、动画数字、广告、新媒体、文化管理等传媒相关领域，形成本硕贯通的人才培养体系。</p>' +
        '<div class="dept-grid">' + cards + '</div>' +
      '</div>';
  }

  /* ---------------- 站内搜索 ---------------- */
  function searchPage() {
    var q = (param('q') || '').trim();
    var html = pageHead('站内搜索', 'SEARCH', [{ label: '站内搜索' }]);
    var body;

    if (!q) {
      body = '<div class="empty-state">' +
        '<p class="empty-title">输入关键词，查找校园资讯</p>' +
        '<p class="empty-sub">可以搜索新闻标题、正文、通知单位或分类。</p>' +
        '<div class="search-chips">' +
          ['招生', '一流本科专业', '讲座', '寒假', '就业'].map(function (k) {
            return '<a class="chip" href="search.html?q=' + encodeURIComponent(k) + '">' + esc(k) + '</a>';
          }).join('') +
        '</div></div>';
    } else {
      var all = NEWS.map(function (x) { return { item: x, type: 'news' }; })
        .concat(NOTICES.map(function (x) { return { item: x, type: 'notice' }; }));
      var k = q.toLowerCase();
      var results = all.filter(function (r) {
        var it = r.item;
        var hay = [it.title, it.summary || '', it.cat, it.source || it.dept || ''].concat(it.body || []).join(' ').toLowerCase();
        return hay.indexOf(k) > -1;
      });

      var rows = results.map(function (r) {
        var it = r.item;
        var kind = r.type === 'news' ? '新闻' : '通知';
        var snippet = it.summary || (it.body && it.body[0]) || '';
        if (snippet.length > 90) snippet = snippet.slice(0, 90) + '…';
        return '<a class="result-row" href="article.html?id=' + encodeURIComponent(it.id) + '">' +
          '<span class="result-kind ' + r.type + '">' + kind + '</span>' +
          '<span class="result-body">' +
            '<span class="result-title">' + esc(it.title) + '</span>' +
            '<span class="result-sum">' + esc(snippet) + '</span>' +
            '<span class="result-meta">' + esc(it.date) + ' · ' + esc(it.cat) + '</span>' +
          '</span>' +
        '</a>';
      }).join('');

      body = '<div class="list-meta">关键词「<b>' + esc(q) + '</b>」共找到 <b>' + results.length + '</b> 条结果</div>' +
        (results.length ? '<div class="result-list">' + rows + '</div>'
          : '<div class="empty-state"><p class="empty-title">没有找到与「' + esc(q) + '」相关的内容</p><p class="empty-sub">试试更换关键词，或浏览新闻中心与通知公告。</p><div class="search-chips"><a class="chip" href="news.html">新闻中心</a><a class="chip" href="notice.html">通知公告</a></div></div>');
    }

    return { active: '', title: '站内搜索', html: html + '<div class="container page-body">' + body + '</div>' };
  }

  /* ---------------- 路由 ---------------- */
  function render() {
    var page = document.body.getAttribute('data-page') || 'home';
    var view;

    switch (page) {
      case 'home': view = { active: 'home', title: '', html: homePage() }; break;
      case 'news': view = { active: 'news', title: '新闻中心', html: newsPage() }; break;
      case 'notice': view = { active: 'notice', title: '通知公告', html: noticePage() }; break;
      case 'article': view = articlePage(); break;
      case 'about': view = { active: 'about', title: '学校概况', html: aboutPage() }; break;
      case 'departments': view = { active: 'departments', title: '院系设置', html: departmentsPage() }; break;
      case 'search': view = searchPage(); break;
      default: view = { active: 'home', title: '', html: homePage() };
    }

    document.getElementById('app').innerHTML =
      header(view.active) + '<main id="main">' + view.html + '</main>' + footer();
    document.title = view.title ? view.title + ' · ' + SITE.name : SITE.name + ' · 官方网站';

    if (page === 'home') initHero();
    if (view.init) view.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
