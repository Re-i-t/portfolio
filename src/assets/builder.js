// サイト制作の編集画面。パーツの定義は builder-parts.js、テイストは tastes.js
// 作ったものと写真は、このブラウザの中（IndexedDB）だけに保存する。どこにも送信しない
(() => {
  const { PARTS, HEADER, FOOTER, THEME, STARTERS, SITE_CSS, siteRuntime, siteEffects, siteUi, siteFun, LP_SETS, esc, ICONS, PALETTES, SWATCHES, MOTIONS, SPEEDS, FX, LOOPS, SKINS, NOBOX, PREVIEW_CSS } = window.__BUILDER__;
  const { zip, download, database } = window.__KIT__;
  const { BASE, TASTES, GROUPS, FONTS, FONT_GROUPS, fontHref, useFonts, fontCss, tasteCss, siteFilters, filterSvg, find: tasteOf } = window.__TASTE__;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (v) => JSON.parse(JSON.stringify(v));

  const WIDTHS = { pc: 1280, tablet: 768, phone: 390 };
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
  let panel = 'content'; // 右の欄で開いているタブ：design / content / color / motion / font / taste
  let fontFor = 'all'; // 書体を変える範囲：all / head / body
  const opened = new Set(); // 「デザイン」で開いている折りたたみ
  let openColor = ''; // 開いているカラーパレット
  const tune = { on: false, key: '', step: 1 }; // 微調整：key＝動かす物（data-mv）、step＝1回に動かす幅（mm）
  const photos = new Map(); // 写真 id → { blob, url }

  const siteStyle = document.createElement('style');
  siteStyle.textContent = SITE_CSS + PREVIEW_CSS;
  document.head.append(siteStyle);
  const tasteStyle = document.createElement('style'); // いま選んでいるテイストと書体
  document.head.append(tasteStyle);
  const filters = document.createElement('div');
  filters.innerHTML = filterSvg();
  document.body.append(filters);

  // 書体と角の丸みの選択肢を、テイストで使うものまで広げる
  const fontNames = Object.entries({ ...BASE, ...FONTS }).map(([k, [n]]) => [k, n]);
  THEME.find((f) => f.key === 'font').options = fontNames;
  THEME.splice(1, 0, { type: 'select', key: 'head', label: '見出しの文字', options: [['', '本文と同じ'], ...fontNames] });
  THEME.find((f) => f.key === 'radius').options.push(['32', 'とても大きく']);
  const TASTE_FIELDS = [['tasteBg', '背景に模様を出す'], ['tastePhoto', '写真にも効果をかける'], ['tasteMove', '光る・ゆれる動きをつける']].map(([key, label]) => ({ type: 'toggle', key, label }));
  const TASTE_ON = { tasteBg: true, tastePhoto: true, tasteMove: true };
  const LOOK = ['accent', 'sub', 'bg', 'fg', 'font', 'head', 'radius', 'motion', 'hover', 'skin']; // テイストが決める項目

  /* ---------- 保存 ---------- */
  const store = database('studio-builder', ['docs', 'photos']);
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
  const newBlock = (type) => ({ id: uid(), type, props: { ...PARTS[type].make(), look: {} } });

  function autoMenu(kind, pages) {
    if (kind === 'site') return pages.map((p) => ({ label: p.name, to: `page:${p.id}` }));
    const skip = ['slider', 'hero', 'screen', 'collage', 'text', 'media', 'cta', 'quote', 'marquee', 'banner', 'divider', 'float', 'buttons', 'countdown', 'sns', 'checklist', 'festa', 'dish', 'pop', 'board'];
    return pages[0].blocks.filter((b) => !skip.includes(b.type) && !PARTS[b.type].small).slice(0, 5)
      .map((b) => ({ label: b.props.title || PARTS[b.type].name, to: `block:${b.id}` }));
  }
  const colorsOf = ({ accent, sub, bg, fg }) => ({ accent, sub, bg, fg });
  // 以前のバージョンで保存したものを、いまの形にそろえる
  function upgrade(saved) {
    const old = { paper: { bg: '#f8f5ee', fg: '#1b1b1b' }, dark: { bg: '#161616', fg: '#f3f3f3' } }[saved.theme.base] ?? {};
    const { base, ...theme } = saved.theme;
    const withLook = (props) => ({ ...props, look: props.look ?? {} });
    return {
      ...saved,
      theme: { ...colorsOf(PALETTES[0]), motion: 'none', hover: 'none', photo: 'none', head: '', taste: '', skin: '', ...TASTE_ON, ...old, ...theme },
      header: withLook(saved.header),
      footer: withLook(saved.footer),
      pages: saved.pages.map((p) => ({ ...p, blocks: p.blocks.filter((b) => PARTS[b.type]).map((b) => ({ ...b, props: withLook(b.props) })) })),
    };
  }
  function createDoc(kind, blank, set) {
    const pages = (set ? [{ ...STARTERS.lp[0], blocks: LP_SETS[set].blocks }] : STARTERS[kind]).map((p) => ({ id: uid(), name: p.name, file: p.file, blocks: blank ? [] : p.blocks.map(newBlock) }))
      .slice(0, blank ? 1 : undefined);
    const menu = autoMenu(kind, pages);
    const contact = kind === 'site' ? pages.find((p) => p.file === 'contact.html') : null;
    const form = pages[0].blocks.find((b) => b.type === 'form');
    const goal = contact ? `page:${contact.id}` : form ? `block:${form.id}` : '#';
    // おすすめの構成では、ボタンの行き先もお問い合わせにつないでおく
    pages.flatMap((p) => p.blocks).forEach((b) => { if (b.props.to === '#') b.props.to = goal; });
    return {
      kind, pages,
      theme: { ...colorsOf(PALETTES[0]), font: 'gothic', head: '', radius: '8', motion: 'up', hover: 'lift', photo: 'zoom', taste: '', skin: '', ...TASTE_ON },
      header: { name: 'サイト名', logo: '', menu: menu.filter((m) => m.to !== goal), button: blank ? '' : 'お問い合わせ', to: goal, layout: 'side', sticky: true, look: {} },
      footer: { name: 'サイト名', note: '住所や連絡先が入ります', menu: clone(menu), copy: '© サイト名', tone: 'dark', look: {} },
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
  // パーツの render に渡す道具。edit = 編集中、exporting = 書き出し中のページ id
  function kit(props, { edit = false, exporting = '', src = (id) => photos.get(id)?.url ?? '' } = {}) {
    // 微調整で動かした分。広い画面（--mx --my）とスマホ（--px --py）を別に持つ
    const M = (path) => {
      const m = props.look?.move?.[path];
      return `${edit ? `data-mv="${path}"` : ''} ${m ? `data-moved style="--mx:${m.x}mm;--my:${m.y}mm;--px:${m.px}mm;--py:${m.py}mm"` : ''}`;
    };
    // still＝ボタンの中の文字など、外側ごと動かすもの
    const T = (path, tag, still) => {
      const value = get(props, path) ?? '';
      const mv = still ? '' : M(path);
      if (!edit) return value === '' ? '' : `<${tag} ${mv}>${esc(value)}</${tag}>`;
      return `<${tag} ${mv} data-t="${path}" contenteditable="plaintext-only" spellcheck="false">${esc(value)}</${tag}>`;
    };
    return {
      edit, src, T, M,
      home: exporting ? doc.pages[0].file : `#page-${doc.pages[0].id}`,
      href: (to) => esc(linkTo(to, exporting)),
      I: (path, label, still) => {
        const url = src(get(props, path));
        return `<div class="ph ${url ? 'has' : ''}" ${still ? '' : M(path)} ${edit ? `data-img="${path}"` : ''}>${url ? `<img src="${esc(url)}" alt="">` : ''}${edit ? `<button type="button" class="pick" data-pick="${path}">${url ? '写真を変える' : label ? `${esc(label)}を入れる` : '＋'}</button>` : ''}</div>`;
      },
      B: (path, to) => (get(props, path) ? `<a class="btn" ${M(path)} href="${esc(linkTo(get(props, to), exporting))}">${T(path, 'span', true)}</a>` : ''),
    };
  }
  function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }
  // その色の上に置く文字の色（白を優先し、読みにくいときは黒）
  const onColor = (hex) => (contrast(hex, '#ffffff') >= 3.4 ? '#ffffff' : '#141414');
  const siteClass = () => {
    const t = doc.theme;
    const taste = t.taste ? `taste ${t.tasteBg ? 't-bg' : ''} ${t.tastePhoto ? 't-photo' : ''} ${t.tasteMove ? 't-move' : ''}` : '';
    return `site font-${t.font} ${t.head ? `head-${t.head}` : ''} hv-${t.hover} ph-${t.photo} ${t.skin ? `rk-${t.skin}` : ''} ${taste}`;
  };
  const looks = () => [doc.header, doc.footer, ...doc.pages.flatMap((p) => p.blocks.map((b) => b.props))].map((p) => p.look);
  const partTastes = () => [...new Set(looks().map((l) => l.taste).filter(Boolean))].map(tasteOf);
  const siteFonts = () => [...new Set([doc.theme.font, doc.theme.head, ...looks().map((l) => l.font), ...partTastes().flatMap((t) => [t.font, t.head])].filter(Boolean))];
  const lookCss = () => [fontCss(siteFonts()), tasteCss(doc.theme.taste, colorsOf(doc.theme)), ...partTastes().map((t) => tasteCss(t.id, t.colors, `.site .pt-${t.id}`))].join('\n');
  const siteVars = (t = doc.theme) => {
    return `--accent:${t.accent};--on:${onColor(t.accent)};--sub:${t.sub};--onsub:${onColor(t.sub)};--bg:${t.bg};--fg:${t.fg};--r:${t.radius}px`;
  };
  // パーツごとの色の指定。何も指定していなければ全体の配色に従う
  const toneOf = (props) => (props.look.bg ? 'custom' : props.tone ?? 'plain');
  const skinOf = ({ look }) => (look.skin === 'none' ? '' : look.skin || (look.taste ? tasteOf(look.taste).skin : doc.theme.skin) || '');
  function lookClass(props) {
    const { look } = props;
    const t = tasteOf(look.taste);
    const skin = skinOf(props);
    const plain = ['plain', 'soft'].includes(toneOf(props));
    return [
      t && `pt-${t.id} t-photo t-move ${plain ? 'pt t-bg' : ''}`,
      skin && `sk-${skin} ${NOBOX.includes(skin) ? '' : 'bx'} ${!look.skin && !t && plain ? 'inh' : ''}`,
      look.font ? `pf-${look.font} hf-${look.font}` : t && `pf-${t.font} hf-${t.head || t.font}`,
      look.r && 'rr', look.pad && `pd-${look.pad}`, look.size && `sz-${look.size}`, look.al && `al-${look.al}`, look.loop && `lp-${look.loop}`,
    ].filter(Boolean).join(' ');
  }
  function lookStyle(props) {
    const { bg, fg, accent, r } = props.look;
    const css = [];
    const t = tasteOf(props.look.taste);
    const own = props.look.skin && props.look.skin !== 'none'; // デザインをパーツごとに選んだときは、そのデザインの下地の色を使う
    if (t) css.push(`--accent:${t.colors.accent}`, `--on:${onColor(t.colors.accent)}`, `--sub:${t.colors.sub}`, `--onsub:${onColor(t.colors.sub)}`, `--r:${t.radius}px`);
    if (!own && (t || skinOf(props))) css.push(`--bg:${(t?.colors ?? doc.theme).bg}`, `--fg:${(t?.colors ?? doc.theme).fg}`);
    if (r) css.push(`--r:${r}px`);
    if (bg) css.push(`--bg:${bg}`, `--fg:${fg || onColor(bg)}`);
    else if (fg) css.push(toneOf(props) === 'plain' || toneOf(props) === 'soft' ? `--fg:${fg}` : '', `color:${fg}`);
    if (accent) css.push(`--accent:${accent}`, `--on:${onColor(accent)}`);
    return css.filter(Boolean).join(';');
  }

  // 波や斜めの区切りは、すぐ下のブロックの背景と同じ色にして、つながって見えるようにする
  function edgeColor(b) {
    const { blocks } = doc.pages.find((p) => p.blocks.includes(b)) ?? page();
    const next = blocks[blocks.indexOf(b) + 1];
    if (b.props.look.accent || !next) return b.props.look.accent || 'var(--soft)';
    return { accent: doc.theme.accent, sub: doc.theme.sub, dark: '#161616', custom: next.props.look.bg }[toneOf(next.props)] ?? 'var(--soft)';
  }
  function blockHtml(b, opt) {
    const def = PARTS[b.type];
    const { look } = b.props;
    const motion = look.motion || doc.theme.motion;
    const still = motion === 'none' || def.cls === 'is-float' || b.type === 'divider';
    const fx = look.fx ? `<div class="fx fx-${look.fx}" aria-hidden="true"><i></i><i></i><i></i></div>` : '';
    const attrs = opt.sample ? '' : `id="b-${b.id}" ${still ? '' : `data-anim="${motion}"`} ${opt.edit ? `data-id="${b.id}"` : ''}`;
    return `<section class="sec tone-${look.taste && toneOf(b.props) === 'soft' ? 'plain' : toneOf(b.props)} ${def.wide ? 'is-wide' : ''} ${def.cls ?? ''} sp-${look.speed || 'm'} ${lookClass(b.props)} ${opt.edit ? 'blk' : ''}" style="${lookStyle(b.props)}${b.type === 'divider' ? `;--edge:${edgeColor(b)}` : ''}" ${attrs}>${fx}<div class="in">${opt.body ?? def.render(b.props, kit(b.props, opt))}</div></section>`;
  }
  const headerHtml = (opt) => `<header class="site-top ${doc.header.sticky ? 'is-sticky' : ''} ${lookClass(doc.header)} ${opt.edit ? 'blk' : ''}" style="${lookStyle(doc.header)}" ${opt.edit ? 'data-id="header"' : ''}>${HEADER.render(doc.header, kit(doc.header, opt))}</header>`;
  const footerHtml = (opt) => `<footer class="site-bottom tone-${toneOf(doc.footer)} ${lookClass(doc.footer)} ${opt.edit ? 'blk' : ''}" style="${lookStyle(doc.footer)}" ${opt.edit ? 'data-id="footer"' : ''}>${FOOTER.render(doc.footer, kit(doc.footer, opt))}</footer>`;
  const pageHtml = (p, opt) => `${headerHtml(opt)}<main>${p.blocks.map((b) => blockHtml(b, opt)).join('')}</main>${footerHtml(opt)}`;

  const KEEP = '[data-slider], [data-tabs]';
  // 編集中に、選んだ動きを1回だけ再生して見せる
  function playMotion(id) {
    const all = id ? [$(`.sec[data-id="${id}"]`, frame)] : $$('.sec', frame);
    const els = all.filter((el) => el?.dataset.anim);
    els.forEach((el) => { el.classList.remove('is-in'); el.classList.add('anim'); });
    void frame.offsetWidth;
    setTimeout(() => {
      els.forEach((el) => el.classList.add('is-in'));
      setTimeout(() => els.forEach((el) => el.classList.remove('anim', 'is-in')), 2600);
    }, 60);
  }
  function renderPage() {
    const nows = new Map($$(KEEP, frame).map((el) => [el.closest('.sec').id, el.dataset.now]));
    const css = lookCss();
    if (tasteStyle.textContent !== css) tasteStyle.textContent = css;
    useFonts(siteFonts());
    frame.className = `frame ${siteClass()}`;
    frame.style.cssText = siteVars();
    frame.innerHTML = pageHtml(page(), { edit: !preview });
    if (!page().blocks.length) $('main', frame).innerHTML = '<p class="blank">左の「パーツ」から、最初のブロックを選んでください</p>';
    nows.forEach((now, id) => { const el = $(`#${id} :is(${KEEP})`, frame); if (el) el.dataset.now = now; });
    siteRuntime(frame, preview);
    siteEffects(frame, preview);
    siteUi(frame, preview);
    siteFun(frame, preview);
    markSelected();
    fit();
  }
  // 1つのブロックだけ描き直す（文字を打つたびに全体を描き直さないため）
  function renderTarget(id) {
    const old = $(`[data-id="${id}"]`, frame);
    if (!old) return;
    const now = $(KEEP, old)?.dataset.now;
    const box = document.createElement('div');
    const opt = { edit: true };
    box.innerHTML = id === 'header' ? headerHtml(opt) : id === 'footer' ? footerHtml(opt) : blockHtml(target(id).block, opt);
    if (now) { const s = $(KEEP, box); if (s) s.dataset.now = now; }
    siteRuntime(box, false);
    siteEffects(box, false);
    siteUi(box, false);
    siteFun(box, false);
    old.replaceWith(box.firstElementChild);
    markSelected();
  }
  function markSelected() {
    $$('.grip', frame).forEach((g) => g.remove());
    $$('.blk', frame).forEach((el) => el.classList.toggle('is-sel', el.dataset.id === sel));
    $$('.is-obj', frame).forEach((x) => x.classList.remove('is-obj'));
    if (tune.on && tune.key) $(`.blk[data-id="${sel}"] [data-mv="${tune.key}"]`, frame)?.classList.add('is-obj');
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
    pin();
  }
  // 縮小表示の中では position: sticky の位置がずれるので、プレビュー中は自分で計算して固定する
  function pin() {
    const top = $('.site-top.is-sticky', frame);
    const bottom = $('.is-float', frame);
    [top, bottom].forEach((el) => { if (el) el.style.transform = ''; });
    if (!preview) return;
    const scale = 1 / Number(frame.style.getPropertyValue('--inv'));
    const view = stage.getBoundingClientRect();
    if (top) top.style.transform = `translateY(${Math.max(0, view.top - top.getBoundingClientRect().top) / scale}px)`;
    if (bottom) bottom.style.transform = `translateY(${Math.min(0, view.bottom - bottom.getBoundingClientRect().bottom) / scale}px)`;
  }
  stage.addEventListener('scroll', pin, { passive: true });
  new ResizeObserver(fit).observe(stage);
  new ResizeObserver(fit).observe(frame);

  /* ---------- 左：構成とパーツ ---------- */
  function renderPages() {
    const el = $('[data-pages]');
    el.innerHTML = doc.kind === 'lp' ? '' : `${doc.pages.map((p) => `<button type="button" data-page="${p.id}" aria-pressed="${p.id === page().id}">${esc(p.name)}</button>`).join('')}<button type="button" data-act="addpage">＋ ページ</button>`;
  }
  function renderOutline() {
    const row = (id, name, attrs = '') => `<li ${attrs} ${sel === id ? 'aria-current="true"' : ''}><button type="button" data-select="${id}">${esc(name)}</button></li>`;
    outline.innerHTML = [
      row('', 'サイト全体', 'class="is-fixed"'),
      row('header', 'ヘッダー・メニュー', 'class="is-fixed"'),
      ...page().blocks.map((b, i) => row(b.id, PARTS[b.type].name, `draggable="true" data-index="${i}" data-move="${b.id}"`)),
      row('footer', 'フッター', `class="is-fixed" data-index="${page().blocks.length}"`),
    ].join('');
  }
  function renderPalette() {
    const groups = Map.groupBy ? Map.groupBy(Object.entries(PARTS), ([, p]) => p.group) : Object.entries(PARTS).reduce((m, e) => m.set(e[1].group, [...(m.get(e[1].group) ?? []), e]), new Map());
    // お客さん向けの分類は、ふつうのブロックと小さなパーツの間に置く
    const order = ['ファーストビュー', '内容を伝える', '信頼を伝える', '行動につなげる', 'キャンペーン・お楽しみ', '飲食・お店'];
    const rank = ([name]) => (order.includes(name) ? order.indexOf(name) : order.length);
    $('[data-palette]').innerHTML = [...groups].sort((a, b) => rank(a) - rank(b)).map(([name, parts]) => `<details class="group"><summary><i aria-hidden="true"></i><span>${esc(name)}</span><small>${parts.length}</small></summary><div>${parts.map(([key, p]) => `<button type="button" draggable="true" data-part="${key}" data-words="${esc(`${p.name} ${p.hint} ${p.group}`)}" title="${esc(p.hint)}"><svg viewBox="0 0 40 30" aria-hidden="true">${p.icon}</svg>${esc(p.name)}</button>`).join('')}</div></details>`).join('');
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
      case 'select': return `<label class="field">${label}<select data-path="${path}">${f.options.map(([v, l]) => `<option value="${v}" ${String(value ?? '') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
      case 'date': return `<label class="field">${label}<input type="date" data-path="${path}" value="${esc(value)}"></label>`;
      case 'icon': return `<div class="field">${label}<div class="icons">${Object.entries(ICONS).map(([k, d]) => `<button type="button" data-icon="${k}" data-at="${path}" aria-label="アイコン ${k}" aria-pressed="${k === value}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></button>`).join('')}</div></div>`;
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
      case 'cards': return `<div class="field">${label}${motionCards(path, f.kind, f.options, String(value ?? ''))}</div>`;
      default: return '';
    }
  }
  // 動きの見本をカードで並べる。options = [[値, 名前, 見本にする動き]]
  function motionCards(path, kind, options, value) {
    const bars = '<i></i><i></i><i></i>';
    const demo = (id) => ({
      enter: `<span class="mo mo-${id}"><b>${bars}</b></span>`,
      hover: `<span class="mo mo-h-${id}"><u></u></span>`,
      photo: `<span class="mo mo-p-${id}"><s></s></span>`,
      loop: `<span class="mo mo-l-${id}"><b>${bars}</b></span>`,
      speed: `<span class="mo mo-s-${id}"><em></em></span>`,
      swipe: `<span class="mo mo-w-${id}"><s></s></span>`,
      fx: `<span class="mo mo-fx"><span class="site" style="${siteVars()}"><span class="fx ${id ? `fx-${id}` : ''}">${bars}</span></span></span>`,
    })[kind];
    return `<div class="mcards">${options.map(([v, name, show]) => `<button type="button" data-set="${path}" data-value="${v}" aria-pressed="${v === value}">${demo(show ?? v)}${esc(name)}</button>`).join('')}</div>`;
  }
  const chips = (path, label, options, value = '') => `<div class="field"><span>${label}</span><div class="chips">${options.map(([v, name]) => `<button type="button" data-set="${path}" data-value="${v}" aria-pressed="${v === value}">${name}</button>`).join('')}</div></div>`;
  // 色を1つ選ぶ欄。押すとカラーパレットが開く
  function colorHtml(path, label, value, fallback) {
    const shown = value || fallback;
    const { theme } = doc;
    const chip = (c, name = c) => `<button type="button" data-color="${c}" data-at="${path}" style="background:${c}" aria-label="${esc(name)}" title="${esc(name)}" aria-pressed="${c === value}"></button>`;
    return `<details class="color" data-cp="${path}" ${openColor === path ? 'open' : ''}><summary><i style="background:${shown}"></i><span>${esc(label)}</span><small>${value ? value : '全体に合わせる'}</small></summary>
      <div class="pop"><p>このサイトの色</p><div class="mine">${chip(theme.accent, 'メイン')}${chip(theme.sub, 'サブ')}${chip(theme.bg, '背景')}${chip(theme.fg, '文字')}</div>
      <p>カラーパレット</p><div class="swatches">${SWATCHES.map((c) => chip(c)).join('')}</div>
      <div class="free"><input type="color" data-path="${path}" value="${shown}" aria-label="自由に色を選ぶ"><input type="text" data-hex="${path}" value="${shown}" maxlength="7" spellcheck="false" aria-label="色番号">${path.startsWith('look.') && value ? `<button type="button" class="small" data-clear="${path}">全体に合わせる</button>` : ''}</div></div></details>`;
  }
  function warning() {
    const t = sel ? target()?.props.look : null;
    const bg = t?.bg || (!t || ['plain', undefined].includes(target().props.tone) ? doc.theme.bg : '');
    const fg = t ? t.fg : doc.theme.fg;
    return bg && fg && contrast(bg, fg) < 4.5 ? '背景と文字の色が近く、読みにくい組み合わせです。' : '';
  }
  const warnHtml = () => `<p class="warn" data-warn>${warning()}</p>`;
  function colorPanel(t) {
    const { props } = t;
    const { theme } = doc;
    const tones = [['plain', 'なし', theme.bg], ['soft', 'うすい色', `color-mix(in srgb, ${theme.accent} 9%, ${theme.bg})`], ['accent', 'メイン', theme.accent], ['sub', 'サブ', theme.sub], ['dark', '黒', '#161616']];
    return `${props.tone === undefined ? '' : `<div class="field"><span>背景</span><div class="tones">${tones.map(([k, name, c]) => `<button type="button" data-tone="${k}" aria-pressed="${!props.look.bg && props.tone === k}"><i style="background:${c}"></i>${name}</button>`).join('')}</div></div>`}
      <h3>このパーツだけの色</h3>
      ${colorHtml('look.bg', '背景', props.look.bg, theme.bg)}${colorHtml('look.fg', '文字', props.look.fg, theme.fg)}${colorHtml('look.accent', 'ボタン・飾り', props.look.accent, theme.accent)}${warnHtml()}`;
  }
  function motionPanel(t) {
    const { look } = t.props;
    const now = doc.theme.motion;
    const name = MOTIONS.find(([k]) => k === now)[1];
    return `<h3>現れる動き</h3>${motionCards('look.motion', 'enter', [['', `全体に合わせる（${name}）`, now], ...MOTIONS], look.motion ?? '')}
      <h3>動きの速さ</h3>${motionCards('look.speed', 'speed', [['s', SPEEDS[0][1]], ['', SPEEDS[1][1]], ['l', SPEEDS[2][1]]], look.speed ?? '')}<button type="button" class="small" data-play>もう一度見る</button>
      <h3>ずっと続く動き</h3>${motionCards('look.loop', 'loop', LOOPS, look.loop ?? '')}
      <h3>背景の動き・模様</h3>${motionCards('look.fx', 'fx', FX, look.fx ?? '')}`;
  }

  /* ---------- パーツごとのデザイン ---------- */
  const SAMPLE = '<div class="u-box"><h3>みほん</h3><div class="ui"><span class="u-b">ボタン</span><span class="u is-on">1</span><span class="u">2</span></div></div>';
  // デザインの見本。小さなパーツは、いま選んでいるもの自体をそのデザインで描く。scope：'part' か 'all'（サイト全体）
  function skinCards(scope, props, block) {
    const real = block && PARTS[block.type].small && !PARTS[block.type].big;
    const now = props.look.skin ?? '';
    const card = ([id, name]) => {
      const b = { id: '', type: real ? block.type : 'text', props: { ...props, look: { ...props.look, skin: id } } };
      return `<div class="skin" ${now === id ? 'aria-current="true"' : ''}><div class="skv" inert aria-hidden="true"><div class="${siteClass()}" style="${siteVars()}">${blockHtml(b, { sample: true, ...(real ? {} : { body: SAMPLE }) })}</div></div><button type="button" data-skin="${id}" data-scope="${scope}" aria-pressed="${now === id}">${esc(name)}</button></div>`;
    };
    const first = scope === 'all' ? [['', 'なし']] : [['', '全体に合わせる'], ...(doc.theme.skin ? [['none', 'なし']] : [])];
    return `<div class="skins" data-skins>${[...first, ...SKINS.map((s) => [s.id, s.name])].map(card).join('')}</div>`;
  }
  // 見本の大きさを、カードの幅に合わせる
  function fitSkins() {
    const box = $('[data-skins]', right);
    if (!box) return;
    siteEffects(box, false);
    siteUi(box, false);
    $$('.skv', box).forEach((v) => {
      const k = v.clientWidth / 390;
      if (!k) return; // 欄が隠れているとき。show() で測り直す
      v.firstElementChild.style.transform = `scale(${k})`;
      v.style.height = `${Math.min(170, Math.max(56, v.firstElementChild.offsetHeight * k))}px`;
    });
  }
  const fold = (key, title, body, now) => `<details class="fold" data-fold="${key}" ${opened.has(key) ? 'open' : ''}><summary><span>${title}</span><small>${esc(now)}</small></summary>${opened.has(key) ? body() : ''}</details>`;
  const fontName = (k) => (BASE[k] ?? FONTS[k])?.[0] ?? '';
  function fontCards(attr, value) {
    useFonts(Object.keys(FONTS));
    return FONT_GROUPS.map(([name, list]) => `<h4>${name}</h4><div class="fonts">${list.map((k) => `<button type="button" ${attr(k)} aria-pressed="${k === value}"><b style="font-family:${esc((BASE[k] ?? FONTS[k])[1])}">あア永 Ag</b><span>${fontName(k)}</span></button>`).join('')}</div>`).join('');
  }
  function designPanel(t) {
    const { props, def, block } = t;
    const { look } = props;
    const small = def.small && !def.big;
    const same = '全体に合わせる';
    const skins = sel === 'footer' ? '' : `<p class="help">押すと、このパーツだけのデザインが変わります。</p>${skinCards('part', props, block)}${skinOf(props) ? '<button type="button" class="small" data-skinall>このデザインを全部のパーツに使う</button>' : ''}<h3>形</h3>`;
    return `${skins}
      ${sel === 'footer' ? '' : chips('look.r', '角の丸み', [['', '全体'], ['0', 'なし'], ['8', '少し'], ['20', '中'], ['32', '大'], ['99', 'まる']], look.r)}
      ${small ? chips('look.size', '大きさ', [['s', '小'], ['', '中'], ['l', '大']], look.size) + chips('look.al', '位置', [['left', '左'], ['', '中央'], ['right', '右']], look.al) : ''}
      ${block && !def.wide && def.cls !== 'is-float' ? chips('look.pad', '上下の余白', [['', 'ふつう'], ['0', 'なし'], ['s', '狭い'], ['m', '中'], ['l', '広い']], look.pad) : ''}
      ${fold('font', 'このパーツのフォント', () => `<button type="button" class="small" data-set="look.font" data-value="">${same}</button>${fontCards((k) => `data-set="look.font" data-value="${k}"`, look.font)}`, look.font ? fontName(look.font) : same)}
      ${sel === 'footer' ? '' : fold('taste', 'このパーツのテイスト', () => `<button type="button" class="small" data-ptaste="">${same}</button>${tasteCards('data-ptaste', look.taste)}`, look.taste ? tasteOf(look.taste).name : same)}`;
  }
  function fontPanel() {
    const { theme } = doc;
    return `<p class="help">押すと、サイト全体の文字に反映されます。英字の書体を選ぶと、日本語はゴシックか明朝で表示されます。</p>
      <div class="switch" role="group" aria-label="書体を変える範囲">${[['all', 'すべて'], ['head', '見出しだけ'], ['body', '本文だけ']].map(([k, n]) => `<button type="button" data-fontfor="${k}" aria-pressed="${k === fontFor}">${n}</button>`).join('')}</div>
      ${fontCards((k) => `data-font="${k}"`, fontFor === 'head' ? theme.head || theme.font : theme.font)}`;
  }
  // 「すべて」は、見出しやパーツごとに変えていた書体もそろえる
  function applyFont(k) {
    const { theme } = doc;
    if (fontFor === 'head') theme.head = k;
    else if (fontFor === 'body') { theme.head ||= theme.font; theme.font = k; } else {
      theme.font = k;
      theme.head = '';
      looks().forEach((l) => { l.font = l.taste ? k : ''; });
    }
  }
  function applySkin(id, scope) {
    const { theme } = doc;
    if (scope === 'part') { target().props.look.skin = id; return; }
    theme.skin = id;
    Object.assign(theme, SKINS.find((s) => s.id === id)?.base ?? {}); // 白黒の凹凸など、下地の色が決まっているもの
  }
  // テイストの見本。サイトと同じ CSS で、小さなページとして描く
  let sampleStyle = null;
  function tasteCards(attr, value) {
    if (!sampleStyle) {
      sampleStyle = document.createElement('style');
      sampleStyle.textContent = `${fontCss(TASTES.flatMap((t) => [t.font, t.head]))}\n${TASTES.map((t) => tasteCss(t.id, t.colors, `.site.tv-${t.id}`, false)).join('')}`;
      document.head.append(sampleStyle);
    }
    useFonts(TASTES.map((t) => t.head || t.font));
    const card = (t) => `<button type="button" ${attr}="${t.id}" aria-pressed="${value === t.id}" title="${esc(t.hint)}"><span class="tv" aria-hidden="true"><span class="site tv-${t.id} t-bg font-${t.font} ${t.head ? `head-${t.head}` : ''}" style="${siteVars({ ...t.colors, radius: t.radius })}"><span class="sv ${t.skin ? `sk-${t.skin}` : ''}"><span class="s-head"><h2>みほん</h2></span><span class="btn">みる</span></span></span></span>${esc(t.name)}</button>`;
    return GROUPS.map((g) => `<h3>${esc(g)}</h3><div class="tastes">${TASTES.filter((t) => t.group === g).map(card).join('')}</div>`).join('');
  }
  function tastePanel() {
    const { theme } = doc;
    const now = tasteOf(theme.taste);
    return `<p class="help">選ぶと、色・書体・質感・動きがまとめて変わります。文章と写真はそのままです。</p>
      <div class="taste-now"><b>${now ? esc(now.name) : 'テイストなし'}</b>${now ? `<p>${esc(now.hint)}</p>${TASTE_FIELDS.map((f) => fieldHtml(f, theme)).join('')}<p>色は「色」、書体は「フォント」の欄で、このあと変えられます。</p><button type="button" class="small" data-taste="">テイストを外す</button>` : ''}</div>
      ${tasteCards('data-taste', theme.taste)}`;
  }
  function applyTaste(id) {
    const { theme } = doc;
    const t = tasteOf(id);
    if (t) {
      if (!theme.taste) theme.before = Object.fromEntries(LOOK.map((k) => [k, theme[k]])); // 外したときに戻せるように
      Object.assign(theme, t.colors, { taste: id, font: t.font, head: t.head, radius: t.radius, motion: t.motion, hover: t.hover, skin: t.skin });
    } else {
      Object.assign(theme, theme.before ?? {}, { taste: '' });
      delete theme.before;
    }
  }
  function themePanel() {
    if (panel === 'taste') return tastePanel();
    if (panel === 'font') return fontPanel();
    const p = page();
    const { theme } = doc;
    const same = (x) => ['accent', 'sub', 'bg', 'fg'].every((k) => x[k] === theme[k]);
    const part = (...keys) => THEME.filter((f) => keys.includes(f.key)).map((f) => fieldHtml(f, theme)).join('');
    if (panel === 'color') {
      return `<h3>配色セット</h3><div class="palettes">${PALETTES.map((x, i) => `<button type="button" data-palette="${i}" aria-pressed="${same(x)}"><span><i style="background:${x.accent}"></i><i style="background:${x.sub}"></i><i style="background:${x.bg}"></i><i style="background:${x.fg}"></i></span>${esc(x.name)}</button>`).join('')}</div>
        <h3>1色ずつ決める</h3>${colorHtml('accent', 'メイン', theme.accent)}${colorHtml('sub', 'サブ', theme.sub)}${colorHtml('bg', '背景', theme.bg)}${colorHtml('fg', '文字', theme.fg)}${warnHtml()}`;
    }
    if (panel === 'motion') return `${part('motion')}<button type="button" class="small" data-play>もう一度見る</button><h3>触れたときの反応</h3>${part('hover', 'photo')}<p class="help">触れたときの反応は、ページの上でそのまま試せます。</p>`;
    return `${part('radius')}<h3>パーツのデザイン（全体）</h3>${skinCards('all', { tone: 'plain', look: { skin: theme.skin } })}${doc.kind === 'site' ? `<h3>いま開いているページ</h3><label class="field"><span>ページの名前</span><input type="text" data-pagename value="${esc(p.name)}"></label>${doc.pages.length > 1 ? '<button type="button" class="small" data-act="delpage">このページを削除</button>' : ''}` : ''}`;
  }
  function renderSettings() {
    const t = sel ? target() : null;
    const tabs = t ? [['design', 'デザイン'], ['content', '内容'], ['color', '色'], ...(t.block ? [['motion', '動き']] : [])]
      : [['taste', 'テイスト'], ['font', 'フォント'], ['color', '色'], ['motion', '動き'], ['content', '基本']];
    if (!tabs.some(([k]) => k === panel)) panel = 'content';
    const body = !t ? themePanel()
      : panel === 'design' ? designPanel(t) : panel === 'color' ? colorPanel(t)
        : panel === 'motion' ? motionPanel(t)
          : `<p class="help">${esc(t.def.note ?? '文字は、ページの上で直接書き換えることもできます。')}</p>${t.def.fields.filter((f) => f.key !== 'tone').map((f) => fieldHtml(f, t.props)).join('')}`;
    const top = right.scrollTop;
    right.innerHTML = `<h2>${t ? esc(t.def.name) : 'サイト全体'}</h2><div class="switch" role="group" aria-label="設定の種類">${tabs.map(([k, l]) => `<button type="button" data-panel="${k}" aria-pressed="${k === panel}">${l}</button>`).join('')}</div>${body}`;
    fitSkins();
    right.scrollTop = top;
  }
  function renderAll() {
    renderPages();
    renderOutline();
    renderPage();
    renderSettings();
    renderTune();
    syncHistory();
  }

  function select(id, { scroll = false, settings = true } = {}) {
    if (sel !== id) {
      sel = id;
      lastTag = '';
      tune.key = '';
      renderTune();
      markSelected();
      renderOutline();
      if (settings) { renderSettings(); right.scrollTop = 0; }
    }
    if (scroll && id) $(`[data-id="${id}"]`, frame)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------- 微調整 ---------- */
  // クリックで選んだ物（文字・写真・ボタン）を、mm 単位でずらす。ずらした分は look.move に持つ
  const axes = () => (device === 'phone' ? ['px', 'py'] : ['x', 'y']);
  const moveOf = () => target()?.props.look.move?.[tune.key] ?? { x: 0, y: 0, px: 0, py: 0 };
  const canTune = () => tune.on && tune.key && $(`.blk[data-id="${sel}"] [data-mv="${tune.key}"]`, frame);
  function objectName() {
    const [key, i, sub] = tune.key.split('.');
    const f = target().def.fields.find((x) => x.key === key);
    const name = (sub ? f?.fields.find((x) => x.key === sub) : f)?.label ?? '文字';
    return `${name.replace(/（.*）|の文字$/g, '')}${sub ? `（${Number(i) + 1}つ目）` : ''}`;
  }
  function renderTune() {
    const bar = $('[data-tune]');
    document.body.classList.toggle('is-tune', tune.on && !preview);
    if (!tune.on) {
      bar.innerHTML = '<button type="button" class="t-open" data-act="tune" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>微調整</button>';
      return;
    }
    const ready = canTune();
    const [ax, ay] = axes();
    const m = moveOf();
    const off = ready ? '' : 'disabled';
    const arrow = (k, name, sign) => `<button type="button" data-nudge="${k}" aria-label="${name}へ動かす" ${off}>${sign}</button>`;
    bar.innerHTML = `<p class="t-name"><b>${ready ? esc(objectName()) : '動かしたい物をクリック'}</b><span>${ready ? (device === 'phone' ? 'スマホでの位置' : 'PC・タブレットでの位置') : '文字・写真・ボタンを選べます'}</span></p>
      <div class="t-pad">${arrow('left', '左', '←')}${arrow('up', '上', '↑')}${arrow('down', '下', '↓')}${arrow('right', '右', '→')}</div>
      <div class="seg t-step" role="group" aria-label="1回に動かす幅（mm）">${[0.5, 1, 5, 10].map((n) => `<button type="button" data-step-mm="${n}" aria-pressed="${n === tune.step}">${n}</button>`).join('')}<span>mm</span></div>
      <label>横<input type="number" step="0.5" min="-150" max="150" data-axis="0" value="${m[ax]}" ${off}></label><label>縦<input type="number" step="0.5" min="-150" max="150" data-axis="1" value="${m[ay]}" ${off}></label>
      <button type="button" class="t-reset" data-tune-reset ${ready && (m[ax] || m[ay]) ? '' : 'disabled'}>元の位置へ</button>
      <button type="button" class="t-close" data-act="tune" aria-label="微調整を閉じる" aria-expanded="true">×</button>`;
  }
  function putObject(dx, dy) {
    if (!canTune()) return;
    const { look } = target().props;
    const [ax, ay] = axes();
    const round = (n) => Math.round(Math.max(-150, Math.min(150, Number(n) || 0)) * 10) / 10;
    const m = { ...moveOf(), [ax]: round(dx), [ay]: round(dy) };
    look.move = { ...look.move, [tune.key]: m };
    if (!m.x && !m.y && !m.px && !m.py) delete look.move[tune.key];
    record(`${sel}/move/${tune.key}`);
    renderTarget(sel);
  }
  function nudge(dir) {
    const [ax, ay] = axes();
    const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    const m = moveOf();
    putObject(m[ax] + dx * tune.step, m[ay] + dy * tune.step);
    // ボタンを作り直さず数字だけ変える（続けて押せるように）
    const now = moveOf();
    $$('[data-tune] [data-axis]').forEach((el, i) => { el.value = now[axes()[i]]; });
    $('[data-tune-reset]').disabled = !now[ax] && !now[ay];
  }
  // 項目を並べ替えたり消したりしたとき、ずらした分も同じ項目についていくようにする
  function shiftMoves(look, path, from, to) {
    if (!look?.move) return;
    look.move = Object.fromEntries(Object.entries(look.move).flatMap(([k, m]) => {
      if (!k.startsWith(`${path}.`)) return [[k, m]];
      const [i, ...rest] = k.slice(path.length + 1).split('.');
      const n = Number(i);
      if (to === null && n === from) return [];
      const next = to === null ? (n > from ? n - 1 : n) : n === from ? to : n === to ? from : n;
      return [[[path, next, ...rest].join('.'), m]];
    }));
  }
  $('[data-tune]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.nudge) nudge(b.dataset.nudge);
    if (b.dataset.stepMm) { tune.step = Number(b.dataset.stepMm); renderTune(); }
    if (b.dataset.tuneReset !== undefined) { putObject(0, 0); renderTune(); }
  });
  $('[data-tune]').addEventListener('change', (e) => {
    if (e.target.dataset.axis === undefined) return;
    putObject(...$$('[data-tune] [data-axis]').map((el) => el.value));
    renderTune();
  });
  frame.addEventListener('mousedown', (e) => { if (tune.on && !preview) e.preventDefault(); }); // 文字の入力を始めない
  document.addEventListener('keydown', (e) => {
    const dir = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
    if (!dir || !doc || preview || !canTune() || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    nudge(dir);
  });

  /* ---------- ブロックの操作 ---------- */
  // 「追いかけるボタン」は最後にないと追いかけないので、ほかのパーツはその手前に入れる
  function lastPlace() {
    const i = page().blocks.findIndex((b) => PARTS[b.type].cls === 'is-float');
    return i < 0 ? page().blocks.length : i;
  }
  function addPart(type, index) {
    const i = page().blocks.findIndex((b) => b.id === sel);
    const where = index ?? (sel === 'header' ? 0 : i < 0 ? page().blocks.length : i + 1);
    const block = newBlock(type);
    page().blocks.splice(Math.min(PARTS[type].cls === 'is-float' ? page().blocks.length : where, lastPlace()), 0, block);
    sel = block.id;
    panel = 'design'; // 足したら、すぐデザインを選べるように
    record();
    renderAll();
    right.scrollTop = 0;
    show('stage');
    $(`[data-id="${block.id}"]`, frame)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    toast(`「${PARTS[type].name}」を足しました。デザインは、設定の欄で選べます`);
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
    if (preview) { if (a?.hasAttribute('href')) follow(a); return; }
    const act = e.target.closest('[data-block]');
    if (act) { blockAct(act.dataset.block); return; }
    const blk = e.target.closest('.blk');
    if (!blk) return;
    const picker = e.target.closest('[data-pick]');
    select(blk.dataset.id);
    if (tune.on) {
      tune.key = e.target.closest('[data-mv]')?.dataset.mv ?? '';
      renderTune();
      markSelected();
      return;
    }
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
  frame.addEventListener('submit', (e) => e.preventDefault()); // 編集中に検索や入力の Enter でページが読み直されるのを防ぐ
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
  const refresh = () => {
    if (!sel) { renderPage(); return; }
    const css = lookCss();
    if (tasteStyle.textContent !== css) { tasteStyle.textContent = css; useFonts(siteFonts()); }
    renderTarget(sel);
    const above = page().blocks[page().blocks.findIndex((b) => b.id === sel) - 1];
    if (above?.type === 'divider') renderTarget(above.id);
  };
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
    if (el.dataset.hex) {
      if (!/^#[0-9a-f]{6}$/i.test(el.value)) return;
      set(settingsRoot(), el.dataset.hex, el.value.toLowerCase());
      record(`${sel}/${el.dataset.hex}`);
      refresh();
      syncColor(el);
      return;
    }
    if (!el.dataset.path) return;
    set(settingsRoot(), el.dataset.path, el.type === 'checkbox' ? el.checked : el.value);
    record(`${sel}/${el.dataset.path}`);
    refresh();
    if (el.type === 'color') syncColor(el);
    if (/motion$|speed$/.test(el.dataset.path)) playMotion(sel);
  });
  // 色を動かしている間は欄を作り直さず、見本と番号だけを合わせる
  function syncColor(el) {
    const box = el.closest('.color');
    $('summary i', box).style.background = el.value;
    $('summary small', box).textContent = el.value;
    $$('[data-hex], input[type=color]', box).forEach((x) => { if (x !== el) x.value = el.value; });
    $('[data-warn]', right).textContent = warning();
  }
  right.addEventListener('toggle', (e) => {
    const key = e.target.dataset.fold;
    if (key) {
      if (e.target.open === opened.has(key)) return;
      if (e.target.open) { opened.add(key); renderSettings(); } else opened.delete(key);
      return;
    }
    if (!e.target.matches('.color')) return;
    if (e.target.open) {
      openColor = e.target.dataset.cp;
      $$('.color[open]', right).forEach((d) => { if (d !== e.target) d.open = false; });
    } else if (openColor === e.target.dataset.cp && e.target.isConnected) openColor = '';
  }, true);
  right.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.pick) { pick(sel, d.pick); return; }
    if (d.panel) { panel = d.panel; renderSettings(); right.scrollTop = 0; return; }
    if (d.play !== undefined) { playMotion(sel); return; }
    if (d.fontfor) { fontFor = d.fontfor; renderSettings(); return; }
    if (d.set) {
      set(settingsRoot(), d.set, d.value);
      record();
      refresh();
      renderSettings();
      if (/motion$|speed$/.test(d.set)) playMotion(sel);
      return;
    }
    if (d.skinall !== undefined) {
      applySkin(skinOf(target().props), 'all');
      looks().forEach((l) => { l.skin = ''; });
      record();
      renderAll();
      toast('全部のパーツに使いました（↶ で戻せます）');
      return;
    }
    if (d.color) set(settingsRoot(), d.at, d.color);
    else if (d.font) applyFont(d.font);
    else if (d.skin !== undefined) applySkin(d.skin, d.scope);
    else if (d.ptaste !== undefined) Object.assign(target().props.look, { taste: d.ptaste, skin: '', font: '', bg: '', fg: '', accent: '', r: '' });
    else if (d.icon) set(settingsRoot(), d.at, d.icon);
    else if (d.taste !== undefined) applyTaste(d.taste);
    else if (d.palette) Object.assign(doc.theme, colorsOf(PALETTES[d.palette]));
    else if (d.tone) { const t = target().props; t.tone = d.tone; t.look.bg = ''; t.look.fg = ''; }
    else if (d.clear) set(settingsRoot(), d.clear, '');
    else if (d.automenu) set(settingsRoot(), d.automenu, autoMenu(doc.kind, doc.pages));
    else if (d.list) {
      const items = get(settingsRoot(), d.at);
      const i = Number(d.i);
      if (d.list === 'add') items.push(target().def.fields.find((f) => f.key === d.at).item());
      const { look } = settingsRoot();
      if (d.list === 'del') { items.splice(i, 1); shiftMoves(look, d.at, i, null); }
      if (d.list === 'up') shiftMoves(look, d.at, i, i - 1);
      if (d.list === 'down') shiftMoves(look, d.at, i, i + 1);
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
    if (pane === 'right') fitSkins();
  }
  const acts = {
    tune: () => {
      tune.on = !tune.on;
      tune.key = '';
      if (frame.contains(document.activeElement)) document.activeElement.blur();
      renderTune();
      markSelected();
    },
    // 保存が返ってこなくても、必ず最初の画面へ移る
    home: async () => { await Promise.race([saveNow(), new Promise((r) => setTimeout(r, 1500))]); if (preview) acts.preview(); doc = null; openStart(); },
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
      renderTune();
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
      renderTune();
    } else if (d.start) start(el.closest('[data-kind]').dataset.kind, d.start);
  });
  $('[data-search]').addEventListener('input', (e) => {
    const word = e.target.value.trim().toLowerCase();
    $$('.group').forEach((g) => {
      const parts = $$('[data-part]', g);
      parts.forEach((b) => { b.hidden = !b.dataset.words.toLowerCase().includes(word); });
      g.hidden = parts.every((b) => b.hidden);
      g.open = word !== '' && !g.hidden; // 探している間は、見つかった分類を開いておく
    });
    $('[data-nohit]').hidden = $$('.group').some((g) => !g.hidden);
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
${fontHref(siteFonts()) ? `<link rel="stylesheet" href="${esc(fontHref(siteFonts()))}">\n` : ''}<style>html{scroll-behavior:smooth}body{margin:0}${SITE_CSS}${lookCss()}</style>
</head>
<body>
${filterSvg([...new Set([doc.theme.taste, ...partTastes().map((t) => t.id)].flatMap(siteFilters))])}<div class="${siteClass()}" style="${siteVars()}">
${pageHtml(p, { exporting: p.id, src })}
</div>
<script>(${siteRuntime.toString()})(document, true);(${siteEffects.toString()})(document, true);(${siteUi.toString()})(document, true);(${siteFun.toString()})(document, true);</script>
</body>
</html>
`;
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
  /* ---------- 始める ---------- */
  async function openStart() {
    document.body.classList.remove('is-edit', 'is-preview');
    editor.hidden = true;
    $('[data-start]').hidden = false;
    const saved = await store('docs', 'readonly', (s) => s.getAllKeys()).catch(() => []);
    $$('.ways[data-kind]').forEach((el) => {
      el.innerHTML = `${saved.includes(el.dataset.kind) ? '<button type="button" data-start="resume">前回の続きから</button>' : ''}<button type="button" data-start="ready">おすすめの構成で始める</button>${el.dataset.kind === 'lp' ? Object.entries(LP_SETS).map(([k, s]) => `<button type="button" data-start="set:${k}">${s.name}</button>`).join('') : ''}<button type="button" data-start="blank">まっさらから始める</button>`;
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
      doc = upgrade(saved);
    } else doc = createDoc(kind, way === 'blank', way.startsWith('set:') ? way.slice(4) : '');
    panel = way === 'resume' ? 'content' : 'taste';
    Object.assign(tune, { on: false, key: '' });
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
