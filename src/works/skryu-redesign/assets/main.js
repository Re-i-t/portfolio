// SKRYU 公式サイトの非公式リデザイン案：共通パーツの差し込みと、data.js からの一覧描画
(() => {
  const DATA = window.SKRYU;
  const root = document.body.dataset.root || './';
  const current = document.body.dataset.page || '';
  const NAV = [
    ['NEWS', 'news/'], ['MUSIC', 'music/'], ['LIVE', 'live/'], ['VIDEO', 'video/'],
    ['GOODS', 'goods/'], ['PROFILE', 'profile/'], ['CONTACT', 'contact/'],
  ];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const yen = (n) => `¥${n.toLocaleString('ja-JP')}`;
  const param = (key) => new URLSearchParams(location.search).get(key);

  const LOGO_MARK = '<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 7v18M7 16h18" stroke="currentColor" stroke-width="3.2"/></svg>';

  // ---------- 共通パーツ ----------
  const navLinks = () => NAV.map(([label, href]) =>
    `<a href="${root}${href}"${current === label.toLowerCase() ? ' aria-current="page"' : ''}>${label}</a>`).join('');

  // 全ページ共通の「非公式」表記（公式サイトと誤認されないよう常に表示）
  const unofficialBar = () => `
    <div class="unofficial" role="note">
      <span><b>UNOFFICIAL REDESIGN CONCEPT</b>　本ページはポートフォリオ用の非公式リデザイン案です。SKRYU本人・所属事務所とは関係ありません。</span>
      <a href="${esc(DATA.official)}" target="_blank" rel="noopener">公式サイトはこちら ↗</a>
    </div>`;

  const header = () => `
    ${unofficialBar()}
    <header class="header">
      <a class="logo" href="${root}">${LOGO_MARK}SKRYU</a>
      <nav class="gnav" aria-label="メインメニュー">${navLinks()}</nav>
      <button class="menu-btn" type="button" aria-label="メニュー" aria-expanded="false" data-menu><span></span><span></span></button>
    </header>
    <nav class="drawer" aria-label="メニュー">${navLinks()}</nav>`;

  const footer = () => `
    <footer class="footer">
      <div class="wrap">
        <div class="footer-top">
          <div>
            <p class="footer-logo display">SKRYU</p>
            <div class="sns"><a href="#">INSTAGRAM</a><a href="#">X</a><a href="#">YOUTUBE</a><a href="#">TIKTOK</a><a href="#">SPOTIFY</a></div>
          </div>
          <nav class="footer-nav">${navLinks()}</nav>
        </div>
        <div class="footer-bottom">
          <span>Unofficial redesign concept — Portfolio work</span>
          <span>※ 掲載情報は公式サイトの公開情報をもとにした要約です。写真・ロゴ・ジャケットは仮デザインです。最新・正確な情報は<a href="${esc(DATA.official)}" target="_blank" rel="noopener" style="text-decoration:underline">公式サイト</a>をご確認ください。</span>
        </div>
      </div>
    </footer>`;

  // ---------- パーツ描画 ----------
  const jacket = (r) => `
    <div class="jacket ${esc(r.v)}" style="--c1:${esc(r.c1)};--c2:${esc(r.c2)}">
      <span class="jacket-logo">SKRYU</span><span class="jacket-title">${esc(r.title)}</span>
    </div>`;

  const newsItem = (n) => `
    <li class="news-item"><a href="${root}news/detail.html?id=${esc(n.id)}">
      <time>${esc(n.date)}</time><span class="cat">${esc(n.cat)}</span><span class="title">${esc(n.title)}</span>
    </a></li>`;

  const GOODS_SVG = {
    tee: '<path d="M30 20l20-10h20l20 10 18 22-16 12-10-8v62H38V46l-10 8-16-12z"/>',
    hoodie: '<path d="M30 24l16-12h28l16 12 18 26-14 10-8-8v66H34V52l-8 8-14-10z"/><path d="M46 12c0 16 28 16 28 0"/>',
    cap: '<path d="M20 78c0-30 18-46 40-46s40 16 40 46z"/><path d="M20 78h90c0 8-20 10-40 10"/>',
    towel: '<rect x="26" y="20" width="68" height="100" rx="4"/><path d="M26 36h68M26 104h68"/>',
    vinyl: '<rect x="14" y="24" width="72" height="72"/><circle cx="74" cy="60" r="34"/><circle cx="74" cy="60" r="8"/>',
    sticker: '<circle cx="48" cy="52" r="28"/><rect x="58" y="62" width="40" height="40" rx="6" transform="rotate(12 78 82)"/>',
  };
  const goodsSvg = (kind) =>
    `<svg viewBox="0 0 120 140" fill="none" stroke="#ecebe6" stroke-width="2" aria-hidden="true">${GOODS_SVG[kind] || GOODS_SVG.tee}</svg>`;

  const RENDER = {
    header: () => header(),
    footer: () => footer(),

    news(el) {
      const limit = Number(el.dataset.limit) || DATA.news.length;
      const cat = el.dataset.cat;
      const list = DATA.news.filter((n) => !cat || cat === 'ALL' || n.cat === cat).slice(0, limit);
      return `<ul class="news-list">${list.map(newsItem).join('')}</ul>`;
    },

    'news-detail'() {
      const n = DATA.news.find((x) => x.id === param('id')) || DATA.news[0];
      document.title = `${n.title} | NEWS | SKRYU (Unofficial Redesign)`;
      return `
        <article class="article">
          <div class="article-meta"><time>${esc(n.date)}</time><span class="cat">${esc(n.cat)}</span></div>
          <h1>${esc(n.title)}</h1>
          <div class="body">${n.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
          <p style="margin-top:32px"><a class="btn is-small is-red" href="${esc(n.url || DATA.officialNews)}" target="_blank" rel="noopener">公式サイトで詳細を見る ↗</a></p>
          <a class="btn back" href="${root}news/">← NEWS一覧へ</a>
        </article>`;
    },

    feature() {
      const r = DATA.releases[0];
      return `
        <div class="feature">
          <a href="${root}music/detail.html?id=${esc(r.id)}">${jacket(r)}</a>
          <div>
            <p class="label">NEW RELEASE — ${esc(r.date)}</p>
            <h3 class="display">${esc(r.title)}</h3>
            <p>${esc(r.lead)}</p>
            <a class="btn is-red" href="${root}music/detail.html?id=${esc(r.id)}">LISTEN / BUY</a>
          </div>
        </div>`;
    },

    releases(el) {
      const limit = Number(el.dataset.limit) || DATA.releases.length;
      return `<div class="disco">${DATA.releases.slice(0, limit).map((r) => `
        <a class="disco-item" href="${root}music/detail.html?id=${esc(r.id)}">
          ${jacket(r)}
          <div class="info"><p class="type">${esc(r.type)}</p><h3>${esc(r.title)}</h3><time>${esc(r.date)}</time></div>
        </a>`).join('')}</div>`;
    },

    'release-detail'() {
      const r = DATA.releases.find((x) => x.id === param('id')) || DATA.releases[0];
      document.title = `${r.title} | MUSIC | SKRYU (Unofficial Redesign)`;
      const tracks = r.tracks.length
        ? `<ol class="tracklist">${r.tracks.map(([name, feat]) => `<li><span>${esc(name)}</span>${feat ? `<span class="feat">${esc(feat)}</span>` : ''}</li>`).join('')}</ol>`
        : '<p class="tracklist" style="padding:20px 0;color:var(--gray);font-size:13px">収録曲リスト（配信サービスのAPI連携、または手入力で表示する想定）</p>';
      return `
        <div class="release">
          ${jacket(r)}
          <div>
            <p class="type">${esc(r.type)}</p>
            <h1 class="display">${esc(r.title)}</h1>
            <p class="meta">RELEASE ${esc(r.date)}</p>
            ${r.lead ? `<p class="lead">${esc(r.lead)}</p>` : ''}
            ${tracks}
            <div class="stream">
              <a class="btn is-small" href="#">Spotify</a><a class="btn is-small" href="#">Apple Music</a>
              <a class="btn is-small" href="#">YouTube Music</a><a class="btn is-small" href="#">LINE MUSIC</a>
              <a class="btn is-small is-red" href="${esc(r.url || DATA.official)}" target="_blank" rel="noopener">公式サイトで見る ↗</a>
            </div>
            <p style="margin-top:12px;font-size:11px;color:var(--gray)">※ 配信サービスのボタンはデザイン上の仮リンクです。</p>
            <a class="btn back" style="margin-top:40px" href="${root}music/">← MUSIC一覧へ</a>
          </div>
        </div>`;
    },

    lives(el) {
      const key = el.dataset.key !== undefined ? `
        <div class="tour-key"><small>${esc(DATA.tour.name)}</small>
          <p class="display">${esc(DATA.tour.title)}</p><p>${esc(DATA.tour.note)}</p></div>` : '';
      const items = DATA.lives.map((l) => {
        const [y, m, d] = l.date.split('.');
        const detail = [l.venue, l.time].filter(Boolean).map(esc).join('<br>');
        return `
          <li class="live-item">
            <p class="live-date">${m}.${d}<small>${y} ${esc(l.day)}</small></p>
            <p class="live-place">${esc(l.city)}<span>${detail}</span></p>
            <a class="btn is-small" href="${esc(l.url || DATA.tour.url)}" target="_blank" rel="noopener">DETAIL ↗</a>
          </li>`;
      }).join('');
      return `${key}<ul class="live-list">${items}</ul>`;
    },

    videos(el) {
      const limit = Number(el.dataset.limit) || DATA.videos.length;
      return `<div class="videos">${DATA.videos.slice(0, limit).map((v) => `
        <a class="video" href="#">
          <div class="thumb" style="--c1:${esc(v.c1)}"><span>SKRYU</span></div>
          <h3>${esc(v.title)}</h3><p>${esc(v.note)}</p>
        </a>`).join('')}</div>`;
    },

    goods(el) {
      const limit = Number(el.dataset.limit) || DATA.goods.length;
      return `<div class="goods">${DATA.goods.slice(0, limit).map((g) => {
        const badge = g.badge ? `<span class="badge${g.badge === 'SOLD OUT' ? ' is-soldout' : ''}">${esc(g.badge)}</span>` : '';
        return `
          <a class="product" href="${esc(DATA.news[0].url)}" target="_blank" rel="noopener">
            <div class="pic">${goodsSvg(g.kind)}${badge}</div>
            <h3>${esc(g.name)}</h3><p class="price">${yen(g.price)}<small style="font-size:11px"> (税込)</small></p>
          </a>`;
      }).join('')}</div>`;
    },
  };

  function renderAll() {
    document.querySelectorAll('[data-render]').forEach((el) => {
      const fn = RENDER[el.dataset.render];
      if (!fn) {
        console.warn(`未定義の描画: ${el.dataset.render}`);
        return;
      }
      el.innerHTML = fn(el);
    });
  }

  // ---------- 動き ----------
  function setupMenu() {
    const btn = document.querySelector('[data-menu]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = document.body.classList.toggle('is-menu-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  function setupNewsFilter() {
    const bar = document.querySelector('[data-news-filter]');
    const target = document.querySelector('[data-render="news"]');
    if (!bar || !target) return;
    const cats = ['ALL', ...new Set(DATA.news.map((n) => n.cat))];
    bar.innerHTML = cats.map((c, i) => `<button class="filter${i ? '' : ' is-active'}" type="button" data-cat="${c}">${c}</button>`).join('');
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      bar.querySelectorAll('.filter').forEach((b) => b.classList.toggle('is-active', b === btn));
      target.dataset.cat = btn.dataset.cat;
      target.innerHTML = RENDER.news(target);
    });
  }

  // トップ背景の螺旋（アルキメデス螺旋を線で描く）
  function setupSpiral() {
    const el = document.querySelector('[data-spiral]');
    if (!el) return;
    const TURNS = 14;
    const points = [];
    for (let t = 0; t <= TURNS * Math.PI * 2; t += 0.12) {
      const r = 3.4 * t;
      points.push(`${(500 + r * Math.cos(t)).toFixed(1)},${(500 + r * Math.sin(t)).toFixed(1)}`);
    }
    el.innerHTML = `<polyline points="${points.join(' ')}" fill="none" stroke="#ecebe6" stroke-opacity=".18" stroke-width="1"/>`;
  }

  // お問い合わせ：モックなので送信はせず、入力チェックと完了表示だけ行う
  function setupContactForm() {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const agreeMsg = form.querySelector('[data-agree-error]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      form.querySelectorAll('.field').forEach((field) => {
        const input = field.querySelector('input, select, textarea');
        const value = input.value.trim();
        const invalid = (input.required && !value) || (input.type === 'email' && value !== '' && !EMAIL.test(value));
        field.classList.toggle('is-invalid', invalid);
        if (invalid && !firstInvalid) firstInvalid = input;
      });
      const agree = form.querySelector('[name="agree"]');
      agreeMsg.hidden = agree.checked;
      if (!agree.checked && !firstInvalid) firstInvalid = agree;
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      form.outerHTML = `
        <div class="form-done">
          <h2 class="display">THANK YOU</h2>
          <p>（デザイン確認用の完了画面です）</p>
          <p style="margin-top:12px;font-size:12px;color:var(--gray)">※ 非公式のリデザイン案のため、入力内容はどこにも送信されていません。<br>実際のお問い合わせは<a href="${esc(DATA.officialContact)}" target="_blank" rel="noopener" style="text-decoration:underline">公式サイトのお問い合わせフォーム</a>からお願いします。</p>
        </div>`;
    });
  }

  function setupReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  if (!DATA) {
    console.error('data.js が読み込まれていません');
    return;
  }
  renderAll();
  setupMenu();
  setupNewsFilter();
  setupSpiral();
  setupContactForm();
  setupReveal();
})();
