(function () {
    if (window.LoverBookAssets) return;
    var LB_VERSION = '2026.12.31.1';
    var BUNDLE_VER = '2026123102';
    var AVATAR_POOL = 200;
    var API_BASE = 'https://api.loverbook.org';
    var PROVIDERS = [
      { id: 'static',      base: 'https://static.loverbook.org',                 self: true,  probe: '/ping.txt',        css: '/uikit/uikit.min.css', js: ['/uikit/uikit.min.js', '/uikit/uikit-icons.min.js'] },
      { id: 'static2',     base: 'https://static2.loverbook.org',                self: true,  probe: '/ping.txt',        css: '/uikit/uikit.min.css', js: ['/uikit/uikit.min.js', '/uikit/uikit-icons.min.js'] },
      { id: 'jsdelivr-cn', base: 'https://cdn.jsdelivr.net.cn/npm/uikit@3/dist', self: false, probe: '/css/uikit.min.css', css: '/css/uikit.min.css', js: ['/js/uikit.min.js', '/js/uikit-icons.min.js'] },
      { id: 'jsdelivr',    base: 'https://cdn.jsdelivr.net/npm/uikit@3/dist',    self: false, probe: '/css/uikit.min.css', css: '/css/uikit.min.css', js: ['/js/uikit.min.js', '/js/uikit-icons.min.js'] },
      { id: 'unpkg',       base: 'https://unpkg.com/uikit@3/dist',               self: false, probe: '/css/uikit.min.css', css: '/css/uikit.min.css', js: ['/js/uikit.min.js', '/js/uikit-icons.min.js'] }
    ];
    var CACHE_KEY = 'lb_cdn_best', CACHE_TTL = 300000;
    var state = { providers: PROVIDERS, winner: null, rank: [], retries: 2, timeout: 1800, loaded: false };
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    function cacheGet() {
      try {
        var v = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (v && v.id && Date.now() - v.at < CACHE_TTL) return v.id;
      } catch (e) {}
      return null;
    }
    function cacheSet(id) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ id: id, at: Date.now() })); } catch (e) {}
    }
    function themeNode() { return document.getElementById('lb-theme'); }
    function insertBeforeTheme(el) {
      var theme = themeNode();
      if (theme && theme.parentNode) theme.parentNode.insertBefore(el, theme);
      else document.head.appendChild(el);
    }
    function probe(p) {
      return new Promise(function (resolve) {
        var t0 = performance.now(), done = false, timer = null;
        var ctl = 'AbortController' in window ? new AbortController() : null;
        var finish = function (ok) {
          if (done) return;
          done = true;
          if (timer) clearTimeout(timer);
          resolve({ provider: p, ok: ok, rtt: Math.round(performance.now() - t0) });
        };
        timer = setTimeout(function () { if (ctl) ctl.abort(); finish(false); }, state.timeout);
        var url = p.base + p.probe + (p.self ? '?t=' + Date.now() : '');
        try {
          fetch(url, { cache: p.self ? 'no-store' : 'default', mode: 'cors', signal: ctl ? ctl.signal : undefined })
            .then(function (r) { finish(r.ok); })
            .catch(function () { finish(false); });
        } catch (e) { finish(false); }
      });
    }
    function loadOne(p, path, kind) {
      return new Promise(function (resolve, reject) {
        var el = kind === 'css' ? document.createElement('link') : document.createElement('script');
        if (kind === 'css') { el.rel = 'stylesheet'; el.href = p.base + path; }
        else { el.async = false; el.src = p.base + path; }
        el.onload = function () { resolve(p); };
        el.onerror = function () { if (el.parentNode) el.parentNode.removeChild(el); reject(new Error('fail ' + p.id + path)); };
        insertBeforeTheme(el);
      });
    }
    function candidates() {
      var list = [], cached = cacheGet();
      if (cached) {
        var hit = PROVIDERS.filter(function (p) { return p.id === cached; })[0];
        if (hit) list.push(hit);
      }
      state.rank.forEach(function (p) { if (list.indexOf(p) < 0) list.push(p); });
      PROVIDERS.forEach(function (p) { if (list.indexOf(p) < 0) list.push(p); });
      return list;
    }
    function loadAsset(first, path, kind, attempt) {
      var list = [first].concat(candidates().filter(function (p) { return p !== first; })), i = 0;
      return new Promise(function (resolve, reject) {
        function next() {
          if (i >= list.length) {
            if (attempt < state.retries) { attempt++; i = 0; return setTimeout(next, 180 * attempt); }
            return reject(new Error('asset unavailable: ' + path));
          }
          var p = list[i++];
          loadOne(p, path, kind).then(function (used) {
            if (used.self || !cacheGet()) cacheSet(used.id);
            resolve(used);
          }, next);
        }
        next();
      });
    }
    function loadFonts(used) {
      var selfList = PROVIDERS.filter(function (p) { return p.self; });
      if (used && used.self) selfList.unshift(used);
      var i = 0;
      function next() {
        if (i >= selfList.length) {
          var gf = document.createElement('link');
          gf.rel = 'stylesheet';
          gf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Noto+Sans+SC:wght@400..700&display=swap';
          document.head.appendChild(gf);
          return;
        }
        loadOne(selfList[i++], '/fonts/fonts.css', 'css').then(function () {
          document.documentElement.classList.add('lb-fonts-ready');
        }, next);
      }
      next();
    }
    function setIcons(p) {
      if (!p || !p.self) return;
      $$('img[data-lb-icon]').forEach(function (img) {
        var name = img.getAttribute('data-lb-icon');
        var nextSrc = p.base + '/icons/' + name + '.webp?rv=2';
        var nextSrcset = p.base + '/icons/' + name + '-2x.webp?rv=2 2x';
        if (img.getAttribute('src') !== nextSrc) {
          img.src = nextSrc;
          img.srcset = nextSrcset;
        }
      });
    }


    var LANGS = [
      { id: 'zh-CN', label: '简体中文', short: '中' },
      { id: 'zh-TW', label: '繁體中文', short: '繁' },
      { id: 'en',    label: 'English',  short: 'EN' },
      { id: 'ja',    label: '日本語',   short: '日' },
      { id: 'ko',    label: '한국어',   short: '한' }
    ];
    var DICT = {
      'zh-CN': {},
      'zh-TW': {
        '游客':'遊客','登录':'登入','注册':'註冊','退出登录':'登出','首页':'首頁','发现':'發現','搜索':'搜尋',
        '消息':'訊息','消息中心':'訊息中心','我的':'我的','个人中心':'個人中心','账号设置':'帳號設定','发布内容':'發佈內容',
        '收藏':'收藏','我的收藏':'我的收藏','书单':'書單','下载 APP':'下載 APP','切换桌面版':'切換桌面版',
        '社区首页':'社群首頁','社区交流群':'社群交流群','语言':'語言','主题':'主題','取消':'取消','确定':'確定',
        '保存':'儲存','加载中…':'載入中…','发现新版本 · 点击刷新获得最新内容':'發現新版本 · 點擊重新整理獲得最新內容',
        '爱好读书者与探索者':'愛好讀書者與探索者','开始阅读':'開始閱讀','探索书页':'探索書頁','最新':'最新',
        '专栏':'專欄','书摘':'書摘','随笔':'隨筆','动态':'動態','热门':'熱門','推荐':'推薦','全部':'全部',
        '阅读':'閱讀','点赞':'按讚','评论':'評論','分享':'分享','更多':'更多','查看全部':'查看全部',
        '今日推荐':'今日推薦','编辑精选':'編輯精選','关于我们':'關於我們','隐私政策':'隱私政策','服务条款':'服務條款',
        '搜索书籍、书页、笔记与用户':'搜尋書籍、書頁、筆記與使用者','热门搜索':'熱門搜尋','搜索结果':'搜尋結果',
        '没有找到相关内容':'沒有找到相關內容','换个关键词试试':'換個關鍵詞試試','文章':'文章','会话':'對話','通知':'通知',
        '私聊':'私聊','群聊':'群聊','全部消息':'全部訊息','发送':'傳送','输入消息…':'輸入訊息…','暂无消息':'暫無訊息',
        '标记已读':'標記已讀','返回':'返回','个人资料':'個人資料','头像':'頭像','换一张头像':'換一張頭像',
        '上传图片':'上傳圖片','昵称':'暱稱','简介':'簡介','修改密码':'修改密碼','原密码':'原密碼','新密码':'新密碼',
        '确认密码':'確認密碼','登录状态':'登入狀態','已登录':'已登入','未登录':'未登入','退出':'登出',
        '同步':'同步','在线':'線上','积分':'積分','等级':'等級','设置':'設定','外观':'外觀',
        '简体中文':'簡體中文','繁體中文':'繁體中文','English':'English','日本語':'日本語','한국어':'한국어',
        '书页':'書頁','慢读':'慢讀','把时间还给阅读':'把時間還給閱讀','收藏与回溯':'收藏與回溯','快速检索':'快速檢索',
        '关于慢慢读一件事':'關於慢慢讀一件事','收藏同步提醒':'收藏同步提醒','登录后收藏与消息可在多设备间保持一致':'登入後收藏與訊息可在多裝置間保持一致',
        '2026 年度书单':'2026 年度書單','夜读小组':'夜讀小組','书摘交换所':'書摘交換所','页边笔记 · 编辑部':'頁邊筆記 · 編輯部',
        '书页之间':'書頁之間','慢读与节奏':'慢讀與節奏','收藏同步':'收藏同步','书单与笔记':'書單與筆記'
      },
      'en': {
        '游客':'Guest','登录':'Sign in','注册':'Sign up','退出登录':'Sign out','首页':'Home','发现':'Discover','搜索':'Search',
        '消息':'Messages','消息中心':'Messages','我的':'Me','个人中心':'Profile','账号设置':'Account','发布内容':'Publish',
        '收藏':'Saved','我的收藏':'Saved','书单':'Booklists','下载 APP':'Get App','切换桌面版':'Desktop',
        '社区首页':'Community','社区交流群':'Groups','语言':'Language','主题':'Theme','取消':'Cancel','确定':'OK',
        '保存':'Save','加载中…':'Loading…','发现新版本 · 点击刷新获得最新内容':'New version available · Tap to refresh',
        '爱好读书者与探索者':'For Readers & Explorers','开始阅读':'Start Reading','探索书页':'Explore Pages','最新':'Latest',
        '专栏':'Columns','书摘':'Quotes','随笔':'Essays','动态':'Updates','热门':'Trending','推荐':'Recommended',
        '全部':'All','阅读':'Read','点赞':'Like','评论':'Comment','分享':'Share','更多':'More','查看全部':'View all',
        '今日推荐':'Today','编辑精选':'Editor\'s Picks','关于我们':'About','隐私政策':'Privacy','服务条款':'Terms',
        '搜索书籍、书页、笔记与用户':'Search books, pages, notes and people','热门搜索':'Trending searches',
        '搜索结果':'Results','没有找到相关内容':'No results found','换个关键词试试':'Try another keyword',
        '文章':'Article','会话':'Conversation','通知':'Notification','私聊':'Direct','群聊':'Group','全部消息':'All messages',
        '发送':'Send','输入消息…':'Type a message…','暂无消息':'No messages yet','标记已读':'Mark as read','返回':'Back',
        '个人资料':'Profile','头像':'Avatar','换一张头像':'Shuffle avatar','上传图片':'Upload image','昵称':'Nickname',
        '简介':'Bio','修改密码':'Change password','原密码':'Current password','新密码':'New password',
        '确认密码':'Confirm password','登录状态':'Sign-in status','已登录':'Signed in','未登录':'Signed out','退出':'Sign out',
        '同步':'Sync','在线':'Online','积分':'Points','等级':'Level','设置':'Settings','外观':'Appearance',
        '简体中文':'Simplified Chinese','繁體中文':'Traditional Chinese','English':'English','日本語':'Japanese','한국어':'Korean',
        '书页':'Pages','慢读':'Slow Reading','把时间还给阅读':'Give time back to reading','收藏与回溯':'Saved & Archive',
        '快速检索':'Quick Search','关于慢慢读一件事':'On Reading Slowly','收藏同步提醒':'Sync Reminder',
        '登录后收藏与消息可在多设备间保持一致':'Sign in to sync saved items and messages across devices',
        '2026 年度书单':'2026 Reading List','夜读小组':'Night Reading','书摘交换所':'Quote Exchange',
        '页边笔记 · 编辑部':'Marginalia · Editorial','书页之间':'Between Pages','慢读与节奏':'Slow & Rhythm',
        '收藏同步':'Saved Sync','书单与笔记':'Lists & Notes'
      },
      'ja': {
        '游客':'ゲスト','登录':'ログイン','注册':'新規登録','退出登录':'ログアウト','首页':'ホーム','发现':'発見','搜索':'検索',
        '消息':'メッセージ','消息中心':'メッセージ','我的':'マイ','个人中心':'プロフィール','账号设置':'アカウント','发布内容':'投稿',
        '收藏':'保存','我的收藏':'保存済み','书单':'書_list','下载 APP':'アプリ','切换桌面版':'デスクトップ',
        '社区首页':'コミュニティ','社区交流群':'グループ','语言':'言語','主题':'テーマ','取消':'キャンセル','确定':'決定',
        '保存':'保存','加载中…':'読み込み中…','发现新版本 · 点击刷新获得最新内容':'新版があります · タップして更新',
        '爱好读书者与探索者':'読書と探索のために','开始阅读':'読み始める','探索书页':'ページを探す','最新':'最新',
        '专栏':'コラム','书摘':'引用','随笔':'エッセイ','动态':'更新','热门':'人気','推荐':'おすすめ','全部':'すべて',
        '阅读':'読む','点赞':'いいね','评论':'コメント','分享':'共有','更多':'もっと','查看全部':'すべて見る',
        '今日推荐':'今日のおすすめ','编辑精选':'編集部のおすすめ','关于我们':'概要','隐私政策':'プライバシー','服务条款':'利用規約',
        '搜索书籍、书页、笔记与用户':'本・ページ・ノート・ユーザーを検索','热门搜索':'人気の検索','搜索结果':'検索結果',
        '没有找到相关内容':'該当する結果がありません','换个关键词试试':'別のキーワードをお試しください',
        '文章':'記事','会话':'会話','通知':'通知','私聊':'DM','群聊':'グループ','全部消息':'すべてのメッセージ',
        '发送':'送信','输入消息…':'メッセージを入力…','暂无消息':'メッセージはありません','标记已读':'既読にする','返回':'戻る',
        '个人资料':'プロフィール','头像':'アバター','换一张头像':'アバターを替える','上传图片':'画像をアップロード',
        '昵称':'ニックネーム','简介':'自己紹介','修改密码':'パスワード変更','原密码':'現在のパスワード','新密码':'新しいパスワード',
        '确认密码':'確認用パスワード','登录状态':'ログイン状態','已登录':'ログイン中','未登录':'未ログイン','退出':'ログアウト',
        '同步':'同期','在线':'オンライン','积分':'ポイント','等级':'レベル','设置':'設定','外观':'外観',
        '简体中文':'簡体字','繁體中文':'繁体字','English':'英語','日本語':'日本語','한국어':'韓国語',
        '书页':'ページ','慢读':'スローリーディング','把时间还给阅读':'読書に時間を戻す','收藏与回溯':'保存と archives',
        '快速检索':'クイック検索','关于慢慢读一件事':'ゆっくり読むことについて','收藏同步提醒':'同期のお知らせ',
        '登录后收藏与消息可在多设备间保持一致':'ログインすると保存とメッセージが複数端末で同期されます',
        '2026 年度书单':'2026 年度の書単','夜读小组':'夜読グループ','书摘交换所':'引用交換所',
        '页边笔记 · 编辑部':'余白ノート · 編集部','书页之间':'ページの間で','慢读与节奏':'ゆっくりとリズム',
        '收藏同步':'保存同期','书单与笔记':'書単とノート'
      },
      'ko': {
        '游客':'게스트','登录':'로그인','注册':'회원가입','退出登录':'로그아웃','首页':'홈','发现':'발견','搜索':'검색',
        '消息':'메시지','消息中心':'메시지','我的':'나','个人中心':'프로필','账号设置':'계정 설정','发布内容':'게시',
        '收藏':'저장','我的收藏':'저장함','书单':'책 목록','下载 APP':'앱 받기','切换桌面版':'데스크톱',
        '社区首页':'커뮤니티','社区交流群':'그룹','语言':'언어','主题':'테마','取消':'취소','确定':'확인',
        '保存':'저장','加载中…':'불러오는 중…','发现新版本 · 点击刷新获得最新内容':'새 버전 · 새로고침하여 업데이트',
        '爱好读书者与探索者':'독서와 탐구를 위한 공간','开始阅读':'읽기 시작','探索书页':'페이지 탐색','最新':'최신',
        '专栏':'칼럼','书摘':'인용','随笔':'에세이','动态':'소식','热门':'인기','推荐':'추천','全部':'전체',
        '阅读':'읽기','点赞':'좋아요','评论':'댓글','分享':'공유','更多':'더보기','查看全部':'전체 보기',
        '今日推荐':'오늘의 추천','编辑精选':'에디터 추천','关于我们':'소개','隐私政策':'개인정보','服务条款':'이용약관',
        '搜索书籍、书页、笔记与用户':'책, 페이지, 노트, 사용자를 검색','热门搜索':'인기 검색어','搜索结果':'검색 결과',
        '没有找到相关内容':'결과가 없습니다','换个关键词试试':'다른 검색어를 입력해 보세요',
        '文章':'글','会话':'대화','通知':'알림','私聊':'1:1','群聊':'그룹','全部消息':'전체 메시지',
        '发送':'보내기','输入消息…':'메시지 입력…','暂无消息':'메시지가 없습니다','标记已读':'읽음 처리','返回':'뒤로',
        '个人资料':'프로필','头像':'아바타','换一张头像':'아바타 변경','上传图片':'이미지 업로드','昵称':'닉네임',
        '简介':'소개','修改密码':'비밀번호 변경','原密码':'현재 비밀번호','新密码':'새 비밀번호','确认密码':'비밀번호 확인',
        '登录状态':'로그인 상태','已登录':'로그인됨','未登录':'로그아웃됨','退出':'로그아웃','同步':'동기화',
        '在线':'온라인','积分':'포인트','等级':'레벨','设置':'설정','外观':'테마',
        '简体中文':'간체','繁體中文':'번체','English':'영어','日本語':'일본어','한국어':'한국어',
        '书页':'페이지','慢读':'천천히 읽기','把时间还给阅读':'독서에 시간을 돌려주세요','收藏与回溯':'저장 및 보관',
        '快速检索':'빠른 검색','关于慢慢读一件事':'천천히 읽기에 관하여','收藏同步提醒':'동기화 알림',
        '登录后收藏与消息可在多设备间保持一致':'로그인하면 저장 항목과 메시지가 여러 기기에서 동기화됩니다',
        '2026 年度书单':'2026 독서 목록','夜读小组':'밤독 모임','书摘交换所':'인용 교환소',
        '页边笔记 · 编辑部':'여백 노트 · 편집부','书页之间':'페이지 사이에서','慢读与节奏':'느림과 리듬',
        '收藏同步':'저장 동기화','书单与笔记':'목록과 노트'
      }
    };
    var currentLang = 'zh-CN';
    try { var savedLang = localStorage.getItem('lb_lang'); if (savedLang && DICT[savedLang]) currentLang = savedLang; } catch (e) {}
    function t(key) {
      if (!key) return '';
      var table = DICT[currentLang];
      return (table && table[key]) || key;
    }
    function applyLang(root) {
      var scope = root || document;
      $$('[data-i18n]', scope).forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        if (key && DICT[currentLang] && DICT[currentLang][key]) el.textContent = DICT[currentLang][key];
      });
      document.documentElement.lang = currentLang;
      $$('[data-lb-lang]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lb-lang') === currentLang);
      });
    }
    function setLang(lang) {
      if (!DICT[lang]) return;
      currentLang = lang;
      try { localStorage.setItem('lb_lang', lang); } catch (e) {}
      applyLang(document);
      window.dispatchEvent(new CustomEvent('lb:lang', { detail: { lang: lang } }));
    }


    var THEMES = [
      { name: 'sky',      accent: '#2eb8e6', soft: '#e4f7fd' },
      { name: 'coral',    accent: '#e8503a', soft: '#fdeae7' },
      { name: 'forest',   accent: '#1d5b52', soft: '#e4f1ee' },
      { name: 'ink',      accent: '#20242c', soft: '#eceef1' },
      { name: 'teal',     accent: '#20ad9e', soft: '#e2f6f3' },
      { name: 'rose',     accent: '#ee6b98', soft: '#fce8f0' },
      { name: 'navy',     accent: '#2d3270', soft: '#eaebf8' },
      { name: 'lilac',    accent: '#b495d8', soft: '#f3ecfb' },
      { name: 'plum',     accent: '#c65896', soft: '#fae8f3' },
      { name: 'orange',   accent: '#ff7a2f', soft: '#fff0e6' },
      { name: 'crimson',  accent: '#d81e5b', soft: '#fce6ef' },
      { name: 'apricot',  accent: '#ff9a4d', soft: '#fff2e6' }
    ];
    function applyTheme(name) {
      var picked = THEMES.filter(function (x) { return x.name === name; })[0] || THEMES[0];
      var root = document.documentElement;
      root.style.setProperty('--lb-accent', picked.accent);
      root.style.setProperty('--lb-accent-soft', picked.soft);
      root.setAttribute('data-lb-theme', picked.name);
      $$('[data-lb-theme-dot]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lb-theme-dot') === picked.name);
      });
      try { localStorage.setItem('lb_theme', picked.name); } catch (e) {}
    }
    var savedTheme = 'sky';
    try { savedTheme = localStorage.getItem('lb_theme') || 'sky'; } catch (e) {}


    var drawerState = { bing: null, loading: false };
    function loadBing(force) {
      var hero = $('#lb-drawer-hero');
      if (!hero) return;
      if (drawerState.loading) return;
      drawerState.loading = true;
      var bust = force ? '&refresh=' + Date.now() : '&t=' + (Math.floor(Date.now() / 600000));
      var ctl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
      fetch(API_BASE + '/v1/bing-daily?r=' + Math.random().toString(36).slice(2) + bust, {
        cache: 'no-store', signal: ctl ? ctl.signal : undefined
      }).then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.code !== 0 || !j.data || !j.data.url) throw new Error('no bing');
          drawerState.bing = j.data;
          hero.style.backgroundImage = 'url("' + (j.data.thumb || j.data.url) + '")';
          var cap = $('#lb-drawer-caption');
          if (cap) cap.textContent = (j.data.copyright || '').split(' (')[0];
          hero.classList.add('ready');
        })
        .catch(function () {
          var id = Math.floor(Math.random() * AVATAR_POOL) + 1;
          var s = ('0000' + id).slice(-4);
          hero.style.backgroundImage = 'url("https://static.loverbook.org/avatars/' + s + '.webp")';
          hero.classList.add('ready');
        })
        .finally(function () { clearTimeout(timer); drawerState.loading = false; });
    }
    function currentUser() {
      try { return JSON.parse(localStorage.getItem('lb_user') || 'null'); } catch (e) { return null; }
    }
    function renderDrawerUser() {
      var av = $('#lb-drawer-avatar');
      var name = $('#lb-drawer-name');
      var tag = $('#lb-drawer-tag');
      var login = $('#lb-drawer-login');
      var u = currentUser();
      if (av) paintAvatar(av, u, 'L');
      if (name) name.textContent = u ? (u.nickname || u.username || t('游客')) : t('游客');
      if (tag) tag.textContent = u ? t('已登录') : t('游客');
      if (login) login.textContent = u ? t('个人中心') : t('登录');
      if (login) login.setAttribute('href', '/account');
    }
    function initDrawer() {
      var hero = $('#lb-drawer-hero');
      if (!hero) return;
      var html = '';
      THEMES.forEach(function (th) {
        html += '<button type="button" class="lb-drawer-dot" data-lb-theme-dot="' + th.name + '" '
          + 'style="background:' + th.accent + '" title="' + th.name + '" aria-label="theme ' + th.name + '"></button>';
      });
      var box = $('#lb-drawer-themes');
      if (box) box.innerHTML = html;
      var langs = '';
      LANGS.forEach(function (lg) {
        langs += '<button type="button" class="lb-drawer-lang" data-lb-lang="' + lg.id + '">' + lg.label + '</button>';
      });
      var lbox = $('#lb-drawer-langs');
      if (lbox) lbox.innerHTML = langs;
      applyTheme(savedTheme);
      applyLang(document);
      renderDrawerUser();
      loadBing(false);
      document.addEventListener('click', function (e) {
        var dot = e.target.closest('[data-lb-theme-dot]');
        if (dot) { applyTheme(dot.getAttribute('data-lb-theme-dot')); return; }
        var lg = e.target.closest('[data-lb-lang]');
        if (lg) { setLang(lg.getAttribute('data-lb-lang')); return; }
        var toggle = e.target.closest('[data-lb-drawer-open]');
        if (toggle) loadBing(false);
      });
      window.addEventListener('lb:assets-ready', renderDrawerUser);
      window.addEventListener('lb:sync', renderDrawerUser);
    }


    var lazyObserver = null;
    function loadLazyImage(img) {
      if (img.dataset.lbLoaded === '1') return;
      img.dataset.lbLoaded = '1';
      var src = img.getAttribute('data-src') || img.getAttribute('src');
      if (!src) return;
      if (img.getAttribute('data-src')) img.src = src;
      var srcset = img.getAttribute('data-srcset');
      if (srcset) img.srcset = srcset;
      var fallback = img.getAttribute('data-fallback');
      img.addEventListener('load', function () { img.classList.add('lb-img-ready'); }, { once: true });
      img.addEventListener('error', function () {
        if (fallback && img.src !== fallback) {
          img.src = fallback;
          img.removeAttribute('srcset');
        } else {
          img.classList.add('lb-img-failed');
        }
      }, { once: true });
      if (img.complete && img.naturalWidth > 0) img.classList.add('lb-img-ready');
    }
    function initLazy(root) {
      var scope = root || document;
      var imgs = scope.querySelectorAll('img[data-lb-lazy], img[loading="lazy"]');
      if (!('IntersectionObserver' in window)) {
        imgs.forEach(loadLazyImage);
        return;
      }
      if (!lazyObserver) {
        lazyObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            loadLazyImage(e.target);
            lazyObserver.unobserve(e.target);
          });
        }, { rootMargin: '220px 0px', threshold: 0.01 });
      }
      imgs.forEach(function (img) {
        if (img.dataset.lbLoaded === '1') return;
        lazyObserver.observe(img);
      });
    }


    window.LB_PAGES = window.LB_PAGES || {};
    function loadPageScript(name, done) {
      if (window.LB_PAGES[name]) { done(); return; }
      var base = state.winner && state.winner.self ? state.winner.base :
        (PROVIDERS.filter(function (p) { return p.self; })[0] || PROVIDERS[0]).base;
      var s = document.createElement('script');
      s.src = base + '/build/lb-page-' + name + '.js?v=' + BUNDLE_VER;
      s.async = false;
      s.onload = done;
      s.onerror = function () {
        if (base === 'https://static.loverbook.org') {
          s.src = 'https://static2.loverbook.org/build/lb-page-' + name + '.js?v=' + BUNDLE_VER;
        } else {
          done();
        }
      };
      document.body.appendChild(s);
    }
    function runPage(name) {
      if (name && window.LB_PAGES[name]) {
        try { window.LB_PAGES[name](); } catch (e) { console.error('[LB PAGE]', name, e); }
      }
      applyLang(document);
      initLazy(document);
      renderDrawerUser();
    }
    function swapView(html, url, push) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var incoming = doc.getElementById('lb-spa-view');
      var current = document.getElementById('lb-spa-view');
      var script = doc.getElementById('lb-page-script');
      if (!incoming || !current) return false;
      if (window.LoverBookPageCleanup) {
        try { window.LoverBookPageCleanup(); } catch (e) {}
        window.LoverBookPageCleanup = null;
      }
      current.innerHTML = incoming.innerHTML;
      document.title = doc.title || document.title;
      if (push) {
        history.pushState({ lbSpa: true }, '', url);
        window.scrollTo(0, 0);
      }
      var pageName = script && script.getAttribute('data-lb-page');
      if (pageName) loadPageScript(pageName, function () { runPage(pageName); });
      else runPage('');
      setIcons(state.winner && state.winner.self ? state.winner : PROVIDERS[0]);
      window.dispatchEvent(new CustomEvent('lb:spa-navigate', { detail: { url: url } }));
      return true;
    }
    function initSpa() {
      document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('a[href]');
        if (!a) return;
        if (a.target && a.target !== '_self') return;
        if (a.hasAttribute('download') || a.hasAttribute('uk-toggle') || a.hasAttribute('data-no-spa')) return;
        var raw = a.getAttribute('href');
        if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
        var to = new URL(raw, location.href);
        if (to.origin !== location.origin) return;
        if (/\.(webp|png|jpe?g|gif|zip|woff2|css|js|json|txt)$/i.test(to.pathname)) return;
        if (to.pathname === location.pathname && to.search === location.search) return;
        e.preventDefault();
        fetch(to.pathname + to.search, {
          headers: { 'X-LB-SPA': '1', 'Accept': 'text/html' },
          cache: 'no-store'
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        }).then(function (html) {
          if (!swapView(html, to.pathname + to.search, true)) location.assign(to.href);
        }).catch(function () { location.assign(to.href); });
      });
      window.addEventListener('popstate', function () {
        fetch(location.pathname + location.search, { cache: 'no-store' })
          .then(function (r) { return r.text(); })
          .then(function (html) { swapView(html, location.pathname + location.search, false); })
          .catch(function () { location.reload(); });
      });
    }


    var syncState = { running: false, timer: null, inFlight: false, version: LB_VERSION, digest: '', last: null };
    function applySync(d) {
      if (!d || d.code !== 0 || !d.data) return;
      var data = d.data;
      syncState.last = data;
      var unread = Number(data.unread_total || 0);
      $$('[data-lb-unread]').forEach(function (el) {
        el.textContent = unread > 99 ? '99+' : String(unread);
        el.style.display = unread > 0 ? 'flex' : 'none';
      });
      $$('[data-lb-online]').forEach(function (el) { el.textContent = String(data.online_count || 0); });
      $$('[data-lb-sync-time]').forEach(function (el) {
        el.textContent = (data.server_time || '').slice(11, 19) || '刚刚';
      });
      if (data.update_available && data.latest_version) autoUpgrade(data.latest_version);
      var changed = data.digest && data.digest !== syncState.digest;
      syncState.digest = data.digest || '';
      try { localStorage.setItem('lb_sync', JSON.stringify(data)); } catch (e) {}
      window.dispatchEvent(new CustomEvent('lb:sync', { detail: { data: data, changed: changed } }));
    }

    function autoUpgrade(latest) {
      try {
        var mark = null;
        try { mark = JSON.parse(sessionStorage.getItem('lb_auto_upgrade') || 'null'); } catch (e) {}
        if (mark && mark.v === latest) return;
        try { sessionStorage.setItem('lb_auto_upgrade', JSON.stringify({ v: latest, t: Date.now() })); } catch (e) {}
        try {
          localStorage.removeItem('lb_cdn_best');
          localStorage.removeItem('lb_sync');
          if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); });
        } catch (err) {}
        location.reload();
      } catch (e) {}
    }
    function pollOnce() {
      if (syncState.inFlight || document.hidden) return Promise.resolve();
      syncState.inFlight = true;
      var ctl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 2200);
      return fetch(API_BASE + '/v1/sync?version=' + encodeURIComponent(LB_VERSION) + '&t=' + Date.now(), {
        cache: 'no-store', signal: ctl ? ctl.signal : undefined
      }).then(function (r) { return r.json(); })
        .then(applySync)
        .catch(function () {})
        .finally(function () { clearTimeout(timer); syncState.inFlight = false; });
    }
    function scheduleNext() {
      if (!syncState.running) return;
      var delay = 2000 + Math.floor(Math.random() * 1001);
      syncState.timer = setTimeout(function () { pollOnce().finally(scheduleNext); }, delay);
    }
    function startSync() {
      if (syncState.running) return;
      syncState.running = true;
      var legacyTip = $('#lb-update-tip');
      if (legacyTip && legacyTip.parentNode) legacyTip.parentNode.removeChild(legacyTip);
      pollOnce().finally(scheduleNext);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) pollOnce(); });
    }


    function avatarUrl(u) {
      if (u && u.avatar_url) return u.avatar_url;
      var id = Number(u && u.avatar_id) || ((Number(u && u.id) || 1) % AVATAR_POOL) + 1;
      id = Math.max(1, Math.min(AVATAR_POOL, id));
      var s = String(id);
      while (s.length < 4) s = '0' + s;
      return 'https://static.loverbook.org/avatars/' + s + '.webp';
    }
    function paintAvatar(el, u, letter) {
      if (!el) return;
      var url = avatarUrl(u);
      var alt = url.replace('static.loverbook.org/avatars/', 'static2.loverbook.org/avatars/');
      var text = letter || ((u && (u.nickname || u.username || 'L')).slice(0, 1).toUpperCase());
      el.innerHTML = '<img class="lb-avatar-img" data-lb-lazy="1" loading="lazy" decoding="async" '
        + 'src="' + url + '" data-fallback="' + alt + '" alt="" '
        + 'style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;opacity:0;transition:opacity .25s ease" '
        + 'onload="this.style.opacity=1" '
        + 'onerror="this.parentNode.textContent=' + JSON.stringify(text) + ';this.parentNode.style.color=\'var(--lb-accent)\'">';
      loadLazyImage(el.firstChild);
    }
    function uploadImage(file, onDone, onError) {
      if (!file || file.size > 2 * 1024 * 1024) {
        if (onError) onError('图片不能超过 2MB');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var token = '';
        try { token = localStorage.getItem('lb_token') || ''; } catch (e) {}
        fetch(API_BASE + '/v1/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': token ? 'Bearer ' + token : '' },
          body: JSON.stringify({ data: String(reader.result), kind: 'image' })
        }).then(function (r) { return r.json(); })
          .then(function (json) {
            if (json && json.code === 0 && json.data) {
              if (onDone) onDone(json.data);
            } else if (onError) onError((json && json.message) || '上传失败');
          })
          .catch(function () { if (onError) onError('网络异常，上传失败'); });
      };
      reader.readAsDataURL(file);
    }

    var settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      state.loaded = true;
      document.documentElement.classList.add('lb-assets-ready');
      window.dispatchEvent(new Event('lb:assets-ready'));
    }
    function dismissLoader() {
      var loader = $('#lb-loader');
      if (loader) loader.classList.add('off');
      setTimeout(function () { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }, 450);
    }
    window.addEventListener('lb:assets-ready', dismissLoader);
    setTimeout(finish, 1800);
    setTimeout(dismissLoader, 1500);

    var started = false;
    var appCssEl = null;
    function placeAppCss() {
      var p = '/build/lb-app.css?v=' + BUNDLE_VER;
      if (!appCssEl) {
        appCssEl = document.createElement('link');
        appCssEl.rel = 'stylesheet';
        appCssEl.href = 'https://static.loverbook.org' + p;
        appCssEl.onerror = function () {
          if (appCssEl.href.indexOf('static2.loverbook.org') < 0) appCssEl.href = 'https://static2.loverbook.org' + p;
        };
      }
      // 始终插在 #lb-theme 之前、UIkit CSS 之后，保证自定义样式优先级
      insertBeforeTheme(appCssEl);
    }
    function startAssets(winner) {
      if (started) return;
      started = true;
      state.winner = winner;
      cacheSet(winner.id);
      placeAppCss();
      loadFonts(winner.self ? winner : null);
      var pageNode = $('#lb-page-script');
      var pageName = pageNode && pageNode.getAttribute('data-lb-page');
      if (pageName) loadPageScript(pageName, function () { runPage(pageName); });
      else runPage('');
      loadAsset(winner, winner.css, 'css', 0).then(function (used) {
        placeAppCss();
        return loadAsset(used, used.js[0], 'js', 0).then(function (usedJs) {
          finish();
          setIcons(usedJs.self ? usedJs : (PROVIDERS.filter(function (p) { return p.self; })[0]));
          return loadAsset(usedJs, usedJs.js[1], 'js', 0);
        });
      }).catch(function () {
        loadFonts(null);
        finish();
        setIcons(PROVIDERS[0]);
      });
    }
    function boot() {
      PROVIDERS.map(probe).forEach(function (pr) {
        pr.then(function (r) {
          if (!r.ok) return;
          state.rank.push(r.provider);
          if (!started) startAssets(r.provider);
          else if (r.provider.self && state.winner && !state.winner.self) setIcons(r.provider);
        });
      });
      setTimeout(function () { if (!started) startAssets(candidates()[0]); }, 1200);
    }

    window.LoverBookAssets = {
      version: LB_VERSION, providers: PROVIDERS, state: state, probe: probe,
      best: function () { return state.winner && state.winner.id; }, retry: boot
    };
    window.LoverBookLazy = { init: initLazy, load: loadLazyImage };
    window.LoverBookAvatar = { url: avatarUrl, paint: paintAvatar, upload: uploadImage, pool: AVATAR_POOL };
    window.LoverBookSync = syncState;
    window.LoverBookSPA = { swap: swapView, version: LB_VERSION };
    window.LoverBookI18n = { lang: function () { return currentLang; }, set: setLang, t: t, apply: applyLang, langs: LANGS };
    window.LoverBookTheme = { list: THEMES, apply: applyTheme };
    window.LoverBookDrawer = { bing: loadBing, user: renderDrawerUser, get: function () { return drawerState.bing; } };

    function appReady() {
      boot();
      initSpa();
      initLazy(document);
      startSync();
      initDrawer();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appReady); else appReady();
  })();
