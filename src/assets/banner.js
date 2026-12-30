// バナー制作の画面。サイズ・ひな形・パーツの定義は banner-data.js、テイストは tastes.js と banner-taste.js
// 編集中の表示と書き出す画像は、同じ paint() で描く（見たままの画像になる）
// 作ったものと写真は、このブラウザの中（IndexedDB）だけに保存する。どこにも送信しない
(() => {
  const { MEDIA, FONTS: OWN_FONTS, BOXES, WORDS, TEMPLATES, PARTS } = window.__BANNER__;
  const { PALETTES, SWATCHES, ICONS, esc } = window.__BUILDER__;
  const { zip, download, database } = window.__KIT__;
  const { TASTES, GROUPS, FONT_GROUPS, FONTS: WEB_FONTS, useFonts, find: tasteOf } = window.__TASTE__;
  const FONTS = { ...OWN_FONTS, ...Object.fromEntries(Object.entries(WEB_FONTS).map(([k, [name, family, , one]]) => [k, [name, family, one]])) };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PRESETS = MEDIA.flatMap((m) => m.sizes.map((s) => ({ ...s, media: m.name })));
  const store = database('studio-banner', ['docs', 'photos']);

  const MAX_PHOTO = 2600;
  const HISTORY = 60;
  const CLOSE = /^[、。，．・：；？！゛゜ヽヾゝゞ々ー）」』】〕〉》”’%％ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ,.!?:;)\]}〜…]/; // 行の頭に置かない文字
  const OPEN = /[（「『【〔〈《“‘([{]$/; // 行の終わりに置かない文字
  const TURN = /[ー―—–\-〜~…‥（）「」『』【】〔〕〈〉《》()[\]{}=＝:：;；A-Za-z0-9%.,/]/; // 縦書きで横に倒す文字

  const editor = $('[data-editor]');
  const stage = $('[data-stage]');
  const boardEl = $('[data-board]');
  const canvas = $('[data-canvas]');
  const over = $('[data-over]');
  const left = $('[data-left]');
  const right = $('[data-right]');
  const filePicker = $('[data-file]');
  const pen = document.createElement('canvas').getContext('2d'); // 文字の幅を測るためのもの

  let doc = null; // { id, name, theme, boards }
  let boardId = '';
  let sel = '';
  let side = 'tpl';
  let openColor = '';
  let scale = 1; // 画面での表示倍率
  let typing = ''; // 直接書き換え中の文字の id
  let guide = true;
  let past = [];
  let at = -1;
  let fileFor = ''; // 写真を選んだあとに入れる枠
  const photos = new Map(); // id → { blob, url, img }

  let toastTimer = 0;
  function toast(message) {
    const el = $('[data-toast]');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3400);
  }

  const board = () => doc.boards.find((b) => b.id === boardId) ?? doc.boards[0];
  const item = (id = sel) => board().items.find((i) => i.id === id);
  const presetOf = (b) => PRESETS.find((p) => p.id === b.preset) ?? { name: '自由なサイズ', media: '', view: Math.min(b.w, 390) };
  const boardName = (b) => { const p = presetOf(b); return p.media ? `${p.media.replace('サイトに出すディスプレイ広告', '広告')} ${p.name}` : `${b.w}×${b.h}`; };

  /* ---------- 色 ---------- */
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (c) => { const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const onColor = (hex) => (contrast(rgb(hex), [255, 255, 255]) >= 3.4 ? '#ffffff' : '#141414');
  const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return `#${x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, '0')).join('')}`; };
  // 'accent' などの名前で持っておくと、配色を変えたときに全部まとめて変わる
  function color(c) {
    const t = doc.theme;
    return { accent: t.accent, sub: t.sub, bg: t.bg, fg: t.fg, on: onColor(t.accent), onsub: onColor(t.sub), soft: mix(t.accent, t.bg, 0.12), white: '#ffffff', black: '#141414' }[c] ?? c;
  }
  const has = (c) => c && c !== 'none';

  /* ---------- 文字の組み立て ---------- */
  // 書体を決めていない文字は、テイストの書体で描く
  const taste = () => tasteOf(doc?.taste);
  const cvOf = () => taste()?.cv ?? {};
  const isTitle = (it) => it.role === 'title' || it.role === 'badge';
  function fontKey(it) {
    if (FONTS[it.font]) return it.font;
    const t = taste();
    return t ? (['title', 'badge', 'label', 'cta'].includes(it.role) && t.head) || t.font : 'gothic';
  }
  function fontOf(it, size = it.size) {
    const f = FONTS[fontKey(it)];
    const { light, black } = cvOf();
    const w = f[2] ? 400 : isTitle(it) && light ? 400 : it.black || (isTitle(it) && black) ? 900 : it.bold ? 700 : 400;
    return `${w} ${size}px ${f[1]}`;
  }
  const lsOf = (it) => it.ls ?? (it.role === 'title' ? cvOf().track : 0) ?? 0;
  function widthOf(it, str, size) {
    pen.font = fontOf(it, size);
    return pen.measureText(str).width + [...str].length * size * lsOf(it) / 100;
  }
  // 日本語は1文字ずつ、英単語はまとまりのまま折り返す
  function wrap(it, max, size) {
    const lines = [];
    let forced = 0;
    String(it.text).split('\n').forEach((row) => {
      forced += 1;
      const bits = row.match(/[A-Za-z0-9'’&%.,\-]+|\s+|[\s\S]/gu) ?? [''];
      const units = [];
      bits.forEach((b) => {
        const prev = units.at(-1);
        if (prev !== undefined && (CLOSE.test(b) || OPEN.test(prev))) units[units.length - 1] += b;
        else units.push(b);
      });
      let line = '';
      units.forEach((u) => {
        if (line.trim() && widthOf(it, (line + u).trimEnd(), size) > max) { lines.push(line.trimEnd()); line = u.trimStart(); } else line += u;
      });
      lines.push(line);
    });
    return { lines, broke: lines.length > forced };
  }
  const padOf = (it) => {
    if (!has(it.box)) return [0, 0];
    const m = Math.min(it.w, it.h);
    return { circle: [it.w * .15, it.h * .15], burst: [it.w * .2, it.h * .2], bubble: [m * .16, m * .12], ribbon: [m * .55, m * .14], pill: [m * .38, m * .12] }[it.box] ?? [m * .18, m * .12];
  };
  const bodyH = (it) => (it.box === 'bubble' ? it.h * .82 : it.h); // 吹き出しは、下の三角を除いた高さに置く
  function layout(it, size = it.size) {
    const [px, py] = padOf(it);
    const lh = it.lh ?? 1.5;
    if (it.vertical) {
      const step = size * (1 + lsOf(it) / 100);
      const per = Math.max(1, Math.floor((it.h - py * 2) / step + .01));
      const lines = String(it.text).split('\n').flatMap((r) => { const c = [...r]; const out = []; for (let i = 0; i < Math.max(1, c.length); i += per) out.push(c.slice(i, i + per).join('')); return out; });
      return { lines, w: lines.length * size * lh, h: Math.max(...lines.map((l) => [...l].length)) * step, lh, step, broke: false, px, py };
    }
    const { lines, broke } = wrap(it, it.w - px * 2 + .5, size);
    return { lines, broke, w: Math.max(...lines.map((l) => widthOf(it, l, size))), h: lines.length * size * lh, lh, px, py };
  }
  // 枠に収まる、いちばん大きい文字サイズ。途中で折り返さない大きさを優先する
  // least：折り返さないと、この大きさを下回るときは折り返す。oneLine：折り返さない
  function fit(it, max = 999, { least = 0, oneLine = false } = {}) {
    const [px, py] = padOf(it);
    const W = it.w - px * 2;
    const H = bodyH(it) - py * 2;
    const best = (noBreak) => {
      let lo = 4;
      let hi = Math.min(max, H);
      for (let i = 0; i < 12; i += 1) {
        const mid = (lo + hi) / 2;
        const l = layout(it, mid);
        if (l.w <= W + 1 && l.h <= H + mid * .3 && !(noBreak && l.broke)) lo = mid; else hi = mid;
      }
      return lo;
    };
    const whole = best(true);
    const wrapped = best(false);
    const keep = oneLine || (whole >= wrapped * .62 && whole >= Math.min(least, wrapped));
    return Math.max(4, Math.floor((keep ? whole : wrapped) * 10) / 10);
  }
  // 飾りのない文字は、枠の高さ（縦書きは幅）を中身に合わせる
  function hug(it) {
    if (it.type !== 'text' || has(it.box)) return;
    const l = layout(it);
    if (it.vertical) it.w = l.w; else it.h = l.h;
  }

  /* ---------- 描く ---------- */
  const TASTE = window.__BANNER_TASTE__({ color, onColor, boxPath });
  function boxPath(c, kind, w, h, r = 0) {
    c.beginPath();
    if (kind === 'circle') c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7);
    else if (kind === 'burst') {
      for (let i = 0; i < 40; i += 1) {
        const k = i % 2 ? .43 : .5;
        const a = i / 40 * Math.PI * 2;
        c.lineTo(w / 2 + Math.cos(a) * w * k, h / 2 + Math.sin(a) * h * k);
      }
      c.closePath();
    } else if (kind === 'ribbon') {
      const d = h * .32;
      c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w - d, h / 2); c.lineTo(w, h); c.lineTo(0, h); c.lineTo(d, h / 2); c.closePath();
    } else if (kind === 'bubble') {
      const b = h * .82;
      const q = Math.min(b, w) * .24;
      c.moveTo(q, 0); c.arcTo(w, 0, w, b, q); c.arcTo(w, b, 0, b, q);
      c.lineTo(w * .4 + h * .12, b); c.lineTo(w * .3, h); c.lineTo(w * .4 - h * .12, b);
      c.arcTo(0, b, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.closePath();
    } else {
      const q = { pill: Math.min(w, h) / 2, round: Math.min(w, h) * .18 }[kind] ?? Math.min(w, h) * r / 100;
      c.roundRect(0, 0, w, h, q);
    }
  }
  function drawText(c, it) {
    const l = layout(it);
    const s = it.size;
    const ls = lsOf(it);
    const boxed = has(it.box);
    const cv = cvOf();
    const ready = (o) => { o.font = fontOf(it); o.textBaseline = 'middle'; o.lineJoin = 'round'; };
    ready(c);
    c.fillStyle = boxed && cv.boxText && it.tpl && has(it.boxFill) ? { w: '#ffffff', k: '#141414', f: color('fg') }[cv.boxText] : color(it.color);
    const put = (str, x, y) => {
      c.strokeStyle = color(it.line);
      c.lineWidth = s * (it.lw ?? 10) / 100 * 2;
      c.strokeText(str, x, y);
    };
    const run = (paint, c2 = c) => {
      const c = c2;
      if (it.vertical) {
        const x0 = it.w / 2 + l.w / 2 - s * l.lh / 2;
        const top = l.py + Math.max(0, has(it.box) ? (bodyH(it) - l.py * 2 - l.h) / 2 : 0);
        c.textAlign = 'center';
        l.lines.forEach((line, k) => [...line].forEach((ch, i) => {
          const small = /[ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/.test(ch);
          const dot = /[、。，．]/.test(ch);
          c.save();
          c.translate(x0 - k * s * l.lh + (dot ? s * .6 : small ? s * .1 : 0), top + i * l.step + s / 2 - (dot ? s * .6 : small ? s * .1 : 0));
          if (TURN.test(ch)) c.rotate(Math.PI / 2);
          paint(ch, 0, 0);
          c.restore();
        }));
        return;
      }
      const align = it.align ?? 'left';
      const y0 = has(it.box) ? (bodyH(it) - l.h) / 2 : 0;
      l.lines.forEach((line, i) => {
        const w = widthOf(it, line, s);
        const x = align === 'left' ? l.px : align === 'right' ? it.w - l.px - w : (it.w - w) / 2;
        const y = y0 + (i + .5) * s * l.lh;
        c.textAlign = 'left';
        if (!ls) { paint(line, x, y); return; }
        let cx = x + s * ls / 200;
        [...line].forEach((ch) => { paint(ch, cx, y); cx += c.measureText(ch).width + s * ls / 100; });
      });
    };
    // テイストの質感は、下じきのない文字につける。小さな文字は読みやすさを優先して控えめに
    const big = it.role ? isTitle(it) : s > Math.min(c.board, it.w * 3) * .07;
    const layers = boxed ? null : big ? cv.t : cv.s;
    if (layers) {
      if (cv.tilt && big && it.tpl) { c.translate(it.w / 2, it.h / 2); c.rotate(cv.tilt * Math.PI / 180); c.translate(-it.w / 2, -it.h / 2); }
      const rowsAt = it.vertical ? [] : l.lines.map((line, i) => { const w = widthOf(it, line, s); const align = it.align ?? 'left'; return [align === 'left' ? l.px : align === 'right' ? it.w - l.px - w : (it.w - w) / 2, (i + .5) * s * l.lh, w]; });
      const at = (o, dx, dy, paint) => { o.save(); o.translate(dx, dy); ready(o); run(paint, o); o.restore(); };
      TASTE.mark(c, {
        w: it.w, h: it.h, rows: it.vertical ? 1 : l.lines.length, rowsAt,
        fill: (o, style, dx, dy) => at(o, dx, dy, (str, x, y) => { o.fillStyle = style; o.fillText(str, x, y); }),
        line: (o, style, w, dx, dy) => at(o, dx, dy, (str, x, y) => { o.strokeStyle = style; o.lineWidth = w; o.strokeText(str, x, y); }),
        inset: (o) => o.beginPath(),
      }, has(it.line) ? [['line', color(it.line), (it.lw ?? 10) / 100], ...layers] : layers, { u: s, zoom: c.zoom ?? 1, token: it.color });
      return;
    }
    // ふちを先に全部描いてから塗る（となりの文字にふちが重ならないように）
    if (has(it.line)) run(put);
    if (it.shadow && !has(it.box)) { c.shadowColor = 'rgb(0 0 0 / .45)'; c.shadowBlur = s * .22 * (c.zoom ?? 1); c.shadowOffsetY = s * .05 * (c.zoom ?? 1); }
    run((str, x, y) => c.fillText(str, x, y));
    c.shadowColor = 'transparent';
  }
  // テイストの質感で、形を塗る。うまく使えないときは false を返す
  function tasteBox(c, it, kind, r, fill, zoom) {
    const { b, shape } = cvOf();
    if (!b || !has(fill)) return false;
    const form = (o, seed = 1) => TASTE.shape(o, shape, kind, it.w, it.h, r, seed);
    TASTE.mark(c, {
      w: it.w, h: it.h,
      fill: (o, style, dx, dy) => { o.save(); o.translate(dx, dy); form(o); o.fillStyle = style; o.fill(); o.restore(); },
      line: (o, style, w, dx, dy, seed) => { o.save(); o.translate(dx, dy); form(o, seed); o.strokeStyle = style; o.lineWidth = w; o.lineJoin = 'round'; o.stroke(); o.restore(); },
      inset: (o, d) => { o.save(); o.translate(d, d); TASTE.shape(o, shape, kind, Math.max(1, it.w - d * 2), Math.max(1, it.h - d * 2), r); o.restore(); },
    }, b, { u: Math.min(it.w, it.h, c.board * .22), zoom, token: fill, box: true });
    return true;
  }
  function paintItem(c, it, zoom, edit) {
    c.save();
    c.translate(it.x + it.w / 2, it.y + it.h / 2);
    c.rotate((it.rot ?? 0) * Math.PI / 180);
    c.translate(-it.w / 2, -it.h / 2);
    c.globalAlpha = (it.op ?? 100) / 100;
    const drop = () => { if (it.shadow) { const u = Math.min(it.w, it.h); c.shadowColor = 'rgb(0 0 0 / .3)'; c.shadowBlur = u * .1 * zoom; c.shadowOffsetY = u * .03 * zoom; } };
    if (it.type === 'shape') {
      const whole = it.w >= c.wide * .98 && it.h >= c.board * .9;
      const done = !it.fade && !whole && Math.min(it.w, it.h) > c.board * .03 && tasteBox(c, it, it.shape, it.r, it.fill, zoom);
      boxPath(c, it.shape, it.w, it.h, it.r);
      if (has(it.fill) && !done) {
        const f = color(it.fill);
        if (it.fade) {
          const [x0, y0, x1, y1] = { down: [0, 0, 0, it.h], up: [0, it.h, 0, 0], left: [it.w, 0, 0, 0], right: [0, 0, it.w, 0] }[it.fade];
          const g = c.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, `${f}00`); g.addColorStop(.62, `${f}c0`); g.addColorStop(1, f);
          c.fillStyle = g;
        } else c.fillStyle = f;
        drop();
        c.fill();
        c.shadowColor = 'transparent';
      }
      if (has(it.line)) { c.strokeStyle = color(it.line); c.lineWidth = it.lw ?? 2; c.stroke(); }
    } else if (it.type === 'image') {
      const p = photos.get(it.src);
      boxPath(c, it.mask ?? 'rect', it.w, it.h, it.r);
      if (it.shadow) { drop(); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; }
      const { frame, img: look, shape: form } = cvOf();
      const whole = it.w >= c.wide * .98 || it.h >= c.high * .98;
      if (!whole && ['rough', 'blob', 'cut', 'chip', 'leaf', 'skew', 'pixel'].includes(form)) TASTE.shape(c, form === 'pixel' ? 'square' : form, it.mask ?? 'rect', it.w, it.h, it.r, 3);
      c.save();
      c.clip();
      if (p?.img) {
        const { naturalWidth: iw, naturalHeight: ih } = p.img;
        const k = Math.max(it.w / iw, it.h / ih) * (it.zoom ?? 100) / 100;
        c.filter = [it.bright && it.bright !== 100 ? `brightness(${it.bright}%)` : '', it.mono ? 'grayscale(1)' : '', it.blur ? `blur(${it.blur * zoom * Math.min(it.w, it.h) / 1000}px)` : ''].filter(Boolean).join(' ') || 'none';
        c.drawImage(p.img, (it.w - iw * k) * (it.fx ?? 50) / 100, (it.h - ih * k) * (it.fy ?? 50) / 100, iw * k, ih * k);
        c.filter = 'none';
        if (look && doc.tastePhoto !== false) {
          TASTE.photo(c, look, it.w, it.h, (o) => o.drawImage(p.img, (it.w - iw * k) * (it.fx ?? 50) / 100, (it.h - ih * k) * (it.fy ?? 50) / 100, iw * k, ih * k), zoom);
        }
      } else {
        // 写真がまだない枠：配色になじむ仮の絵
        const g = c.createLinearGradient(0, 0, it.w, it.h);
        g.addColorStop(0, mix(doc.theme.accent, '#c9d2da', .22)); g.addColorStop(1, mix(doc.theme.accent, '#8d9aa6', .3));
        c.fillStyle = g;
        c.fillRect(0, 0, it.w, it.h);
        const u = Math.min(it.w, it.h);
        c.fillStyle = 'rgb(255 255 255 / .35)';
        c.beginPath(); c.arc(it.w * .7, it.h * .3, u * .1, 0, 7); c.fill();
        c.beginPath(); c.moveTo(0, it.h); c.lineTo(it.w * .32, it.h * .5); c.lineTo(it.w * .55, it.h * .78); c.lineTo(it.w * .72, it.h * .6); c.lineTo(it.w, it.h * .9); c.lineTo(it.w, it.h); c.fill();
        if (edit) {
          const f = clamp(12 / zoom * devicePixelRatio, 0, u * .14);
          c.font = `700 ${f}px ${FONTS.gothic[1]}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17212b';
          c.fillText('ここに写真', it.w / 2, it.h * (it.h > it.w * 1.2 ? .25 : .5));
        }
      }
      c.restore();
      if (!whole && !has(it.line) && (frame || ['frame', 'handframe'].includes(look))) { c.strokeStyle = { k: '#141414', w: '#ffffff' }[frame?.c] ?? (look === 'handframe' ? color('sub') : '#ffffff'); c.lineWidth = c.board * (frame?.w ?? .022); c.stroke(); }
      if (has(it.line)) { c.strokeStyle = color(it.line); c.lineWidth = it.lw ?? 4; c.stroke(); }
    } else if (it.type === 'icon') {
      c.scale(it.w / 24, it.h / 24);
      c.strokeStyle = color(it.color); c.lineWidth = it.lw ?? 1.7; c.lineCap = 'round'; c.lineJoin = 'round';
      iconShapes(it.icon).forEach((p) => c.stroke(p));
    } else {
      if (has(it.box)) {
        boxPath(c, it.box, it.w, it.h, 4);
        if (tasteBox(c, it, it.box, 4, it.boxFill, zoom)) boxPath(c, it.box, it.w, it.h, 4);
        else if (has(it.boxFill)) { drop(); c.fillStyle = color(it.boxFill); c.fill(); c.shadowColor = 'transparent'; }
        if (has(it.boxLine)) { c.strokeStyle = color(it.boxLine); c.lineWidth = Math.max(1, it.size * .05); c.stroke(); }
      }
      c.zoom = zoom;
      drawText(c, it);
    }
    c.restore();
  }
  // アイコンの SVG を、キャンバスで描ける形に直す
  const iconCache = new Map();
  function iconShapes(key) {
    if (!iconCache.has(key)) {
      const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      box.innerHTML = ICONS[key] ?? ICONS.check;
      iconCache.set(key, [...box.children].map((el) => {
        const n = (a) => Number(el.getAttribute(a) ?? 0);
        const p = new Path2D(el.tagName === 'path' ? el.getAttribute('d') : undefined);
        if (el.tagName === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7);
        if (el.tagName === 'rect') p.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx'));
        return p;
      }));
    }
    return iconCache.get(key);
  }
  // plain：パーツの見本のように、背景の飾りがいらないとき
  function paint(cv, b, zoom, { edit = false, skip = () => false, plain = false } = {}) {
    cv.width = Math.max(1, Math.round(b.w * zoom));
    cv.height = Math.max(1, Math.round(b.h * zoom));
    const c = cv.getContext('2d');
    c.setTransform(cv.width / b.w, 0, 0, cv.height / b.h, 0, 0);
    c.fillStyle = color(b.bg);
    c.fillRect(0, 0, b.w, b.h);
    [c.board, c.wide, c.high] = [Math.min(b.w, b.h), b.w, b.h];
    const look = plain ? {} : cvOf();
    const zoomed = cv.width / b.w;
    const decorate = doc.tasteDeco !== false;
    if (decorate) TASTE.run(c, b, look.paper, zoomed);
    const tint = onColor(color(b.bg)) === '#ffffff' ? 'rgb(255 255 255 / .13)' : 'rgb(0 0 0 / .08)';
    const u = Math.min(b.w, b.h);
    c.fillStyle = tint;
    if (b.pat === 'dots') {
      const g = u / 11;
      for (let y = 0, row = 0; y < b.h + g; y += g, row += 1) for (let x = row % 2 ? g : 0; x < b.w + g; x += g * 2) { c.beginPath(); c.arc(x, y, g * .2, 0, 7); c.fill(); }
    } else if (b.pat === 'rays') {
      const R = b.w + b.h;
      for (let i = 0; i < 18; i += 1) { const a = i / 18 * Math.PI * 2; c.beginPath(); c.moveTo(b.w / 2, b.h / 2); c.arc(b.w / 2, b.h / 2, R, a, a + Math.PI / 18); c.fill(); }
    } else if (b.pat === 'stripe') {
      const g = u / 9;
      for (let x = -b.h; x < b.w; x += g * 2) { c.beginPath(); c.moveTo(x, b.h); c.lineTo(x + b.h, 0); c.lineTo(x + b.h + g, 0); c.lineTo(x + g, b.h); c.fill(); }
    } else if (b.pat === 'grid') {
      const g = u / 12;
      const t = Math.max(1, u / 500);
      for (let x = g; x < b.w; x += g) c.fillRect(x, 0, t, b.h);
      for (let y = g; y < b.h; y += g) c.fillRect(0, y, b.w, t);
    }
    // 飾りは写真の上、文字の下に入れる
    const first = b.items.findIndex((i) => i.type === 'text');
    const covered = b.items.some((i) => i.type === 'image' && i.w >= b.w * .98 && i.h >= b.h * .98);
    c.under = covered;
    const deco = () => { if (decorate) TASTE.run(c, b, look.deco, zoomed, 20); };
    b.items.forEach((it, n) => { if (n === first) deco(); if (!skip(it)) paintItem(c, it, zoomed, edit); });
    if (first < 0) deco();
    if (decorate) TASTE.cover(c, b, look.over, zoomed);
    return cv;
  }

  /* ---------- ひな形を当てはめる ---------- */
  function shapeOf(b) {
    const r = b.w / b.h;
    if (presetOf(b).safe) return r > 1 ? 'strip' : 'story';
    return r >= 2.6 ? 'strip' : r >= 1.2 ? 'land' : r >= .78 ? 'sq' : 'tall';
  }
  const minText = (b) => b.w / (presetOf(b).view || 390) * 10; // これより小さいと読みにくい
  const KEEP = ['font', 'color', 'bold', 'black', 'ls', 'line', 'lw', 'shadow', 'box', 'boxFill', 'boxLine', 'fx', 'fy', 'zoom', 'bright', 'mono', 'blur', 'op']; // 別サイズへ引き継ぐ見た目
  const TPL_LOOK = ['font', 'line', 'lw', 'black'];
  // from：文字と写真の引き継ぎ元。keepLook：色や書体も引き継ぐ（別サイズを作るとき）
  function applyTemplate(b, tplId, from, keepLook = false) {
    const tpl = TEMPLATES.find((t) => t.id === tplId) ?? TEMPLATES[0];
    const kind = shapeOf(b);
    const safe = presetOf(b).safe;
    const made = tpl.make(kind, b.w, b.h);
    const pool = from?.pool ?? {};
    const old = (role) => pool[role];
    b.tpl = tpl.id;
    b.bg = keepLook ? from.bg : made.bg;
    b.pat = keepLook ? from.pat : made.pat ?? '';
    const items = made.items.map(({ rect, square, va, ...it }) => {
      let [x, y, w, h] = rect;
      const whole = w === 1 && h === 1;
      if (safe && kind === 'strip' && !whole) { // 上下左右が隠れるサイズは、見える範囲の中に組む
        const [t, r, bt, l] = safe;
        [x, y, w, h] = [l + x * (1 - l - r), t + y * (1 - t - bt), w * (1 - l - r), h * (1 - t - bt)];
      }
      const o = { id: uid(), tpl: true, ...it, x: x * b.w, y: y * b.h, w: w * b.w, h: h * b.h };
      if (square) { const m = Math.min(o.w, o.h); o.x += (o.w - m) / 2; o.y += (o.h - m) / 2; o.w = m; o.h = m; }
      const prev = it.role && old(it.role);
      if (doc.taste) TPL_LOOK.forEach((k) => { delete o[k]; }); // 書体やふちは、テイストにまかせる
      if (keepLook && prev) KEEP.forEach((k) => { if (prev[k] !== undefined) o[k] = prev[k]; });
      if (o.type === 'image') o.src = prev?.src ?? '';
      if (o.type === 'text') {
        o.text = prev?.text ?? WORDS[it.role];
        if (kind === 'strip' && it.role === 'title') o.text = o.text.replace(/\n/g, '');
        const short = it.role === 'cta' || it.role === 'label';
        if (short && has(o.box) && o.h > o.w / 2.9) { o.y += (o.h - o.w / 2.9) / 2; o.h = o.w / 2.9; } // ボタンが縦に太らないように
        const area = { y: o.y, h: o.h };
        const cap = it.role === 'title' || it.role === 'badge' ? 999 : short ? o.h * .55 : Math.min(b.w, b.h) * (kind === 'strip' ? .2 : .05);
        o.size = fit(o, cap, { least: minText(b), oneLine: short });
        // 読みにくいほど小さいラベルやボタンは、下じきごと少し大きくする
        const k = short && has(o.box) ? Math.min(kind === 'strip' ? 1.15 : 1.5, minText(b) / o.size) : 1;
        if (k > 1) {
          const middle = Math.abs(o.x + o.w / 2 - b.w / 2) < b.w * .03 || kind === 'strip';
          o.x -= middle ? o.w * (k - 1) / 2 : 0;
          o.y -= o.h * (k - 1) / (it.role === 'label' ? 1 : 2);
          o.w *= k; o.h *= k; o.size *= k;
        }
        if (!has(o.box)) { o.h = layout(o).h; o.y = area.y + (va === 'b' ? area.h - o.h : va === 'm' ? (area.h - o.h) / 2 : 0); }
      }
      return o;
    }).filter((o) => {
      if (from?.gone?.includes(o.role)) return false; // 消したパーツは、別サイズでも出さない
      return !(['sub', 'label'].includes(o.role) && o.size < minText(b) * .72); // 小さすぎて読めない補足は、はじめから出さない
    });
    const extra = (from?.extra ?? []).map((e) => ({ ...clone(e), id: uid() }));
    b.items = [...items, ...extra];
  }
  // いまのサイズの中身を、引き継げる形にまとめる
  function contentOf(b) {
    const pool = {};
    b.items.forEach((i) => { if (i.role && !pool[i.role]) pool[i.role] = i; });
    const roles = (TEMPLATES.find((t) => t.id === b.tpl) ?? TEMPLATES[0]).make(shapeOf(b), b.w, b.h).items.map((i) => i.role).filter(Boolean);
    return { pool, bg: b.bg, pat: b.pat, gone: roles.filter((r) => !pool[r] && !(b.auto ?? []).includes(r)), extra: b.items.filter((i) => !i.tpl) };
  }
  function makeBoard(preset, w, h) {
    return { id: uid(), preset: preset?.id ?? '', w: preset?.w ?? w, h: preset?.h ?? h, tpl: '', bg: 'bg', pat: '', items: [], auto: [] };
  }
  // 小さすぎて自動で省いたパーツを覚えておき、「自分で消したパーツ」と区別する
  function noteAuto(b, gone = []) {
    const roles = (TEMPLATES.find((t) => t.id === b.tpl)).make(shapeOf(b), b.w, b.h).items.map((i) => i.role).filter(Boolean);
    b.auto = roles.filter((r) => !gone.includes(r) && !b.items.some((i) => i.role === r));
  }
  function addBoard(preset) {
    const src = board();
    const b = makeBoard(preset);
    const from = contentOf(src);
    const k = Math.min(b.w / src.w, b.h / src.h);
    from.extra = from.extra.map((e) => {
      const n = { ...clone(e), w: e.w * k, h: e.h * k };
      if (n.size) n.size *= k;
      if (n.lw && n.type !== 'text' && n.type !== 'icon') n.lw *= k;
      n.x = (e.x + e.w / 2) / src.w * b.w - n.w / 2;
      n.y = (e.y + e.h / 2) / src.h * b.h - n.h / 2;
      return n;
    });
    applyTemplate(b, src.tpl || 'blank', from, true);
    noteAuto(b, from.gone);
    doc.boards.push(b);
    boardId = b.id;
    sel = '';
    record();
    renderAll();
    toast(`「${boardName(b)}」を作りました。文字と写真を引き継いでいます`);
  }

  /* ---------- テイスト ---------- */
  // 使う文字だけ書体を読み込む。つながらないときは、待ちすぎずに代わりの書体で進める
  const asked = new Set();
  const wanted = (boards) => boards.flatMap((b) => b.items).filter((i) => i.type === 'text' && WEB_FONTS[fontKey(i)]).map((i) => ({ key: fontKey(i), font: fontOf(i, 40), text: i.text }));
  async function loadFonts(list) {
    list.forEach((x) => asked.add(x.font + x.text));
    const work = useFonts(list.map((x) => x.key)).then(() => Promise.all(list.map((x) => document.fonts.load(x.font, x.text || 'あ').catch(() => null))));
    await Promise.race([work, new Promise((r) => { setTimeout(r, 4000); })]);
    return work;
  }
  // 打ちかえた文字の書体がまだなければ、読み込んでから描き直す
  function lateFonts(b) {
    const list = wanted([b]).filter((x) => !asked.has(x.font + x.text));
    if (list.length) loadFonts(list).then((work) => work).then(() => { if (doc) { board().items.forEach(hug); draw(); renderOver(); } });
  }
  const linesOf = (i) => layout(i).lines.length;
  // 書体が変わって行が増えたり、下じきからはみ出したりしたら、文字を少し小さくする
  function refit(i, lines) {
    while (i.size > 5 && !i.vertical && linesOf(i) > lines) i.size *= .97;
    const l = layout(i);
    if (has(i.box) && (l.h > bodyH(i) || l.w > i.w - l.px * 2 + 1)) i.size = Math.min(i.size, fit(i));
    const h = i.h;
    hug(i);
    if (!has(i.box) && !i.vertical) i.y += (h - i.h) / 2;
  }
  async function applyTaste(id) {
    const texts = doc.boards.flatMap((b) => b.items).filter((i) => i.type === 'text');
    const lines = new Map(texts.map((i) => [i.id, linesOf(i)]));
    const t = tasteOf(id);
    const now = doc;
    if (t) {
      if (!doc.taste) doc.before = { ...doc.theme };
      doc.taste = id;
      doc.theme = { ...t.colors };
    } else {
      doc.taste = '';
      doc.theme = doc.before ?? doc.theme;
      delete doc.before;
    }
    doc.boards.forEach((b) => {
      const made = TEMPLATES.find((x) => x.id === b.tpl)?.make(shapeOf(b), b.w, b.h).items ?? [];
      b.items.filter((i) => i.tpl && i.type === 'text').forEach((i) => {
        const base = made.find((m) => m.role === i.role) ?? {};
        TPL_LOOK.forEach((k) => { if (t || base[k] === undefined) delete i[k]; else i[k] = base[k]; });
      });
    });
    renderAll();
    await loadFonts(wanted(doc.boards));
    if (doc !== now) return;
    texts.forEach((i) => refit(i, lines.get(i.id)));
    record();
    renderAll();
  }
  // 見本は、同じ小さなバナーをテイストごとに描いて作る
  const SAMPLE = { w: 300, h: 168, bg: 'bg', pat: '', items: [
    { id: 's1', type: 'text', role: 'title', tpl: true, text: 'みほん', color: 'fg', align: 'center', bold: true, lh: 1.25, size: 62, x: 20, y: 22, w: 260, h: 78 },
    { id: 's2', type: 'text', role: 'cta', tpl: true, text: 'みる', color: 'on', align: 'center', bold: true, box: 'pill', boxFill: 'accent', size: 21, x: 95, y: 110, w: 110, h: 38 },
  ] };
  function drawSamples() {
    const mine = doc;
    $$('canvas[data-sample]', left).forEach((cv) => {
      const t = tasteOf(cv.dataset.sample);
      doc = { theme: t.colors, taste: t.id };
      try { paint(cv, SAMPLE, 1); } finally { doc = mine; }
    });
  }
  function tasteHtml() {
    const t = taste();
    const tick = (key, name) => `<label class="check"><input type="checkbox" data-tasteset="${key}" ${doc[key] === false ? '' : 'checked'}>${name}</label>`;
    return `<p class="help">選ぶと、色・書体・質感・飾りがまとめて変わります。文字と写真はそのままです。</p>
      <div class="taste-now"><b>${t ? esc(t.name) : 'テイストなし'}</b>${t ? `<p>${esc(t.hint)}</p>${tick('tasteDeco', '背景と端の飾りを出す')}${tick('tastePhoto', '写真にも効果をかける')}<p>色は「バナー全体」の「配色」で、このあと変えられます。</p><button type="button" class="small" data-taste="">テイストを外す</button>` : ''}</div>
      ${GROUPS.map((g) => `<h3>${esc(g)}</h3><div class="tastes">${TASTES.filter((x) => x.group === g).map((x) => `<button type="button" data-taste="${x.id}" aria-pressed="${doc.taste === x.id}" title="${esc(x.hint)}"><canvas data-sample="${x.id}" width="300" height="168"></canvas>${esc(x.name)}</button>`).join('')}</div>`).join('')}`;
  }
  let samplesReady = false;
  async function loadSamples() {
    if (samplesReady) return;
    samplesReady = true;
    const mine = doc;
    const list = TASTES.flatMap((t) => { doc = { theme: t.colors, taste: t.id }; const w = wanted([SAMPLE]); doc = mine; return w; });
    await loadFonts(list);
    if (doc && side === 'taste') drawSamples();
  }
  left.addEventListener('change', (e) => {
    const key = e.target.dataset.tasteset;
    if (!key) return;
    doc[key] = e.target.checked;
    record();
    refresh();
  });

  /* ---------- 保存と、元に戻す ---------- */
  let saveTimer = 0;
  async function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (!doc) return;
    const thumb = paint(document.createElement('canvas'), doc.boards[0], Math.min(1, 360 / Math.max(doc.boards[0].w, doc.boards[0].h))).toDataURL('image/jpeg', .8);
    const copy = { ...clone(doc), thumb, updated: Date.now() };
    await store('docs', 'readwrite', (s) => s.put(copy, copy.id)).catch(() => toast('保存できませんでした。ブラウザの空き容量を確認してください'));
  }
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 600); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) saveNow(); });
  let lastTag = '';
  let lastTime = 0;
  function record(tag = '') {
    const now = Date.now();
    const snap = JSON.stringify(doc);
    if (snap === past[at]) return;
    if (tag && tag === lastTag && now - lastTime < 900 && at > 0) past[at] = snap;
    else { past = [...past.slice(Math.max(0, at + 2 - HISTORY), at + 1), snap]; at = past.length - 1; }
    lastTag = tag;
    lastTime = now;
    history();
    saveSoon();
  }
  function history() {
    $('[data-act=undo]').disabled = at <= 0;
    $('[data-act=redo]').disabled = at >= past.length - 1;
  }
  function travel(step) {
    if (!past[at + step]) return;
    stopTyping();
    at += step;
    doc = JSON.parse(past[at]);
    lastTag = '';
    if (!doc.boards.some((b) => b.id === boardId)) boardId = doc.boards[0].id;
    if (!item()) sel = '';
    history();
    saveSoon();
    renderAll();
  }

  /* ---------- 写真 ---------- */
  function loadImage(url) {
    return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = url; });
  }
  async function importPhoto(file) {
    let blob = file;
    if (file.type !== 'image/svg+xml') {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, MAX_PHOTO / Math.max(bmp.width, bmp.height));
      if (k < 1 || !/jpeg|png|webp/.test(file.type)) {
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * k);
        cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        blob = await new Promise((r) => { cv.toBlob(r, file.type === 'image/png' ? 'image/png' : 'image/jpeg', .9); });
      }
      bmp.close();
    }
    const url = URL.createObjectURL(blob);
    const img = await loadImage(url);
    if (!img.naturalWidth) throw new Error('大きさがわからない画像です');
    const id = `p-${uid()}`;
    photos.set(id, { blob, url, img });
    await store('photos', 'readwrite', (s) => s.put(blob, id)).catch(() => toast('写真を保存できませんでした。閉じると消えることがあります'));
    return id;
  }
  // 入れ先の枠があればそこへ、なければ新しい写真として足す
  function placePhoto(src, target, point) {
    const b = board();
    const frame = (target && item(target)?.type === 'image' && item(target)) || (!point && b.items.find((i) => i.type === 'image' && !i.src));
    if (frame) { frame.src = src; frame.fx = 50; frame.fy = 50; frame.zoom = 100; sel = frame.id; return; }
    const { img } = photos.get(src);
    const k = Math.min(b.w * .5 / img.naturalWidth, b.h * .5 / img.naturalHeight);
    const [w, h] = [img.naturalWidth * k, img.naturalHeight * k];
    const it = { id: uid(), type: 'image', src, w, h, x: (point?.x ?? b.w / 2) - w / 2, y: (point?.y ?? b.h / 2) - h / 2 };
    b.items.push(it);
    sel = it.id;
  }
  async function takeFiles(files, target, point) {
    const images = [...files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) { toast('写真のファイルを選んでください'); return; }
    const ids = (await Promise.all(images.map((f) => importPhoto(f).catch(() => null)))).filter(Boolean);
    if (ids.length < images.length) toast(`${images.length - ids.length}枚は、開けない形式のため入れられませんでした`);
    if (!ids.length) return;
    ids.forEach((id, i) => placePhoto(id, i ? '' : target, i ? null : point));
    // 同じ枠がほかのサイズにもあれば、空いている所には同じ写真を入れておく
    const it = item();
    if (it?.role) doc.boards.forEach((b) => b.items.forEach((x) => { if (x.role === it.role && !x.src) x.src = it.src; }));
    record();
    renderAll();
  }

  /* ---------- 画面に出す ---------- */
  function draw() {
    const b = board();
    const pad = innerWidth <= 860 ? 28 : 56;
    const W = stage.clientWidth - pad;
    const H = stage.clientHeight - pad - 30;
    if (W <= 0 || H <= 0) return;
    scale = Math.min(W / b.w, H / b.h, b.w <= 400 ? 2 : 1);
    boardEl.style.width = `${b.w * scale}px`;
    boardEl.style.height = `${b.h * scale}px`;
    lateFonts(b);
    paint(canvas, b, scale * devicePixelRatio, { edit: true, skip: (i) => i.id === typing });
    $('[data-size]').textContent = `${boardName(b)}　${b.w} × ${b.h} px${Math.abs(scale - 1) < .01 ? '' : `（${Math.round(scale * 100)}%で表示）`}`;
  }
  const frameStyle = (i) => `left:${i.x * scale}px;top:${i.y * scale}px;width:${i.w * scale}px;height:${i.h * scale}px;transform:rotate(${i.rot ?? 0}deg)`;
  function handles(i) {
    if (i.type === 'icon') return ['nw', 'ne', 'se', 'sw'];
    if (i.type === 'text' && !has(i.box)) return ['nw', 'ne', 'se', 'sw', ...(i.vertical ? ['n', 's'] : ['e', 'w'])];
    return ['nw', 'ne', 'se', 'sw', 'n', 'e', 's', 'w'];
  }
  function renderOver(guides = []) {
    if (typing) return;
    const b = board();
    const i = item();
    const safe = presetOf(b).safe;
    over.innerHTML = `${safe && guide ? `<div class="safe" style="inset:${safe[0] * 100}% ${safe[1] * 100}% ${safe[2] * 100}% ${safe[3] * 100}%"></div>` : ''}${i ? `<div class="sel ${i.lock ? 'is-lock' : ''}" style="${frameStyle(i)}">${i.lock ? '' : handles(i).map((h) => `<b data-h="${h}"></b>`).join('')}</div>` : ''}${guides.map(([d, v]) => `<div class="guide ${d}" style="${d === 'v' ? 'left' : 'top'}:${v * scale}px"></div>`).join('')}`;
  }
  const NAMES = { image: '写真', shape: '図形', icon: 'アイコン', text: '文字' };
  const nameOf = (i) => (i.type === 'text' ? i.text.replace(/\n/g, ' ') || '（空の文字）' : i.type === 'shape' ? ({ circle: '円' }[i.shape] ?? (i.fade ? '影' : has(i.fill) ? '四角' : '枠')) : NAMES[i.type]);

  function renderBoards() {
    $('[data-boards]').innerHTML = `${doc.boards.map((b) => `<button type="button" data-board-id="${b.id}" aria-pressed="${b.id === board().id}">${esc(boardName(b))}</button>`).join('')}<button type="button" data-act="addpage">＋ サイズを足す</button>`;
  }
  function renderLeft() {
    $$('[data-side]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
    const b = board();
    if (side === 'tpl') {
      left.innerHTML = `<p class="help">押すと配置が変わります。入れた文字と写真はそのままです。</p><div class="tpls">${TEMPLATES.map((t) => `<button type="button" data-tpl="${t.id}" aria-pressed="${t.id === b.tpl}"><canvas></canvas>${t.name}</button>`).join('')}</div>`;
      const from = { ...contentOf(b), extra: [], gone: [] };
      const strip = b.w / b.h > 2.2;
      $('.tpls', left).style.gridTemplateColumns = strip ? '1fr' : '';
      $$('[data-tpl]', left).forEach((el) => {
        const t = { ...b, items: [] };
        applyTemplate(t, el.dataset.tpl, from);
        paint($('canvas', el), t, Math.min((strip ? 440 : 220) / b.w, 300 / b.h));
      });
    } else if (side === 'taste') {
      const y = left.parentElement.scrollTop;
      left.innerHTML = tasteHtml();
      left.parentElement.scrollTop = y;
      drawSamples();
      loadSamples();
    } else if (side === 'parts') {
      left.innerHTML = `<h3>写真</h3><button type="button" class="drop" data-act="photo">写真を選ぶ<br><small>ここやバナーの上に、放り込んでも入ります</small></button><div class="shots">${[...photos].map(([id, p]) => `<button type="button" data-shot="${id}" style="background-image:url(${p.url})" aria-label="この写真を入れる"></button>`).join('')}</div>
        <h3>文字と図形</h3><div class="adds">${PARTS.map(([n], i) => `<button type="button" data-add="${i}"><canvas></canvas>${n}</button>`).join('')}</div>
        <h3>アイコン</h3><div class="adds is-icons">${Object.entries(ICONS).map(([k, d]) => `<button type="button" data-icon-add="${k}" aria-label="アイコン ${k}"><svg viewBox="0 0 24 24">${d}</svg></button>`).join('')}</div>`;
      $$('[data-add]', left).forEach((el) => {
        const cv = $('canvas', el);
        const mini = { w: 168, h: 88, bg: '#ffffff', pat: '', items: [] };
        const [, def, [w, h]] = PARTS[el.dataset.add];
        const it = { id: 'x', ...def, w: Math.min(160, w * 230), h: Math.max(3, h * 230) };
        if (it.type === 'text') { it.color = ['white'].includes(it.color) ? 'white' : it.color; if (!has(it.box)) { it.h = 80; it.w = 160; } else it.h = Math.min(80, it.h); if (['burst', 'circle'].includes(it.box)) it.w = it.h; it.size = it.vertical ? 80 / [...it.text].length : fit(it, it.size * 330); hug(it); }
        else if (it.h > 78) { it.h = 78; if (it.shape === 'circle' || it.mask) it.w = 78; }
        if (it.lw && it.type === 'shape') it.lw = 2;
        it.x = (168 - it.w) / 2; it.y = (88 - it.h) / 2;
        mini.items = [it];
        paint(cv, mini, 1, { plain: true });
      });
    } else {
      const list = [...b.items].reverse();
      left.innerHTML = `<p class="help">上にあるものほど、手前に見えます。</p><ol class="layers">${list.map((i, k) => `<li ${i.id === sel ? 'aria-current="true"' : ''}><button type="button" data-pick="${i.id}">${esc(nameOf(i))}</button><button type="button" data-lock="${i.id}" aria-pressed="${Boolean(i.lock)}" aria-label="${i.lock ? '固定を外す' : '動かないように固定'}" title="${i.lock ? '固定を外す' : '動かないように固定'}">${i.lock ? '●' : '○'}</button><button type="button" data-z="1" data-of="${i.id}" ${k ? '' : 'disabled'} aria-label="手前へ">↑</button><button type="button" data-z="-1" data-of="${i.id}" ${k < list.length - 1 ? '' : 'disabled'} aria-label="奥へ">↓</button></li>`).join('')}</ol>`;
    }
  }

  /* ---------- 設定欄 ---------- */
  const TOKENS = [['accent', 'メイン'], ['sub', 'サブ'], ['bg', '背景'], ['fg', '文字'], ['soft', 'うすい色'], ['white', '白'], ['black', '黒']];
  function colorHtml(path, name, value, none = false) {
    const token = TOKENS.find(([k]) => k === value)?.[1];
    const shown = has(value) ? color(value) : '#ffffff';
    const chip = (v, label) => `<button type="button" data-color="${v}" data-at="${path}" style="background:${color(v)}" aria-label="${label}" title="${label}" aria-pressed="${v === value}"></button>`;
    return `<details class="color" data-cp="${path}" ${openColor === path ? 'open' : ''}><summary><i style="background:${has(value) ? shown : 'linear-gradient(to top right,#fff 46%,#e2466b 47% 53%,#fff 54%)'}"></i><span>${name}</span><small>${has(value) ? token ?? shown : 'なし'}</small></summary>
      <div class="pop"><p>配色の色（配色を変えると、一緒に変わります）</p><div class="mine">${none ? `<button type="button" class="non" data-color="none" data-at="${path}" aria-label="なし" title="なし"></button>` : ''}${path.startsWith('theme.') ? '' : TOKENS.map(([k, l]) => chip(k, l)).join('')}</div>
      <p>カラーパレット</p><div class="swatches">${SWATCHES.map((c) => chip(c, c)).join('')}</div>
      <div class="free"><input type="color" data-path="${path}" value="${shown}" aria-label="自由に色を選ぶ"><input type="text" data-hex="${path}" value="${shown}" maxlength="7" spellcheck="false" aria-label="色番号"></div></div></details>`;
  }
  const range = (path, name, value, min, max, unit = '', step = 1) => `<label class="range"><span>${name}</span><output>${Math.round(value * 10) / 10}${unit}</output><input type="range" data-path="${path}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const select = (path, name, value, options) => `<label class="field"><span>${name}</span><select data-path="${path}">${options.map(([v, l]) => `<option value="${v}" ${v === (value ?? '') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const tick = (path, name, value) => `<label class="check"><input type="checkbox" data-path="${path}" ${value ? 'checked' : ''}>${name}</label>`;

  // 全部の文字の書体をまとめて変える。ひとつずつ変えるときは、文字を選んで「書体」から
  const allTexts = () => doc.boards.flatMap((b) => b.items).filter((i) => i.type === 'text');
  function fontCards() {
    const list = allTexts();
    const keys = [...new Set(list.map(fontKey))];
    useFonts(Object.keys(WEB_FONTS));
    return `<div class="fonts">${taste() ? `<button type="button" data-fontall="" aria-pressed="${list.every((i) => !i.font)}"><span>テイストに合わせる</span></button>` : ''}</div>${FONT_GROUPS.map(([name, group]) => `<h4>${name}</h4><div class="fonts">${group.map((k) => `<button type="button" data-fontall="${k}" aria-pressed="${keys.length === 1 && keys[0] === k}"><b style="font-family:${esc(FONTS[k][1])}">あア永 Ag</b><span>${FONTS[k][0]}</span></button>`).join('')}</div>`).join('')}`;
  }
  async function applyFont(key) {
    const now = doc;
    const list = allTexts();
    const lines = new Map(list.map((i) => [i.id, linesOf(i)]));
    list.forEach((i) => { if (key) i.font = key; else delete i.font; });
    renderAll();
    await loadFonts(wanted(doc.boards));
    if (doc !== now) return;
    list.forEach((i) => refit(i, lines.get(i.id)));
    record();
    renderAll();
  }
  function renderRight() {
    const b = board();
    const i = item();
    if (!i) {
      const same = (p) => ['accent', 'sub', 'bg', 'fg'].every((k) => p[k] === doc.theme[k]);
      right.innerHTML = `<h2>バナー全体</h2>
        <label class="field"><span>名前（保存と、ファイル名に使います）</span><input type="text" data-docname value="${esc(doc.name)}" maxlength="40"></label>
        <h3>仕上がりチェック</h3><ul class="checks" data-checks></ul>
        ${presetOf(b).safe ? `<br><label class="check"><input type="checkbox" data-guide ${guide ? 'checked' : ''}>隠れやすい範囲の線を出す</label>` : ''}
        <h3>配色</h3><div class="palettes">${PALETTES.map((x, n) => `<button type="button" data-palette="${n}" aria-pressed="${same(x)}"><span><i style="background:${x.accent}"></i><i style="background:${x.sub}"></i><i style="background:${x.bg}"></i><i style="background:${x.fg}"></i></span>${esc(x.name)}</button>`).join('')}</div>
        <h3>1色ずつ決める</h3>${colorHtml('theme.accent', 'メイン', doc.theme.accent)}${colorHtml('theme.sub', 'サブ', doc.theme.sub)}${colorHtml('theme.bg', '背景', doc.theme.bg)}${colorHtml('theme.fg', '文字', doc.theme.fg)}
        <h3>書体（すべての文字）</h3>${fontCards()}
        <h3>このサイズの背景</h3>${colorHtml('board.bg', '背景の色', b.bg)}${select('board.pat', '模様', b.pat, [['', 'なし'], ['dots', '水玉'], ['rays', '放射線'], ['stripe', '斜めの線'], ['grid', '方眼']])}
        ${doc.boards.length > 1 ? '<br><button type="button" class="small" data-act="dropboard">このサイズを削除</button>' : ''}`;
      check();
      return;
    }
    const U = Math.min(b.w, b.h);
    let body = '';
    if (i.type === 'text') {
      body = `<label class="field"><span>文字</span><textarea rows="3" data-path="text">${esc(i.text)}</textarea></label>
        ${range('size', '大きさ', i.size, Math.max(6, Math.round(U * .015)), Math.round(U * .6), 'px')}
        ${select('font', '書体', i.font ?? (taste() ? '' : 'gothic'), [...(taste() ? [['', 'テイストに合わせる']] : []), ...Object.entries(FONTS).map(([k, [n]]) => [k, n])])}
        <div class="quick"><button type="button" data-flag="bold" aria-pressed="${Boolean(i.bold)}">太字</button><button type="button" data-flag="black" aria-pressed="${Boolean(i.black)}">極太</button><button type="button" data-flag="vertical" aria-pressed="${Boolean(i.vertical)}">縦書き</button>${[['left', '左寄せ'], ['center', '中央'], ['right', '右寄せ']].map(([k, n]) => `<button type="button" data-align="${k}" aria-pressed="${(i.align ?? 'left') === k}">${n}</button>`).join('')}</div>
        ${colorHtml('color', '文字の色', i.color)}${colorHtml('line', 'ふちどり', i.line, true)}${has(i.line) ? range('lw', 'ふちの太さ', i.lw ?? 10, 2, 30) : ''}
        ${range('lh', '行の間', i.lh ?? 1.5, .9, 2.4, '', .05)}${range('ls', '文字の間', lsOf(i), -10, 60)}
        <h3>文字の下じき</h3>${select('box', '形', i.box ?? 'none', BOXES)}${has(i.box) ? colorHtml('boxFill', '下じきの色', i.boxFill, true) + colorHtml('boxLine', '下じきの線', i.boxLine, true) : ''}${tick('shadow', '影をつける', i.shadow)}`;
    } else if (i.type === 'image') {
      body = `<div class="row"><button type="button" class="small" data-act="swap">${i.src ? '写真を変える' : '写真を選ぶ'}</button>${i.src ? '<button type="button" class="small" data-act="nophoto">外す</button>' : ''}</div><br>
        ${i.src ? range('zoom', '拡大', i.zoom ?? 100, 100, 400, '%') + range('fx', '見せる位置（左右）', i.fx ?? 50, 0, 100) + range('fy', '見せる位置（上下）', i.fy ?? 50, 0, 100) + range('bright', '明るさ', i.bright ?? 100, 20, 180, '%') + range('blur', 'ぼかし', i.blur ?? 0, 0, 60) + tick('mono', '白黒にする', i.mono) : ''}
        <h3>形</h3>${select('mask', '切り抜き', i.mask ?? 'rect', [['rect', '四角'], ['circle', '円'], ['burst', 'ギザギザ']])}${(i.mask ?? 'rect') === 'rect' ? range('r', '角の丸み', i.r ?? 0, 0, 50) : ''}${colorHtml('line', 'ふちの線', i.line, true)}${has(i.line) ? range('lw', '線の太さ', i.lw ?? 4, 1, Math.round(U * .06), 'px') : ''}${tick('shadow', '影をつける', i.shadow)}`;
    } else if (i.type === 'shape') {
      body = `${colorHtml('fill', '塗り', i.fill, true)}${colorHtml('line', '線', i.line, true)}${has(i.line) ? range('lw', '線の太さ', i.lw ?? 2, 1, Math.round(U * .06), 'px') : ''}
        ${i.shape === 'rect' ? range('r', '角の丸み', i.r ?? 0, 0, 50) : ''}${select('fade', 'だんだん消える', i.fade ?? '', [['', 'なし'], ['down', '下が濃い'], ['up', '上が濃い'], ['left', '左が濃い'], ['right', '右が濃い']])}${tick('shadow', '影をつける', i.shadow)}`;
    } else body = `${colorHtml('color', '色', i.color)}${range('lw', '線の太さ', i.lw ?? 1.7, .6, 4, '', .1)}`;
    right.innerHTML = `<h2>${NAMES[i.type]}</h2>${body}
      <h3>置き場所</h3><div class="quick">${[['l', '左へ'], ['c', '左右の中央'], ['r', '右へ'], ['t', '上へ'], ['m', '上下の中央'], ['b', '下へ']].map(([k, n]) => `<button type="button" data-snap="${k}">${n}</button>`).join('')}</div>
      ${range('op', '濃さ', i.op ?? 100, 5, 100, '%')}${range('rot', '傾き', i.rot ?? 0, -180, 180, '°')}
      <div class="quick"><button type="button" data-act="front">いちばん手前</button><button type="button" data-act="back">いちばん奥</button><button type="button" data-lock="${i.id}" aria-pressed="${Boolean(i.lock)}">固定する</button><button type="button" data-act="copy">複製</button><button type="button" data-act="del">削除</button><button type="button" data-act="none">選択をやめる</button></div>`;
  }

  /* ---------- 仕上がりチェック ---------- */
  function problems(b) {
    const out = [];
    const texts = b.items.filter((i) => i.type === 'text' && i.text.trim());
    const min = minText(b);
    texts.forEach((i) => {
      const n = `「${nameOf(i).slice(0, 10)}」`;
      if (i.size < min * .95) out.push([i.id, `${n}の文字が小さく、${presetOf(b).view < 600 ? 'スマホでは' : ''}読みにくいかもしれません。`]);
      if (i.x < -2 || i.y < -2 || i.x + i.w > b.w + 2 || i.y + i.h > b.h + 2) out.push([i.id, `${n}が、バナーからはみ出しています。`]);
      else {
        const s = presetOf(b).safe;
        if (s && (i.y < s[0] * b.h - 2 || i.y + i.h > (1 - s[2]) * b.h + 2 || i.x < s[3] * b.w - 2 || i.x + i.w > (1 - s[1]) * b.w + 2)) out.push([i.id, `${n}が、隠れやすい場所にあります。`]);
      }
      const l = layout(i);
      if (has(i.box) && (l.h > bodyH(i) + i.size * .4 || l.w > i.w)) out.push([i.id, `${n}が、下じきに収まっていません。`]);
      const back = behind(b, i);
      if (contrast(rgb(color(i.color)), back) < 2.6 && !has(i.line)) out.push([i.id, `${n}の色が背景に近く、読みにくいかもしれません。`]);
    });
    const empty = b.items.find((i) => i.type === 'image' && !i.src);
    if (empty) out.push([empty.id, '写真が入っていない枠があります。']);
    const count = texts.reduce((n, i) => n + i.text.replace(/\s/g, '').length, 0);
    if (count > (b.w < 800 ? 45 : 90)) out.push(['', `文字が${count}文字あります。減らすと、一目で伝わりやすくなります。`]);
    return out;
  }
  // その文字のうしろにある色の平均
  function behind(b, i) {
    if (has(i.box) && has(i.boxFill)) return rgb(color(i.boxFill));
    const k = Math.min(1, 160 / Math.max(b.w, b.h));
    const z = b.items.indexOf(i);
    const cv = paint(document.createElement('canvas'), b, k, { skip: (x) => b.items.indexOf(x) >= z });
    const x = clamp(Math.floor(i.x * k), 0, cv.width - 1);
    const y = clamp(Math.floor(i.y * k), 0, cv.height - 1);
    const w = clamp(Math.ceil(i.w * k), 1, cv.width - x);
    const h = clamp(Math.ceil(i.h * k), 1, cv.height - y);
    const { data } = cv.getContext('2d').getImageData(x, y, w, h);
    const sum = [0, 0, 0];
    for (let p = 0; p < data.length; p += 4) { sum[0] += data[p]; sum[1] += data[p + 1]; sum[2] += data[p + 2]; }
    return sum.map((v) => v / (data.length / 4));
  }
  let checkTimer = 0;
  function check() {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(() => {
      const el = $('[data-checks]');
      if (!el || !doc) return;
      const list = problems(board());
      el.innerHTML = list.length ? list.map(([id, m]) => `<li>${esc(m)}${id ? ` <button type="button" data-pick="${id}">選ぶ</button>` : ''}</li>`).join('') : '<li class="ok">気になる点は見つかりませんでした。</li>';
    }, 60);
  }

  function renderAll() { renderBoards(); renderLeft(); renderRight(); draw(); renderOver(); }
  function refresh() { draw(); renderOver(); if (!sel) check(); }
  function pick(id) {
    if (typing) stopTyping();
    sel = id;
    renderRight();
    renderOver();
    if (side === 'layers') renderLeft();
  }

  /* ---------- 動かす・大きさを変える ---------- */
  function pointOf(e) { const r = over.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
  function inside(i, p, slack = 0) {
    const a = -(i.rot ?? 0) * Math.PI / 180;
    const dx = p.x - i.x - i.w / 2;
    const dy = p.y - i.y - i.h / 2;
    const x = dx * Math.cos(a) - dy * Math.sin(a);
    const y = dx * Math.sin(a) + dy * Math.cos(a);
    return Math.abs(x) <= i.w / 2 + slack && Math.abs(y) <= i.h / 2 + slack;
  }
  // 重なっているときは手前を選ぶ。影や枠だけの図形は、下にあるものを選べるようにする
  function hit(p) {
    const list = [...board().items].reverse().filter((i) => !i.lock);
    return list.find((i) => inside(i, p, i.h * scale < 14 ? 8 / scale : 0) && !(i.type === 'shape' && (i.fade || (i.op ?? 100) < 60 || !has(i.fill))))
      ?? list.find((i) => inside(i, p));
  }
  function snapMove(i, x, y) {
    const b = board();
    const near = 6 / scale;
    const others = b.items.filter((o) => o.id !== i.id && !(o.rot % 180));
    const lines = (size, start, len) => [0, size / 2, size, ...others.flatMap((o) => [o[start], o[start] + o[len] / 2, o[start] + o[len]])];
    const best = (pos, len, all) => {
      let r = null;
      all.forEach((l) => [0, len / 2, len].forEach((o) => { const d = Math.abs(pos + o - l); if (d < near && (!r || d < r.d)) r = { d, pos: l - o, l }; }));
      return r;
    };
    const sx = best(x, i.w, lines(b.w, 'x', 'w'));
    const sy = best(y, i.h, lines(b.h, 'y', 'h'));
    return { x: sx?.pos ?? x, y: sy?.pos ?? y, guides: [...(sx ? [['v', sx.l]] : []), ...(sy ? [['h', sy.l]] : [])] };
  }
  function resize(i, o, h, dx, dy, free) {
    const a = (o.rot ?? 0) * Math.PI / 180;
    const lx = dx * Math.cos(-a) - dy * Math.sin(-a);
    const ly = dx * Math.sin(-a) + dy * Math.cos(-a);
    const sx = h.includes('e') ? 1 : h.includes('w') ? -1 : 0;
    const sy = h.includes('s') ? 1 : h.includes('n') ? -1 : 0;
    let w = Math.max(6, o.w + lx * sx);
    let hh = Math.max(3, o.h + ly * sy);
    const keep = sx && sy && (o.type === 'icon' || (o.type === 'text' && !free) || o.shape === 'circle' || o.mask === 'circle' || free);
    if (keep) { const k = Math.max(w / o.w, hh / o.h); w = o.w * k; hh = o.h * k; }
    i.w = w;
    i.h = hh;
    if (o.type === 'text') {
      if (keep) i.size = Math.max(4, o.size * w / o.w);
      hug(i);
    }
    // 反対側の角が動かないように、中心をずらす
    const cx = (i.w - o.w) / 2 * sx;
    const cy = (i.h - o.h) / 2 * (sy || (o.type === 'text' ? 1 : 0));
    const mx = o.x + o.w / 2 + cx * Math.cos(a) - cy * Math.sin(a);
    const my = o.y + o.h / 2 + cx * Math.sin(a) + cy * Math.cos(a);
    i.x = mx - i.w / 2;
    i.y = my - i.h / 2;
  }
  let drag = null;
  over.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('.typing')) return;
    if (typing) stopTyping();
    const p = pointOf(e);
    const h = e.target.dataset?.h;
    if (!h) {
      const cur = item();
      const top = hit(p);
      // すでに選んでいるものの上なら、そのまま動かす（重なりの下のものも動かせる）
      const next = cur && !cur.lock && inside(cur, p) && !(top && cur.w * cur.h > top.w * top.h * 1.5) ? cur : top;
      if ((next?.id ?? '') !== sel) pick(next?.id ?? '');
      if (!next) return;
    }
    e.preventDefault();
    document.activeElement?.blur();
    over.setPointerCapture(e.pointerId);
    drag = { h, p, o: clone(item()), moved: false };
  });
  over.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pointOf(e);
    const dx = p.x - drag.p.x;
    const dy = p.y - drag.p.y;
    if (!drag.moved && Math.hypot(dx, dy) * scale < 3) return;
    drag.moved = true;
    const i = item();
    let guides = [];
    if (drag.h) resize(i, drag.o, drag.h, dx, dy, e.shiftKey);
    else {
      const s = e.altKey ? { x: drag.o.x + dx, y: drag.o.y + dy, guides } : snapMove(i, drag.o.x + dx, drag.o.y + dy);
      i.x = s.x; i.y = s.y; guides = s.guides;
    }
    draw();
    renderOver(guides);
  });
  const drop = () => {
    if (!drag) return;
    const { moved } = drag;
    drag = null;
    if (moved) { record(); renderRight(); refresh(); }
  };
  over.addEventListener('pointerup', drop);
  over.addEventListener('pointercancel', drop);
  // 選び直しで枠を描き替えたあとでも正しく判定できるよう、押した時点の経路で見る
  stage.addEventListener('pointerdown', (e) => { if (!e.composedPath().includes(boardEl)) pick(''); });

  // ダブルクリックで、その場で文字を書き換える。写真の枠なら写真を選ぶ
  over.addEventListener('dblclick', (e) => {
    const p = pointOf(e);
    const i = item() && inside(item(), p) ? item() : hit(p);
    if (!i) return;
    if (i.type === 'image') { fileFor = i.id; filePicker.click(); return; }
    if (i.type !== 'text') return;
    pick(i.id);
    if (i.vertical || i.rot) { const t = $('textarea[data-path=text]', right); show('right'); t.focus(); t.select(); return; }
    typing = i.id;
    draw();
    const [px, py] = padOf(i);
    const l = layout(i);
    const area = document.createElement('textarea');
    area.className = 'typing';
    area.value = i.text;
    area.setAttribute('aria-label', '文字を書き換える');
    area.style.cssText = `${frameStyle(i)};padding:${has(i.box) ? Math.max(0, (bodyH(i) - l.h) / 2) * scale : py * scale}px ${px * scale}px 0;font:${fontOf(i, i.size * scale)};line-height:${l.lh};color:${color(i.color)};text-align:${i.align ?? 'left'};letter-spacing:${lsOf(i) / 100}em;${has(i.boxFill) && has(i.box) ? `background:${color(i.boxFill)}` : ''}`;
    over.innerHTML = '';
    over.append(area);
    area.focus();
    area.select();
    area.addEventListener('input', () => { i.text = area.value; hug(i); if (!has(i.box)) area.style.height = `${i.h * scale}px`; });
    area.addEventListener('blur', stopTyping);
    area.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Escape') area.blur(); });
  });
  function stopTyping() {
    if (!typing) return;
    const id = typing;
    typing = '';
    const i = item(id);
    if (i && has(i.box)) { const l = layout(i); if (l.h > bodyH(i) || l.w > i.w) i.size = Math.min(i.size, fit(i)); }
    record();
    renderRight();
    refresh();
  }

  /* ---------- パーツを足す・設定を変える ---------- */
  function addItem(it) {
    const b = board();
    b.items.push(it);
    sel = it.id;
    record();
    renderRight();
    if (side === 'layers') renderLeft();
    refresh();
    show('stage');
  }
  function addPart(n) {
    const b = board();
    const U = Math.min(b.w, b.h);
    const [, def, [w, h]] = PARTS[n];
    const wide = def.shape === 'rect' && w === 1;
    const it = { id: uid(), ...clone(def), w: wide ? b.w : def.type === 'text' && !has(def.box) && !def.vertical ? Math.min(b.w * w, U * 1.6) : U * w, h: wide ? b.h * h : U * h };
    if (it.size) it.size = Math.round(it.size * U);
    if (it.lw && it.type === 'shape') it.lw = Math.max(1, Math.round(it.lw * U / 1000));
    if (it.type === 'image') it.src = '';
    hug(it);
    it.x = (b.w - it.w) / 2;
    it.y = wide ? b.h - it.h : (b.h - it.h) / 2;
    addItem(it);
  }
  const root = (path) => (path.startsWith('theme.') ? [doc.theme, path.slice(6)] : path.startsWith('board.') ? [board(), path.slice(6)] : [item(), path]);
  function setValue(path, value) {
    const [obj, key] = root(path);
    obj[key] = value;
    if (obj.type === 'text' && ['text', 'size', 'lh', 'ls', 'font', 'box'].includes(key)) {
      if (key === 'box' && has(value)) {
        const l = layout({ ...obj, box: 'none' });
        obj.boxFill ??= 'sub';
        obj.h = Math.max(obj.h, l.h * 1.5);
        if (['circle', 'burst'].includes(value)) { const m = Math.max(Math.min(obj.w, obj.h * 2), obj.h) * (value === 'burst' ? 1.2 : 1); obj.x += (obj.w - m) / 2; obj.w = m; obj.h = m; }
        obj.size = Math.min(obj.size, fit(obj));
      }
      hug(obj);
    }
  }
  function syncColor(el) {
    const box = el.closest('.color');
    $('summary i', box).style.background = el.value;
    $('summary small', box).textContent = el.value;
    $$('[data-hex], input[type=color]', box).forEach((x) => { if (x !== el) x.value = el.value; });
  }
  right.addEventListener('input', (e) => {
    const el = e.target;
    const d = el.dataset;
    if (d.docname !== undefined) { doc.name = el.value; record('name'); return; }
    if (d.guide !== undefined) { guide = el.checked; renderOver(); return; }
    if (d.hex) {
      if (!/^#[0-9a-f]{6}$/i.test(el.value)) return;
      setValue(d.hex, el.value.toLowerCase());
      record(d.hex);
      syncColor(el);
      refresh();
      return;
    }
    if (!d.path) return;
    setValue(d.path, el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value);
    record(`${sel}/${d.path}`);
    if (el.type === 'range') $('output', el.parentElement).textContent = `${el.value}${d.unit}`;
    if (el.type === 'color') syncColor(el);
    if (el.matches('select')) renderRight();
    refresh();
  });
  right.addEventListener('change', (e) => { if (e.target.dataset.path?.startsWith('theme.') || e.target.dataset.hex) renderLeft(); });
  right.addEventListener('toggle', (e) => {
    if (!e.target.matches('.color')) return;
    if (e.target.open) { openColor = e.target.dataset.cp; $$('.color[open]', right).forEach((x) => { if (x !== e.target) x.open = false; }); } else if (openColor === e.target.dataset.cp && e.target.isConnected) openColor = '';
  }, true);

  function show(pane) {
    editor.dataset.show = pane;
    $$('[data-pane]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
    if (pane === 'stage' && doc) { draw(); renderOver(); }
  }
  const order = (id, to) => {
    const { items } = board();
    const from = items.findIndex((i) => i.id === id);
    const [it] = items.splice(from, 1);
    items.splice(clamp(to(from), 0, items.length), 0, it);
    record();
    renderLeft();
    refresh();
  };

  /* ---------- 書き出し ---------- */
  const toBlob = (cv, type, q) => new Promise((resolve, reject) => { cv.toBlob((b) => (b ? resolve(b) : reject(new Error('画像にできませんでした'))), `image/${type}`, q); });
  // 容量の上限があるメディアでは、収まるまで画質を下げる。PNG で超えるときは JPEG に切り替える
  async function render(b, type) {
    const cv = paint(document.createElement('canvas'), b, 1);
    const limit = (presetOf(b).limit ?? Infinity) * 1000;
    let kind = type;
    let blob = await toBlob(cv, type, .92);
    if (blob.size > limit) {
      kind = 'jpeg';
      for (let q = .9; q > .25; q -= .1) { blob = await toBlob(cv, 'jpeg', q); if (blob.size <= limit) break; }
    }
    return { blob, ext: kind === 'jpeg' ? 'jpg' : 'png', changed: kind !== type, over: blob.size > limit };
  }
  const safeName = (s) => (s.trim() || 'banner').replace(/[\\/:*?"<>|\s]+/g, '_');
  async function exportAs(what, type) {
    const list = what === 'all' ? doc.boards : [board()];
    const used = new Set();
    const files = [];
    let changed = false;
    let tooBig = false;
    await loadFonts(wanted(list));
    for (const b of list) {
      const r = await render(b, type);
      let name = `${safeName(doc.name)}_${safeName(boardName(b))}_${b.w}x${b.h}`;
      while (used.has(name)) name += '_2';
      used.add(name);
      files.push([`${name}.${r.ext}`, r.blob]);
      changed ||= r.changed;
      tooBig ||= r.over;
    }
    if (files.length === 1) download(files[0][1], files[0][0]);
    else download(zip(await Promise.all(files.map(async ([n, blob]) => [n, new Uint8Array(await blob.arrayBuffer())]))), `${safeName(doc.name)}.zip`);
    toast(tooBig ? '書き出しましたが、容量の上限を超えています。写真や飾りを減らしてください' : changed ? '容量の上限に合わせて、JPEGで書き出しました' : `${files.length}枚を書き出しました`);
  }

  /* ---------- ボタン ---------- */
  const acts = {
    // 保存が返ってこなくても、必ず最初の画面へ移る
    home: async () => { stopTyping(); await Promise.race([saveNow(), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}); doc = null; openStart(); },
    undo: () => travel(-1),
    redo: () => travel(1),
    addpage: () => { $('[data-sizes-list]').innerHTML = mediaHtml(doc.boards.map((b) => b.preset)); $('[data-sizes]').showModal(); },
    close: () => $('[data-sizes]').close(),
    export: () => {
      stopTyping();
      const f = $('[data-export-form]');
      const n = problems(board()).length;
      const { limit } = presetOf(board());
      f.elements.what.value = 'one';
      $$('[name=what]', f)[1].disabled = doc.boards.length < 2;
      $('[data-export-note]').textContent = [limit ? `このサイズは${limit}KBまでが目安です。超えるときは、自動で画質を調整します。` : '', n ? `仕上がりチェックで、気になる点が${n}件あります。` : ''].filter(Boolean).join(' ');
      $('[data-export]').showModal();
    },
    photo: () => { fileFor = item()?.type === 'image' ? sel : ''; filePicker.click(); },
    swap: () => { fileFor = sel; filePicker.click(); },
    nophoto: () => { item().src = ''; record(); renderRight(); refresh(); },
    front: () => order(sel, () => 1e9),
    back: () => order(sel, () => 0),
    copy: () => { const d = Math.min(board().w, board().h) * .04; const n = { ...clone(item()), id: uid() }; delete n.role; delete n.tpl; addItem({ ...n, x: n.x + d, y: n.y + d }); },
    del: () => { board().items = board().items.filter((i) => i.id !== sel); sel = ''; record(); renderRight(); if (side === 'layers') renderLeft(); refresh(); toast('削除しました（↶ で戻せます）'); },
    none: () => pick(''),
    dropboard: () => { doc.boards = doc.boards.filter((b) => b.id !== board().id); boardId = doc.boards[0].id; sel = ''; record(); renderAll(); toast('サイズを削除しました（↶ で戻せます）'); },
  };
  $('[data-export]').addEventListener('close', (e) => {
    if (e.target.returnValue !== 'ok') return;
    const f = $('[data-export-form]');
    exportAs(f.elements.what.value, f.elements.type.value).catch(() => toast('書き出せませんでした'));
    e.target.returnValue = '';
  });
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.act) acts[d.act]();
    else if (d.fontall !== undefined) { stopTyping(); applyFont(d.fontall); }
    else if (d.taste !== undefined) { stopTyping(); sel = ''; applyTaste(d.taste); show('stage'); }
    else if (d.size) { if (doc) { $('[data-sizes]').close(); addBoard(PRESETS.find((p) => p.id === d.size)); } else create(PRESETS.find((p) => p.id === d.size)); }
    else if (d.resume) resume(d.resume);
    else if (d.forget) {
      if (!window.confirm('このバナーを削除します。元には戻せません。よいですか？')) return;
      await store('docs', 'readwrite', (s) => s.delete(d.forget));
      openStart();
    } else if (d.pane) show(d.pane);
    else if (d.side) { side = d.side; renderLeft(); } else if (d.boardId) { stopTyping(); boardId = d.boardId; sel = ''; renderAll(); } else if (d.tpl) {
      const b = board();
      const from = { ...contentOf(b), gone: [] };
      applyTemplate(b, d.tpl, from);
      noteAuto(b);
      sel = '';
      record();
      renderAll();
      show('stage');
    } else if (d.add) addPart(d.add);
    else if (d.iconAdd) { const b = board(); const s = Math.min(b.w, b.h) * .18; addItem({ id: uid(), type: 'icon', icon: d.iconAdd, color: 'accent', w: s, h: s, x: (b.w - s) / 2, y: (b.h - s) / 2 }); } else if (d.shot) { placePhoto(d.shot, sel); record(); renderAll(); } else if (d.pick) pick(d.pick);
    else if (d.lock) { const i = item(d.lock); i.lock = !i.lock; record(); renderRight(); if (side === 'layers') renderLeft(); renderOver(); } else if (d.z) order(d.of, (n) => n + Number(d.z));
    else if (d.palette) { const { accent, sub, bg, fg } = PALETTES[d.palette]; doc.theme = { accent, sub, bg, fg }; record(); renderAll(); } else if (d.color) { setValue(d.at, d.color); record(); renderRight(); if (d.at.startsWith('theme.') || d.at.startsWith('board.')) renderLeft(); refresh(); } else if (d.flag) {
      const i = item();
      i[d.flag] = !i[d.flag];
      if (d.flag === 'vertical') { if (i.vertical) { i.h = Math.min(board().h * .8, Math.max(...i.text.split('\n').map((l) => [...l].length)) * i.size * 1.02 + padOf(i)[1] * 2); } else i.w = Math.min(board().w * .8, Math.max(i.w, i.h)); }
      hug(i);
      record();
      renderRight();
      refresh();
    } else if (d.align) { item().align = d.align; record(); renderRight(); refresh(); } else if (d.snap) {
      const i = item();
      const b = board();
      const s = presetOf(b).safe ?? [0, 0, 0, 0];
      const m = i.w >= b.w - 1 || i.h >= b.h - 1 ? 0 : Math.min(b.w, b.h) * .05;
      const go = { l: () => { i.x = Math.max(m, s[3] * b.w); }, c: () => { i.x = (b.w - i.w) / 2; }, r: () => { i.x = b.w - i.w - Math.max(m, s[1] * b.w); }, t: () => { i.y = Math.max(m, s[0] * b.h); }, m: () => { i.y = (b.h - i.h) / 2; }, b: () => { i.y = b.h - i.h - Math.max(m, s[2] * b.h); } };
      go[d.snap]();
      record();
      refresh();
    }
  });
  filePicker.addEventListener('change', async () => {
    const files = [...filePicker.files];
    filePicker.value = '';
    if (files.length) await takeFiles(files, fileFor);
  });

  // 写真のドラッグ＆ドロップ：枠の上なら枠へ、それ以外は落とした場所へ
  const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  document.addEventListener('dragover', (e) => { if (hasFiles(e)) { e.preventDefault(); if (doc) boardEl.classList.add('is-drop'); } });
  document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) boardEl.classList.remove('is-drop'); });
  document.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    boardEl.classList.remove('is-drop');
    if (!doc) { toast('先に、サイズを選んでください'); return; }
    const on = e.target.closest?.('[data-board]');
    const p = pointOf(e);
    const frame = on && [...board().items].reverse().find((i) => i.type === 'image' && !i.lock && inside(i, p));
    takeFiles(e.dataTransfer.files, frame?.id ?? '', on ? p : null);
  });

  document.addEventListener('keydown', (e) => {
    if (!doc || document.querySelector('dialog[open]')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (e.target.matches('input:not([type=range]):not([type=checkbox]), textarea, select')) return;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); travel(e.shiftKey ? 1 : -1); return; }
    const i = item();
    if (!i) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); acts.copy(); } else if (e.key === 'Escape') pick('');
    else if (['Delete', 'Backspace'].includes(e.key) && !i.lock) { e.preventDefault(); acts.del(); } else if (e.key.startsWith('Arrow') && !i.lock && !e.target.matches('input')) {
      e.preventDefault();
      const s = (e.shiftKey ? 10 : 1) * Math.max(1, Math.round(1 / scale));
      i.x += { ArrowLeft: -s, ArrowRight: s }[e.key] ?? 0;
      i.y += { ArrowUp: -s, ArrowDown: s }[e.key] ?? 0;
      record(`${sel}/key`);
      refresh();
    }
  });
  new ResizeObserver(() => { if (doc && !typing) { draw(); renderOver(); } }).observe(stage);

  /* ---------- 始める ---------- */
  function mediaHtml(done = []) {
    return MEDIA.map((m) => `<section><h2>${m.name}</h2><div class="sizes">${m.sizes.map((s) => { const k = 78 / Math.max(s.w, s.h); return `<button type="button" data-size="${s.id}"><i style="--w:${Math.max(6, s.w * k)}px;--h:${Math.max(6, s.h * k)}px"></i><b>${s.name}</b><small>${s.w} × ${s.h}${done.includes(s.id) ? '（作成ずみ）' : ''}</small></button>`; }).join('')}</div></section>`).join('');
  }
  async function openStart() {
    editor.hidden = true;
    $('[data-start]').hidden = false;
    const docs = (await store('docs', 'readonly', (s) => s.getAll()).catch(() => [])).sort((a, b) => b.updated - a.updated);
    $('[data-recent]').hidden = !docs.length;
    $('[data-recent-list]').innerHTML = docs.map((d) => `<div><img src="${esc(d.thumb)}" alt=""><p>${esc(d.name)}（${d.boards.length}サイズ）</p><div class="row"><button type="button" data-resume="${esc(d.id)}">続きを作る</button><button type="button" data-forget="${esc(d.id)}">削除</button></div></div>`).join('');
  }
  function begin() {
    boardId = doc.boards[0].id;
    sel = '';
    side = 'tpl';
    openColor = '';
    past = [];
    at = -1;
    $('[data-start]').hidden = true;
    editor.hidden = false;
    record();
    renderAll();
    show('stage');
  }
  function create(preset, w, h) {
    const { accent, sub, bg, fg } = PALETTES[0];
    const b = makeBoard(preset, w, h);
    doc = { id: uid(), name: 'バナー', theme: { accent, sub, bg, fg }, boards: [b] };
    applyTemplate(b, 'full');
    noteAuto(b);
    begin();
  }
  async function resume(id) {
    const saved = await store('docs', 'readonly', (s) => s.get(id)).catch(() => null);
    if (!saved) { toast('開けませんでした'); return; }
    const { thumb, updated, ...rest } = saved;
    const ids = [...new Set(rest.boards.flatMap((b) => b.items.map((i) => i.src).filter(Boolean)))];
    await Promise.all(ids.filter((p) => !photos.has(p)).map(async (p) => {
      const blob = await store('photos', 'readonly', (s) => s.get(p)).catch(() => null);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const img = await loadImage(url).catch(() => null);
      if (img) photos.set(p, { blob, url, img });
    }));
    doc = rest;
    await loadFonts(wanted(doc.boards));
    begin();
  }
  $('[data-custom]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target.elements;
    create(null, Math.round(Number(f.w.value)), Math.round(Number(f.h.value)));
  });

  $('[data-media]').innerHTML = mediaHtml();
  openStart();
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
})();
