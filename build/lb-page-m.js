window.LB_PAGES = window.LB_PAGES || {};
window.LB_PAGES['m'] = function () {
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    if (window.UIkit && UIkit.notification) {
      UIkit.notification({ message: msg, status: 'primary', pos: 'top-center', timeout: 1800 });
    } else {
      alert(msg);
    }
  }

  function go(view) {
    $$('.lb-view').forEach(function (el) {
      el.classList.toggle('uk-active', el.getAttribute('data-view') === view);
    });
    $$('#tabbar .lb-tabbar-item[data-go]').forEach(function (el) {
      el.classList.toggle('uk-active', el.getAttribute('data-go') === view);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.addEventListener('click', function (e) {
    var goEl = e.target.closest('[data-go]');
    if (goEl) { e.preventDefault(); go(goEl.getAttribute('data-go')); return; }

    var toastEl = e.target.closest('[data-toast]');
    if (toastEl) { e.preventDefault(); toast(toastEl.getAttribute('data-toast')); return; }

    var chip = e.target.closest('#chips .lb-chip');
    if (chip) {
      $$('#chips .lb-chip').forEach(function (c) { c.classList.remove('uk-active'); });
      chip.classList.add('uk-active');
      filterFeed(chip.getAttribute('data-cat'));
      return;
    }

    var pick = e.target.closest('[data-pick]');
    if (pick) {
      var cat = pick.getAttribute('data-pick');
      $$('#chips .lb-chip').forEach(function (c) {
        c.classList.toggle('uk-active', c.getAttribute('data-cat') === cat);
      });
      filterFeed(cat);
      go('home');
      toast('已切换到：' + cat);
      return;
    }

    var card = e.target.closest('.lb-card');
    if (card) { e.preventDefault(); toast('内容页筹备中：' + $('.lb-card-title', card).textContent); }
  });

  function filterFeed(cat) {
    var q = ($('#search-input') && $('#search-input').value || '').trim().toLowerCase();
    var items = $$('#feed .lb-card');
    var shown = 0;
    items.forEach(function (el) {
      var okCat = (cat === window.LoverBookI18n.t('全部') || el.getAttribute('data-cat') === cat);
      var text = el.textContent.toLowerCase();
      var okQ = !q || text.indexOf(q) !== -1;
      el.style.display = (okCat && okQ) ? '' : 'none';
      if (okCat && okQ) shown++;
    });
    if (!shown) {
      $('#feed').setAttribute('data-empty', '1');
    } else {
      $('#feed').removeAttribute('data-empty');
    }
  }

  var searchInput = $('#search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var active = $('#chips .lb-chip.uk-active');
      filterFeed(active ? active.getAttribute('data-cat') : window.LoverBookI18n.t('全部'));
    });
  }
  $('#btn-notify').addEventListener('click', function () {
    location.href = '/messages';
  });

  $('#publish-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('#pub-title').value.trim();
    var cat = $('#pub-cat').value;
    if (!title) return;
    var wrap = document.createElement('a');
    wrap.className = 'lb-card';
    wrap.setAttribute('data-cat', cat);
    wrap.setAttribute('href', '#');
    wrap.innerHTML = '<div class="lb-thumb t2" uk-icon="icon: pencil; ratio: 1.6"></div>' +
      '<div class="lb-card-body"><div><p class="lb-card-title"></p>' +
      '<p class="lb-card-desc"></p></div>' +
      '<div class="lb-card-meta"><span class="lb-tag"></span><span>刚刚</span><span>阅读 0</span></div></div>';
    $('.lb-card-title', wrap).textContent = title;
    $('.lb-card-desc', wrap).textContent = $('#pub-body').value.trim();
    $('.lb-tag', wrap).textContent = cat;
    var feed = $('#feed');
    feed.insertBefore(wrap, feed.firstChild);
    $('#discover-feed').innerHTML = feed.innerHTML;
    this.reset();
    if (window.UIkit && UIkit.modal) UIkit.modal('#publish').hide();
    try { localStorage.setItem('lb_pub_count', String(window.lbNum('lb_pub_count', 0) + 1)); } catch (e) {}
    toast('已发布（本地预览）');
    go('home');
  });

  $('#discover-feed').innerHTML = $('#feed').innerHTML;

  var API_BASE = 'https://api.loverbook.org';
  var LINE = 'api1';

  async function probeLine(line) {
    var t0 = performance.now();
    var res = await fetch(API_BASE + '/?t=' + Date.now(), {
      cache: 'no-store',
      headers: { 'X-API-Line': line || LINE }
    });
    var json = await res.json();
    var rtt = Math.round(performance.now() - t0);
    if (!res.ok || json.code !== 0 || !json.data || json.data.status !== 'OK') {
      throw new Error(json.message || '线路不可用');
    }
    return {
      line: (json.meta && json.meta.line) || line || LINE,
      rtt: rtt,
      serverMs: json.data.ms,
      requestId: json.meta && json.meta.request_id,
      serverTime: json.data.server_time
    };
  }

  window.LoverBookProbe = probeLine;


  (function () {
    var LEVELS = [
      { lv: 1, name: '阅读新芽', min: 0 },
      { lv: 2, name: '书页漫游者', min: 100 },
      { lv: 3, name: '书摘收藏家', min: 300 },
      { lv: 4, name: '故事探索者', min: 600 },
      { lv: 5, name: 'LoverBook 挚友', min: 1000 }
    ];
    window.lbNum = function (k, d) { try { var v = Number(localStorage.getItem(k)); return isNaN(v) ? (d || 0) : v; } catch (e) { return d || 0; } };
    function user() { try { return JSON.parse(localStorage.getItem('lb_user') || 'null'); } catch (e) { return null; } }
    function sync() {
      var u = user();
      var pts = u ? Number(u.points || 0) : 0;
      var lv = LEVELS[0];
      for (var i = 0; i < LEVELS.length; i++) if (pts >= LEVELS[i].min) lv = LEVELS[i];
      var next = LEVELS[LEVELS.indexOf(lv) + 1];
      var avatar = $('#uc-avatar');
      if (window.LoverBookAvatar) window.LoverBookAvatar.paint(avatar, u, 'L');
      else { avatar.textContent = u ? (u.nickname || u.username || 'L').slice(0, 1).toUpperCase() : 'L'; }
      avatar.style.background = (u && u.color) || '#eef3ff';
      $('#uc-name').textContent = u ? (u.nickname || u.username || '读者') : '访客';
      $('#uc-level').textContent = 'Lv.' + lv.lv + ' ' + lv.name;
      $('#uc-desc').textContent = u
        ? ('LoverBook ID · ' + (u.id || '—') + (u.bio ? ' · ' + u.bio : ''))
        : 'www.loverbook.org · 登录后可同步收藏与消息';
      $('#uc-points').textContent = pts + (next ? ' / ' + next.min : ' · 已满级');
      $('#uc-bar').style.width = next ? Math.min(100, Math.round((pts - lv.min) / (next.min - lv.min) * 100)) + '%' : '100%';
      var unread = window.lbNum('lb_msg_unread', 0);
      $('#uc-msg').textContent = unread;
      $('#uc-fav').textContent = window.lbNum('lb_fav_count', 0);
      $('#uc-pub').textContent = window.lbNum('lb_pub_count', 0);
      $('#uc-foot').textContent = window.lbNum('lb_foot_count', 0);
      var badge = $('#uc-msg-badge');
      badge.textContent = unread > 99 ? '99+' : unread;
      badge.style.display = unread > 0 ? '' : 'none';
      var dot = $('#btn-notify .lb-dot');
      if (dot) dot.style.display = unread > 0 ? '' : 'none';
      $('#uc-edit').textContent = u ? '编辑资料' : '登录 / 注册';
      $('#uc-auth-link').firstChild.nodeValue = u ? '账号中心 ' : '登录 / 注册账号 ';
      $('#uc-logout').style.display = u ? '' : 'none';
    }
    $('#uc-edit').addEventListener('click', function () {
      location.href = user() ? '/account?panel=profile' : '/account?mode=login';
    });
    $('#uc-logout').addEventListener('click', function () {
      try { localStorage.removeItem('lb_user'); localStorage.removeItem('lb_token'); } catch (e) {}
      sync();
      toast('已退出登录');
    });
    window.addEventListener('storage', sync);
    sync();
    // 从账号中心返回时恢复指定视图
    try {
      var backView = sessionStorage.getItem('lb_go_view');
      if (backView) { sessionStorage.removeItem('lb_go_view'); go(backView); }
    } catch (e) {}
  })();

})();
};
