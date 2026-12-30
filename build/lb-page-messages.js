window.LB_PAGES = window.LB_PAGES || {};
window.LB_PAGES['messages'] = function () {
(function () {
  var API_BASE = 'https://api.loverbook.org';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var ICONS = {
    notice: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>'
  };

  var DEMO = {
    conversations: [
      {
        id: 'dm_lin', type: 'direct', name: '林间慢读', avatar: '林',
        color: 'linear-gradient(135deg,#ff9f43,#ff6b6b)', online: true, pinned: true,
        last: '上周推荐的那本《慢读》我读完了，确实很适合周末。', time: '13:42',
        unread: 2, muted: false,
        messages: [
          { from: 'them', text: '嗨，看到你也收藏了《慢读》这本书，最近在读吗？', time: '昨天 20:14' },
          { from: 'me', text: '在读呢，每天睡前翻十几页，节奏慢下来反而更舒服。', time: '昨天 20:22' },
          { from: 'them', text: '太同感了！我把它放在床头，不赶进度。', time: '昨天 20:25' },
          { from: 'them', text: '上周推荐的那本《慢读》我读完了，确实很适合周末。', time: '13:42' }
        ]
      },
      {
        id: 'dm_qinghe', type: 'direct', name: '青禾', avatar: '青',
        color: 'linear-gradient(135deg,#16c79a,#0ea5e9)', online: false, pinned: false,
        last: '你整理的书单我转给朋友了，都说很实用～', time: '11:08',
        unread: 1, muted: false,
        messages: [
          { from: 'them', text: '你那篇《书页之间》写得真好，句子挑得很准。', time: '今天 10:52' },
          { from: 'them', text: '你整理的书单我转给朋友了，都说很实用～', time: '11:08' }
        ]
      },
      {
        id: 'dm_editor', type: 'direct', name: window.LoverBookI18n.t('页边笔记 · 编辑部'), avatar: '编',
        color: 'linear-gradient(135deg,#2f5bea,#7aa2ff)', online: true, pinned: false,
        last: '本周专栏已更新，欢迎在评论区聊聊你的读后感。', time: '昨天',
        unread: 0, muted: false,
        messages: [
          { from: 'them', text: '本周专栏已更新，欢迎在评论区聊聊你的读后感。', time: '昨天 17:30' }
        ]
      },
      {
        id: 'grp_night', type: 'group', name: window.LoverBookI18n.t('夜读小组'), avatar: '夜',
        color: 'linear-gradient(135deg,#5b4bea,#8b5cf6)', members: 128, pinned: true,
        last: '阿沐：今天打卡第 21 天，读完第 4 章！', time: '13:55',
        unread: 6, muted: false,
        messages: [
          { from: 'them', sender: '组长 · 陆一', text: '今晚八点半继续共读，记得带上手边正在读的书。', time: '昨天 19:40' },
          { from: 'me', text: '收到，今晚准时来。', time: '昨天 19:45' },
          { from: 'them', sender: '阿沐', text: '今天打卡第 21 天，读完第 4 章！', time: '13:55' }
        ]
      },
      {
        id: 'grp_quote', type: 'group', name: window.LoverBookI18n.t('书摘交换所'), avatar: '摘',
        color: 'linear-gradient(135deg,#f59e0b,#ef4444)', members: 64, pinned: false,
        last: '小满：分享一段今天抄下来的句子…', time: '10:26',
        unread: 0, muted: true,
        messages: [
          { from: 'them', sender: '小满', text: '分享一段今天抄下来的句子：「慢不是迟钝，是把时间还给感受。」', time: '10:26' }
        ]
      },
      {
        id: 'grp_year', type: 'group', name: window.LoverBookI18n.t('2026 年度书单'), avatar: '20',
        color: 'linear-gradient(135deg,#0ea5e9,#2563eb)', members: 36, pinned: false,
        last: '年度书单投票开启，快来投出你最喜欢的一本。', time: '12-28',
        unread: 0, muted: false,
        messages: [
          { from: 'them', sender: '书单管理员', text: '年度书单投票开启，快来投出你最喜欢的一本。', time: '12-28 09:00' }
        ]
      },
      {
        id: 'ntc_welcome', type: 'notice', name: '系统通知', avatar: 'notice', icon: 'notice',
        color: '', last: '欢迎来到 LoverBook，开始记录你的阅读旅程。', time: '12-30',
        unread: 1, muted: false,
        body: '欢迎来到 LoverBook - 爱好读书者与探索者。你可以在这里收藏喜欢的书摘、发布随笔、加入书友群聊，慢慢建立属于自己的阅读空间。',
        messages: []
      },
      {
        id: 'ntc_sync', type: 'notice', name: window.LoverBookI18n.t('收藏同步提醒'), avatar: 'notice', icon: 'bookmark',
        color: '', last: '你的收藏夹已准备就绪，可在多设备间同步查看。', time: '12-30',
        unread: 1, muted: false,
        body: '你的收藏夹已准备就绪。登录后，收藏、发布与消息可在不同设备间保持一致，换设备也不会丢失阅读记录。',
        messages: []
      },
      {
        id: 'ntc_update', type: 'notice', name: '内容更新', avatar: 'notice', icon: 'spark',
        color: '', last: '新专栏《关于慢慢读一件事》已上线。', time: '12-29',
        unread: 0, muted: false,
        body: '新专栏《关于慢慢读一件事》已上线，同时更新了书摘与书单分类。去首页看看吧，也许有恰好合你心意的文字。',
        messages: []
      }
    ]
  };

  var STORE_KEY = 'lb_msg_state_v1';
  var localState = {};
  try { localState = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { localState = {}; }
  var state = {
    tab: 'all',
    query: '',
    current: null,
    conversations: DEMO.conversations,
    token: (function () { try { return localStorage.getItem('lb_token') || ''; } catch (e) { return ''; } })()
  };

  function saveLocal() {
    try {
      var snapshot = {};
      state.conversations.forEach(function (c) {
        snapshot[c.id] = { unread: c.unread, pinned: c.pinned, muted: c.muted, last: c.last, time: c.time, messages: c.messages };
      });
      localStorage.setItem(STORE_KEY, JSON.stringify(snapshot));
      localStorage.setItem('lb_msg_unread', String(unreadTotal()));
    } catch (e) {}
  }
  function applyLocal() {
    state.conversations.forEach(function (c) {
      var s = localState[c.id];
      if (!s) return;
      if (typeof s.unread === 'number') c.unread = s.unread;
      if (typeof s.pinned === 'boolean') c.pinned = s.pinned;
      if (typeof s.muted === 'boolean') c.muted = s.muted;
      if (s.last) c.last = s.last;
      if (s.time) c.time = s.time;
      if (Array.isArray(s.messages)) c.messages = s.messages;
    });
    localStorage.setItem('lb_msg_unread', String(unreadTotal()));
  }
  function nowTime() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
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
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }
  function unreadBy(type) {
    return state.conversations.reduce(function (n, c) {
      return n + ((type === 'all' || c.type === type) && c.unread > 0 ? c.unread : 0);
    }, 0);
  }
  function unreadTotal() { return unreadBy('all'); }
  function getConv(id) {
    for (var i = 0; i < state.conversations.length; i++) {
      if (state.conversations[i].id === id) return state.conversations[i];
    }
    return null;
  }

  function avatarHTML(c, extra) {
    var cls = 'lb-msg-avatar ' + c.type + (extra ? ' ' + extra : '');
    if (c.type === 'notice') {
      return '<div class="' + cls + '">' + (ICONS[c.icon] || ICONS.notice) + '</div>';
    }
    var style = ' style="background:' + esc(c.color || 'linear-gradient(135deg,#2f5bea,#7aa2ff)') + '"';
    return '<div class="' + cls + '"' + style + '>' + esc(c.avatar || c.name.slice(0, 1)) +
      (c.online ? '<span class="lb-online"></span>' : '') + '</div>';
  }

  function updateCounts() {
    ['all', 'direct', 'group', 'notice'].forEach(function (t) {
      var el = $('#cnt-' + t);
      var n = unreadBy(t);
      el.textContent = n > 0 ? (n > 99 ? '99+' : n) : '';
    });
    localStorage.setItem('lb_msg_unread', String(unreadTotal()));
  }

  function renderList() {
    updateCounts();
    var q = state.query.toLowerCase();
    var list = state.conversations.filter(function (c) {
      return (state.tab === 'all' || c.type === state.tab) &&
        (!q || (c.name + ' ' + c.last).toLowerCase().indexOf(q) !== -1);
    }).sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return 0;
    });

    var html = '';
    if (!list.length) {
      html = '<div class="lb-msg-empty">' +
        '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.9-.9L3 21l1.9-4.7A8.4 8.4 0 0 1 12 3.5a8.4 8.4 0 0 1 9 8z"/></svg>' +
        '<p>' + (q ? '没有找到相关的会话' : '这里暂时还没有消息') + '</p>' +
        '<button type="button" id="btn-empty-back">返回浏览</button></div>';
    } else {
      var lastGroup = '';
      list.forEach(function (c) {
        var group = c.pinned ? '置顶' : (c.type === 'direct' ? window.LoverBookI18n.t('私聊') : c.type === 'group' ? window.LoverBookI18n.t('群聊') : window.LoverBookI18n.t('通知'));
        if (group !== lastGroup) {
          html += '<div class="lb-msg-section-title">' + group + '</div><div class="lb-msg-list">';
          lastGroup = group;
        }
        var badge = c.unread > 0 ? '<span class="lb-msg-badge' + (c.muted ? ' muted' : '') + '">' + (c.unread > 99 ? '99+' : c.unread) + '</span>' : '';
        var pin = c.pinned ? '<span class="lb-msg-pin">置顶</span>' : '';
        var sub = c.type === 'group' ? ' · ' + (c.members || 0) + '人' : '';
        html += '<div class="lb-msg-item' + (c.unread > 0 ? ' unread' : '') + '" data-conv="' + esc(c.id) + '">' +
          avatarHTML(c) +
          '<div class="lb-msg-body">' +
            '<div class="lb-msg-row"><div class="lb-msg-name">' + esc(c.name) + pin + sub + '</div><div class="lb-msg-time">' + esc(c.time) + '</div></div>' +
            '<div class="lb-msg-row2"><div class="lb-msg-preview">' + esc(c.last) + '</div>' + badge + '</div>' +
          '</div>' +
        '</div>';
      });
      html += '</div>';
    }
    $('#msg-list-section').innerHTML = html;
  }

  function renderThread(c) {
    var isNotice = c.type === 'notice';
    $('#top-title').textContent = c.name;
    $('#top-sub').textContent = isNotice ? '系统通知 · 只读' :
      (c.type === 'group' ? '群聊 · ' + (c.members || 0) + ' 位成员' : (c.online ? window.LoverBookI18n.t('在线') : window.LoverBookI18n.t('私聊')));
    $('#composer').style.display = isNotice ? 'none' : 'flex';
    var html = '<div class="lb-thread-day">今天</div>';
    if (isNotice) {
      html += '<div class="lb-notice-card"><h3>' + esc(c.name) + '</h3><p>' + esc(c.body || c.last) + '</p>' +
        '<time>' + esc(c.time) + '</time></div>' +
        '<div class="lb-thread-actions"><button type="button" id="btn-notice-ok">我知道了</button></div>';
    } else {
      var msgs = c.messages || [];
      if (!msgs.length) {
        html += '<div class="lb-msg-empty"><p>还没有聊天记录，发一条打个招呼吧</p></div>';
      }
      msgs.forEach(function (m) {
        var av = m.from === 'me'
          ? '<div class="lb-bubble-av" style="background:linear-gradient(135deg,#2f5bea,#7aa2ff)">我</div>'
          : avatarHTML(c, 'lb-bubble-av');
        var sender = m.sender ? '<div style="font-size:11px;color:#9ca3af;margin-bottom:4px;">' + esc(m.sender) + '</div>' : '';
        html += '<div class="lb-bubble-row' + (m.from === 'me' ? ' me' : '') + '">' + av +
          '<div><div class="lb-bubble">' + sender + esc(m.text) + '</div>' +
          '<div class="lb-bubble-meta">' + esc(m.time) + '</div></div></div>';
      });
      html += '<div class="lb-thread-actions">' +
        '<button type="button" id="btn-toggle-pin">' + (c.pinned ? '取消置顶' : '置顶会话') + '</button>' +
        '<button type="button" id="btn-clear-unread">标记已读</button>' +
        '<button type="button" id="btn-del-conv">删除会话</button></div>';
    }
    $('#thread-body').innerHTML = html;
    $('#list-view').classList.add('uk-hidden');
    $('#thread-view').classList.add('uk-active');
    setTimeout(function () { $('#thread-body').scrollTop = $('#thread-body').scrollHeight; }, 30);
  }

  function showList(push) {
    state.current = null;
    $('#thread-view').classList.remove('uk-active');
    $('#list-view').classList.remove('uk-hidden');
    $('#top-title').textContent = window.LoverBookI18n.t('消息');
    $('#top-sub').textContent = '私聊 · 群聊 · 通知';
    $('#btn-readall').style.visibility = 'visible';
    if (push && location.pathname.indexOf('/messages') === 0) {
      history.pushState({ view: 'list' }, '', '/messages');
    }
    renderList();
  }
  function openConv(id, push) {
    var c = getConv(id);
    if (!c) { showList(false); return; }
    state.current = c;
    c.unread = 0;
    saveLocal();
    renderThread(c);
    $('#btn-readall').style.visibility = 'hidden';
    if (push) history.pushState({ view: 'thread', id: id }, '', '/messages?thread=' + encodeURIComponent(id));
  }

  $$('#msg-tabs .lb-msg-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('#msg-tabs .lb-msg-tab').forEach(function (b) { b.classList.remove('uk-active'); });
      btn.classList.add('uk-active');
      state.tab = btn.getAttribute('data-tab');
      renderList();
    });
  });
  $('#msg-search').addEventListener('input', function () {
    state.query = this.value.trim();
    renderList();
  });

  $('#msg-list-section').addEventListener('click', function (e) {
    var item = e.target.closest('[data-conv]');
    if (item) { openConv(item.getAttribute('data-conv'), true); return; }
    if (e.target.closest('#btn-empty-back')) location.href = '/m';
  });

  $$('[data-quick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-quick');
      state.tab = t;
      $$('#msg-tabs .lb-msg-tab').forEach(function (b) {
        b.classList.toggle('uk-active', b.getAttribute('data-tab') === t);
      });
      renderList();
      toast(t === 'direct' ? '已切换到私聊' : t === 'group' ? '已切换到群聊' : '已切换到系统通知');
    });
  });

  $('#btn-readall').addEventListener('click', function () {
    state.conversations.forEach(function (c) { c.unread = 0; });
    saveLocal();
    renderList();
    toast('已全部标记为已读');
  });
  $('#btn-back').addEventListener('click', function () {
    if (state.current) showList(true);
    else location.href = '/m';
  });
  window.addEventListener('popstate', function () {
    var m = /[?&]thread=([^&]+)/.exec(location.search);
    if (m) openConv(decodeURIComponent(m[1]), false);
    else showList(false);
  });

  $('#thread-body').addEventListener('click', function (e) {
    var c = state.current;
    if (!c) return;
    if (e.target.closest('#btn-notice-ok')) { showList(true); return; }
    if (e.target.closest('#btn-toggle-pin')) {
      c.pinned = !c.pinned; saveLocal(); renderThread(c); toast(c.pinned ? '已置顶会话' : '已取消置顶');
      return;
    }
    if (e.target.closest('#btn-clear-unread')) {
      c.unread = 0; saveLocal(); toast('已标记为已读');
      return;
    }
    if (e.target.closest('#btn-del-conv')) {
      if (!confirm('确定删除「' + c.name + '」会话吗？')) return;
      state.conversations = state.conversations.filter(function (x) { return x.id !== c.id; });
      saveLocal(); showList(true); toast('会话已删除');
    }
  });

  function sendMessage() {
    var c = state.current;
    var input = $('#composer-input');
    var text = input.value.trim();
    if (!c || !text || c.type === 'notice') return;
    input.value = '';
    var msg = { from: 'me', text: text, time: nowTime() };
    c.messages = (c.messages || []).concat([msg]);
    c.last = text;
    c.time = msg.time;
    c.unread = 0;
    saveLocal();
    renderThread(c);
    if (state.token) {
      fetch(API_BASE + '/v1/messages/' + encodeURIComponent(c.id), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.token },
        body: JSON.stringify({ content: text })
      }).catch(function () {});
    }
  }
  $('#btn-send').addEventListener('click', sendMessage);
  $('#composer-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); sendMessage(); }
  });

  async function syncFromApi() {
    if (!state.token) return;
    try {
      var res = await fetch(API_BASE + '/v1/messages/conversations', {
        headers: { 'Authorization': 'Bearer ' + state.token }, cache: 'no-store'
      });
      var json = await res.json();
      if (!res.ok || json.code !== 0 || !json.data || !Array.isArray(json.data.conversations)) return;
      var remote = json.data.conversations;
      if (remote.length) {
        remote.forEach(function (rc) {
          var local = getConv(rc.id);
          if (local) {
            if (state.token) {
              local.last = rc.last || local.last;
              local.time = rc.time || local.time;
              if (typeof rc.unread === 'number') local.unread = rc.unread;
              if (Array.isArray(rc.messages)) local.messages = rc.messages;
            }
          } else {
            state.conversations.push(rc);
          }
        });
        applyLocal();
        renderList();
      }
    } catch (e) {}
  }

  applyLocal();
  var qThread = /[?&]thread=([^&]+)/.exec(location.search);
  var qTab = /[?&]tab=([^&]+)/.exec(location.search);
  if (qTab && ['all', 'direct', 'group', 'notice'].indexOf(qTab[1]) >= 0) {
    state.tab = qTab[1];
    $$('#msg-tabs .lb-msg-tab').forEach(function (b) {
      b.classList.toggle('uk-active', b.getAttribute('data-tab') === state.tab);
    });
  }
  renderList();
  if (qThread) openConv(decodeURIComponent(qThread[1]), false);
  syncFromApi();
})();
};
