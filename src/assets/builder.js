// サイト制作ツールの編集画面。部品の定義は builder-parts.js
// 作ったものと写真は、このブラウザの中（IndexedDB）だけに保存する。どこにも送信しない
(() => {
  const { PARTS, HEADER, FOOTER, THEME, STARTERS, SITE_CSS, siteRuntime, esc } = window.__BUILDER__;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (v) => JSON.parse(JSON.stringify(v));

  const WIDTHS = { pc: 1280, tablet: 768, phone: 390 };
  const COLORS = ['#1f5eff', '#0f8a6d', '#e4572e', '#c2356b', '#6b4bd1', '#b7791f', '#1b1b1b'];
  const MAX_PHOTO = 2000; // 写真の長辺（px）。大きすぎる写真はここまで縮める
  const HISTORY = 60;

  const frame = $('[data-frame]');
  const paper = $('[data-paper]');
  const stage = $('[data-stage]');
  const editor = $('[data-editor]');
  const right = $('[data-right]');
  const outline = $('[data-outline]');
  const filePicker = $('[data-file]');

  let doc = null; // 作っているサイト
  let pageId = '';
  let sel = ''; // 選んでいるもの：ブロックの id / 'header' / 'footer' / ''（全体の設定）
  let device = innerWidth <= 860 ? 'phone' : 'pc'; // スマホで開いたときは、読める大きさで見せる
  let preview = false;
  const photos = new Map(); // 写真 id → { blob, url }

  const siteStyle = document.createElement('style');
  siteStyle.textContent = SITE_CSS;
  document.head.append(siteStyle);

  /* ---------- 保存 ---------- */
  const db = new Promise((resolve, reject) => {
    const req = indexedDB.open('studio-builder', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('docs'); req.result.createObjectStore('photos'); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  async function store(name, mode, run) {
    const tx = (await db).transaction(name, mode);
    const req = run(tx.objectStore(name));
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(req?.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  let saveTimer = 0;
  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (!doc) return Promise.resolve();
    return store('docs', 'readwrite', (s) => s.put(clone(doc), doc.kind)).catch(() => toast('保存できませんでした。ブラウザの空き容量を確認してください'));
  }
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) saveNow(); });

  let toastTimer = 0;
  function toast(message) {
    const el = $('[data-toast]');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3200);
  }

  /* ---------- データの出し入れ ---------- */
  const page = () => doc.pages.find((p) => p.id === pageId) ?? doc.pages[0];
  const get = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
  function set(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    keys.reduce((o, k) => o[k], obj)[last] = value;
  }
  function target(id = sel) {
    if (id === 'header' || id === 'footer') return { def: id === 'header' ? HEADER : FOOTER, props: doc[id] };
    const block = page().blocks.find((b) => b.id === id);
    return block ? { def: PARTS[block.type], props: block.props, block } : null;
  }
  const newBlock = (type) => ({ id: uid(), type, props: PARTS[type].make() });

  function autoMenu(kind, pages) {
    if (kind === 'site') return pages.map((p) => ({ label: p.name, to: `page:${p.id}` }));
    const skip = ['slider', 'hero', 'text', 'media', 'cta'];
    return pages[0].blocks.filter((b) => !skip.includes(b.type)).slice(0, 5)
      .map((b) => ({ label: b.props.title || PARTS[b.type].name, to: `block:${b.id}` }));
  }
  function createDoc(kind, blank) {
    const pages = STARTERS[kind].map((p) => ({ id: uid(), name: p.name, file: p.file, blocks: blank ? [] : p.blocks.map(newBlock) }))
      .slice(0, blank ? 1 : undefined);
    const menu = autoMenu(kind, pages);
    const contact = kind === 'site' ? pages.find((p) => p.file === 'contact.html') : null;
    const form = pages[0].blocks.find((b) => b.type === 'form');
    const goal = contact ? `page:${contact.id}` : form ? `block:${form.id}` : '#';
    // おすすめの構成では、ボタンの行き先もお問い合わせにつないでおく
    pages.flatMap((p) => p.blocks).forEach((b) => { if (b.props.to === '#') b.props.to = goal; });
    return {
      kind, pages,
      theme: { accent: COLORS[0], base: 'white', font: 'gothic', radius: '8' },
      header: { name: 'サイト名', logo: '', menu: menu.filter((m) => m.to !== goal), button: blank ? '' : 'お問い合わせ', to: goal, layout: 'side', sticky: true },
      footer: { name: 'サイト名', note: '住所や連絡先が入ります', menu: clone(menu), copy: '© サイト名', tone: 'dark' },
    };
  }

  /* ---------- 元に戻す ---------- */
  let past = [];
  let at = -1;
  let lastTag = '';
  let lastTime = 0;
  function record(tag = '') {
    const snap = JSON.stringify(doc);
    const now = Date.now();
    // 同じ欄に続けて入力している間は、ひとまとまりとして扱う
    if (tag && tag === lastTag && now - lastTime < 1200) past[at] = snap;
    else {
      past = [...past.slice(0, at + 1), snap].slice(-HISTORY);
      at = past.length - 1;
    }
    lastTag = tag;
    lastTime = now;
    saveSoon();
    syncHistory();
  }
  function syncHistory() {
    $('[data-act=undo]').disabled = at <= 0;
    $('[data-act=redo]').disabled = at >= past.length - 1;
  }
  function travel(step) {
    if (!past[at + step]) return;
    at += step;
    lastTag = '';
    doc = JSON.parse(past[at]);
    if (!doc.pages.some((p) => p.id === pageId)) pageId = doc.pages[0].id;
    if (sel && !target()) sel = '';
    saveSoon();
    renderAll();
  }

  /* ---------- ページを描く ---------- */
  const safeUrl = (url) => (/^(https?:\/\/|mailto:|tel:|#)/i.test(url) ? url : '#');
  function linkTo(to, exporting) {
    const [kind, id] = String(to ?? '').split(':');
    if (kind === 'page') {
      const p = doc.pages.find((x) => x.id === id);
      return p ? (exporting ? p.file : `#page-${id}`) : '#';
    }
    if (kind === 'block') {
      const p = doc.pages.find((x) => x.blocks.some((b) => b.id === id));
      if (!p) return '#';
      return exporting && p.id !== exporting ? `${p.file}#b-${id}` : `#b-${id}`;
    }
    return safeUrl(String(to ?? ''));
  }
  // 部品の render に渡す道具。edit = 編集中、exporting = 書き出し中のページ id
  function kit(props, { edit = false, exporting = '', src = (id) => photos.get(id)?.url ?? '' } = {}) {
    const T = (path, tag) => {
      const value = get(props, path) ?? '';
      if (!edit) return value === '' ? '' : `<${tag}>${esc(value)}</${tag}>`;
      return `<${tag} data-t="${path}" contenteditable="plaintext-only" spellcheck="false">${esc(value)}</${tag}>`;
    };
    return {
      edit, src, T,
      home: exporting ? doc.pages[0].file : `#page-${doc.pages[0].id}`,
      href: (to) => esc(linkTo(to, exporting)),
      I: (path, label) => {
        const url = src(get(props, path));
        return `<div class="ph ${url ? 'has' : ''}" ${edit ? `data-img="${path}"` : ''}>${url ? `<img src="${esc(url)}" alt="">` : ''}${edit ? `<button type="button" class="pick" data-pick="${path}">${url ? '写真を変える' : label ? `${esc(label)}を入れる` : '＋'}</button>` : ''}</div>`;
      },
      B: (path, to) => (get(props, path) ? `<a class="btn" href="${esc(linkTo(get(props, to), exporting))}">${T(path, 'span')}</a>` : ''),
    };
  }
  function onColor(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.32 ? '#141414' : '#ffffff';
  }
  const siteClass = () => `site base-${doc.theme.base} font-${doc.theme.font}`;
  const siteVars = () => `--accent:${doc.theme.accent};--on:${onColor(doc.theme.accent)};--r:${doc.theme.radius}px`;

  function blockHtml(b, opt) {
    const def = PARTS[b.type];
    return `<section id="b-${b.id}" class="sec tone-${b.props.tone ?? 'plain'} ${def.wide ? 'is-wide' : ''} ${opt.edit ? 'blk' : ''}" ${opt.edit ? `data-id="${b.id}"` : ''}><div class="in">${def.render(b.props, kit(b.props, opt))}</div></section>`;
  }
  const headerHtml = (opt) => `<header class="site-top ${doc.header.sticky ? 'is-sticky' : ''} ${opt.edit ? 'blk' : ''}" ${opt.edit ? 'data-id="header"' : ''}>${HEADER.render(doc.header, kit(doc.header, opt))}</header>`;
  const footerHtml = (opt) => `<footer class="site-bottom tone-${doc.footer.tone} ${opt.edit ? 'blk' : ''}" ${opt.edit ? 'data-id="footer"' : ''}>${FOOTER.render(doc.footer, kit(doc.footer, opt))}</footer>`;
  const pageHtml = (p, opt) => `${headerHtml(opt)}<main>${p.blocks.map((b) => blockHtml(b, opt)).join('')}</main>${footerHtml(opt)}`;

  function renderPage() {
    const nows = new Map($$('[data-slider]', frame).map((el) => [el.closest('.sec').id, el.dataset.now]));
    frame.className = `frame ${siteClass()}`;
    frame.style.cssText = siteVars();
    frame.innerHTML = pageHtml(page(), { edit: !preview });
    if (!page().blocks.length) $('main', frame).innerHTML = '<p class="blank">左の「部品を足す」から、最初のブロックを選んでください</p>';
    nows.forEach((now, id) => { const el = $(`#${id} [data-slider]`, frame); if (el) el.dataset.now = now; });
    siteRuntime(frame, preview);
    markSelected();
    fit();
  }
  // 1つのブロックだけ描き直す（文字を打つたびに全体を描き直さないため）
  function renderTarget(id) {
    const old = $(`[data-id="${id}"]`, frame);
    if (!old) return;
    const now = $('[data-slider]', old)?.dataset.now;
    const box = document.createElement('div');
    const opt = { edit: true };
    box.innerHTML = id === 'header' ? headerHtml(opt) : id === 'footer' ? footerHtml(opt) : blockHtml(target(id).block, opt);
    if (now) { const s = $('[data-slider]', box); if (s) s.dataset.now = now; }
    siteRuntime(box, false);
    old.replaceWith(box.firstElementChild);
    markSelected();
  }
  function markSelected() {
    $$('.grip', frame).forEach((g) => g.remove());
    $$('.blk', frame).forEach((el) => el.classList.toggle('is-sel', el.dataset.id === sel));
    const el = sel && !preview ? $(`.sec[data-id="${sel}"]`, frame) : null;
    if (!el) return;
    const i = page().blocks.findIndex((b) => b.id === sel);
    const grip = document.createElement('div');
    grip.className = 'grip';
    grip.innerHTML = `<button type="button" data-block="up" ${i === 0 ? 'disabled' : ''}>上へ</button><button type="button" data-block="down" ${i === page().blocks.length - 1 ? 'disabled' : ''}>下へ</button><button type="button" data-block="copy">複製</button><button type="button" data-block="del">削除</button>`;
    el.append(grip);
  }

  // 実際の画面幅で組んだページを、編集画面の幅に合わせて縮める
  function fit() {
    if (!doc) return;
    const width = WIDTHS[device];
    const scale = Math.min(1, (stage.clientWidth - (innerWidth <= 860 ? 20 : 40)) / width);
    frame.style.width = `${width}px`;
    frame.style.transform = scale === 1 ? 'none' : `scale(${scale})`;
    frame.style.setProperty('--inv', String(1 / scale));
    paper.style.width = `${width * scale}px`;
    paper.style.height = `${frame.offsetHeight * scale}px`;
  }
  new ResizeObserver(fit).observe(stage);
  new ResizeObserver(fit).observe(frame);

  /* ---------- 左：構成と部品 ---------- */
  function renderPages() {
    const el = $('[data-pages]');
    el.innerHTML = doc.kind === 'lp' ? '' : `${doc.pages.map((p) => `<button type="button" data-page="${p.id}" aria-pressed="${p.id === page().id}">${esc(p.name)}</button>`).join('')}<button type="button" data-act="addpage">＋ ページ</button>`;
  }
  function renderOutline() {
    const row = (id, name, attrs = '') => `<li ${attrs} ${sel === id ? 'aria-current="true"' : ''}><button type="button" data-select="${id}">${esc(name)}</button></li>`;
    outline.innerHTML = [
      row('', 'ページ全体の設定', 'class="is-fixed"'),
      row('header', 'ヘッダー・メニュー', 'class="is-fixed"'),
      ...page().blocks.map((b, i) => row(b.id, PARTS[b.type].name, `draggable="true" data-index="${i}" data-move="${b.id}"`)),
      row('footer', 'フッター', `class="is-fixed" data-index="${page().blocks.length}"`),
    ].join('');
  }
  function renderPalette() {
    const groups = Map.groupBy ? Map.groupBy(Object.entries(PARTS), ([, p]) => p.group) : Object.entries(PARTS).reduce((m, e) => m.set(e[1].group, [...(m.get(e[1].group) ?? []), e]), new Map());
    $('[data-palette]').innerHTML = [...groups].map(([name, parts]) => `<div class="group"><h3>${esc(name)}</h3><div>${parts.map(([key, p]) => `<button type="button" draggable="true" data-part="${key}" title="${esc(p.hint)}"><svg viewBox="0 0 40 30" aria-hidden="true">${p.icon}</svg>${esc(p.name)}</button>`).join('')}</div></div>`).join('');
  }

  /* ---------- 右：設定 ---------- */
  function linkOptions(value) {
    const known = [['#', 'なし']];
    if (doc.kind === 'site') doc.pages.forEach((p) => known.push([`page:${p.id}`, `ページ：${p.name}`]));
    page().blocks.forEach((b) => known.push([`block:${b.id}`, `ブロック：${b.props.title?.split('\n')[0] || PARTS[b.type].name}`]));
    // ほかのページのブロックを指しているときも、選択肢に残す
    if (/^block:/.test(value) && !known.some(([v]) => v === value)) {
      const b = doc.pages.flatMap((p) => p.blocks).find((x) => `block:${x.id}` === value);
      if (b) known.push([value, `別ページ：${b.props.title || PARTS[b.type].name}`]);
    }
    const isUrl = !known.some(([v]) => v === value);
    return { html: [...known, ['url', '外部のURL']].map(([v, l]) => `<option value="${esc(v)}" ${(isUrl ? 'url' : value) === v ? 'selected' : ''}>${esc(l)}</option>`).join(''), isUrl };
  }
  function fieldHtml(f, props, base = '') {
    const path = base + f.key;
    const value = get(props, path);
    const label = `<span>${esc(f.label)}</span>`;
    switch (f.type) {
      case 'text': return `<label class="field">${label}<input type="text" data-path="${path}" value="${esc(value)}"></label>`;
      case 'area': return `<label class="field">${label}<textarea data-path="${path}" rows="3">${esc(value)}</textarea></label>`;
      case 'toggle': return `<label class="check"><input type="checkbox" data-path="${path}" ${value ? 'checked' : ''}>${esc(f.label)}</label>`;
      case 'select': return `<label class="field">${label}<select data-path="${path}">${f.options.map(([v, l]) => `<option value="${v}" ${String(value) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
      case 'color': return `<div class="field">${label}<div class="colors">${COLORS.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="色 ${c}" aria-pressed="${c === value}"></button>`).join('')}<input type="color" data-path="${path}" value="${esc(value)}" aria-label="ほかの色を選ぶ"></div></div>`;
      case 'link': {
        const { html, isUrl } = linkOptions(value);
        return `<label class="field">${label}<select data-link="${path}">${html}</select></label>${isUrl ? `<label class="field"><span>URL</span><input type="text" data-path="${path}" value="${esc(value)}" placeholder="https://"></label>` : ''}`;
      }
      case 'image': {
        const url = photos.get(value)?.url;
        return `<div class="field">${label}<div class="shot" data-img="${path}"><i class="thumb ${url ? 'has' : ''}" ${url ? `style="background-image:url('${url}')"` : ''}></i><div class="row"><button type="button" class="small" data-pick="${path}">${url ? '変える' : '選ぶ'}</button>${url ? `<button type="button" class="small" data-clear="${path}">外す</button>` : ''}</div></div></div>`;
      }
      case 'list': {
        const btn = (act, i, text, name, off) => `<button type="button" data-list="${act}" data-at="${path}" data-i="${i}" aria-label="${name}" title="${name}" ${off ? 'disabled' : ''}>${text}</button>`;
        return `<h3>${esc(f.label)}</h3>${value.map((_, i) => `<div class="item"><div><span>${i + 1}</span>${btn('up', i, '↑', '上へ', i === 0)}${btn('down', i, '↓', '下へ', i === value.length - 1)}${btn('del', i, '×', '削除', false)}</div>${f.fields.map((x) => fieldHtml(x, props, `${path}.${i}.`)).join('')}</div>`).join('')}
          <div class="row"><button type="button" class="small" data-list="add" data-at="${path}">＋ 足す</button>${f.auto ? `<button type="button" class="small" data-automenu="${path}">${doc.kind === 'site' ? 'ページ' : 'ブロック'}から自動で作る</button>` : ''}</div><div style="height:20px"></div>`;
      }
      default: return '';
    }
  }
  function renderSettings() {
    const t = sel ? target() : null;
    if (t) {
      right.innerHTML = `<h2>${esc(t.def.name)}</h2><p class="help">${esc(t.def.note ?? '文字は、ページの上で直接書き換えることもできます。')}</p>${t.def.fields.map((f) => fieldHtml(f, t.props)).join('')}`;
    } else {
      const p = page();
      right.innerHTML = `<h2>ページ全体の設定</h2><p class="help">色や文字の種類は、すべてのブロックに反映されます。</p>${THEME.map((f) => fieldHtml(f, doc.theme)).join('')}
        ${doc.kind === 'site' ? `<h3>いま開いているページ</h3><label class="field"><span>ページの名前</span><input type="text" data-pagename value="${esc(p.name)}"></label>${doc.pages.length > 1 ? '<button type="button" class="small" data-act="delpage">このページを削除</button>' : ''}` : ''}`;
    }
  }
  function renderAll() {
    renderPages();
    renderOutline();
    renderPage();
    renderSettings();
    syncHistory();
  }

  function select(id, { scroll = false, settings = true } = {}) {
    if (sel !== id) {
      sel = id;
      lastTag = '';
      markSelected();
      renderOutline();
      if (settings) { renderSettings(); right.scrollTop = 0; }
    }
    if (scroll && id) $(`[data-id="${id}"]`, frame)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------- ブロックの操作 ---------- */
  function addPart(type, index) {
    const i = page().blocks.findIndex((b) => b.id === sel);
    const where = index ?? (sel === 'header' ? 0 : i < 0 ? page().blocks.length : i + 1);
    const block = newBlock(type);
    page().blocks.splice(where, 0, block);
    sel = block.id;
    record();
    renderAll();
    show('stage');
    $(`[data-id="${block.id}"]`, frame)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    toast(`「${PARTS[type].name}」を足しました`);
  }
  function moveBlock(id, index) {
    const { blocks } = page();
    const from = blocks.findIndex((b) => b.id === id);
    const to = index > from ? index - 1 : index;
    if (from < 0 || from === to) return;
    blocks.splice(to, 0, blocks.splice(from, 1)[0]);
    sel = id;
    record();
    renderAll();
    $(`[data-id="${id}"]`, frame)?.scrollIntoView({ block: 'nearest' });
  }
  function blockAct(act) {
    const { blocks } = page();
    const i = blocks.findIndex((b) => b.id === sel);
    if (i < 0) return;
    if (act === 'up') { moveBlock(sel, i - 1); return; }
    if (act === 'down') { moveBlock(sel, i + 2); return; }
    if (act === 'copy') {
      const copy = { ...clone(blocks[i]), id: uid() };
      blocks.splice(i + 1, 0, copy);
      sel = copy.id;
    }
    if (act === 'del') {
      toast(`「${PARTS[blocks[i].type].name}」を削除しました（↶ で戻せます）`);
      blocks.splice(i, 1);
      sel = '';
    }
    record();
    renderAll();
  }

  /* ---------- 写真 ---------- */
  async function importPhoto(file) {
    let blob = file;
    if (file.type !== 'image/svg+xml' && file.type !== 'image/gif') {
      const bmp = await createImageBitmap(file);
      const ratio = Math.min(1, MAX_PHOTO / Math.max(bmp.width, bmp.height));
      if (ratio < 1 || !/jpeg|png|webp/.test(file.type)) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bmp.width * ratio);
        canvas.height = Math.round(bmp.height * ratio);
        canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
        blob = await new Promise((r) => { canvas.toBlob(r, file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88); });
      }
      bmp.close();
    }
    const id = `p-${uid()}`;
    photos.set(id, { blob, url: URL.createObjectURL(blob) });
    await store('photos', 'readwrite', (s) => s.put(blob, id)).catch(() => toast('写真を保存できませんでした。閉じると消えることがあります'));
    return id;
  }
  // 写真を入れる場所を決める。複数なら、同じ並びの次の枠へ順に入れ、足りなければ枠を増やす
  function placesFor(id, path, count) {
    const { def, props } = target(id);
    const inList = path?.match(/^(\w+)\.(\d+)\.(\w+)$/);
    if (path && (count === 1 || !inList)) return [path];
    const key = inList ? inList[1] : def.photos;
    if (!key) {
      const single = def.fields.find((f) => f.type === 'image');
      return single ? [single.key] : [];
    }
    const field = def.fields.find((f) => f.key === key);
    const places = [];
    for (let i = inList ? Number(inList[2]) : 0; places.length < count; i += 1) {
      if (!props[key][i]) props[key].push(field.item());
      if (inList || !props[key][i].img) places.push(`${key}.${i}.img`);
    }
    return places;
  }
  async function putPhotos(id, path, files) {
    const images = [...files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) { toast('写真のファイルを選んでください'); return; }
    if (!target(id)) return;
    const results = await Promise.allSettled(images.map(importPhoto));
    const ids = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
    if (ids.length < images.length) toast(`${images.length - ids.length}枚は、開けない形式のため入れられませんでした`);
    const t = target(id); // 読み込み中に編集されていても、いまのデータへ入れる
    if (!ids.length || !t) return;
    const places = placesFor(id, path, ids.length);
    if (!places.length) { toast('このブロックには写真を入れる場所がありません'); return; }
    places.forEach((p, i) => { if (ids[i]) set(t.props, p, ids[i]); });
    sel = id;
    record();
    renderAll();
    if (ids.length > places.length) toast('この場所に入る写真は1枚です。最初の1枚を入れました');
    // スライダーは、いま入れた写真が見える位置にする
    const slide = places[0].match(/^slides\.(\d+)/);
    if (slide) $(`[data-id="${id}"] [data-dot="${slide[1]}"]`, frame)?.click();
  }
  let picking = null;
  function pick(id, path) {
    picking = { id, path };
    filePicker.value = '';
    filePicker.click();
  }
  filePicker.addEventListener('change', () => { if (picking && filePicker.files.length) putPhotos(picking.id, picking.path, filePicker.files); });

  /* ---------- ドラッグ ---------- */
  let drag = null; // { part } か { move }
  const marker = document.createElement('div');
  marker.className = 'marker';
  function clearDrag() {
    marker.remove();
    document.body.classList.remove('is-dropping');
    $$('.is-over').forEach((el) => el.classList.remove('is-over'));
  }
  function dropIndex(y) {
    const i = $$('.sec[data-id]', frame).findIndex((el) => { const r = el.getBoundingClientRect(); return y < r.top + r.height / 2; });
    return i < 0 ? page().blocks.length : i;
  }
  const isFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');

  document.addEventListener('dragstart', (e) => {
    const part = e.target.closest?.('[data-part]');
    const move = e.target.closest?.('[data-move]');
    if (!part && !move) return;
    drag = part ? { part: part.dataset.part } : { move: move.dataset.move };
    e.dataTransfer.effectAllowed = part ? 'copy' : 'move';
    e.dataTransfer.setData('text/plain', part ? PARTS[drag.part].name : '');
  });
  document.addEventListener('dragend', () => { drag = null; clearDrag(); });
  document.addEventListener('dragover', (e) => {
    if (!doc || preview) { if (isFiles(e)) e.preventDefault(); return; }
    if (isFiles(e)) {
      e.preventDefault();
      document.body.classList.add('is-dropping');
      const slot = e.target.closest?.('[data-img]') ?? $('.slide.is-on .ph', e.target.closest?.('.s-slider') ?? document.createElement('i'));
      $$('.is-over').forEach((el) => { if (el !== slot) el.classList.remove('is-over'); });
      slot?.classList.add('is-over');
      return;
    }
    if (!drag) return;
    const li = e.target.closest?.('[data-outline] [data-index]');
    $$('.is-over').forEach((el) => { if (el !== li) el.classList.remove('is-over'); });
    if (li) { e.preventDefault(); marker.remove(); li.classList.add('is-over'); return; }
    if (!e.target.closest?.('[data-stage]')) { marker.remove(); return; }
    e.preventDefault();
    const at2 = dropIndex(e.clientY);
    const main = $('main', frame);
    const before = $$('.sec[data-id]', frame)[at2] ?? null;
    if (marker.nextElementSibling !== before || marker.parentNode !== main) main.insertBefore(marker, before);
    // 端に近づいたら自動でスクロール
    const r = stage.getBoundingClientRect();
    if (e.clientY < r.top + 60) stage.scrollTop -= 14;
    if (e.clientY > r.bottom - 60) stage.scrollTop += 14;
  });
  document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) clearDrag(); });
  document.addEventListener('drop', (e) => {
    if (isFiles(e)) {
      e.preventDefault(); // 写真がブラウザで開いてしまうのを防ぐ
      const files = e.dataTransfer.files;
      const slot = $('.is-over[data-img]') ?? e.target.closest?.('[data-img]');
      const inSettings = slot && right.contains(slot);
      const blk = e.target.closest?.('.blk');
      clearDrag();
      if (!doc || preview) return;
      if (inSettings) putPhotos(sel, slot.dataset.img, files);
      else if (blk && blk.dataset.id !== 'footer') putPhotos(blk.dataset.id, slot && blk.contains(slot) ? slot.dataset.img : blk.dataset.id === 'header' ? 'logo' : null, files);
      else toast('写真は、入れたいブロックの上で放してください');
      return;
    }
    if (!drag) return;
    const li = e.target.closest?.('[data-outline] [data-index]');
    const onStage = e.target.closest?.('[data-stage]');
    if (!li && !onStage) return;
    e.preventDefault();
    const index = li ? Number(li.dataset.index) : dropIndex(e.clientY);
    const d = drag;
    drag = null;
    clearDrag();
    if (d.part) addPart(d.part, index);
    else moveBlock(d.move, index);
  });

  /* ---------- ページ上での編集 ---------- */
  frame.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) e.preventDefault();
    if (preview) { if (a) follow(a); return; }
    const act = e.target.closest('[data-block]');
    if (act) { blockAct(act.dataset.block); return; }
    const blk = e.target.closest('.blk');
    if (!blk) return;
    const picker = e.target.closest('[data-pick]');
    select(blk.dataset.id);
    if (picker) pick(blk.dataset.id, picker.dataset.pick);
  });
  function follow(a) {
    const href = a.getAttribute('href');
    const p = href.match(/^#page-(.+)/);
    if (p) { openPage(p[1]); return; }
    if (href.startsWith('#b-')) {
      const owner = doc.pages.find((x) => x.blocks.some((b) => `#b-${b.id}` === href));
      if (owner && owner.id !== page().id) openPage(owner.id);
      $(href, frame)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/^https?:/.test(href)) window.open(href, '_blank', 'noopener');
  }
  frame.addEventListener('focusin', (e) => { if (e.target.dataset.t) select(e.target.closest('.blk').dataset.id); });
  frame.addEventListener('input', (e) => {
    const path = e.target.dataset.t;
    if (!path) return;
    const id = e.target.closest('.blk').dataset.id;
    const value = e.target.innerText.replace(/\n$/, '');
    set(target(id).props, path, value);
    const field = $(`[data-path="${path}"]`, right);
    if (field && sel === id) field.value = value;
    record(`${id}/${path}`);
  });
  // 一行の欄で改行しない。日本語の変換を確定する Enter は除く
  frame.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || !e.target.dataset?.t) return;
    if (!['P', 'H1', 'H2', 'DD'].includes(e.target.tagName)) { e.preventDefault(); e.target.blur(); }
  });

  /* ---------- 設定欄 ---------- */
  const settingsRoot = () => (sel ? target().props : doc.theme);
  const refresh = () => { if (sel) renderTarget(sel); else renderPage(); };
  right.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-pagename]')) {
      const p = page();
      const menus = [...doc.header.menu, ...doc.footer.menu].filter((m) => m.to === `page:${p.id}` && m.label === p.name);
      p.name = el.value;
      menus.forEach((m) => { m.label = el.value; });
      record('pagename');
      renderPages();
      renderPage();
      return;
    }
    if (el.dataset.link) {
      set(settingsRoot(), el.dataset.link, el.value === 'url' ? 'https://' : el.value);
      record();
      refresh();
      renderSettings();
      return;
    }
    if (!el.dataset.path) return;
    set(settingsRoot(), el.dataset.path, el.type === 'checkbox' ? el.checked : el.value);
    record(`${sel}/${el.dataset.path}`);
    refresh();
  });
  right.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.pick) { pick(sel, d.pick); return; }
    if (d.color) doc.theme.accent = d.color;
    else if (d.clear) set(settingsRoot(), d.clear, '');
    else if (d.automenu) set(settingsRoot(), d.automenu, autoMenu(doc.kind, doc.pages));
    else if (d.list) {
      const items = get(settingsRoot(), d.at);
      const i = Number(d.i);
      if (d.list === 'add') items.push(target().def.fields.find((f) => f.key === d.at).item());
      if (d.list === 'del') items.splice(i, 1);
      if (d.list === 'up') items.splice(i - 1, 0, items.splice(i, 1)[0]);
      if (d.list === 'down') items.splice(i + 1, 0, items.splice(i, 1)[0]);
    } else return;
    record();
    refresh();
    renderSettings();
  });

  /* ---------- 上のバーと左の欄 ---------- */
  function openPage(id) {
    pageId = id;
    sel = '';
    renderAll();
    stage.scrollTop = 0;
  }
  function show(pane) {
    editor.dataset.show = pane;
    $$('[data-pane]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
    if (pane === 'stage') fit();
  }
  const acts = {
    home: async () => { await saveNow(); if (preview) acts.preview(); doc = null; openStart(); },
    undo: () => travel(-1),
    redo: () => travel(1),
    preview: () => {
      preview = !preview;
      document.body.classList.toggle('is-preview', preview);
      document.body.classList.toggle('is-edit', !preview);
      const b = $('[data-act=preview]');
      b.textContent = preview ? '編集に戻る' : 'プレビュー';
      b.setAttribute('aria-pressed', String(preview));
      show('stage');
      renderPage();
    },
    addpage: () => {
      let n = doc.pages.length + 1;
      while (doc.pages.some((p) => p.file === `page-${n}.html`)) n += 1;
      const p = { id: uid(), name: `ページ ${n}`, file: `page-${n}.html`, blocks: [newBlock('hero')] };
      doc.pages.push(p);
      doc.header.menu.push({ label: p.name, to: `page:${p.id}` });
      record();
      openPage(p.id);
      toast('ページを足して、メニューにも入れました');
    },
    delpage: () => {
      const p = page();
      doc.pages = doc.pages.filter((x) => x !== p);
      doc.pages[0].file = 'index.html'; // 先頭のページが入口になる
      [doc.header, doc.footer].forEach((h) => { h.menu = h.menu.filter((m) => m.to !== `page:${p.id}`); });
      record();
      openPage(doc.pages[0].id);
      toast(`「${p.name}」を削除しました（↶ で戻せます）`);
    },
    export: () => exportSite().catch(() => toast('書き出せませんでした')),
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el || frame.contains(el)) return;
    const d = el.dataset;
    if (d.act) acts[d.act]?.();
    else if (d.page) openPage(d.page);
    else if (d.pane) show(d.pane);
    else if (d.side) {
      $$('[data-side]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      $$('[data-side-of]').forEach((s) => { s.hidden = s.dataset.sideOf !== d.side; });
    }
    else if (d.part) addPart(d.part);
    else if (d.select !== undefined) { select(d.select, { scroll: true }); if (innerWidth <= 860) show('right'); }
    else if (d.device) {
      device = d.device;
      $$('[data-device]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      fit();
    } else if (d.start) start(el.closest('[data-kind]').dataset.kind, d.start);
  });
  document.addEventListener('keydown', (e) => {
    if (!doc || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || e.isComposing) return;
    e.preventDefault();
    travel(e.shiftKey ? 1 : -1);
  });

  /* ---------- 書き出し ---------- */
  function usedPhotos() {
    const json = JSON.stringify(doc);
    return [...photos].filter(([id]) => json.includes(`"${id}"`));
  }
  const toDataUrl = (blob) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
  function fileHtml(p, src) {
    const title = doc.kind === 'lp' || p === doc.pages[0] ? doc.header.name : `${p.name} | ${doc.header.name}`;
    return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>html{scroll-behavior:smooth}body{margin:0}${SITE_CSS}</style>
</head>
<body>
<div class="${siteClass()}" style="${siteVars()}">
${pageHtml(p, { exporting: p.id, src })}
</div>
<script>(${siteRuntime.toString()})(document, true);</script>
</body>
</html>
`;
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  async function exportSite() {
    const used = usedPhotos();
    if (doc.kind === 'lp') {
      const urls = new Map(await Promise.all(used.map(async ([id, p]) => [id, await toDataUrl(p.blob)])));
      download(new Blob([fileHtml(doc.pages[0], (id) => urls.get(id) ?? '')], { type: 'text/html' }), 'index.html');
      toast('1つのHTMLファイルに書き出しました');
      return;
    }
    const ext = (type) => ({ 'image/jpeg': 'jpg', 'image/svg+xml': 'svg' })[type] ?? type.split('/')[1];
    const names = new Map(used.map(([id, p]) => [id, `images/${id}.${ext(p.blob.type)}`]));
    const enc = new TextEncoder();
    const files = [
      ...doc.pages.map((p) => [p.file, enc.encode(fileHtml(p, (id) => names.get(id) ?? ''))]),
      ...await Promise.all(used.map(async ([id, p]) => [names.get(id), new Uint8Array(await p.blob.arrayBuffer())])),
    ];
    download(zip(files), 'site.zip');
    toast(`${doc.pages.length}ページをZIPにまとめて書き出しました`);
  }
  // 圧縮なしの ZIP を作る（外部のライブラリを使わないため）
  function crc32(bytes) {
    let c = ~0;
    for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
    return ~c >>> 0;
  }
  function zip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const index = [];
    let offset = 0;
    const DATE = 0x21; // 1980-01-01（ZIP で表せる最初の日付）
    files.forEach(([name, data]) => {
      const n = enc.encode(name);
      const common = new DataView(new ArrayBuffer(26));
      [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, DATE], [22, n.length], [24, 0]].forEach(([o, v]) => common.setUint16(o, v, true));
      [[10, crc32(data)], [14, data.length], [18, data.length]].forEach(([o, v]) => common.setUint32(o, v, true));
      const shared = new Uint8Array(common.buffer);
      parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), shared, n, data);
      const tail = new DataView(new ArrayBuffer(14));
      tail.setUint32(10, offset, true);
      index.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), shared, new Uint8Array(tail.buffer), n);
      offset += 30 + n.length + data.length;
    });
    const size = index.reduce((s, x) => s + x.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...index, end.buffer], { type: 'application/zip' });
  }

  /* ---------- 始める ---------- */
  async function openStart() {
    document.body.classList.remove('is-edit', 'is-preview');
    editor.hidden = true;
    $('[data-start]').hidden = false;
    const saved = await store('docs', 'readonly', (s) => s.getAllKeys()).catch(() => []);
    $$('.ways').forEach((el) => {
      el.innerHTML = `${saved.includes(el.dataset.kind) ? '<button type="button" data-start="resume">前回の続きから</button>' : ''}<button type="button" data-start="ready">おすすめの構成で始める</button><button type="button" data-start="blank">まっさらから始める</button>`;
    });
  }
  async function start(kind, way) {
    const saved = await store('docs', 'readonly', (s) => s.get(kind)).catch(() => null);
    if (way !== 'resume' && saved && !window.confirm('前回作ったものは消えて、新しく作り直します。よいですか？')) return;
    if (way === 'resume' && saved) {
      const ids = JSON.stringify(saved).match(/p-[a-z0-9]+(?=")/g) ?? [];
      await Promise.all([...new Set(ids)].filter((id) => !photos.has(id)).map(async (id) => {
        const blob = await store('photos', 'readonly', (s) => s.get(id)).catch(() => null);
        if (blob) photos.set(id, { blob, url: URL.createObjectURL(blob) });
      }));
      doc = saved;
    } else doc = createDoc(kind, way === 'blank');
    pageId = doc.pages[0].id;
    sel = '';
    past = [];
    at = -1;
    $('[data-start]').hidden = true;
    editor.hidden = false;
    document.body.classList.add('is-edit');
    record();
    show('stage');
    renderAll();
    stage.scrollTop = 0;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
  renderPalette();
  openStart();
})();
