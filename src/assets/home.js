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

  $('[data-count]').textContent = `${works.length}点`;

  /* ---------- 間取り図 ---------- */
  function toPlanPoint(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
  }

  // 波紋と水しぶき。SVG の中で動かすと図全体が毎コマ描き直されて重いので、
  // 上に重ねた HTML の層で transform と opacity だけを動かす
  const water = $('[data-water]');
  const MAX_POOLS = 3;
  let zooming = false; // 部屋へ寄っている間は波紋を出さない
  const STEP = 90; // 部屋の中をこの距離（px）動くごとに小さな波紋を出す

  function pool(room, life) {
    const r = $('.hit', room).getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'pool';
    el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    while (water.childElementCount >= MAX_POOLS) water.firstElementChild.remove();
    water.append(el);
    setTimeout(() => el.remove(), life);
    return { el, left: r.left, top: r.top };
  }

  function ring(host, x, y, size, delay, duration) {
    const el = document.createElement('i');
    el.className = 'ring';
    el.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
    host.append(el);
    el.animate(
      [{ transform: 'scale(.04)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.85, offset: 0.55 }, { transform: 'scale(1)', opacity: 0 }],
      { duration, delay, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' },
    );
  }

  function drop(host, x, y, dx, dy, delay) {
    const el = document.createElement('i');
    el.className = 'drop';
    el.style.cssText = `left:${x - 5}px;top:${y - 5}px`;
    host.append(el);
    el.animate([
      { transform: 'translate(0, 0) scale(.2)', opacity: 1, easing: 'cubic-bezier(.2,.7,.5,1)' },
      { transform: `translate(${dx * 0.55}px, ${dy - 46}px) scale(1)`, opacity: 1, offset: 0.5, easing: 'cubic-bezier(.5,0,.8,.4)' },
      { transform: `translate(${dx}px, ${dy}px) scale(.7)`, opacity: 1, offset: 0.98 },
      { transform: `translate(${dx}px, ${dy}px) scale(0)`, opacity: 0 },
    ], { duration: 460, delay, fill: 'both' });
  }

  function splash(room, clientX, clientY) {
    if (calm.matches || zooming) return;
    const p = pool(room, 1500);
    const [x, y] = [clientX - p.left, clientY - p.top];
    ring(p.el, x, y, 150, 0, 800);
    ring(p.el, x, y, 240, 130, 950);
    ring(p.el, x, y, 330, 260, 1100);
    // 粒が跳ねて、落ちた先でも小さな波紋が広がる
    [[-78, 18], [64, 30], [-30, 52], [92, -14]].forEach(([dx, dy], i) => {
      const delay = i * 90;
      drop(p.el, x, y, dx, dy, delay);
      ring(p.el, x + dx, y + dy, 64, delay + 440, 600);
    });
  }

  function ripple(room, clientX, clientY) {
    if (calm.matches || zooming) return;
    const p = pool(room, 750);
    ring(p.el, clientX - p.left, clientY - p.top, 84, 0, 700);
  }

  $$('.room', plan).forEach((room) => {
    const hit = $('.hit', room).getBBox();
    let last = [0, 0];
    const setOrigin = (x, y) => {
      room.style.setProperty('--x', `${x}px`);
      room.style.setProperty('--y', `${y}px`);
    };
    setOrigin(hit.x + hit.width / 2, hit.y + hit.height / 2);
    room.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      const p = toPlanPoint(event);
      setOrigin(p.x, p.y);
      splash(room, event.clientX, event.clientY);
      last = [event.clientX, event.clientY];
    });
    room.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      if (Math.hypot(event.clientX - last[0], event.clientY - last[1]) < STEP) return;
      last = [event.clientX, event.clientY];
      ripple(room, event.clientX, event.clientY);
    });
  });

  // クリックした部屋へカメラが寄っていく
  async function zoomInto(id) {
    const hit = $(`.room[data-room="${id}"] .hit`, plan);
    water.replaceChildren();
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

  function bodyHtml(it) {
    const list = it.works
      ? works.filter((w) => it.works === 'all' || w.tags.some((t) => it.works.includes(t)))
      : [];
    const rows = it.rows === 'roles' ? roleRows() : (it.rows ?? []);
    const parts = [
      it.draft ? '<span class="draft">仮の内容です</span>' : '',
      it.text ? `<p>${esc(it.text)}</p>` : '',
      ...(it.videos ?? []).map((v) => `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}" title="動画" allowfullscreen></iframe>`),
      rows.length ? `<ul class="rows">${rows.map(rowHtml).join('')}</ul>` : '',
      ...(it.links ?? []).map((l) => `<a class="work" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><strong>${esc(l.title)}</strong><em>開く →</em></a>`),
      ...list.map(workHtml),
    ].filter(Boolean);
    return parts.length ? parts.join('') : '<p>ここはまだ準備中です。</p>';
  }

  function openItem(key) {
    const it = content.rooms[current]?.items[key];
    if (!it) return;
    hideTip();
    if (it.go) { location.hash = it.go; return; }
    $('[data-sheet-title]').textContent = it.title;
    $('[data-sheet-sub]').textContent = it.sub ?? '';
    $('[data-sheet-body]').innerHTML = bodyHtml(it);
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
  sheet.addEventListener('close', () => { $('[data-sheet-body]').innerHTML = ''; }); // 動画を止める
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && current && !sheet.open && !event.defaultPrevented) location.hash = '#/';
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
  addEventListener('hashchange', () => route());
  route({ zoom: false }); // URL を直接開いたときは演出なしで部屋を出す
})();
