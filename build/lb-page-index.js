window.LB_PAGES = window.LB_PAGES || {};
window.LB_PAGES['index'] = function () {
(function () {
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
    var $ = function (s) { return document.querySelector(s); };
    function syncNav() {
      var u = null;
      try { u = JSON.parse(localStorage.getItem('lb_user') || 'null'); } catch (e) {}
      if (window.LoverBookAvatar) window.LoverBookAvatar.paint($('#lb-nav-av'), u, 'L');
      else $('#lb-nav-av').textContent = u ? (u.nickname || u.username || 'L').slice(0, 1).toUpperCase() : 'L';
      $('#lb-nav-name').textContent = u ? (u.nickname || u.username || '读者') : '登录 / 注册';
      if (u && u.color) $('#lb-nav-av').style.background = u.color + ';color:#fff';
      var unread = 0;
      try { unread = Number(localStorage.getItem('lb_msg_unread') || 0); } catch (e) {}
      var dot = $('#lb-nav-msg-dot');
      dot.textContent = unread > 99 ? '99+' : unread;
      dot.style.display = unread > 0 ? 'block' : 'none';
    }
    window.addEventListener('storage', syncNav);
    syncNav();
  })();


  var reveals = document.querySelectorAll('.lb-reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('lb-in'); io.unobserve(e.target); }
      });
    }, { threshold: .08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('lb-in'); });
  }
})();
};
