window.LB_PAGES = window.LB_PAGES || {};
window.LB_PAGES['account'] = function () {
(function () {
  var API_BASE = 'https://api.loverbook.org';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var USER_KEY = 'lb_user', TOKEN_KEY = 'lb_token', PREF_KEY = 'lb_user_prefs';
  var COLORS = [
    'linear-gradient(135deg,#2f5bea,#7aa2ff)',
    'linear-gradient(135deg,#ff9f43,#ff6b6b)',
    'linear-gradient(135deg,#16c79a,#0ea5e9)',
    'linear-gradient(135deg,#8b5cf6,#5b4bea)',
    'linear-gradient(135deg,#f59e0b,#ef4444)'
  ];
  var LEVELS = [
    { lv: 1, name: '阅读新芽', min: 0 },
    { lv: 2, name: '书页漫游者', min: 100 },
    { lv: 3, name: '书摘收藏家', min: 300 },
    { lv: 4, name: '故事探索者', min: 600 },
    { lv: 5, name: 'LoverBook 挚友', min: 1000 }
  ];
  var state = {
    user: null,
    token: (function () { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } })(),
    mode: 'login',
    panel: 'home',
    prefs: {}
  };
  try { state.user = JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) {}
  try { state.prefs = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }
  function toast(msg) {
    var el = $('#lb-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }
  function persist() {
    try {
      if (state.user) localStorage.setItem(USER_KEY, JSON.stringify(state.user));
      else localStorage.removeItem(USER_KEY);
      if (state.token) localStorage.setItem(TOKEN_KEY, state.token);
      else localStorage.removeItem(TOKEN_KEY);
      localStorage.setItem(PREF_KEY, JSON.stringify(state.prefs));
    } catch (e) {}
  }
  function levelOf(points) {
    var cur = LEVELS[0];
    for (var i = 0; i < LEVELS.length; i++) if (points >= LEVELS[i].min) cur = LEVELS[i];
    return cur;
  }
  function showPanel(name) {
    state.panel = name;
    ['home', 'profile', 'security', 'settings'].forEach(function (p) {
      var el = p === 'home' ? $('#acc-home') : $('#acc-panel-' + p);
      if (el) el.classList.toggle('uk-hidden', p !== name);
    });
    $('#acc-title').textContent = name === 'home' ? '账号中心' :
      name === 'profile' ? window.LoverBookI18n.t('个人资料') : name === 'security' ? '账号与安全' : '消息与隐私设置';
    if (name === 'profile') {
      $('#p-nickname').value = state.user.nickname || '';
      $('#p-bio').value = state.user.bio || '';
      renderColors();
    }
    if (name === 'security') {
      $('#sec-mode').textContent = state.user.mode === 'local' ? '本地演示账号' : '服务端账号';
      $('#sec-last').textContent = state.user.lastLogin || '刚刚';
      $('#pwd-form').style.display = state.user.mode === 'local' ? 'none' : '';
    }
    if (name === 'settings') renderPrefs();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function renderColors() {
    $('#color-row').innerHTML = COLORS.map(function (c, i) {
      var active = (state.user.color || COLORS[0]) === c;
      return '<span class="lb-color-dot' + (active ? ' uk-active' : '') + '" data-color="' + i + '" style="background:' + c + '"></span>';
    }).join('');
  }
  function renderPrefs() {
    $$('.lb-toggle[data-pref]').forEach(function (el) {
      var k = el.getAttribute('data-pref');
      var def = k === 'mute_group' ? false : true;
      el.classList.toggle('on', state.prefs[k] !== undefined ? !!state.prefs[k] : def);
    });
  }
  function renderAccount() {
    var u = state.user;
    if (!u) {
      $('#auth-view').classList.remove('uk-hidden');
      $('#account-view').classList.add('uk-hidden');
      $('#acc-title').textContent = state.mode === 'login' ? window.LoverBookI18n.t('登录') : '注册账号';
      $$('.lb-acc-switch button').forEach(function (b) {
        b.classList.toggle('uk-active', b.getAttribute('data-mode') === state.mode);
      });
      $('#field-nickname-wrap').style.display = state.mode === 'register' ? '' : 'none';
      $('#btn-auth-submit').textContent = state.mode === 'login' ? window.LoverBookI18n.t('登录') : '注册并登录';
      return;
    }
    $('#auth-view').classList.add('uk-hidden');
    $('#account-view').classList.remove('uk-hidden');
    var pts = Number(u.points || 0);
    var lv = levelOf(pts);
    var next = LEVELS[LEVELS.indexOf(lv) + 1];
    if (window.LoverBookAvatar) window.LoverBookAvatar.paint($('#acc-avatar'), u, 'L');
    else $('#acc-avatar').textContent = (u.nickname || u.username || 'L').slice(0, 1).toUpperCase();
    $('#acc-avatar').style.background = u.color || COLORS[0];
    $('#acc-nickname').textContent = u.nickname || u.username || '读者';
    $('#acc-id').textContent = 'LoverBook ID · ' + (u.id || '—') + (u.bio ? ' · ' + u.bio : '');
    $('#acc-level').textContent = 'Lv.' + lv.lv + ' ' + lv.name;
    $('#acc-points').textContent = pts + (next ? ' / ' + next.min : ' · 已满级');
    $('#acc-progress').style.width = next ? Math.min(100, Math.round((pts - lv.min) / (next.min - lv.min) * 100)) + '%' : '100%';
    $('#acc-next').textContent = next ? '再获得 ' + (next.min - pts) + ' 成长值升级到 Lv.' + next.lv + ' ' + next.name : '已达最高等级，感谢一路相伴';
    var unread = Number(localStorage.getItem('lb_msg_unread') || 0);
    $('#acc-unread').textContent = unread > 0 ? unread + ' 条未读' : '暂无未读';
    showPanel(state.panel === 'home' ? 'home' : state.panel);
  }

  $$('.lb-acc-switch button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.getAttribute('data-mode');
      renderAccount();
    });
  });

  $('#auth-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var identifier = $('#f-identifier').value.trim();
    var password = $('#f-password').value;
    var nickname = $('#f-nickname').value.trim();
    if (!identifier || password.length < 6) { toast('请输入账号和至少 6 位密码'); return; }
    var btn = $('#btn-auth-submit');
    btn.disabled = true;
    var body = { identifier: identifier, password: password };
    if (state.mode === 'register') body.nickname = nickname || identifier;
    var ok = false;
    try {
      var res = await fetch(API_BASE + (state.mode === 'login' ? '/v1/auth/login' : '/v1/auth/register'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      var json = await res.json();
      if (res.ok && json.code === 0 && json.data && json.data.user) {
        state.user = Object.assign({ color: COLORS[0], points: 0, mode: 'server', lastLogin: '刚刚' }, json.data.user);
        state.token = json.data.token || '';
        ok = true;
      } else if (json.message) toast(json.message);
    } catch (err) {}
    if (!ok) {
      // 本地演示降级，保证无后端时体验完整
      var localUsers = {};
      try { localUsers = JSON.parse(localStorage.getItem('lb_users_local') || '{}'); } catch (er) {}
      var key = identifier.toLowerCase();
      if (state.mode === 'register') {
        localUsers[key] = { password: password, nickname: nickname || identifier, id: 'LB-' + Math.floor(100000 + Math.random() * 900000), points: 0, color: COLORS[0], avatar_id: Math.floor(Math.random() * 200) + 1 };
      }
      var rec = localUsers[key];
      if (!rec) { toast('账号不存在，请先注册'); btn.disabled = false; return; }
      if (rec.password !== password) { toast('密码不正确'); btn.disabled = false; return; }
      state.user = { id: rec.id, username: identifier, nickname: rec.nickname, bio: rec.bio || window.LoverBookI18n.t('爱好读书者与探索者'),
        points: rec.points || 0, color: rec.color || COLORS[0], avatar_id: rec.avatar_id || (Math.floor(Math.random() * 200) + 1), mode: 'local', lastLogin: '刚刚' };
      state.token = '';
      localStorage.setItem('lb_users_local', JSON.stringify(localUsers));
      toast('已进入本地演示模式');
    }
    persist();
    btn.disabled = false;
    showPanel('home');
    renderAccount();
    toast('欢迎回来，' + (state.user.nickname || '读者'));
  });

  $('#profile-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    state.user.nickname = $('#p-nickname').value.trim() || state.user.nickname;
    state.user.bio = $('#p-bio').value.trim();
    persist();
    renderAccount();
    toast('资料已保存');
    if (state.token) {
      fetch(API_BASE + '/v1/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.token },
        body: JSON.stringify({ nickname: state.user.nickname, bio: state.user.bio, color: state.user.color })
      }).catch(function () {});
    }
  });
  $('#color-row').addEventListener('click', function (e) {
    var dot = e.target.closest('[data-color]');
    if (!dot) return;
    state.user.color = COLORS[Number(dot.getAttribute('data-color'))];
    persist(); renderColors();
    $('#acc-avatar').style.background = state.user.color;
    if (window.LoverBookAvatar) window.LoverBookAvatar.paint($('#acc-avatar'), state.user, 'L');
    if (window.LoverBookAvatar) window.LoverBookAvatar.paint($('#acc-avatar'), state.user, 'L');
  });
  $('#pwd-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!state.token) { toast('本地演示账号无需修改密码'); return; }
    try {
      var res = await fetch(API_BASE + '/v1/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.token },
        body: JSON.stringify({ old_password: $('#pwd-old').value, new_password: $('#pwd-new').value })
      });
      var json = await res.json();
      toast(res.ok && json.code === 0 ? '密码已更新' : (json.message || '更新失败'));
      if (res.ok && json.code === 0) this.reset();
    } catch (err) { toast('网络不可用，稍后再试'); }
  });
  document.addEventListener('click', function (e) {
    var panel = e.target.closest('[data-panel]');
    if (panel) { e.preventDefault(); showPanel(panel.getAttribute('data-panel')); return; }
    var tog = e.target.closest('.lb-toggle[data-pref]');
    if (tog) {
      var k = tog.getAttribute('data-pref');
      state.prefs[k] = !tog.classList.contains('on');
      tog.classList.toggle('on', state.prefs[k]);
      persist();
      return;
    }
    var t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.getAttribute('data-toast')); return; }
    var go = e.target.closest('[data-go]');
    if (go) {
      e.preventDefault();
      try { sessionStorage.setItem('lb_go_view', go.getAttribute('data-go')); } catch (er) {}
      location.href = '/m';
    }
  });
  $('#btn-logout').addEventListener('click', function () {
    if (state.token) {
      fetch(API_BASE + '/v1/auth/logout', {
        method: 'POST', headers: { 'Authorization': 'Bearer ' + state.token }
      }).catch(function () {});
    }
    state.user = null; state.token = ''; state.panel = 'home';
    persist(); renderAccount();
    toast('已退出登录');
  });
  $('#btn-back').addEventListener('click', function () {
    if (state.panel !== 'home') showPanel('home');
    else if (history.length > 1) history.back();
    else location.href = '/m';
  });
  $('#btn-home').addEventListener('click', function () { location.href = '/m'; });

  var qMode = /[?&]mode=([^&]+)/.exec(location.search);
  if (qMode && (qMode[1] === 'login' || qMode[1] === 'register')) state.mode = qMode[1];
  var qPanel = /[?&]panel=([^&]+)/.exec(location.search);
  if (qPanel && ['home', 'profile', 'security', 'settings'].indexOf(qPanel[1]) >= 0) state.panel = qPanel[1];
  var btnRandom = $('#btn-avatar-random'), btnUpload = $('#btn-avatar-upload'), inputFile = $('#input-avatar-file');
  if (btnRandom) btnRandom.onclick = async function () {
    if (!state.user) { toast('请先登录'); return; }
    if (state.token) {
      try {
        var res = await fetch(API_BASE + '/v1/auth/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.token },
          body: JSON.stringify({ avatar_action: 'random' })
        });
        var json = await res.json();
        if (res.ok && json.code === 0 && json.data && json.data.user) {
          state.user = Object.assign(state.user, json.data.user);
          persist(); renderAccount(); toast('已换一张新头像'); return;
        }
      } catch (e) {}
    }
    state.user.avatar_id = Math.floor(Math.random() * 200) + 1;
    state.user.avatar_url = '';
    persist(); renderAccount(); toast('已换一张新头像');
  };
  if (btnUpload) btnUpload.onclick = function () {
    if (!state.user) { toast('请先登录'); return; }
    if (inputFile) inputFile.click();
  };
  if (inputFile) inputFile.onchange = function () {
    var file = inputFile.files && inputFile.files[0];
    if (!file) return;
    if (!window.LoverBookAvatar) { toast('上传组件未就绪'); return; }
    toast('正在上传图片…');
    window.LoverBookAvatar.upload(file, async function (data) {
      if (state.token) {
        try {
          var res = await fetch(API_BASE + '/v1/auth/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.token },
            body: JSON.stringify({ avatar_url: data.url })
          });
          var json = await res.json();
          if (res.ok && json.code === 0 && json.data && json.data.user) state.user = Object.assign(state.user, json.data.user);
          else state.user.avatar_url = data.url;
        } catch (e) { state.user.avatar_url = data.url; }
      } else { state.user.avatar_url = data.url; }
      persist(); renderAccount(); toast('头像已上传并保存到仓库');
    }, function (msg) { toast(msg || '上传失败'); });
    inputFile.value = '';
  };
  renderPrefs();
  renderAccount();
})();
};
