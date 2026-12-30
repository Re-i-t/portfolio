// トップページ：間取り図 → 部屋 → 家具 → 詳細パネル
// 文章は index.html の <script id="home-content"> にある（このファイルは暗号化されないため、個人情報を書かない）
(() => {
  const rooms = window.__ROOMS__ ?? {};
  const works = Array.isArray(window.__WORKS__) ? window.__WORKS__ : [];
  const content = JSON.parse(document.querySelector('#home-content').textContent);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PREVIEW_WIDTH = 1440;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const plan = $('[data-plan]');
  const planView = $('[data-plan-view]');
  const roomView = $('[data-room-view]');
  const navRoom = $('[data-nav-room]');
  const box = $('[data-scene]');
  const scroller = $('[data-scroller]');
  const tip = $('[data-tip]');
  const sheet = $('[data-sheet]');

  /* ---------- 間取り図 ---------- */
  function toPlanPoint(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
  }

  // 波紋：部屋に乗っている間だけ「タン・タン・タン（休み）」を繰り返す。
  // SVG の中で動かすと図全体が毎コマ描き直されて重いので、上に重ねた HTML の層で動かす
  const water = $('[data-water]');
  const RING_SIZE = 150; // 波紋の大きさ（px）。すべて同じ
  const RING_LIFE = 900; // 1つの波紋が広がって消えるまで（ミリ秒）
  const BEATS = [0, 240, 480]; // 3連続のタイミング
  const CYCLE = 2100; // 次の3連続までの間隔
  let zooming = false; // 部屋へ寄っている間は出さない
  let beatTimers = [];
  const pointer = { x: 0, y: 0 };

  function stopRipples() {
    beatTimers.forEach(clearTimeout);
    beatTimers = [];
    water.replaceChildren();
  }

  function ring(host, origin) {
    const el = document.createElement('i');
    el.className = 'ring';
    el.style.cssText = `left:${pointer.x - origin.left - RING_SIZE / 2}px;top:${pointer.y - origin.top - RING_SIZE / 2}px;width:${RING_SIZE}px;height:${RING_SIZE}px`;
    host.append(el);
    el.animate(
      [{ transform: 'scale(.08)', opacity: 1 }, { opacity: 0.9, offset: 0.5 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: RING_LIFE, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' },
    );
    setTimeout(() => el.remove(), RING_LIFE);
  }

  function startRipples(room) {
    stopRipples();
    if (calm.matches || zooming) return;
    const origin = $('.hit', room).getBoundingClientRect();
    const host = document.createElement('div');
    host.className = 'pool';
    host.style.cssText = `left:${origin.left}px;top:${origin.top}px;width:${origin.width}px;height:${origin.height}px`;
    water.append(host);
    const phrase = () => {
      ring(host, origin);
      beatTimers = [
        ...BEATS.slice(1).map((ms) => setTimeout(() => ring(host, origin), ms)),
        setTimeout(phrase, CYCLE),
      ];
    };
    phrase();
  }

  $$('.room', plan).forEach((room) => {
    const hit = $('.hit', room).getBBox();
    const setOrigin = (x, y) => {
      room.style.setProperty('--x', `${x}px`);
      room.style.setProperty('--y', `${y}px`);
    };
    setOrigin(hit.x + hit.width / 2, hit.y + hit.height / 2);
  });

  // ロック画面から切り替わった直後は、マウスが止まっていても pointerenter が毎コマ届き、
  // pointerleave は届かないことがある。回数に頼らず「いまどの部屋の上か」が変わったときだけ動かす
  let activeRoom = null;
  function trackRoom(event) {
    if (event.pointerType === 'touch') return;
    [pointer.x, pointer.y] = [event.clientX, event.clientY];
    const room = event.target.closest?.('.plan .room') ?? null;
    if (room === activeRoom) return;
    activeRoom = room;
    if (!room) { stopRipples(); return; }
    const p = toPlanPoint(event);
    room.style.setProperty('--x', `${p.x}px`);
    room.style.setProperty('--y', `${p.y}px`);
    startRipples(room);
  }
  function leaveRooms() {
    activeRoom = null;
    stopRipples();
  }
  document.addEventListener('pointerover', trackRoom);
  document.addEventListener('pointermove', trackRoom);
  document.documentElement.addEventListener('pointerleave', leaveRooms);
  addEventListener('scroll', leaveRooms, { passive: true });
  addEventListener('resize', leaveRooms);

  // 部屋の案内：置いてある物の名前は rooms.js、中身の名前は home-content から取る
  const guide = $('[data-guide]');
  let pendingItem = ''; // 案内から選んだ物。部屋に入ったあとで開く
  const thingName = (id, key) => {
    const art = new DOMParser().parseFromString(rooms[id].art, 'text/html');
    return $(`[data-item="${key}"]`, art)?.getAttribute('aria-label') ?? '';
  };
  guide.innerHTML = Object.entries(content.rooms).map(([id, info]) => {
    const row = (key, thing, title) => `<li><button type="button" data-guide-item="${esc(key)}"><span>${esc(thing)}</span><b>${esc(title)}</b></button></li>`;
    const rows = Object.entries(info.items).filter(([, it]) => !it.go).map(([key, it]) => row(key, thingName(id, key), it.title));
    if (info.frames && works.length) rows.unshift(row('', '額縁', info.frames));
    return `<section data-room="${esc(id)}"><h2><a href="#/${esc(id)}">${esc(info.title)}<small>${esc(info.place)}</small></a></h2><ul>${rows.join('') || `<li><p>${esc(info.empty ?? '準備中です')}</p></li>`}</ul></section>`;
  }).join('');
  guide.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-guide-item]');
    if (!btn) return;
    pendingItem = btn.dataset.guideItem;
    location.hash = `#/${btn.closest('[data-room]').dataset.room}`;
  });
  // 案内と間取り図は、片方に触れるともう片方の同じ部屋にも印がつく
  // ログイン直後は「離れた」合図が届かないことがあるので、いま触れている場所が変わったかどうかで決める
  let marked = '';
  function markPair(event) {
    const el = event.target.closest?.('.guide [data-room], .plan .room');
    const id = el?.dataset.room ?? '';
    const fromGuide = Boolean(el && guide.contains(el));
    const key = `${id}/${fromGuide}`;
    if (key === marked) return;
    marked = key;
    $$('.room', plan).forEach((r) => r.classList.toggle('is-open', fromGuide && r.dataset.room === id));
    $$('section', guide).forEach((s) => s.classList.toggle('is-on', !fromGuide && s.dataset.room === id));
  }
  ['pointerover', 'pointermove', 'focusin'].forEach((type) => document.addEventListener(type, markPair));

  // クリックした部屋へカメラが寄っていく
  async function zoomInto(id) {
    const hit = $(`.room[data-room="${id}"] .hit`, plan);
    if (!hit || calm.matches) return;
    zooming = true;
    const b = hit.getBBox();
    const vb = plan.viewBox.baseVal;
    const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
    plan.style.transformOrigin = `${(cx / vb.width) * 100}% ${(cy / vb.height) * 100}%`;
    const rect = plan.getBoundingClientRect();
    const dx = innerWidth / 2 - (rect.left + (cx / vb.width) * rect.width);
    const dy = innerHeight / 2 - (rect.top + (cy / vb.height) * rect.height);
    const scale = Math.max(vb.width / b.width, vb.height / b.height) * 1.1;
    const zoom = plan.animate([
      { transform: 'none', opacity: 1 },
      { opacity: 1, offset: 0.65 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
    ], { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)' });
    // 裏のタブなどで演出が止まっても、部屋には必ず入れるようにする
    await Promise.race([zoom.finished, new Promise((r) => { setTimeout(r, 900); })]);
    zooming = false;
  }

  /* ---------- 部屋 ---------- */
  function framesHtml(room) {
    if (!room.frames) return '';
    const [w, h] = room.frameSize;
    return works.slice(0, room.frames.length).map((work, i) => {
      const [x, y] = room.frames[i];
      const pos = `left:${x / 12}%;top:${y / 7}%;width:${w / 12}%;height:${h / 7}%`;
      const media = work.thumbnail
        ? `<img src="${esc(work.thumbnail)}" alt="">`
        : `<iframe src="works/${encodeURIComponent(work.slug)}/" scrolling="no" tabindex="-1" aria-hidden="true" title=""></iframe>`;
      return `<a class="frame" style="${pos}" href="viewer.html?w=${encodeURIComponent(work.slug)}" data-label="${esc(work.title)}" aria-label="作品：${esc(work.title)}">${media}</a>`;
    }).join('');
  }

  const frameScale = new ResizeObserver((entries) => entries.forEach(({ target, contentRect }) => {
    const iframe = $('iframe', target);
    if (iframe) iframe.style.transform = `scale(${contentRect.width / PREVIEW_WIDTH})`;
  }));

  function renderRoom(id) {
    const room = rooms[id];
    const info = content.rooms[id];
    roomView.dataset.room = id;
    sheet.dataset.room = id;
    frameScale.disconnect();
    box.innerHTML = `<svg class="scene" viewBox="0 0 1200 700" role="group" aria-label="${esc(info.title)}の部屋">${room.art}</svg>${framesHtml(room)}`;
    $$('.frame', box).forEach((f) => frameScale.observe(f));
    $('[data-room-title]').innerHTML = `${esc(info.title)}<small>${esc(info.place)}</small>`;
    $('[data-things]').innerHTML = Object.entries(info.items)
      .map(([key, it]) => `<button type="button" data-open-item="${esc(key)}">${esc(it.title)}</button>`).join('');
    $$('.mini a').forEach((a) => {
      if (a.dataset.room === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  let current = '';
  let turn = 0;
  async function route({ zoom = true } = {}) {
    const id = location.hash.replace(/^#\//, '');
    const next = rooms[id] && content.rooms[id] ? id : '';
    if (sheet.open) sheet.close();
    hideTip();
    leaveRooms();
    const wanted = pendingItem;
    pendingItem = '';
    if (next === current) return;
    const from = current;
    current = next;
    turn += 1;
    const mine = turn;
    if (zoom && next && !from) await zoomInto(next);
    if (mine !== turn) return; // 移動中に別の部屋が選ばれた
    if (next) renderRoom(next);
    else box.innerHTML = '';
    planView.hidden = Boolean(next);
    roomView.hidden = !next;
    navRoom.hidden = !next;
    document.title = next ? `${content.rooms[next].title} | Portfolio` : 'Portfolio';
    scrollTo(0, 0);
    $$('.is-open, .is-on', planView).forEach((el) => el.classList.remove('is-open', 'is-on'));
    if (next && wanted) openItem(wanted);
    if (next) scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
    if (!calm.matches) {
      (next ? box : plan).animate(
        [{ transform: next ? 'scale(.9)' : 'scale(1.12)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
  }

  /* ---------- 吹き出し ---------- */
  let tipTimer = 0;
  function showTip(text, x, y) {
    tip.textContent = text;
    const half = tip.offsetWidth / 2 + 8;
    const left = Math.min(innerWidth - half, Math.max(half, x));
    tip.style.transform = `translate(${left}px, ${Math.max(44, y)}px) translate(-50%, calc(-100% - 14px))`;
    tip.classList.add('is-on');
  }
  function hideTip() { tip.classList.remove('is-on'); }

  const labelOf = (el) => (el.dataset.item ? content.rooms[current]?.items[el.dataset.item]?.title : el.dataset.label);

  box.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const el = event.target.closest('[data-item], [data-label]');
    if (el) { clearTimeout(tipTimer); showTip(labelOf(el), event.clientX, event.clientY); }
    else if (!event.target.closest('[data-say]')) hideTip();
  });
  box.addEventListener('pointerleave', hideTip);

  function speak(el) {
    const r = el.getBoundingClientRect();
    clearTimeout(tipTimer);
    showTip(el.dataset.say, r.left + r.width / 2, r.top);
    el.classList.add('is-hot');
    tipTimer = setTimeout(() => { hideTip(); el.classList.remove('is-hot'); }, 1300);
  }

  /* ---------- 詳細パネル ---------- */
  const workHtml = (w) => `<a class="work" href="viewer.html?w=${encodeURIComponent(w.slug)}">
    <strong>${esc(w.title)}</strong><small>${esc([w.client, w.date].filter(Boolean).join('・'))}</small>
    <p>${esc(w.description)}</p><em>作品を見る →</em></a>`;

  // 作品の meta.json にある role を集計して「できること」にする
  function roleRows() {
    const count = new Map();
    works.flatMap((w) => w.role.split('/')).map((r) => r.trim()).filter(Boolean)
      .forEach((r) => count.set(r, (count.get(r) ?? 0) + 1));
    return [...count].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ label: `${n}作品`, title: name }));
  }

  const rowHtml = (r) => `<li><small>${esc(r.label ?? '')}</small><b>${esc(r.title)}</b>${r.note ? `<span>${esc(r.note)}</span>` : ''}</li>`;
  const safeUrl = (url) => (/^(https?:|mailto:)/i.test(url) ? url : '#');

  const worksOf = (it) => (it.works ? works.filter((w) => it.works === 'all' || w.tags.some((t) => it.works.includes(t))) : []);

  function bodyHtml(it) {
    const list = worksOf(it);
    const rows = it.rows === 'roles' ? roleRows() : (it.rows ?? []);
    const parts = [
      it.draft ? '<span class="draft">仮の内容です</span>' : '',
      it.text ? `<p>${esc(it.text)}</p>` : '',
      it.tool ? `<a class="tool" href="${esc(it.tool.url)}">${esc(it.tool.title)} →</a>` : '',
      ...(it.videos ?? []).map((v) => `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}" title="動画" allowfullscreen></iframe>`),
      rows.length ? `<ul class="rows">${rows.map(rowHtml).join('')}</ul>` : '',
      ...(it.links ?? []).map((l) => `<a class="work" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><strong>${esc(l.title)}</strong><em>開く →</em></a>`),
      ...list.map(workHtml),
    ].filter(Boolean);
    return parts.length ? parts.join('') : '<p>ここはまだ準備中です。</p>';
  }

  /* ---------- 説明の左に出すプレビュー ---------- */
  // 画面がまだない項目の見本。640×400 の線画で、a / b は部屋の色
  const box4 = (x, y, w, h, c = '', r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
  const line = (x, y, w) => `<path d="M${x} ${y}h${w}"/>`;
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const MOCKS = {
    video: () => `${box4(40, 32, 560, 250, 'a')}<circle cx="320" cy="157" r="38" class="w"/><path class="k" d="M308 137l34 20l-34 20z"/>${line(64, 260, 512)}<circle cx="190" cy="260" r="7" class="w"/>${each(4, (i) => box4(40 + i * 144, 304, 128, 66, i ? 'w' : 'b'))}`,
    bars: () => each(5, (i) => `${line(40, 66 + i * 68, 110)}${box4(180, 50 + i * 68, 420, 32, 'w', 16)}${box4(180, 50 + i * 68, [380, 330, 250, 200, 120][i], 32, i % 2 ? 'b' : 'a', 16)}`),
    steps: () => `<path class="d" d="M120 130H520"/>${each(3, (i) => `<circle cx="${120 + i * 200}" cy="130" r="52" class="${'abw'[i]}"/><text x="${120 + i * 200}" y="143">${i + 1}</text>${line(70 + i * 200, 230, 100)}${line(60 + i * 200, 258, 120)}${line(60 + i * 200, 282, 84)}`)}`,
    tools: () => each(8, (i) => { const x = 60 + (i % 4) * 140; const y = 56 + Math.floor(i / 4) * 160; return `${box4(x, y, 100, 100, 'awbw wbwa'.replace(' ', '')[i], 22)}<path d="${['M28 72l34-46l12 9l-34 46z', 'M28 50h44M50 28v44', 'M30 30h40v40h-40z', 'M28 66q22-52 44 0', 'M50 26l24 44h-48z', 'M30 36h40M30 50h40M30 64h24', 'M50 28a22 22 0 1 0 .1 0', 'M30 70V46M50 70V30M70 70V54'][i]}" transform="translate(${x} ${y})"/>${line(x + 18, y + 122, 64)}`; }),
    profile: () => `<circle cx="180" cy="190" r="112" class="a"/><circle cx="180" cy="164" r="38" class="w"/><path class="w" d="M108 268q8-54 72-54t72 54q-72 60-144 0z"/><path class="t" d="M350 96h170"/>${each(5, (i) => line(350, 142 + i * 34, [240, 220, 246, 190, 130][i]))}`,
    timeline: () => `<path d="M170 40V360"/>${each(4, (i) => `<circle cx="170" cy="${72 + i * 84}" r="12" class="${i % 2 ? 'b' : 'a'}"/>${line(70, 72 + i * 84, 66)}<path class="t" d="M210 ${64 + i * 84}h${[210, 170, 230, 150][i]}"/>${line(210, 88 + i * 84, [340, 300, 320, 260][i])}`)}`,
    likes: () => `${each(3, (i) => `<g transform="rotate(${[-4, 2, -2][i]} ${130 + i * 190} 200)">${box4(50 + i * 190, 70, 160, 250, 'w')}${box4(64 + i * 190, 84, 132, 140, i === 1 ? 'b' : 'a', 2)}${line(76 + i * 190, 258, 90)}${line(76 + i * 190, 284, 60)}</g>`)}<path class="w" d="M130 178c-46-34-20-62 0-38c20-24 46 4 0 38z"/><path class="w" d="M296 134h44v24q0 20-22 20t-22-20zM340 140q18 0 0 22"/><path d="M496 174V124l34-8v48"/><circle cx="488" cy="174" r="9" class="w"/><circle cx="522" cy="164" r="9" class="w"/>`,
    game: () => `${box4(70, 34, 500, 290, 'k', 14)}${box4(88, 52, 464, 254, 'a', 2)}<path class="b" d="M88 262h120v-34h90v34h110v-60h144v104H88z"/><path class="w" d="M150 214h30v48h-30zM144 200h42v18h-42z"/>${each(4, (i) => `<circle cx="${250 + i * 44}" cy="${[180, 156, 156, 180][i]}" r="10" class="w"/>`)}<path class="w" d="M500 202V110l34 14l-34 16"/>${each(3, (i) => box4(108 + i * 24, 70, 16, 14, 'w', 2))}${line(230, 356, 180)}`,
    toys: () => `${each(6, (i) => box4(40 + (i % 3) * 192, 36 + Math.floor(i / 3) * 172, 176, 156, 'awb bwa'.replace(' ', '')[i]))}<circle cx="128" cy="114" r="34" class="w"/><path d="M262 130q28-60 58 0t58 0"/><path class="w" d="M512 76l40 70h-80z"/><path class="w" d="M96 254h34v34h34v34h-68z"/><circle cx="320" cy="286" r="42"/><circle cx="320" cy="286" r="24"/><circle cx="320" cy="286" r="6" class="b"/><path class="w" d="M512 240l13 30l32 2l-25 21l8 32l-28-18l-28 18l8-32l-25-21l32-2z"/>`,
    photos: () => [[40, 32, 330, 210, 'a'], [386, 32, 214, 100, 'b'], [386, 148, 214, 220, 'w'], [40, 258, 157, 110, 'w'], [213, 258, 157, 110, 'b']].map(([x, y, w, h, c]) => `${box4(x, y, w, h, c, 2)}<path d="M${x} ${y + h * .82}l${w * .3} ${-h * .36}l${w * .2} ${h * .2}l${w * .2} ${-h * .3}l${w * .3} ${h * .42}"/><circle cx="${x + w * .78}" cy="${y + h * .26}" r="${h * .1}" class="w"/>`).join(''),
  };

  let shots = [];
  function shotsOf(it) {
    if (it.shots) return it.shots.map((s) => ({ label: s.label, url: it.tool?.url, html: `<img src="${esc(s.src)}" alt="${esc(s.label)}の画面" width="1280" height="800">` }));
    const list = worksOf(it);
    if (list.length) {
      return list.map((w) => ({
        label: w.title, url: `viewer.html?w=${encodeURIComponent(w.slug)}`,
        html: w.thumbnail ? `<img src="${esc(w.thumbnail)}" alt="">` : `<iframe src="works/${encodeURIComponent(w.slug)}/" scrolling="no" tabindex="-1" aria-hidden="true" title=""></iframe>`,
      }));
    }
    return MOCKS[it.mock] ? [{ mock: true, html: `<svg class="mock" viewBox="0 0 640 400" aria-hidden="true">${MOCKS[it.mock]()}</svg>` }] : [];
  }

  function showShot(n) {
    const s = shots[n];
    const view = `<span class="chrome" aria-hidden="true"><i></i><i></i><i></i></span><span class="screen">${s.html}</span>`;
    $('[data-look]').innerHTML = `<h3>プレビュー</h3>
      ${s.url ? `<a class="shot" href="${esc(s.url)}" aria-label="${esc(s.label)}を開く">${view}</a>` : `<div class="shot">${view}</div>`}
      ${shots.length > 1 ? `<div class="picks" role="group" aria-label="画面の切り替え">${shots.map((x, i) => `<button type="button" data-shot="${i}" aria-pressed="${i === n}">${esc(x.label)}</button>`).join('')}</div>` : ''}
      ${s.mock ? '<p>完成したときの見え方のイメージです</p>' : ''}`;
    shotScale.disconnect();
    shotScale.observe($('[data-look] .screen'));
  }
  const shotScale = new ResizeObserver(([{ target, contentRect }]) => {
    const iframe = $('iframe', target);
    if (iframe) iframe.style.transform = `scale(${contentRect.width / PREVIEW_WIDTH})`;
  });
  $('[data-look]').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-shot]');
    if (!btn) return;
    showShot(Number(btn.dataset.shot));
    $(`[data-shot="${btn.dataset.shot}"]`).focus();
  });

  function openItem(key) {
    const it = content.rooms[current]?.items[key];
    if (!it) return;
    hideTip();
    if (it.go) { location.hash = it.go; return; }
    $('[data-sheet-title]').textContent = it.title;
    $('[data-sheet-sub]').textContent = it.sub ?? '';
    $('[data-sheet-body]').innerHTML = bodyHtml(it);
    shots = it.videos?.length ? [] : shotsOf(it);
    sheet.classList.toggle('has-look', shots.length > 0);
    $('[data-look]').innerHTML = '';
    if (shots.length) showShot(0);
    sheet.showModal();
    sheet.scrollTop = 0;
  }

  box.addEventListener('click', (event) => {
    const el = event.target.closest('[data-item], [data-say]');
    if (!el) return;
    if (el.dataset.item) openItem(el.dataset.item);
    else speak(el);
  });
  box.addEventListener('keydown', (event) => {
    const el = event.target.closest('[data-item]');
    if (!el || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    openItem(el.dataset.item);
  });

  // 下のボタンに触れると、対応する家具も反応する
  const things = $('[data-things]');
  const heat = (event, on) => {
    const btn = event.target.closest('[data-open-item]');
    if (btn) $(`[data-item="${btn.dataset.openItem}"]`, box)?.classList.toggle('is-hot', on);
  };
  things.addEventListener('pointerover', (e) => heat(e, true));
  things.addEventListener('pointerout', (e) => heat(e, false));
  things.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-open-item]');
    if (btn) openItem(btn.dataset.openItem);
  });

  $('[data-close]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (event) => { if (event.target === sheet) sheet.close(); });
  sheet.addEventListener('close', () => { if (sheet.open) return; $('[data-sheet-body]').innerHTML = ''; $('[data-look]').innerHTML = ''; }); // 動画を止める
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && current && !sheet.open && !event.defaultPrevented) location.hash = '#/';
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
  addEventListener('hashchange', () => route());
  route({ zoom: false }); // URL を直接開いたときは演出なしで部屋を出す
})();
