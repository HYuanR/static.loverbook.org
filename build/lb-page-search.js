window.LB_PAGES = window.LB_PAGES || {};
window.LB_PAGES['search'] = function () {
(function () {
  var API_BASE = 'https://api.loverbook.org';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var q = $('#lb-q'), clearBtn = $('#lb-clear'), type = 'all', timer = null;
  var params = new URLSearchParams(location.search);
  if (params.get('q')) q.value = params.get('q');

  function render(items) {
    var box = $('#lb-results');
    $('#lb-result-head').style.display = items.length ? 'flex' : 'none';
    $('#lb-result-count').textContent = '共 ' + items.length + ' 条结果';
    $('#lb-empty').style.display = items.length ? 'none' : 'block';
    box.innerHTML = items.map(function (it) {
      var av = it.avatar || 'https://static.loverbook.org/avatars/0001.webp';
      var alt = av.replace('static.loverbook.org', 'static2.loverbook.org');
      return '<a class="lb-result-item" href="' + (it.url || '/m') + '" data-no-spa="' + (it.url.charAt(0) === '/' && it.url.indexOf('#') > 0 ? '1' : '0') + '">' +
        '<img class="lb-result-avatar" data-lb-lazy="1" loading="lazy" decoding="async" src="' + av + '" data-fallback="' + alt + '" alt="" width="46" height="46">' +
        '<div class="lb-result-body"><div class="lb-result-title">' + escapeHtml(it.title) + '</div>' +
        '<div class="lb-result-desc">' + escapeHtml(it.desc) + '</div></div>' +
        '<span class="lb-result-tag">' + escapeHtml(it.tag) + '</span></a>';
    }).join('');
    if (window.LoverBookLazy) window.LoverBookLazy.init(box);
  }
  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function search() {
    var kw = q.value.trim();
    clearBtn.classList.toggle('show', kw.length > 0);
    $('#lb-hot-wrap').style.display = kw ? 'none' : 'block';
    var url = API_BASE + '/v1/search?q=' + encodeURIComponent(kw) + '&type=' + encodeURIComponent(type) + '&t=' + Date.now();
    fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var data = res && res.data ? res.data : { items: [] };
        if (data.hot && !$('#lb-hot-list').dataset.ready) {
          $('#lb-hot-list').innerHTML = data.hot.map(function (w) { return '<span class="lb-hot">' + escapeHtml(w) + '</span>'; }).join('');
          $('#lb-hot-list').dataset.ready = '1';
        }
        render(data.items || []);
      })
      .catch(function () { render([]); });
  }
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 260); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(timer); search(); } });
  clearBtn.addEventListener('click', function () { q.value = ''; search(); q.focus(); });
  $('#lb-hot-list').addEventListener('click', function (e) {
    var el = e.target.closest('.lb-hot');
    if (!el) return;
    q.value = el.textContent;
    search();
  });
  $$('#lb-search-cats .lb-search-cat').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('#lb-search-cats .lb-search-cat').forEach(function (b) { b.classList.remove('uk-active'); });
      btn.classList.add('uk-active');
      type = btn.dataset.type;
      search();
    });
  });
  $$('#tabbar .lb-tabbar-item[data-go]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var map = { home: '/m', discover: '/search', favorites: '/messages?tab=notice', mine: '/account' };
      location.href = map[el.dataset.go] || '/m';
    });
  });
  search();
  window.addEventListener('lb:sync', function () {
    var t = $('[data-lb-sync-time]');
    if (t && window.LoverBookSync && window.LoverBookSync.last) t.textContent = (window.LoverBookSync.last.server_time || '').slice(11, 19);
  });
})();
};
