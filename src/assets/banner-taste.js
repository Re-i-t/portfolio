// バナーにテイストの質感を描く。何をどう描くかは tastes.js の cv に書いてある
// 乱数は種を決めて使う（表示・見本・書き出しで、いつも同じ絵になるように）
(() => {
  const { SHAPES, mix, fade, bright, rgb } = window.__TASTE__;
  const TAU = Math.PI * 2;
  function dice(seed = 1) {
    let a = seed * 2654435761 >>> 0;
    return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const paths = Object.fromEntries(Object.entries(SHAPES).map(([k, [d, line]]) => [k, { p: new Path2D(d), line }]));
  const sheet = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };

  /* ---------- ざらつき・かすれの元になる模様 ---------- */
  const SIZE = 256;
  function cloud(freqX, freqY, octaves, seed) {
    const r = dice(seed);
    const out = new Float32Array(SIZE * SIZE);
    let sum = 0;
    for (let o = 0, amp = 1, fx = freqX, fy = freqY; o < octaves; o += 1, amp *= .55, fx = Math.min(SIZE, fx * 2), fy = Math.min(SIZE, fy * 2)) {
      const g = Float32Array.from({ length: fx * fy }, r);
      sum += amp;
      for (let y = 0; y < SIZE; y += 1) {
        const v = y / SIZE * fy; const y0 = Math.floor(v); const b = v - y0; const sy = b * b * (3 - 2 * b);
        for (let x = 0; x < SIZE; x += 1) {
          const u = x / SIZE * fx; const x0 = Math.floor(u); const a = u - x0; const sx = a * a * (3 - 2 * a);
          const at = (i, j) => g[(j % fy) * fx + i % fx];
          out[y * SIZE + x] += amp * ((at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy);
        }
      }
    }
    return out.map((v) => v / sum);
  }
  // [横の細かさ, 縦の細かさ, 重ね数, 消し始め, 消え方の幅, 最大の消え具合]
  const WEAR = {
    pencil: [64, 64, 2, .52, .16, .62], soft: [128, 128, 1, .62, .2, .35], crayon: [48, 48, 3, .56, .06, 1], chalk: [80, 80, 2, .53, .1, .92],
    stamp: [14, 14, 4, .6, .05, .95], brush: [3, 100, 2, .64, .08, .95], marker: [4, 120, 1, .6, .3, .3], spray: [90, 90, 2, .66, .1, .5], grain: [128, 128, 2, .3, .5, 1], fiber: [10, 90, 2, .5, .3, 1], cloud: [4, 4, 5, .35, .4, 1],
  };
  const tiles = new Map();
  function tile(kind, hex = '#000000') {
    const key = kind + hex;
    if (!tiles.has(key)) {
      const [fx, fy, o, from, soft, max] = WEAR[kind];
      const cv = sheet(SIZE, SIZE);
      const c = cv.getContext('2d');
      const img = c.createImageData(SIZE, SIZE);
      const [r, g, b] = rgb(hex);
      cloud(fx, fy, o, kind.length * 31 + fx).forEach((v, i) => {
        const a = Math.max(0, Math.min(1, (v - from) / soft)) * max;
        img.data.set([r, g, b, a * 255], i * 4);
      });
      c.putImageData(img, 0, 0);
      tiles.set(key, cv);
    }
    return tiles.get(key);
  }
  // scale：模様1枚の大きさ（いまの座標での長さ）
  function pattern(c, kind, scale, hex) {
    const p = c.createPattern(tile(kind, hex), 'repeat');
    p.setTransform(new DOMMatrix().scale(scale / SIZE));
    return p;
  }

  window.__BANNER_TASTE__ = ({ color, onColor, boxPath }) => {
    const palette = (v, extra = {}) => ({ a: color('accent'), s: color('sub'), b: color('bg'), f: color('fg'), w: '#ffffff', k: '#141414', k2: '#8d97c4', ad: mix(color('accent'), '#000000', .55), ...extra })[v] ?? v;
    // そのパーツの色から決まる色。pop は「文字色だったらメインの色に変える」
    function tones(token) {
      const self = color(token);
      const on = token === 'on' || token === 'onsub';
      const dark = bright(self) < .5;
      return { self, pop: on || token === 'accent' || token === 'sub' ? self : color('accent'), pop2: on || token === 'accent' || token === 'sub' ? self : color('sub'), dark: mix(self, '#000000', .6), light: mix(self, '#ffffff', .45), ink: dark ? '#ffffff' : (bright(color('fg')) < .5 ? color('fg') : '#141414') };
    }

    /* ---------- 形 ---------- */
    // 輪郭を細かい点に分ける
    function outline(kind, w, h, r) {
      const pts = [];
      const step = Math.max(2, Math.min(w, h) / 9);
      const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i < n; i += 1) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
      const poly = (list) => list.forEach((p, i) => line(...p, ...list[(i + 1) % list.length]));
      if (kind === 'circle') for (let i = 0; i < 44; i += 1) pts.push([w / 2 + Math.cos(i / 44 * TAU) * w / 2, h / 2 + Math.sin(i / 44 * TAU) * h / 2]);
      else if (kind === 'burst') for (let i = 0; i < 40; i += 1) { const k = i % 2 ? .43 : .5; pts.push([w / 2 + Math.cos(i / 40 * TAU) * w * k, h / 2 + Math.sin(i / 40 * TAU) * h * k]); }
      else if (kind === 'ribbon') { const d = h * .32; poly([[0, 0], [w, 0], [w - d, h / 2], [w, h], [0, h], [d, h / 2]]); }
      else if (kind === 'bubble') { const b = h * .82; poly([[0, 0], [w, 0], [w, b], [w * .4 + h * .12, b], [w * .3, h], [w * .4 - h * .12, b], [0, b]]); }
      else {
        const q = { pill: Math.min(w, h) / 2, round: Math.min(w, h) * .18 }[kind] ?? Math.min(w, h) * (r || 0) / 100;
        if (q < 1) poly([[0, 0], [w, 0], [w, h], [0, h]]);
        else [[w - q, q, -.25], [w - q, h - q, 0], [q, h - q, .25], [q, q, .5]].forEach(([cx, cy, a], i, all) => {
          const arc = [...Array(6)].map((_, n) => [cx + Math.cos((a + n / 20) * TAU) * q, cy + Math.sin((a + n / 20) * TAU) * q]);
          arc.slice(0, -1).forEach((p, n) => line(...p, ...arc[n + 1]));
          const [nx, ny, na] = all[(i + 1) % 4];
          line(...arc[5], nx + Math.cos(na * TAU) * q, ny + Math.sin(na * TAU) * q);
        });
      }
      return pts;
    }
    function smooth(c, pts) {
      c.beginPath();
      pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length]; const mx = (x + nx) / 2; const my = (y + ny) / 2; if (i) c.quadraticCurveTo(x, y, mx, my); else c.moveTo(mx, my); });
      const [x, y] = pts[0]; const [nx, ny] = pts[1];
      c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      c.closePath();
    }
    const PLAIN = ['rect', 'round', 'pill', undefined];
    function shape(c, how, kind, w, h, r, seed = 1) {
      const m = Math.min(w, h);
      const poly = (list) => { c.beginPath(); list.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); };
      if (['rough', 'blob', 'brush', 'cut'].includes(how)) {
        const rand = dice(seed * 7 + Math.round(w));
        const j = m * { rough: .035, blob: .06, brush: .07, cut: .03 }[how];
        const pts = outline(how === 'cut' && kind === 'pill' ? 'round' : how === 'brush' && PLAIN.includes(kind) ? 'round' : kind, w, h, how === 'blob' ? Math.max(r || 0, 18) : r).map(([x, y]) => [x + (rand() - .5) * j * 2, y + (rand() - .5) * j * 2]);
        if (how === 'cut' && PLAIN.includes(kind)) poly([[j, j * 1.5], [w - j * .3, 0], [w, h - j], [j * .2, h]]);
        else smooth(c, pts);
        return;
      }
      if (!PLAIN.includes(kind)) { boxPath(c, kind, w, h, r); return; }
      const d = m * .24;
      if (how === 'square') poly([[0, 0], [w, 0], [w, h], [0, h]]);
      else if (how === 'chip') poly([[d, 0], [w, 0], [w, h - d], [w - d, h], [0, h], [0, d]]);
      else if (how === 'skew') { const s = Math.min(h * .2, w * .1); poly([[s, 0], [w, 0], [w - s, h], [0, h]]); }
      else if (how === 'hex') { const s = Math.min(h * .4, w * .12); poly([[s, 0], [w - s, 0], [w, h / 2], [w - s, h], [s, h], [0, h / 2]]); }
      else if (how === 'leaf') { c.beginPath(); c.roundRect(0, 0, w, h, [m * .06, m * .42, m * .06, m * .42]); }
      else if (how === 'pixel') { const p = m / 9; poly([[p * 2, 0], [w - p * 2, 0], [w - p * 2, p], [w - p, p], [w - p, p * 2], [w, p * 2], [w, h - p * 2], [w - p, h - p * 2], [w - p, h - p], [w - p * 2, h - p], [w - p * 2, h], [p * 2, h], [p * 2, h - p], [p, h - p], [p, h - p * 2], [0, h - p * 2], [0, p * 2], [p, p * 2], [p, p], [p * 2, p]]); }
      else boxPath(c, kind, w, h, r);
    }

    /* ---------- 文字と下じきの質感 ----------
       m = { fill(c, 塗り, dx, dy), line(c, 塗り, 太さ, dx, dy), w, h, rows }：文字でも図形でも同じ描き方を使う */
    function mark(c, m, layers, { u, zoom, token, box = false, seed = 1 }) {
      const tone = tones(token);
      const col = (v) => palette(v, tone);
      const pad = u * (box ? .5 : .7);
      const px = Math.min(zoom, 3000 / (Math.max(m.w, m.h) + pad * 2));
      // 別の紙に描いてから重ねる（一部だけ消す・内側だけ塗るため）
      const aside = (paint, dx = 0, dy = 0) => {
        const cv = sheet((m.w + pad * 2) * px, (m.h + pad * 2) * px);
        const o = cv.getContext('2d');
        o.setTransform(px, 0, 0, px, pad * px, pad * px);
        paint(o);
        c.drawImage(cv, -pad + dx, -pad + dy, cv.width / px, cv.height / px);
      };
      const all = (o) => o.fillRect(-pad, -pad, m.w + pad * 2, m.h + pad * 2);
      // 行ごとにくり返すグラデーション
      const grade = (o, stops, side) => {
        const g = side ? o.createLinearGradient(0, 0, m.w, 0) : o.createLinearGradient(0, m.top ?? 0, 0, (m.top ?? 0) + m.h);
        const n = side ? 1 : m.rows ?? 1;
        const inset = side || box ? 0 : .2;
        for (let i = 0; i < n; i += 1) stops.forEach(([at, v]) => g.addColorStop(Math.min(1, (i + inset + at * (1 - inset * 2)) / n), v));
        return g;
      };
      // 内側のふちに沿った陰。dx, dy の向きに光や影がつく
      const inner = (o, hex, dx, dy, blur) => {
        const inv = sheet(o.canvas.width, o.canvas.height);
        const i = inv.getContext('2d');
        i.setTransform(o.getTransform());
        i.fillStyle = '#000'; all(i);
        i.globalCompositeOperation = 'destination-out';
        m.fill(i, '#000', 0, 0);
        o.save();
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = 'source-atop';
        o.shadowColor = hex; o.shadowBlur = blur * px; o.shadowOffsetX = inv.width * 2 + dx * px; o.shadowOffsetY = dy * px;
        o.drawImage(inv, -inv.width * 2, 0);
        o.restore();
      };
      const wear = (o, kind, size) => { o.globalCompositeOperation = 'destination-out'; o.globalAlpha = box ? .42 : 1; o.fillStyle = pattern(o, kind, size); all(o); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; };
      const lit = (hex, blur, n, paint) => { c.save(); c.shadowColor = hex; c.shadowBlur = blur * zoom; for (let i = 0; i < n; i += 1) paint(); c.restore(); };
      const DO = {
        fill: (v) => m.fill(c, col(v), 0, 0),
        out: (v, w) => m.line(c, col(v), u * w * 2, 0, 0),
        line: (v, w) => m.line(c, col(v), u * w * 2, 0, 0),
        drop: (v, dx, dy, w = 0) => { if (w) m.line(c, col(v), u * w * 2, u * dx, u * dy); m.fill(c, col(v), u * dx, u * dy); },
        offset: (v, dx, dy) => { c.save(); c.globalAlpha *= .85; m.fill(c, col(v), u * dx, u * dy); c.restore(); },
        soft: (o, blur, dy, w = 0) => { c.save(); c.shadowColor = `rgb(40 20 30/${o})`; c.shadowBlur = u * blur * zoom; c.shadowOffsetY = u * dy * zoom; if (w) m.line(c, '#fff', u * w * 2, 0, 0); m.fill(c, tone.self, 0, 0); c.restore(); },
        ext: (v, dx, dy) => { const n = Math.min(40, Math.max(1, Math.ceil(Math.hypot(dx, dy) * u * zoom))); for (let i = n; i > 0; i -= 1) m.fill(c, col(v), u * dx * i / n, u * dy * i / n); },
        glow: (v, blur, n) => lit(col(v), u * blur, n + 1, () => m.fill(c, col(v), 0, 0)),
        // 下地と同じ色のまま、左上の光と右下の影だけで浮き上がらせる
        relief: (v, q = 1) => {
          const base = color('bg'); const night = bright(base) < .5;
          [[mix(base, '#ffffff', night ? .82 : .1), -1], [mix(base, night ? '#000000' : '#1c2a44', night ? .3 : .68), 1]].forEach(([hex, d]) => {
            c.save(); c.shadowColor = hex; c.shadowBlur = u * .11 * q * zoom; c.shadowOffsetX = c.shadowOffsetY = u * .05 * q * d * zoom; m.fill(c, col(v), 0, 0); m.fill(c, col(v), 0, 0); c.restore();
          });
          m.fill(c, col(v), 0, 0);
        },
        grad: (stops, side) => m.fill(c, grade(c, stops.map((v, i) => [i / (stops.length - 1), col(v)]), side), 0, 0),
        puff: (v, matte) => aside((o) => {
          const base = col(v);
          m.fill(o, base, 0, 0);
          inner(o, fade(mix(base, '#000000', .55), matte ? .6 : .75), -u * .05, -u * .07, u * .1);
          inner(o, `rgb(255 255 255/${matte ? .5 : .95})`, u * .035, u * .045, u * (matte ? .09 : .05));
        }),
        gloss: (v) => aside((o) => {
          const base = col(v);
          m.fill(o, base, 0, 0);
          inner(o, fade(mix(base, '#000000', .6), .7), 0, -u * .06, u * .1);
          o.globalCompositeOperation = 'source-atop';
          o.fillStyle = grade(o, [[0, 'rgb(255 255 255/.85)'], [.47, 'rgb(255 255 255/.25)'], [.48, 'rgb(255 255 255/0)'], [.8, 'rgb(255 255 255/0)'], [1, 'rgb(255 255 255/.4)']]);
          all(o);
        }),
        metal: (v) => { const a = col(v); m.fill(c, grade(c, [[0, mix(a, '#ffffff', .55)], [.35, a], [.5, mix(a, '#ffffff', .25)], [.55, mix(a, '#3a2508', .7)], [1, mix(a, '#fff3cf', .7)]]), 0, 0); m.line(c, mix(a, '#ffffff', .5), u * .012, 0, 0); },
        chrome: () => { m.fill(c, grade(c, [[0, '#7ff0ff'], [.42, '#ffffff'], [.5, '#4a1480'], [.56, color('accent')], [1, '#ffe1a8']]), 0, 0); m.line(c, '#ffffff', u * .02, 0, 0); },
        rainbow: () => m.fill(c, grade(c, [[0, '#ffb3ec'], [.3, '#b5efff'], [.55, '#d6ffc2'], [.8, '#ffe0b0'], [1, '#d9c8ff']], 1), 0, 0),
        glass: (v) => { m.fill(c, fade(col(v), .82), 0, 0); m.fill(c, grade(c, [[0, 'rgb(255 255 255/.4)'], [.6, 'rgb(255 255 255/0)'], [1, 'rgb(255 255 255/.12)']]), 0, 0); },
        shine: () => m.fill(c, grade(c, [[0, 'rgb(255 255 255/.4)'], [.18, 'rgb(255 255 255/0)'], [1, 'rgb(0 0 0/.08)']]), 0, 0),
        tex: (v, kind) => aside((o) => { m.fill(o, col(v), 0, 0); const fat = { crayon: .06, pencil: .02, chalk: .02 }[kind]; if (fat && !box) m.line(o, col(v), u * fat, 0, 0); wear(o, kind, u * { pencil: 1.6, soft: 2, crayon: 2.4, chalk: 2, stamp: 3.2, brush: 2.4, marker: 3 }[kind] * (box ? 1.6 : 1)); }),
        spray: (v) => { lit(col(v), u * .1, 2, () => m.fill(c, fade(col(v), .5), 0, 0)); DO.tex(v, 'soft'); },
        wash: (v) => aside((o) => {
          m.fill(o, fade(col(v), box ? .8 : .88), 0, 0);
          inner(o, fade(mix(col(v), '#000000', .7), .8), 0, 0, u * .06);
          o.globalCompositeOperation = 'source-atop';
          o.fillStyle = pattern(o, 'cloud', u * 5, '#ffffff'); o.globalAlpha = .3; all(o);
        }),
        weave: () => aside((o) => { m.fill(o, '#000', 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgb(255 255 255/.16)'; const g = Math.max(1.5 / px, u * .035); o.beginPath(); for (let y = -pad; y < m.h + pad; y += g * 2) o.rect(-pad, y, m.w + pad * 2, g); o.fill(); }),
        hatch: (v, dx, dy) => aside((o) => { m.fill(o, '#000', u * dx, u * dy); o.globalCompositeOperation = 'source-in'; o.strokeStyle = col(v); o.lineWidth = u * .02; o.beginPath(); for (let x = -m.h - pad; x < m.w + pad; x += u * .07) { o.moveTo(x, m.h + pad); o.lineTo(x + m.h + pad, 0); } o.stroke(); }),
        under: (v) => { if (box) return; const rand = dice(seed); c.save(); c.globalCompositeOperation = bright(color('bg')) > .5 ? 'multiply' : 'source-over'; c.fillStyle = fade(col(v), .85); m.rowsAt.forEach(([x, y, w]) => { c.beginPath(); c.moveTo(x - u * .1, y + u * (.12 + rand() * .06)); c.lineTo(x + w + u * .12, y + u * (.06 + rand() * .06)); c.lineTo(x + w + u * .06, y + u * .48); c.lineTo(x - u * .14, y + u * (.48 + rand() * .05)); c.fill(); }); c.restore(); },
        sketch: (v, w) => { [0, 1].forEach((n) => { c.save(); c.globalAlpha *= n ? .55 : .85; c.translate(n * u * .015, -n * u * .02); m.line(c, col(v), u * w * (n ? 1.2 : 2), 0, 0, seed + n * 5); c.restore(); }); },
        stitch: (v, w) => { c.save(); c.setLineDash([u * .1, u * .07]); c.lineCap = 'round'; m.inset(c, u * .11); c.strokeStyle = fade(col(v), .9); c.lineWidth = u * w * 1.6; c.stroke(); c.restore(); },
        inline: (v, w) => { m.inset(c, u * .1); c.strokeStyle = col(v); c.lineWidth = u * w; c.stroke(); },
        line2: (v, w) => { m.inset(c, -u * .1); c.strokeStyle = col(v); c.lineWidth = u * w; c.stroke(); },
        pixedge: () => aside((o) => { m.fill(o, '#000', 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgb(0 0 0/.3)'; o.fillRect(0, m.h * .84, m.w, m.h); o.fillStyle = 'rgb(255 255 255/.4)'; o.fillRect(0, 0, m.w, m.h * .14); m.line(o, '#14213d', u * .1, 0, 0); }),
        neon: (v) => {
          const hot = token === 'accent' || token === 'sub' || token.startsWith('#') ? tone.self : col(v);
          lit(hot, u * .55, 2, () => m.line(c, fade(hot, .5), u * .05, 0, 0));
          lit(hot, u * .2, 2, () => m.line(c, hot, u * .07, 0, 0));
          m.fill(c, mix(hot, '#ffffff', .12), 0, 0);
          lit('#ffffff', u * .04, 1, () => m.fill(c, '#ffffff', 0, 0));
        },
        tube: (v) => {
          const hot = token === 'accent' || token.startsWith('#') ? tone.self : col(v);
          m.fill(c, 'rgb(8 4 24/.72)', 0, 0);
          lit(hot, u * .35, 2, () => m.line(c, hot, u * .07, 0, 0));
          m.line(c, '#ffffff', u * .035, 0, 0);
        },
        slice: () => aside((o) => { m.fill(o, color('sub'), 0, 0); o.globalCompositeOperation = 'destination-in'; o.beginPath(); (m.rowsAt ?? []).forEach(([, y, w]) => { o.rect(-pad, y - u * .12, w * .7 + pad, u * .07); o.rect(m.w * .3, y + u * .2, m.w, u * .05); }); o.fill(); }, u * .09, 0),
        caret: () => { const [x, y, w] = m.rowsAt?.at(-1) ?? [0, 0, 0]; if (!box && x + w + u * .6 < m.w) { c.fillStyle = tone.pop; c.fillRect(x + w + u * .12, y - u * .42, u * .46, u * .84); } },
      };
      layers.forEach(([name, ...a]) => DO[name](...a));
    }

    /* ---------- 背景と飾り ---------- */
    function glyph(c, name, x, y, size, turn, hex, { o = 1, neon = 0, seal = 0, hand = 0, tex = '', felt = 0, zoom = 1 } = {}) {
      const { p, line } = paths[name];
      const w = size / 24;
      c.save();
      c.translate(x, y); c.rotate(turn); c.scale(w, w); c.translate(-12, -12);
      c.globalAlpha *= o;
      c.lineCap = 'round'; c.lineJoin = 'round';
      const stroke = (k, lw) => { c.strokeStyle = k; c.lineWidth = lw; c.stroke(p); };
      if (seal) { c.shadowColor = 'rgb(0 0 0/.3)'; c.shadowBlur = size * .08 * zoom; c.shadowOffsetY = size * .03 * zoom; stroke('#ffffff', line ? 8 : 6); c.shadowColor = 'transparent'; }
      if (neon) { c.shadowColor = hex; c.shadowBlur = size * .35 * zoom; stroke(hex, 2); stroke(hex, 2); c.shadowBlur = size * .08 * zoom; stroke('#ffffff', 1); } else if (hand) {
        const paint = tex ? pattern(c, tex, 34, hex) : hex;
        if (!line && !tex) { c.save(); c.globalAlpha *= .45; c.translate(.9, .7); c.fillStyle = hex; c.fill(p, 'evenodd'); c.restore(); }
        stroke(tex ? fade(hex, .55) : mix(hex, '#5a4a44', .7), tex ? 2.6 : 1.1);
        if (tex) { c.strokeStyle = paint; stroke(paint, 3); } else { c.translate(.5, -.4); c.globalAlpha *= .5; stroke(mix(hex, '#5a4a44', .7), .8); }
      } else if (line) stroke(hex, 2.4);
      else {
        if (felt) { c.shadowColor = 'rgb(0 0 0/.3)'; c.shadowBlur = size * .05 * zoom; c.shadowOffsetY = size * .025 * zoom; }
        c.fillStyle = hex; c.fill(p, 'evenodd');
        if (felt) { c.shadowColor = 'transparent'; c.translate(12, 12); c.scale(.76, .76); c.translate(-12, -12); c.setLineDash([2, 1.6]); stroke('#ffffff', .9); }
      }
      c.restore();
    }
    function ball(c, x, y, r, hex, { matte, glass }) {
      const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r);
      if (glass) { g.addColorStop(0, 'rgb(255 255 255/.75)'); g.addColorStop(.6, fade(hex, .35)); g.addColorStop(1, fade(hex, .7)); } else { g.addColorStop(0, mix(hex, '#ffffff', matte ? .65 : .15)); g.addColorStop(matte ? .6 : .28, matte ? hex : mix(hex, '#ffffff', .8)); g.addColorStop(1, mix(hex, '#000000', matte ? .78 : .7)); }
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (!matte) { c.fillStyle = 'rgb(255 255 255/.75)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .48, r * .2, r * .12, -.7, 0, TAU); c.fill(); }
    }
    // 端に寄せた場所をえらぶ（まん中の文字にかからないように）
    let keep = []; // 文字のある場所。飾りはここをよける
    function spots(W, H, n, seed, everywhere) {
      const rand = dice(seed);
      const out = [];
      const gap = Math.min(W, H) * .08;
      for (let i = 0; out.length < n && i < n * 30; i += 1) {
        const x = rand(); const y = rand();
        if (!everywhere && keep.some((k) => x * W > k.x - gap && x * W < k.x + k.w + gap && y * H > k.y - gap && y * H < k.y + k.h + gap)) continue;
        const edge = Math.min(x, 1 - x, y, 1 - y);
        if (everywhere || edge < .1) out.push([x * W, y * H, rand(), rand()]);
      }
      return out;
    }
    const blobAt = (c, x, y, r, hex, o) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(hex, o)); g.addColorStop(1, fade(hex, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    function washAt(c, x, y, r, hex, seed, o = .3) {
      const rand = dice(seed);
      [1, .8, .55].forEach((k) => { smooth(c, [...Array(14)].map((_, i) => { const q = r * k * (.75 + rand() * .45); return [x + Math.cos(i / 14 * TAU) * q, y + Math.sin(i / 14 * TAU) * q * .8]; })); c.fillStyle = fade(hex, o * .5); c.fill(); if (k === 1) { c.strokeStyle = fade(mix(hex, '#000000', .8), o * .5); c.lineWidth = r * .015; c.stroke(); } });
    }
    const SCENE = {
      bumps: (c, W, H, u, col, { n, q = 1 }, zoom) => { const base = color('bg'); const night = bright(base) < .5; const d = u * .018 * q; [[0, .06, .2], [1, .1, .15], [.96, 1, .24], [.05, .98, .13]].slice(0, n).forEach(([x, y, r]) => { [[mix(base, '#ffffff', night ? .86 : .1), -1], [mix(base, night ? '#000000' : '#1c2a44', night ? .35 : .76), 1]].forEach(([hex, s]) => { c.save(); c.shadowColor = hex; c.shadowBlur = d * 2.4 * zoom; c.shadowOffsetX = c.shadowOffsetY = d * s * zoom; c.fillStyle = base; c.beginPath(); c.arc(x * W, y * H, u * r, 0, TAU); c.fill(); c.restore(); }); }); },
      tiles: (c, W, H, u, col, { cs }, zoom) => { const s = u * .22; [[-s * .4, -s * .4], [-s * .4, s * .7], [W - s * .6, H - s * .6], [W - s * 1.7, H - s * .6], [W - s * .6, H - s * 1.7]].forEach(([x, y], i) => { c.save(); c.shadowColor = 'rgb(0 0 0/.14)'; c.shadowBlur = u * .03 * zoom; c.shadowOffsetY = u * .01 * zoom; c.fillStyle = col(cs[i % cs.length]); c.beginPath(); c.roundRect(x, y, s, s, s * .22); c.fill(); c.restore(); }); },
      steel: (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); ['#f4f6f9', '#cfd5de', '#f2f4f7', '#bcc4d0', '#eef0f4', '#d2d8e1'].forEach((v, i) => g.addColorStop(i / 5, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); },
      blobs: (c, W, H, u, col, { cs, o }) => { const at = [[.06, .1], [.95, .22], [.1, .85], [.85, .95], [.5, .5]]; cs.forEach((v, i) => blobAt(c, at[i][0] * W, at[i][1] * H, Math.max(W, H) * .42, col(v), o)); },
      noise: (c, W, H, u, col, { o, c: v = 'k' }) => { c.globalAlpha *= o * .5; c.fillStyle = pattern(c, 'grain', u * .5, col(v)); c.fillRect(0, 0, W, H); },
      stripe: (c, W, H, u, col, { c: v, o }) => { c.fillStyle = fade(col(v), o); const g = u / 10; for (let x = -H; x < W; x += g * 2) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.lineTo(x + H + g, 0); c.lineTo(x + g, H); c.fill(); } },
      dots: (c, W, H, u, col, { c: v, o, g = 13, r = .18 }) => { c.fillStyle = fade(col(v), o); const s = u / g; for (let y = s / 2; y < H + s; y += s) for (let x = s / 2; x < W + s; x += s) { c.beginPath(); c.arc(x, y, s * r, 0, TAU); c.fill(); } },
      halftone: (c, W, H, u, col, { c: v }) => { c.fillStyle = col(v); const s = u / 26; for (let y = 0, n = 0; y < H + s; y += s, n += 1) for (let x = n % 2 ? s : 0; x < W + s; x += s * 2) { const d = 1 - Math.min(Math.hypot(x, H - y), Math.hypot(W - x, y)) / (Math.hypot(W, H) * .62); if (d > .04) { c.beginPath(); c.arc(x, y, s * Math.min(1.05, d * 1.3), 0, TAU); c.fill(); } } },
      grid: (c, W, H, u, col, { c: v, o, g = 14 }) => { c.fillStyle = fade(col(v), o); const s = u / g; const t = Math.max(.8, u / 500); for (let x = s; x < W; x += s) c.fillRect(x, 0, t, H); for (let y = s; y < H; y += s) c.fillRect(0, y, W, t); },
      rays: (c, W, H, u, col, { c: v, o }) => { c.fillStyle = fade(col(v), o); for (let i = 0; i < 20; i += 1) { const a = i / 20 * TAU; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, W + H, a, a + TAU / 40); c.fill(); } },
      scatter: (c, W, H, u, col, { s, cs, n, min = .035, max = .09, all, seed = 5, ...o }, zoom) => spots(W, H, Math.round(n * Math.min(2.2, Math.max(1, Math.max(W, H) / u * .7))), seed, all).forEach(([x, y, a, b], i) => glyph(c, s[i % s.length], x, y, u * (min + (max - min) * a), (b - .5) * 2.4, col(cs[i % cs.length]), { ...o, zoom })),
      balls: (c, W, H, u, col, { cs, n, ...o }) => spots(W, H, n, 9).forEach(([x, y, a], i) => ball(c, x, y, u * (.03 + a * .07), col(cs[i % cs.length]), o)),
      speed: (c, W, H, u, col, { c: v }) => { const rand = dice(3); c.fillStyle = col(v); const R = Math.hypot(W, H) / 2; for (let i = 0; i < 90; i += 1) { const a = i / 90 * TAU + rand() * .05; const w = .006 + rand() * .014; const k = .74 + rand() * .2; const p = (t, q) => [W / 2 + Math.cos(t) * q * W / Math.SQRT2 * 1.02, H / 2 + Math.sin(t) * q * H / Math.SQRT2 * 1.02]; c.beginPath(); c.moveTo(...p(a, k)); c.lineTo(...p(a - w, 1.5)); c.lineTo(...p(a + w, 1.5)); c.fill(); } void R; },
      blocks: (c, W, H, u, col, { cs }) => { const s = u * .085; const rand = dice(8); for (let x = 0, i = 0; x < W; i += 1) { const w = s * (rand() > .5 ? 2 : 3); const hex = col(cs[i % cs.length]); [[H - s * .8, s]].forEach(([y, h]) => { c.fillStyle = mix(hex, '#000000', .82); for (let q = x + s * .2; q < x + w - s * .3; q += s) c.fillRect(q, y - s * .2, s * .6, s * .2); c.fillStyle = hex; c.fillRect(x, y, w - s * .04, h); c.fillStyle = 'rgb(255 255 255/.25)'; c.fillRect(x, y, w - s * .04, s * .1); }); x += w; } },
      flags: (c, W, H, u, col, { cs }) => { const s = u * .09; const dip = s * .9; const n = Math.ceil(W / (s * 1.25)); const y = (x) => Math.sin(x / W * Math.PI) * dip; c.strokeStyle = '#6b5f7a'; c.lineWidth = u * .004; c.beginPath(); for (let i = 0; i <= 30; i += 1) c.lineTo(W * i / 30, y(W * i / 30)); c.stroke(); for (let i = 0; i < n; i += 1) { const x = (i + .5) * W / n; c.fillStyle = col(cs[i % cs.length]); c.beginPath(); c.moveTo(x - s / 2, y(x - s / 2)); c.lineTo(x + s / 2, y(x + s / 2)); c.lineTo(x, y(x) + s); c.fill(); } },
      scribble: (c, W, H, u, col, { cs }) => { c.lineCap = 'round'; [[0, 0, 1], [W, H, -1]].forEach(([x, y, d], i) => { const rand = dice(i + 2); c.strokeStyle = fade(col(cs[i % 2]), .28); c.lineWidth = u * .012; c.beginPath(); for (let n = 0; n < 26; n += 1) { const q = n * u * .022; c.lineTo(x + d * (q + rand() * u * .02), y); c.lineTo(x, y + d * (q + rand() * u * .02)); } c.stroke(); }); },
      wash: (c, W, H, u, col, { cs, n, edge }) => spots(W, H, n, edge ? 14 : 6, !edge).forEach(([x, y, a], i) => washAt(c, x, y, u * (edge ? .12 + a * .1 : .25 + a * .25), col(cs[i % cs.length]), i + 3, edge ? .4 : .26)),
      splat: (c, W, H, u, col, { cs }) => spots(W, H, 26, 31).forEach(([x, y, a], i) => { c.fillStyle = fade(col(cs[i % cs.length]), .5); c.beginPath(); c.arc(x, y, u * (.002 + a * a * .012), 0, TAU); c.fill(); }),
      ruled: (c, W, H, u, col, { c: v, m }) => { c.fillStyle = fade(v, .5); const g = u / 13; const t = Math.max(.8, u / 420); for (let y = g; y < H; y += g) c.fillRect(0, y, W, t); c.fillStyle = fade(m, .55); c.fillRect(u * .06, 0, t * 1.4, H); },
      tape: (c, W, H, u, col, { cs }) => { [[u * .07, u * .05, -.7], [W - u * .07, u * .05, .7], [W - u * .07, H - u * .05, -.7]].forEach(([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = fade(col(cs[i % cs.length]), .75); c.fillRect(-u * .15, -u * .035, u * .3, u * .07); c.fillStyle = 'rgb(255 255 255/.25)'; for (let q = -.13; q < .14; q += .035) c.fillRect(u * q, -u * .035, u * .012, u * .07); c.restore(); }); },
      hills: (c, W, H, u, col, { cs, low }, zoom) => { cs.forEach((v, i) => { c.save(); c.shadowColor = 'rgb(0 0 0/.35)'; c.shadowBlur = u * .025 * zoom; c.shadowOffsetY = -u * .006 * zoom; c.fillStyle = low ? col(v) : mix(col(v), color('bg'), .55); const y = H - u * ((low ? .16 : .52) - i * (low ? .055 : .17)); c.beginPath(); c.moveTo(-u, H + u); c.lineTo(-u, y); for (let x = 0; x <= W + u; x += u * .5) c.quadraticCurveTo(x - u * .25, y + ((Math.round(x / u * 2) + i) % 2 ? u * .09 : -u * .09), x, y); c.lineTo(W + u, H + u); c.fill(); c.restore(); }); },
      fiber: (c, W, H, u, col, { soft }) => { c.save(); c.globalAlpha *= soft ? .12 : .3; c.fillStyle = pattern(c, 'fiber', u * .9, '#5a3a1c'); c.fillRect(0, 0, W, H); c.restore(); const rand = dice(12); for (let i = 0; i < 90; i += 1) { c.strokeStyle = rand() > .5 ? 'rgb(255 255 255/.35)' : 'rgb(80 45 15/.25)'; c.lineWidth = u * .0016; const x = rand() * W; const y = rand() * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rand() - .5) * u * .06, y + (rand() - .5) * u * .06, x + (rand() - .5) * u * .09, y + (rand() - .5) * u * .05); c.stroke(); } },
      weave: (c, W, H, u) => { const g = Math.max(2, u * .008); c.fillStyle = 'rgb(0 0 0/.045)'; for (let y = 0; y < H; y += g * 2) c.fillRect(0, y, W, g); for (let x = 0; x < W; x += g * 2) c.fillRect(x, 0, g, H); },
      stitch: (c, W, H, u, col, { c: v }) => { c.setLineDash([u * .03, u * .02]); c.lineCap = 'round'; c.strokeStyle = col(v); c.lineWidth = u * .007; const m = u * .035; c.beginPath(); c.roundRect(m, m, W - m * 2, H - m * 2, u * .03); c.stroke(); },
      smear: (c, W, H, u) => { blobAt(c, W * .25, H * .3, u * .7, '#ffffff', .09); blobAt(c, W * .8, H * .75, u * .8, '#ffffff', .07); c.globalAlpha *= .12; c.fillStyle = pattern(c, 'brush', u * 1.6, '#ffffff'); c.fillRect(0, 0, W, H); },
      wood: (c, W, H, u) => { const m = u * .035; [[0, 0, W, m], [0, H - m, W, m], [0, 0, m, H], [W - m, 0, m, H]].forEach(([x, y, w, h]) => { c.fillStyle = '#8a6240'; c.fillRect(x, y, w, h); c.fillStyle = 'rgb(255 220 170/.2)'; c.fillRect(x, y, w > h ? w : m * .25, w > h ? m * .25 : h); }); c.strokeStyle = 'rgb(0 0 0/.35)'; c.lineWidth = u * .005; c.strokeRect(m, m, W - m * 2, H - m * 2); },
      bricks: (c, W, H, u, col, { c: v, o }) => { c.strokeStyle = fade(col(v), o); c.lineWidth = Math.max(1, u * .004); const h = u * .06; c.beginPath(); for (let y = 0, r = 0; y < H; y += h, r += 1) { c.moveTo(0, y); c.lineTo(W, y); for (let x = r % 2 ? h : 0; x < W; x += h * 2.2) { c.moveTo(x, y); c.lineTo(x, y + h); } } c.stroke(); },
      tubes: (c, W, H, u, col, { cs }, zoom) => { const m = u * .035; [[0, cs[0]], [1, cs[1]]].forEach(([n, v]) => { const q = m + n * u * .022; const hex = col(v); c.save(); c.shadowColor = hex; c.shadowBlur = u * .04 * zoom; c.beginPath(); c.roundRect(q, q, W - q * 2, H - q * 2, u * .04); c.strokeStyle = hex; c.lineWidth = u * .008; c.stroke(); c.stroke(); c.shadowBlur = u * .01 * zoom; c.strokeStyle = '#ffffff'; c.lineWidth = u * .0035; c.stroke(); c.restore(); }); },
      hud: (c, W, H, u, col, { c: v, c2 }) => { const m = u * .035; const s = u * .11; c.strokeStyle = col(v); c.lineWidth = u * .008; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, a, b]) => { c.beginPath(); c.moveTo(x + a * s, y); c.lineTo(x, y); c.lineTo(x, y + b * s); c.stroke(); }); c.fillStyle = col(c2); for (let i = 0; i < 6; i += 1) c.fillRect(W - m - s * 1.15 - i * u * .02, m - u * .004, u * .012, u * .014); c.fillStyle = fade(col(v), .7); for (let i = 0; i < 14; i += 1) c.fillRect(m + s * 1.2 + i * u * .014, H - m - u * .02 * ((i * 7) % 4 + 1) / 3, u * .006, u * .02 * ((i * 7) % 4 + 1) / 3); },
      horizon: (c, W, H, u, col) => { const g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, '#12062e'); g.addColorStop(.6, '#5b1a7c'); g.addColorStop(1, col('a')); c.fillStyle = g; c.fillRect(0, 0, W, H * .62); const r = Math.min(H * .34, W * .3); const s = c.createLinearGradient(0, H * .62 - r, 0, H * .62); s.addColorStop(0, '#ffe37a'); s.addColorStop(1, col('a')); c.save(); c.beginPath(); c.rect(0, 0, W, H * .62); for (let i = 0; i < 6; i += 1) c.rect(0, H * .62 - r * (.08 + i * .12), W, r * (.045 - i * .005)); c.clip('evenodd'); c.fillStyle = s; c.beginPath(); c.arc(W / 2, H * .62, r, Math.PI, 0); c.fill(); c.restore(); SCENE.horizonline(c, W, H, u, col); },
      horizonline: (c, W, H, u, col) => { const y0 = H * .62 + (H * .38 - Math.min(H * .38, u * .4)) * .9; c.save(); c.beginPath(); c.rect(0, y0, W, H); c.clip(); c.fillStyle = 'rgb(20 5 48/.92)'; c.fillRect(0, y0, W, H); c.strokeStyle = fade(col('a'), .85); c.lineWidth = Math.max(1, u * .004); c.beginPath(); for (let i = -16; i <= 16; i += 1) { c.moveTo(W / 2 + i * u * .05, y0); c.lineTo(W / 2 + i * u * .5, H); } for (let i = 0; i < 9; i += 1) { const y = y0 + (H - y0) * (i / 9) ** 2; c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.restore(); },
      pixsky: (c, W, H, u) => { const p = u / 44; const rand = dice(4); c.fillStyle = 'rgb(255 255 255/.8)'; for (let i = 0; i < 7; i += 1) { const x = Math.round(rand() * W / p) * p; const y = Math.round(rand() * H * .6 / p) * p; [[2, 0, 5], [1, 1, 8], [0, 2, 11]].forEach(([a, b, w]) => c.fillRect(x + a * p, y + b * p, w * p, p)); } },
      pixbits: (c, W, H, u, col, { cs }) => { const p = u / 60; const y = H - p * 5; c.fillStyle = '#7a4a21'; c.fillRect(0, y, W, H - y); c.fillStyle = '#4fae3a'; c.fillRect(0, y, W, p * 1.6); c.fillStyle = '#3c8a2c'; for (let x = 0; x < W; x += p * 4) c.fillRect(x, y + p * 1.6, p * 2, p); [[.05, .07], [.1, .07], [.15, .07]].forEach(([, b], i) => { const x = W - u * (.06 + i * .075); const q = u * b; c.fillStyle = '#14213d'; c.fillRect(x - p * 2, q - p * 3, p * 4, p * 6); c.fillRect(x - p * 3, q - p * 2, p * 6, p * 4); c.fillStyle = col(cs[0]); c.fillRect(x - p * 2, q - p * 2, p * 4, p * 4); c.fillStyle = '#fff4b0'; c.fillRect(x - p, q - p * 1.4, p, p * 2.6); }); },
      holo: (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); ['#e7ddff', '#cdf4ff', '#ffe6f7', '#dcffe4', '#ffe6ef', '#dbe2ff'].forEach((v, i) => g.addColorStop(i / 5, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); },
      aurora: (c, W, H, u, col, { cs }) => cs.forEach((v, i) => { for (let n = 0; n < 9; n += 1) blobAt(c, W * (n / 8), H * (.18 + i * .24 + Math.sin(n * .8 + i * 2) * .12), Math.max(W, H) * .24, col(v), .2); }),
      stars: (c, W, H, u, col, { n }) => { const rand = dice(n); for (let i = 0; i < n * 1.4; i += 1) { c.fillStyle = `rgb(255 255 255/${.3 + rand() * .7})`; c.beginPath(); c.arc(rand() * W, rand() * H, u * (.0012 + rand() ** 4 * .005), 0, TAU); c.fill(); } spots(W, H, 5, n + 1).forEach(([x, y, a]) => glyph(c, 'spark', x, y, u * (.02 + a * .04), 0, '#ffffff', { o: .9 })); },
      planet: (c, W, H, u, col, { cs }) => { const x = W - u * .1; const y = u * .12; const r = u * .065; ball(c, x, y, r, col(cs[0]), { matte: 1 }); c.strokeStyle = col(cs[1]); c.lineWidth = u * .009; c.beginPath(); c.ellipse(x, y, r * 1.9, r * .45, -.3, -.35, Math.PI + .35); c.stroke(); },
      bars: (c, W, H, u, col, { cs }) => { const rand = dice(17); for (let i = 0; i < 26; i += 1) { c.fillStyle = fade(col(cs[i % cs.length]), .3 + rand() * .6); const left = rand() > .5; const w = u * (.03 + rand() * .2); c.fillRect(left ? 0 : W - w, rand() * H, w, u * (.003 + rand() * .014)); } },
      code: (c, W, H, u, col, { c: v }) => { const rand = dice(21); const h = u * .035; for (let y = u * .1; y < H; y += h) { let x = u * .05 + Math.floor(rand() * 4) * u * .04; const n = 2 + Math.floor(rand() * 4); for (let i = 0; i < n; i += 1) { const w = u * (.03 + rand() * .14); c.fillStyle = fade(i % 3 === 1 ? col('s') : col(v), .13); c.fillRect(x, y, w, h * .36); x += w + u * .02; } } },
      window: (c, W, H, u, col, { c: v }) => { const h = u * .055; c.fillStyle = '#1b231d'; c.fillRect(0, 0, W, h); ['#ff5f57', '#febc2e', '#28c840'].forEach((x, i) => { c.fillStyle = x; c.beginPath(); c.arc(h * (.6 + i * .6), h / 2, h * .2, 0, TAU); c.fill(); }); c.strokeStyle = fade(col(v), .7); c.lineWidth = u * .004; c.strokeRect(0, 0, W, H); },
      gold: (c, W, H, u, col, { c: v }) => { const g = c.createLinearGradient(0, 0, W, H); const a = col(v); [0, .25, .5, .75, 1].forEach((t, i) => g.addColorStop(t, i % 2 ? mix(a, '#fff3cf', .45) : mix(a, '#3a2508', .85))); c.strokeStyle = g; const m = u * .035; c.lineWidth = u * .005; c.strokeRect(m, m, W - m * 2, H - m * 2); c.lineWidth = u * .002; c.strokeRect(m * 1.4, m * 1.4, W - m * 2.8, H - m * 2.8); [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = a; c.fillRect(-u * .011, -u * .011, u * .022, u * .022); c.restore(); }); },
      folk: (c, W, H, u, col, { cs, edge }) => { const s = u * .13; for (let y = s * .5, r = 0; y < H + s; y += s, r += 1) for (let x = r % 2 ? 0 : s * .5; x < W + s; x += s) { if (edge && y < H - s * .9) continue; c.save(); c.translate(x, y); c.scale(s / 60, s / 60); c.globalAlpha *= edge ? .9 : .16; c.strokeStyle = col(cs[0]); c.fillStyle = col(cs[0]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, 24); c.lineTo(0, -10); c.stroke(); [0, 9, 18].forEach((d) => [-1, 1].forEach((q) => { c.beginPath(); c.ellipse(q * 7, d, 7, 3.2, q * -.5, 0, TAU); c.fill(); })); c.fillStyle = col(cs[1]); c.beginPath(); c.arc(0, -15, 6, 0, TAU); c.fill(); c.restore(); } },
      leaves: (c, W, H, u, col, { cs }) => { [[0, 0, .3], [W, H, .3 + Math.PI], [W, 0, 1.9]].forEach(([x, y, a], n) => { for (let i = 0; i < 6; i += 1) { const t = a + (i - 2.5) * .28; const d = u * (.07 + (i % 3) * .05); const hex = i % 4 === 3 ? col(cs[1]) : mix(col(cs[0]), i % 2 ? '#dfe9c0' : '#0f2a1a', .72); if (n < 2 || i < 4) glyph(c, 'leaf', x + Math.cos(t) * d, y + Math.sin(t) * d, u * (.13 + (i % 2) * .05), t + Math.PI / 4, hex, { o: .92 }); } }); },
      mast: (c, W, H, u, col, { dbl }) => { const m = u * .04; const hex = c.under ? '#ffffff' : col('f'); c.fillStyle = hex; c.fillRect(m, m, W - m * 2, u * .008); c.fillRect(m, H - m - u * .003, W - m * 2, u * .003); if (dbl) { c.fillRect(m, m + u * .014, W - m * 2, u * .0025); c.fillRect(m, H - m - u * .015, W - m * 2, u * .008); } },
      marble: (c, W, H, u) => { const rand = dice(6); for (let i = 0; i < 16; i += 1) { let x = rand() * W * 1.4 - W * .2; let y = -u * .1; c.strokeStyle = `rgb(110 114 124/${.08 + rand() * .2})`; c.lineWidth = u * (.0015 + rand() ** 3 * .012); c.beginPath(); c.moveTo(x, y); while (y < H + u * .1) { const nx = x + (rand() - .35) * u * .22; const ny = y + rand() * u * .2; c.quadraticCurveTo(x + (rand() - .5) * u * .12, (y + ny) / 2, nx, ny); x = nx; y = ny; } c.stroke(); } c.globalAlpha *= .1; c.fillStyle = pattern(c, 'cloud', u * 1.4, '#70747c'); c.fillRect(0, 0, W, H); },
      retroframe: (c, W, H, u, col, { c: v, fancy }) => { const m = u * .035; const r = u * .06; c.strokeStyle = col(v); const box = (q, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(q + r, q); c.lineTo(W - q - r, q); c.arc(W - q, q, r, Math.PI, Math.PI / 2, true); c.lineTo(W - q, H - q - r); c.arc(W - q, H - q, r, -Math.PI / 2, Math.PI, true); c.lineTo(q + r, H - q); c.arc(q, H - q, r, 0, -Math.PI / 2, true); c.lineTo(q, q + r); c.arc(q, q, r, Math.PI / 2, 0, true); c.stroke(); }; box(m, u * .008); box(m + u * .014, u * .0025); if (fancy) [[m * 1.6, m * 1.6], [W - m * 1.6, m * 1.6], [m * 1.6, H - m * 1.6], [W - m * 1.6, H - m * 1.6]].forEach(([x, y]) => glyph(c, 'flower', x, y, u * .045, 0, col(v))); },
      seigaiha: (c, W, H, u, col, { c: v, o }) => { const r = u * .075; c.strokeStyle = fade(col(v), o * 2); c.lineWidth = u * .0028; for (let y = 0, n = 0; y < H + r * 2; y += r * .5, n += 1) for (let x = n % 2 ? r : 0; x < W + r; x += r * 2) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color('bg'); c.fill(); [1, .7, .4].forEach((k) => { c.beginPath(); c.arc(x, y, r * k, 0, TAU); c.stroke(); }); } },
      asanoha: (c, W, H, u, col, { c: v, o }) => { const s = u * .11; const h = s * Math.sqrt(3) / 2; c.strokeStyle = fade(col(v), o); c.lineWidth = u * .0025; c.beginPath(); for (let y = 0, r = 0; y < H + h; y += h, r += 1) for (let x = (r % 2 ? -s / 2 : 0); x < W + s; x += s) [[[0, 0], [s, 0], [s / 2, h]], [[s, 0], [s * 1.5, h], [s / 2, h]]].forEach((t) => { const gx = (t[0][0] + t[1][0] + t[2][0]) / 3; const gy = (t[0][1] + t[1][1] + t[2][1]) / 3; t.forEach(([a, b], i) => { const [e, f] = t[(i + 1) % 3]; c.moveTo(x + a, y + b); c.lineTo(x + e, y + f); c.moveTo(x + a, y + b); c.lineTo(x + gx, y + gy); }); }); c.stroke(); },
      yagasuri: (c, W, H, u, col, { cs }) => { const w = u * .05; const h = u * .2; for (let x = 0, i = 0; x < W; x += w * 2, i += 1) for (let y = -h * 2 + (i % 2) * h; y < H + h; y += h * 2) { c.fillStyle = fade(col(cs[i % 2]), .16); [[0, w], [w * 2, w]].forEach(([a, b]) => { c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + b, y + w); c.lineTo(x + b, y + w + h); c.lineTo(x + a, y + h); c.fill(); }); } },
      fans: (c, W, H, u, col, { c: v, o }) => { const r = u * .1; c.strokeStyle = fade(col(v), o); c.lineWidth = u * .003; for (let y = r, n = 0; y < H + r; y += r, n += 1) for (let x = n % 2 ? r : 0; x < W + r; x += r * 2) [1, .74, .48, .22].forEach((k) => { c.beginPath(); c.arc(x, y, r * k, Math.PI, 0); c.stroke(); }); },
      decoframe: (c, W, H, u, col, { c: v }) => { c.strokeStyle = col(v); [[.035, .007], [.05, .0025]].forEach(([q, w]) => { const m = u * q; const s = u * .06; c.lineWidth = u * w; c.beginPath(); [[m + s, m], [W - m - s, m], [W - m - s, m + s * .5], [W - m - s * .5, m + s * .5], [W - m - s * .5, m + s], [W - m, m + s], [W - m, H - m - s], [W - m - s * .5, H - m - s], [W - m - s * .5, H - m - s * .5], [W - m - s, H - m - s * .5], [W - m - s, H - m], [m + s, H - m], [m + s, H - m - s * .5], [m + s * .5, H - m - s * .5], [m + s * .5, H - m - s], [m, H - m - s], [m, m + s], [m + s * .5, m + s], [m + s * .5, m + s * .5], [m + s, m + s * .5]].forEach((p) => c.lineTo(...p)); c.closePath(); c.stroke(); }); },
      leak: (c, W, H) => { c.globalCompositeOperation = 'screen'; blobAt(c, W, H * .1, Math.max(W, H) * .55, '#ff7a2e', .6); blobAt(c, 0, H, Math.max(W, H) * .4, '#ffb648', .35); },
      wacorner: (c, W, H, u, col, { cs, sun }) => { const r = u * .1; if (sun) { c.fillStyle = col(cs[0]); c.beginPath(); c.arc(W, 0, u * .24, 0, TAU); c.fill(); } [[0, H], ...(sun ? [] : [[W, 0]])].forEach(([x, y], n) => [[0, 0], [1.7, 0], [.85, .55], [0, 1.1]].forEach(([a, b], i) => { const px = x + (n ? -a : a) * r; const py = y + (n ? b : -b) * r; [1, .76, .52, .28].forEach((k, q) => { c.beginPath(); c.arc(px, py, r * k, 0, TAU); c.fillStyle = q % 2 ? '#ffffff' : col(cs[i % 2]); c.fill(); }); })); c.fillStyle = col(cs[0]); c.fillRect(0, H - u * .012, W, u * .012); },
      ink: (c, W, H, u, col, { c: v, c2 }) => { const stroke = (x, y, w, h, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = pattern(c, 'brush', u * .7, '#ffffff'); const cv = sheet(w, h); const o = cv.getContext('2d'); o.fillStyle = col(v); smooth(o, [[0, h * .4], [w * .1, h * .15], [w * .5, h * .1], [w * .9, h * .2], [w, h * .35], [w * .92, h * .7], [w * .5, h * .9], [w * .08, h * .8]]); o.fill(); o.globalCompositeOperation = 'destination-out'; o.fillStyle = pattern(o, 'brush', u * .5); o.fillRect(0, 0, w, h); c.drawImage(cv, -w / 2, -h / 2); c.restore(); }; stroke(W * .12, H * .03, u * .7, u * .12, -.08); stroke(W * .9, H * .97, u * .7, u * .1, -.08); const s = u * .07; c.fillStyle = col(c2); c.fillRect(W - s * 1.6, s * .6, s, s); c.strokeStyle = '#ffffff'; c.lineWidth = s * .07; c.strokeRect(W - s * 1.48, s * .72, s * .76, s * .76); c.beginPath(); c.moveTo(W - s * 1.1, s * .72); c.lineTo(W - s * 1.1, s * 1.48); c.moveTo(W - s * 1.48, s * 1.1); c.lineTo(W - s * .72, s * 1.1); c.stroke(); },
      edges: (c, W, H, u, col, { c: v }) => { c.strokeStyle = col(v); c.lineWidth = u * .028; c.strokeRect(0, 0, W, H); },
      swiss: (c, W, H, u, col, { c: v }) => { c.fillStyle = col(v); c.beginPath(); c.arc(W - u * .1, u * .1, u * .22, 0, TAU); c.fill(); c.fillRect(0, H - u * .018, W, u * .018); },
      slash: (c, W, H, u, col, { c: v, edge }) => { c.fillStyle = fade(col(v), edge ? .95 : .1); const list = edge ? [[W - u * .1, .05], [W - u * .19, .025], [W + u * .02, .09]] : [[W * .5, .25], [W * .75, .1], [W * .15, .06]]; list.forEach(([x, w]) => { const h = edge ? u * .3 : H; const d = h * .45; c.beginPath(); c.moveTo(x + d, 0); c.lineTo(x + d + u * w, 0); c.lineTo(x + u * w, h); c.lineTo(x, h); c.fill(); }); if (edge) list.forEach(([x, w]) => { const q = W - x - u * w; const h = u * .22; const d = h * .45; c.beginPath(); c.moveTo(q - d, H); c.lineTo(q - d + u * w, H); c.lineTo(q + u * w, H - h); c.lineTo(q, H - h); c.fill(); }); },
      spray: (c, W, H, u, col, { cs, edge }) => spots(W, H, edge ? 4 : 6, edge ? 41 : 23, !edge).forEach(([x, y, a], i) => { const hex = col(cs[i % cs.length]); const r = u * (.12 + a * .16); blobAt(c, x, y, r, hex, edge ? .75 : .35); const rand = dice(i + 60); c.fillStyle = fade(hex, .6); for (let n = 0; n < 60; n += 1) { const t = rand() * TAU; const q = r * (.4 + rand() * .8); c.beginPath(); c.arc(x + Math.cos(t) * q, y + Math.sin(t) * q, u * .0022, 0, TAU); c.fill(); } }),
      drips: (c, W, H, u, col, { cs }) => { const rand = dice(77); for (let i = 0; i < 9; i += 1) { const x = W * (.02 + rand() * .96); const h = u * (.03 + rand() * .12); const w = u * .011; c.fillStyle = col(cs[i % cs.length]); c.beginPath(); c.roundRect(x, -w, w, h + w, w); c.fill(); c.beginPath(); c.arc(x + w / 2, h, w * .85, 0, TAU); c.fill(); } },
      hazard: (c, W, H, u, col, { c: v }) => { const h = u * .06; [0, H - h].forEach((y) => { c.save(); c.beginPath(); c.rect(0, y, W, h); c.clip(); c.fillStyle = col(v); c.fillRect(0, y, W, h); c.fillStyle = '#1b1b1b'; for (let x = -h; x < W + h; x += h * 1.6) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + h, y); c.lineTo(x + h * 1.8, y); c.lineTo(x + h * .8, y + h); c.fill(); } c.restore(); }); },
      facets: (c, W, H, u, col, { cs, edge, round }) => { const o = edge ? .9 : .12; if (round) { [[W, H, .2, .85], [W - u * .2, H, .1, .5], [0, 0, .12, .7]].forEach(([x, y, r, a], i) => { c.fillStyle = fade(col(cs[i % 2]), a); c.beginPath(); c.arc(x, y, u * r, 0, TAU); c.fill(); }); return; } const s = u * (edge ? .2 : .7); [[W, H, -1, -1], [W, H, -.55, -1.5], [0, 0, .8, .8]].forEach(([x, y, a, b], i) => { c.fillStyle = fade(col(cs[i % 2]), o * (i ? .6 : 1)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + a * s, y); c.lineTo(x, y + b * s); c.fill(); }); },
      measure: (c, W, H, u, col, { c: v }) => { const m = u * .035; c.strokeStyle = col(v); c.lineWidth = u * .003; c.beginPath(); c.moveTo(m * 2, m); c.lineTo(W - m, m); c.moveTo(m, m * 2); c.lineTo(m, H - m); for (let x = m * 2; x <= W - m; x += u * .02) { c.moveTo(x, m); c.lineTo(x, m + u * (Math.round((x - m * 2) / (u * .02)) % 5 ? .008 : .018)); } for (let y = m * 2; y <= H - m; y += u * .02) { c.moveTo(m, y); c.lineTo(m + u * (Math.round((y - m * 2) / (u * .02)) % 5 ? .008 : .018), y); } const x = W - u * .1; const y = H - u * .1; c.moveTo(x + u * .05, y); c.arc(x, y, u * .05, 0, TAU); c.moveTo(x - u * .075, y); c.lineTo(x + u * .075, y); c.moveTo(x, y - u * .075); c.lineTo(x, y + u * .075); c.stroke(); },
      circles: (c, W, H, u, col, { cs, edge }) => { c.globalCompositeOperation = 'multiply'; (edge ? [[W, 0, .17], [W - u * .17, 0, .12], [0, H, .14]] : [[W * .2, H * .25, .34], [W * .85, H * .8, .44], [W * .62, H * .15, .2]]).forEach(([x, y, r], i) => { c.fillStyle = fade(col(cs[i % 2]), edge ? .9 : .28); c.beginPath(); c.arc(x, y, u * r, 0, TAU); c.fill(); }); },
      tide: (c, W, H, u, col, { cs }) => [[.1, .5, 0], [.065, .75, 1.2], [.035, 1, 2.2]].forEach(([h, o, t], i) => { c.fillStyle = i === 1 ? fade('#ffffff', .7) : fade(col(cs[0]), o); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += W / 60) c.lineTo(x, H - u * h + Math.sin(x / u * 14 + t) * u * .012); c.lineTo(W, H); c.fill(); }),
      lamps: (c, W, H, u, col, { cs }, zoom) => { const n = Math.max(6, Math.round(W / u * 9)); const y = (t) => u * .02 + Math.abs(Math.sin(t * Math.PI * Math.max(1, Math.round(W / u * 1.5)))) * u * .045; c.strokeStyle = '#3f7a57'; c.lineWidth = u * .005; c.beginPath(); for (let i = 0; i <= 90; i += 1) c.lineTo(W * i / 90, y(i / 90)); c.stroke(); for (let i = 0; i < n; i += 1) { const t = (i + .5) / n; const hex = cs[i % cs.length]; c.save(); c.shadowColor = hex; c.shadowBlur = u * .04 * zoom; c.fillStyle = mix(hex, '#ffffff', .75); c.beginPath(); c.ellipse(W * t, y(t) + u * .02, u * .011, u * .017, 0, 0, TAU); c.fill(); c.fill(); c.restore(); } },
      web: (c, W, H, u, col, { c: v }) => { c.strokeStyle = fade(col(v), .55); c.lineWidth = u * .0025; const R = u * .24; const pt = (i, k) => { const a = i / 5 * Math.PI / 2; return [Math.cos(a) * R * k, Math.sin(a) * R * k]; }; c.beginPath(); for (let i = 0; i <= 5; i += 1) { c.moveTo(0, 0); c.lineTo(...pt(i, 1.1)); } [.3, .52, .76, 1].forEach((k) => { c.moveTo(...pt(0, k)); for (let i = 1; i <= 5; i += 1) { const [x, y] = pt(i, k); const [a, b] = pt(i - .5, k * .82); c.quadraticCurveTo(a, b, x, y); } }); c.stroke(); },
    };
    const run = (c, b, list, zoom, seed = 0) => { keep = b.items.filter((i) => i.type === 'text'); (list ?? []).forEach(([name, o], i) => { c.save(); SCENE[name](c, b.w, b.h, Math.min(b.w, b.h) * (b.w / b.h > 2.6 || b.h / b.w > 2.6 ? 1.25 : 1), palette, { ...o, seed: seed + i + 5 }, zoom); c.restore(); }); };
    function cover(c, b, over, zoom) {
      if (!over) return;
      c.save();
      const u = Math.min(b.w, b.h);
      if (over === 'scan') { c.fillStyle = 'rgb(0 0 0/.16)'; const g = Math.max(3 / zoom, u / 200); for (let y = 0; y < b.h; y += g * 2) c.fillRect(0, y, b.w, g); } else { c.globalAlpha = over * .6; c.globalCompositeOperation = 'multiply'; c.fillStyle = pattern(c, 'grain', Math.max(u * .4, 180 / zoom), '#4a4038'); c.fillRect(0, 0, b.w, b.h); }
      c.restore();
    }

    /* ---------- 写真 ----------
       redraw(c)：写真そのものを、もう一度描く。切り抜きの中だけに効く */
    function photo(c, kind, w, h, redraw, zoom) {
      const u = Math.min(w, h);
      const lay = (op, paint, o = 1) => { c.save(); c.globalCompositeOperation = op; c.globalAlpha = o; if (typeof paint === 'function') paint(c); else { c.fillStyle = paint; c.fillRect(0, 0, w, h); } c.restore(); };
      const grey = (o = 1) => lay('saturation', '#808080', o);
      const punch = (o = .4) => lay('overlay', redraw, o);
      const duo = (dark, light) => { grey(); punch(.5); lay('screen', dark); lay('multiply', light); };
      const dots = (hex, g, o) => lay('multiply', () => { c.fillStyle = hex; for (let y = 0, n = 0; y < h + g; y += g, n += 1) for (let x = n % 2 ? g : 0; x < w + g; x += g * 2) { c.beginPath(); c.arc(x, y, g * .5, 0, TAU); c.fill(); } }, o);
      const [a, s, b] = [color('accent'), color('sub'), color('bg')];
      const lin = (list, x1 = w, y1 = h) => { const g = c.createLinearGradient(0, 0, x1, y1); list.forEach((v, i) => g.addColorStop(i / (list.length - 1), v)); return g; };
      ({
        halftone: () => { punch(.6); dots('#141414', Math.max(2 / zoom, u / 90), .28); },
        dream: () => { lay('screen', lin([fade(s, .3), fade(a, .25)])); lay('soft-light', '#ffffff', .4); },
        pencil: () => { grey(.35); lay('screen', '#ffffff', .18); lay('screen', () => { c.rotate(-.7); c.scale(2.6, 1); c.fillStyle = pattern(c, 'pencil', u * .22, '#ffffff'); c.fillRect(-w * 2, -h * 2, w * 4, h * 5); }, .4); },
        handframe: () => { lay('soft-light', '#ffffff', .25); },
        frame: () => {},
        sepia: () => { lay('color', '#a8794a', .45); lay('soft-light', '#ffe2b0', .3); },
        film: () => { grey(.25); lay('screen', '#5a3a2a', .35); lay('soft-light', '#ffd9a0', .4); },
        duo: () => duo(s, mix(a, '#ffffff', .35)),
        blue: () => duo(b, '#ffffff'),
        green: () => duo('#04140a', a),
        cyber: () => { grey(.8); punch(.4); lay('color', lin([a, s]), .75); lay('multiply', '#8a9aa8', .5); },
        night: () => { punch(.4); lay('color', lin([a, s]), .6); lay('multiply', '#7a6ab0', .6); },
        night2: () => { lay('color', lin([s, a]), .4); lay('multiply', '#8a8ac0', .5); },
        synth: () => { punch(.3); lay('hard-light', lin([fade(s, .5), fade(a, .6), '#3b1266'], 0), .6); },
        holo: () => { lay('soft-light', '#ffffff', .4); lay('screen', lin(['rgb(255 60 200/.35)', 'rgb(60 230 255/.35)', 'rgb(170 255 90/.25)', 'rgb(255 150 60/.35)'])); },
        calm: () => { grey(.22); },
        cool: () => { grey(.25); lay('screen', '#3a6ea0', .25); },
        print: () => { grey(); punch(.5); lay('multiply', '#efe6d0'); dots('#1d1b18', Math.max(1.6 / zoom, u / 130), .3); },
        mono: () => { grey(); punch(.35); },
        hard: () => punch(.45),
        pixel: () => { const n = 44; const cv = sheet(w / u * n, h / u * n); const o = cv.getContext('2d'); o.scale(cv.width / w, cv.height / h); redraw(o); c.save(); c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, w, h); c.restore(); },
        glitch: () => { punch(.3); const rand = dice(5); for (let i = 0; i < 9; i += 1) { c.save(); c.beginPath(); c.rect(0, rand() * h, w, u * (.01 + rand() * .06)); c.clip(); c.translate((rand() - .5) * u * .16, 0); redraw(c); c.fillStyle = fade(i % 2 ? a : s, .3); c.fillRect(-w, 0, w * 3, h); c.restore(); } },
      })[kind]?.();
    }
    return { mark, shape, run, cover, photo };
  };
})();
