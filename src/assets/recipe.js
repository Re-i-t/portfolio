// デザインレシピの画面。選択肢は recipe-data.js、プロンプトの組み立ては recipe-core.js
// 選んだ内容と、貼り付けたプロンプトは、このブラウザの中（localStorage）だけに保存する
(() => {
  const R = window.__RECIPE__;
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => [...root.querySelectorAll(q)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const by = (list, id) => list.find((x) => x.id === id);
  const KEY = 'studio-recipe';
  const LINK_LIMIT = 6000; // リンクに載せて渡せる長さの目安。超えたら貼り付けてもらう

  /* ---------- 色の計算 ---------- */
  const rgb = (hex) => { const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };

  /* ---------- 見本の絵 ---------- */
  // 主役の形（100×100 の中に描く）。[役割, 形]
  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0Z`;
  const MOTIF = {
    animal: [['sub', 'M66 93C94 97 95 70 82 61C77 58 73 65 77 69C85 77 78 86 65 84Z'], ['main', 'M29 97C23 72 33 54 50 54S77 72 71 97Z'], ['light', 'M41 94C38 78 42 70 50 70S62 78 59 94Z'], ['main', 'M23 14C28 16 33 21 37 25C45 22 55 22 63 25C67 21 72 16 77 14C78 24 78 34 77 44C76 57 64 63 50 63S24 57 23 44C22 34 22 24 23 14Z'], ['accent', 'M34 60C44 65 56 65 66 60L67 66C56 71 44 71 33 66Z'], ['dark', dot(39, 42, 3)], ['dark', dot(61, 42, 3)], ['accent', 'M46 49H54L50 54Z']],
    chara: [['sub', 'M34 40C24 22 24 2 34 2S45 20 45 38Z'], ['sub', 'M66 40C76 22 76 2 66 2S55 20 55 38Z'], ['main', 'M32 98C28 78 36 68 50 68S72 78 68 98Z'], ['light', 'M22 52C22 34 34 28 50 28S78 34 78 52S66 74 50 74S22 70 22 52Z'], ['dark', dot(39, 50, 3)], ['dark', dot(61, 50, 3)], ['accent', dot(31, 59, 4)], ['accent', dot(69, 59, 4)], ['dark', 'M46 57H54L50 61Z']],
    person: [['sub', 'M25 42C22 14 40 5 53 7C71 8 79 24 75 47C74 56 77 61 80 66C66 70 34 70 21 65C27 58 26 50 25 42Z'], ['main', 'M13 100C14 79 30 71 50 71S86 79 87 100Z'], ['skin', 'M42 54H58V71C55 79 45 79 42 71Z'], ['skin', 'M34 34C34 22 66 22 66 34V45C66 56 58 62 50 62S34 56 34 45Z'], ['sub', 'M31 41C30 20 43 14 55 16C67 17 71 29 69 41C63 38 57 32 54 26C50 34 42 39 31 41Z'], ['accent', 'M36 73C44 82 56 82 64 73L69 78C58 90 42 90 31 78Z'], ['dark', dot(43, 45, 1.8)], ['dark', dot(57, 45, 1.8)], ['accent', 'M46 53C48 56 52 56 54 53Z']],
    item: [['sub', 'M39 6H61V26H39Z'], ['main', 'M35 26H65V36C75 41 79 49 79 60V86C79 92 75 97 68 97H32C25 97 21 92 21 86V60C21 49 25 41 35 36Z'], ['light', 'M31 56H69V84H31Z'], ['accent', dot(50, 70, 8)]],
    food: [['sub', 'M60 30L71 1L77 3L67 34Z'], ['light', 'M29 36C25 18 38 11 50 12C64 13 74 22 70 36Z'], ['main', 'M26 34H74L67 84C66 91 60 94 50 94S34 91 33 84Z'], ['light', 'M38 46H50V58H38ZM52 60H62V70H52Z'], ['accent', dot(43, 9, 7)]],
    place: [['accent', dot(74, 22, 12)], ['sub', 'M0 80L28 36L46 62L64 42L100 82V100H0Z'], ['main', 'M0 84C24 70 62 70 100 86V100H0Z'], ['light', 'M38 60H64V83H38Z'], ['accent', 'M32 62L51 45L70 62Z'], ['dark', 'M48 69H55V83H48Z'], ['main', 'M12 78C6 66 10 54 17 50C25 55 28 67 21 78Z']],
    shape: [['main', dot(40, 44, 32)], ['sub', 'M48 40L92 50L82 94L38 84Z'], ['accent', 'M20 96L36 60L58 92Z'], ['dark', dot(78, 20, 7)]],
    word: [['main', 'M44 4H56V16H92V28H76C72 46 64 60 54 70C64 80 78 86 94 89L88 100C72 96 58 89 48 78C38 88 24 96 9 100L4 89C19 85 31 78 40 69C31 58 24 45 20 28H8V16H44ZM32 28C35 41 40 51 47 60C55 51 61 41 64 28Z'], ['accent', dot(88, 14, 8)]],
  };
  let uid = 0;
  const FILTERS = {
    rough: (id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>`,
    crayon: (id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="6" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".38 .55" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 5.6"/><feComposite in="b" operator="in"/></filter>`,
    water: (id) => `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="9" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="9" result="b"/><feColorMatrix in="a" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 2.1"/><feComposite in="b" operator="in"/></filter>`,
    brush: (id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="2" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="8" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".03 .5" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 5.4"/><feComposite in="b" operator="in"/></filter>`,
    fuzzy: (id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>`,
    grain: (id) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="6"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .3 0 0 0 1.4 -.55"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>`,
  };
  // ドット絵は、形をマス目に置きかえて描く（点が形の中にあるかを調べる）
  const probe = document.createElement('canvas').getContext('2d');
  const pixelCache = new Map();
  function pixels(subject) {
    if (pixelCache.has(subject)) return pixelCache.get(subject);
    const N = 20;
    const paths = MOTIF[subject].map(([role, d]) => [role, new Path2D(d)]);
    const cells = [];
    for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
      const top = paths.findLast(([, p]) => probe.isPointInPath(p, (x + .5) * 5, (y + .5) * 5));
      if (top) cells.push([x, y, top[0]]);
    }
    pixelCache.set(subject, cells);
    return cells;
  }

  // 選んだ「線・塗り・影・質感」で主役を描く。defs は絵ごとに1回だけ入れる
  function painter(s, p) {
    const [line, fill, shade, tex] = ['line', 'fill', 'shade', 'texture'].map((k) => R.partOf(s, k).draw);
    const id = `a${uid += 1}`;
    const pick = { main: p.main, sub: p.sub, accent: p.accent, light: mix(p.bg, '#ffffff', .75), skin: '#ffdcc4', dark: p.text };
    if (R.partOf(s, 'fill').draw.ground) pick.light = mix(p.bg, p.text, .5);
    const roles = Object.entries(pick);
    const paper = p.bg;
    const defs = [];
    const grad = (role, stops, attrs = 'x1="0" y1="0" x2="1" y2="1"') => defs.push(`<linearGradient id="${id}${role}" ${attrs}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
    const ball = (role, stops) => defs.push(`<radialGradient id="${id}${role}" cx=".36" cy=".28" r=".85">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`);
    const pat = (role, size, inner, turn = 0) => defs.push(`<pattern id="${id}${role}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})">${inner}</pattern>`);
    const base = (c) => `<rect width="99" height="99" fill="${c}"/>`;
    const MAKE = {
      hatch: (r, c) => pat(r, 3.4, `${base(mix(paper, c, .22))}<path d="M0 0V9" stroke="${c}" stroke-width="2.6"/>`, r === 'main' ? 42 : -38),
      marker: (r, c) => pat(r, 13, `${base(c)}<path d="M2 0V13" stroke="${mix(c, '#000000', .16)}" stroke-width="3"/>`, 62),
      dots: (r, c) => pat(r, 5, `${base(c)}<circle cx="2.5" cy="2.5" r="1.25" fill="${mix(c, r === 'light' ? '#8a8a8a' : '#000000', .3)}"/>`, 30),
      grain: (r, c) => pat(r, 4, `${base(c)}<circle cx="1" cy="1.2" r=".55" fill="${paper}"/><circle cx="3" cy="3.1" r=".4" fill="${paper}"/>`, 18),
      stitch: (r, c) => pat(r, 2.4, `${base(mix(c, '#000000', .2))}<path d="M1.2 0V9" stroke="${mix(c, '#ffffff', .18)}" stroke-width="1.7"/>`, r === 'main' ? 24 : -52),
      facet: (r, c) => grad(r, [[0, mix(c, '#ffffff', .4)], [.36, mix(c, '#ffffff', .4)], [.36, c], [.68, c], [.68, mix(c, '#000000', .24)], [1, mix(c, '#000000', .24)]], 'x1=".1" y1="0" x2=".9" y2="1"'),
      ball: (r, c) => ball(r, [[0, mix(c, '#ffffff', .42)], [.5, c], [1, mix(c, '#000000', .32)]]),
      gloss: (r, c) => ball(r, [[0, '#ffffff'], [.1, '#ffffff'], [.2, mix(c, '#ffffff', .45)], [.55, c], [1, mix(c, '#3a1060', .3)]]),
      glass: (r, c) => grad(r, [[0, '#ffffff', .75], [.3, c, .35], [.7, c, .6], [1, '#ffffff', .6]]),
      photo: (r, c) => grad(r, [[0, mix(c, '#fff3dd', .5)], [.45, c], [1, mix(c, '#141426', .5)]], 'x1="0" y1=".1" x2="1" y2=".8"'),
    };
    if (MAKE[fill.fill]) roles.filter(([r]) => r !== 'dark').forEach(([r, c]) => MAKE[fill.fill](r, c));
    if (FILTERS[tex.f]) defs.push(FILTERS[tex.f](`${id}f`));
    if (shade.cast) defs.push(`<filter id="${id}c" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="${shade.layer ? 1 : 2}" dy="${shade.layer ? 2 : 5}" stdDeviation="${shade.layer ? 1.2 : 4}" flood-color="${mix(p.text, '#000000', .4)}" flood-opacity=".38"/></filter>`);
    if (line.glow) defs.push(`<filter id="${id}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
    const paint = (role) => {
      const c = pick[role];
      if (role === 'dark') return c;
      if (fill.fill === 'none') return line.glow ? 'none' : (role === 'accent' ? c : paper);
      if (fill.fill === 'part') return role === 'main' || role === 'light' || role === 'skin' ? '#ffffff' : c;
      if (fill.fill === 'one') return role === 'accent' ? c : paper;
      if (fill.fill === 'wash') return mix(paper, c, .72);
      return MAKE[fill.fill] ? `url(#${id}${role})` : c;
    };
    const ink = (role) => line.glow ? pick[role] : (line.line || mix(p.text, pick[role === 'dark' ? 'main' : role], .25));
    return {
      defs: defs.join(''),
      draw(subject) {
        if (tex.f === 'pixel') return `<g shape-rendering="crispEdges">${pixels(subject).map(([x, y, r]) => `<rect x="${x * 5}" y="${y * 5}" width="5.2" height="5.2" fill="${(x + y) % 7 === 0 && r !== 'dark' ? mix(pick[r], '#000000', .14) : pick[r]}"/>`).join('')}</g>`;
        const shapes = MOTIF[subject].map(([role, d]) => {
          const small = role === 'dark' && d.length < 60;
          const sw = small ? 0 : line.sw;
          const stroke = sw ? `stroke="${ink(role)}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${line.dash ? `stroke-dasharray="${line.dash}"` : ''}` : '';
          const shifted = fill.shift && !small ? `<path d="${d}" transform="translate(2.4 1.6)" fill="${paint(role)}" ${fill.fill === 'grain' ? 'opacity=".45"' : ''}/>` : '';
          const own = `<path d="${d}" fill="${shifted && sw ? 'none' : paint(role)}" ${fill.fill === 'wash' ? 'fill-opacity=".85"' : ''} ${stroke} ${shade.layer && !small ? `filter="url(#${id}c)"` : ''}/>`;
          const dark = shade.shade && !small && (role === 'main' || role === 'light') ? `<clipPath id="${id}k${uid += 1}"><path d="${d}"/></clipPath><path clip-path="url(#${id}k${uid})" d="M62 0H110V110H40C64 84 72 50 62 0Z" fill="${mix(p.text, '#24306b', .4)}" opacity=".16"/>` : '';
          return shifted + own + dark;
        }).join('');
        const wrap = [FILTERS[tex.f] ? `${id}f` : '', line.glow ? `${id}g` : '', shade.cast && !shade.layer ? `${id}c` : ''].filter(Boolean);
        return wrap.reduce((g, f) => `<g filter="url(#${f})">${g}</g>`, shapes);
      },
    };
  }

  const DECO = {
    shape: (p, i) => [`<circle r="5" fill="${p.accent}"/>`, `<path d="M0-6L6 5H-6Z" fill="${p.sub}"/>`, `<path d="M-9 0q3-6 6 0t6 0t6 0" fill="none" stroke="${p.main}" stroke-width="2.4"/>`][i % 3],
    spark: (p, i) => `<path transform="scale(${i % 2 ? 1 : .6})" d="M0-9C1-2 2-1 9 0C2 1 1 2 0 9C-1 2-2 1-9 0C-2-1-1-2 0-9Z" fill="${p.accent}"/>`,
    line: (p) => `<path d="M-8 5L6-7M-5 9L5 1" stroke="${p.text}" stroke-width="1.8" stroke-linecap="round"/>`,
    tape: (p, i) => `<rect x="-12" y="-4" width="24" height="8" fill="${i % 2 ? p.sub : p.accent}" opacity=".85" transform="rotate(${i * 37 - 30})"/>`,
    plant: (p, i) => `<g transform="rotate(${i * 80})" fill="${mix(p.sub, '#3c7a4a', .5)}"><path d="M0 12C-10 4-8-8 0-14C8-8 10 4 0 12Z"/><path d="M8 14C2 8 6-2 14-4C18 4 16 12 8 14Z"/></g>`,
    pattern: (p) => `<g fill="${p.sub}" opacity=".6">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<circle cx="${(k % 3) * 7 - 7}" cy="${Math.floor(k / 3) * 7 - 7}" r="1.6"/>`).join('')}</g>`,
    bubble: (p, i) => (i ? '' : `<path d="M-4-10H30V8H10L4 15V8H-4Z" fill="#fff" stroke="${p.text}" stroke-width="1.4" stroke-linejoin="round"/>`),
    stamp: (p, i) => (i !== 1 ? '' : `<circle r="12" fill="none" stroke="${p.accent}" stroke-width="2"/><circle r="8.5" fill="${p.accent}"/>`),
    cloth: (p, i) => (i % 2 ? '' : `<path d="M-14-6C-4-16 4 6 16-4L18 6C6 14-4-6-12 4Z" fill="${p.accent}"/>`),
    drop: (p, i) => `<path transform="scale(${i % 2 ? 1 : .6})" d="M0-9C5-2 7 1 7 4A7 7 0 0 1-7 4C-7 1-5-2 0-9Z" fill="${p.sub}" opacity=".8"/>`,
    confetti: (p, i) => [[-8, -6, 20], [6, -10, 70], [2, 5, -30], [-10, 9, 50]].map(([x, y, t], k) => `<rect x="${x}" y="${y}" width="6" height="3" transform="rotate(${t})" fill="${[p.main, p.sub, p.accent][(k + i) % 3]}"/>`).join(''),
    window: (p, i) => (i !== 1 ? '' : `<rect x="-22" y="-12" width="34" height="24" rx="3" fill="#fff" stroke="${p.text}" stroke-width="1.4"/><path d="M-22-5H12" stroke="${p.text}" stroke-width="1.4"/><path d="M4 2L16 13L10 13L8 19Z" fill="${p.text}"/>`),
  };
  const LIGHT = {
    soft: ['linear', '#fff6e0', .5, '#fff6e0', 0], golden: ['linear', '#ff9d3c', .42, '#ff9d3c', 0], back: ['up', '#ffffff', .55, '#ffffff', 0],
    spot: ['radial', '#000000', 0, '#000000', .55], color: ['linear', '#ff3d9a', .34, '#2f8bff', .34], flash: ['radial', '#ffffff', .28, '#000000', .28], mist: ['down', '#ffffff', 0, '#ffffff', .7], noon: ['up', '#ffffff', .3, '#ffffff', 0],
  };

  // 画面全体の見本。words が false なら文字は線で示す
  function poster(s, { words = true } = {}) {
    const u = by(R.uses, s.use);
    const box = by(R.layouts, s.layout).box;
    const type = by(R.types, s.type);
    const p = R.colors(s);
    const W = u.w >= u.h ? 400 : Math.round(400 * u.w / u.h);
    const H = u.w >= u.h ? Math.round(400 * u.h / u.w) : 400;
    const brush = painter(s, p);
    const id = `p${uid += 1}`;
    const px = ([x, y, w, h]) => [x * W / 100, y * H / 100, w * W / 100, h * H / 100];
    const tint = mix(p.bg, p.sub, .32);
    const out = [`<rect width="${W}" height="${H}" fill="${p.bg}"/>`];
    const rect = (b, fill, extra = '') => { const [x, y, w, h] = px(b); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`; };
    if (box.panel) out.push(rect(box.panel, tint));
    if (box.slash) out.push(`<path d="M0 ${H}V${H * .72}L${W} ${H * .24}V${H}Z" fill="${tint}"/>`);
    if (box.orb) { const [x, y, w, h] = px(box.orb); out.push(`<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 2}" fill="${p.main}"/>`); }
    if (box.rays) out.push(`<path d="${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; const q = (t) => `${(W / 2 + Math.cos(t) * 500).toFixed(1)} ${(H * .48 + Math.sin(t) * 500).toFixed(1)}`; return `M${W / 2} ${H * .48}L${q(a)}L${q(a + .24)}Z`; }).join('')}" fill="${tint}"/>`);
    if (box.frame === 1) out.push(`<rect x="${W * .05}" y="${H * .05}" width="${W * .9}" height="${H * .9}" fill="none" stroke="${p.main}" stroke-width="5"/><rect x="${W * .085}" y="${H * .085}" width="${W * .83}" height="${H * .83}" fill="none" stroke="${p.accent}" stroke-width="2"/>`);
    if (box.frame === 2) out.push(`<rect x="${W * .07}" y="${H * .07}" width="${W * .86}" height="${H * .86}" rx="10" fill="${mix(p.bg, '#ffffff', .5)}" stroke="${p.text}" stroke-width="1.6"/><path d="M${W * .07} ${H * .57}H${W * .93}M${W * .07} ${H * .8}H${W * .93}" stroke="${p.text}" stroke-width="1.6" stroke-dasharray="5 4"/>`);
    if (box.cells) box.art.forEach((b, i) => out.push(rect(b, i === 0 ? mix(p.bg, p.accent, .55) : tint, 'rx="5"')));
    if (box.arrows) box.art.slice(1).forEach((b) => { const [x, y, , h] = px(b); out.push(`<path d="M${x - W * .045} ${y + h / 2 - 6}l7 6l-7 6" fill="none" stroke="${p.text}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`); });

    const face = (type.face.match(/^(\d+) 1em (.+)$/) ?? ['', '700', 'sans-serif']);
    const label = (b, text, isHead) => {
      if (type.id === 'none' || !b) return '';
      const [x, y, w, h] = px(b);
      const mid = b[4] === 'c';
      const turn = b[6] ? `transform="rotate(${b[6]} ${x} ${y + h})"` : '';
      if (!words) return Array.from({ length: isHead ? 1 : 2 }, (_, i) => `<rect x="${mid && i ? x + w * .2 : x}" y="${y + i * h * .62}" width="${w * (i ? .6 : 1)}" height="${h * (isHead ? .8 : .34)}" rx="2" fill="${isHead ? p.text : mix(p.bg, p.text, .45)}" ${turn}/>`).join('');
      const n = [...text].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? .6 : 1), 0) || 1;
      const tall = type.id === 'long' ? 1.7 : 1;
      const paint = type.id === 'outline' && isHead ? `fill="none" stroke="${p.text}" stroke-width="1.8"` : `fill="${b[5] ? p.main : p.text}"`;
      const font = `font-weight="${isHead ? face[1] : 500}" font-family="${esc(face[2])}"`;
      if (type.id === 'tate' && isHead) {
        const size = Math.min(H * .56 / n, W * .13);
        const cx = by(R.layouts, s.layout).box.art[0][0] > 40 ? W * .14 : W * .9;
        return `<text ${font} ${paint} font-size="${size}" text-anchor="middle">${[...text].map((c, i) => `<tspan x="${cx}" y="${H * .08 + size * (i + 1) * 1.05}">${esc(c)}</tspan>`).join('')}</text>`;
      }
      const size = Math.min(h, (w / n) * .96) * (tall > 1 ? .8 : 1);
      const move = tall > 1 ? `transform="translate(0 ${y + h * .86}) scale(1 ${tall}) translate(0 ${-(y + h * .86)})"` : turn;
      return `<text x="${mid ? x + w / 2 : x}" y="${y + h * .5 + size * .37}" text-anchor="${mid ? 'middle' : 'start'}" ${font} ${paint} font-size="${size.toFixed(1)}" ${type.id === 'thin' ? `textLength="${Math.min(w, size * n * 1.25).toFixed(1)}"` : ''} ${move}>${esc(text)}</text>`;
    };
    const head = label(box.head, s.head.trim() || 'みだしの文字', true);
    if (box.head?.[5]) out.push(head);
    box.art.forEach((b, i) => {
      const [x, y, w, h] = px(b);
      const size = s.layout === 'close' ? Math.max(w, h) : Math.min(w, h) * (box.cells ? .82 : 1);
      const flip = s.layout === 'sheet' && i % 2;
      out.push(`<g transform="translate(${x + w / 2} ${y + h / 2}) rotate(${b[4] ?? (s.layout === 'sheet' ? (i % 3 - 1) * 7 : 0)}) scale(${(flip ? -1 : 1) * size / 100} ${size / 100}) translate(-50 -50)">${brush.draw(s.subject)}</g>`);
    });
    const spots = [[11, 17], [88, 25], [12, 62], [90, 57], [82, 88]];
    s.deco.forEach((d, k) => spots.forEach(([x, y], i) => out.push(`<g transform="translate(${(x + k * 5) * W / 100} ${(y + k * 6) * H / 100}) scale(${Math.min(W, H) / 280})">${DECO[d](p, i)}</g>`)));
    if (!box.head?.[5]) out.push(head);
    // 縦書きの見出しが左に来るときは、補足を下へ逃がす
    const low = type.id === 'tate' && box.sub?.[1] < 60 ? [8, 92, 50, 3] : box.sub;
    out.push(label(low, s.sub.trim() || 'ここに補足が入ります', false));
    if (type.id !== 'none') (box.more ?? []).forEach((b) => out.push(rect(b, mix(p.bg, p.text, .45), 'rx="2"')));
    const l = LIGHT[s.light];
    let glow = '';
    if (l) {
      const [kind, a, ao, b, bo] = l;
      const stops = `<stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${b}" stop-opacity="${bo}"/>`;
      glow = kind === 'radial' ? `<radialGradient id="${id}l" cx=".5" cy=".42" r=".7">${stops}</radialGradient>` : `<linearGradient id="${id}l" ${{ linear: 'x1="0" y1="0" x2="1" y2=".3"', up: 'x1="0" y1="0" x2="0" y2="1"', down: 'x1="0" y1="0" x2="0" y2="1"' }[kind]}>${stops}</linearGradient>`;
      out.push(`<rect width="${W}" height="${H}" fill="url(#${id}l)"/>`);
    }
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="組み合わせの見本"><defs>${brush.defs}${glow}<clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#${id})">${out.join('')}</g></svg>`;
  }
  // 画風の見本：主役だけを大きく描く
  function swatch(s) {
    const p = R.colors(s);
    const b = painter(s, p);
    return `<svg viewBox="0 0 160 110" aria-hidden="true"><defs>${b.defs}</defs><rect width="160" height="110" fill="${p.bg}"/><g transform="translate(32 7) scale(.96)">${b.draw(s.subject)}</g></svg>`;
  }

  /* ---------- 状態 ---------- */
  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY)) ?? {};
      return { now: R.tidy(raw.now), saved: (Array.isArray(raw.saved) ? raw.saved : []).filter((x) => x?.id && x.name).map((x) => ({ id: String(x.id), name: String(x.name), s: R.tidy(x.s) })), paste: typeof raw.paste === 'string' ? raw.paste : '' };
    } catch { return { now: R.tidy(), saved: [], paste: '' }; }
  };
  let { now: s, saved, paste } = load();
  let view = 'start';
  let pieces = paste ? R.split(paste) : [];
  let timer = 0;
  const editor = $('[data-editor]');
  const nav = $('[data-nav]');
  const stage = $('[data-list]');
  const right = $('[data-right]');
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ now: s, saved, paste })); } catch { toast('保存できませんでした。ブラウザの空き容量を確認してください'); }
  }
  function toast(message) {
    const el = $('[data-toast]');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('is-on'), 3600);
  }

  /* ---------- 左：手順 ---------- */
  const name = (list, id) => by(list, id)?.name ?? '';
  const STEPS = [
    ['what', '作るもの', () => s.theme.trim() || name(R.uses, s.use)],
    ['style', '画風', () => (s.quotes.style ? '引用' : `${name(R.styles, s.style)}${Object.keys(s.parts).length ? ' ＋' : ''}`)],
    ['mood', '雰囲気', () => name(R.moods, s.mood)],
    ['layout', 'レイアウト', () => (s.quotes.layout ? '引用' : name(R.layouts, s.layout))],
    ['color', '色', () => (s.quotes.color ? '引用' : s.palette ? name(R.palettes, s.palette) : '雰囲気に合わせる')],
    ['extra', '文字・光・飾り', () => name(R.types, s.type)],
    ['finish', '仕上げ', () => name(R.dests, s.dest)],
  ];
  function renderNav() {
    const btn = (id, label, note = '', n = '') => `<button type="button" data-view="${id}" aria-pressed="${view === id}">${n ? `<i>${n}</i>` : ''}<span>${label}</span><small>${esc(note)}</small></button>`;
    nav.innerHTML = `${btn('start', 'おすすめから始める')}
      <p>順番に選ぶ</p>${STEPS.map(([id, label, note], i) => btn(id, label, note(), i + 1)).join('')}
      <p>組み合わせる</p>${btn('mix', '手持ちのプロンプトを取り込む', Object.keys(s.quotes).length || '')}${btn('saved', '保存したレシピ', saved.length || '')}
      <p>学ぶ</p>${btn('plan', 'プロンプトの設計図')}`;
  }

  /* ---------- 中央：選ぶ ---------- */
  const card = (key, x, art, on, note = '') => `<button type="button" class="opt" data-set="${key}" data-value="${x.id}" aria-pressed="${on}">${art}<b>${esc(x.name)}</b>${note ? `<small>${esc(note)}</small>` : ''}</button>`;
  const chip = (key, x, on) => `<button type="button" class="chip" data-set="${key}" data-value="${x.id}" aria-pressed="${on}">${esc(x.name)}</button>`;
  const headHtml = (title, lead) => `<h2>${title}</h2><p class="lead">${lead}</p>`;
  const field = (key, label, ph, long) => `<label class="field"><span>${label}</span>${long ? `<textarea rows="2" data-text="${key}" placeholder="${ph}">${esc(s[key])}</textarea>` : `<input type="text" data-text="${key}" placeholder="${ph}" value="${esc(s[key])}">`}</label>`;
  const quoteNote = (id) => (s.quotes[id] ? `<div class="quoted"><p>いまは、取り込んだプロンプトの指示を使っています。</p><button type="button" class="small" data-unquote="${id}">外して、ここから選ぶ</button></div>` : '');
  const next = (id) => { const i = STEPS.findIndex((x) => x[0] === id); const to = STEPS[i + 1]; return `<div class="next">${to ? `<button type="button" class="go" data-view="${to[0]}">次へ：${to[1]}</button>` : '<button type="button" class="go" data-pane="right">できあがりを見る</button>'}</div>`; };
  const fitNote = (x) => { const good = R.dests.filter((d, i) => x.fit[i] === 2).map((d) => d.name); return good.length === 3 ? 'どれでも得意' : `得意：${good.join('・')}`; };

  const VIEWS = {
    start: () => `${headHtml('どんなデザインにしますか？', '近いものを選ぶと、あとの項目がまとめて入ります。そこから1つずつ変えられます。')}
      <div class="opts is-wide">${R.starters.map((x, i) => `<button type="button" class="opt" data-starter="${i}">${poster(R.tidy({ ...x.set, use: 'note', head: 'みだし' }))}<b>${esc(x.name)}</b><small>${esc(x.note)}</small></button>`).join('')}</div>
      <div class="next"><button type="button" class="go" data-view="what">1つずつ選んで作る</button><button type="button" class="line" data-act="shuffle">おまかせで組み合わせる</button></div>`,
    what: () => `${headHtml('何を作りますか？', 'テーマだけ書けば始められます。空いている所は、AIがテーマに合わせて決めます。')}
      <div class="form">${field('theme', 'テーマ', '例：雨の日のコーヒー割引')}${field('detail', '主役の見た目（決まっていれば）', '例：傘をさした茶色い猫が、カップを抱えている')}${field('head', '画像に入れる見出し', '例：雨の日は、100円引き')}${field('sub', '小さく添える言葉', '例：6月の平日 14時まで')}${field('who', '見せたい相手', '例：駅を使う会社員')}${field('aim', '見た人に、どうしてほしいか', '例：帰りに寄りたくなる')}</div>
      <h3>主役の種類</h3><div class="chips">${R.subjects.map((x) => chip('subject', x, s.subject === x.id)).join('')}</div>
      <label class="check"><input type="checkbox" data-flag="ref" ${s.ref ? 'checked' : ''}>手本にする画像を、AIに一緒に渡す</label>
      <h3>使う場所と大きさ</h3><div class="chips">${R.uses.map((x) => chip('use', x, s.use === x.id)).join('')}</div>${next('what')}`,
    style: () => `${headHtml('画風', '線・塗り・影・質感の描き方が決まります。')}${quoteNote('style')}
      ${[...new Set(R.styles.map((x) => x.group))].map((g) => `<h3>${g}</h3><div class="opts">${R.styles.filter((x) => x.group === g).map((x) => card('style', x, swatch(R.tidy({ ...s, style: x.id, parts: {}, subject: s.subject })), s.style === x.id, fitNote(x))).join('')}</div>`).join('')}
      <h3>部分ごとに、別の画風を混ぜる</h3><p class="lead">たとえば、線は鉛筆のまま、塗りだけを2色刷りに変えられます。</p>
      <div class="form">${R.PARTS.map(([k, n]) => `<label class="field"><span>${n}</span><select data-part="${k}"><option value="">${esc(name(R.styles, s.style))}のまま</option>${R.styles.filter((x) => x.id !== s.style).map((x) => `<option value="${x.id}" ${s.parts[k] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><small>${esc(R.partOf(s, k)[k])}</small></label>`).join('')}</div>${next('style')}`,
    mood: () => `${headHtml('雰囲気', '色と形の勢いだけが変わります。画風の描き方はそのまま残ります。')}
      <div class="chips"><span>効かせる強さ</span>${[1, 2, 3].map((n) => `<button type="button" class="chip" data-power="${n}" aria-pressed="${s.power === n}">${R.POWER[n]}</button>`).join('')}</div>
      <div class="opts">${R.moods.map((x) => card('mood', x, swatch(R.tidy({ ...s, mood: x.id, palette: '', main: '' })), s.mood === x.id, x.air)).join('')}</div>${next('mood')}`,
    layout: () => `${headHtml('レイアウト', '画面の作りだけが変わります。見本は配置が分かるように、簡単な絵で示しています。')}${quoteNote('layout')}
      <div class="opts is-layout">${R.layouts.map((x) => card('layout', x, poster(R.tidy({ ...s, layout: x.id, deco: [], light: 'auto', style: 'flat', parts: {}, type: s.type === 'none' ? 'none' : 'gothic', ...(by(R.styles, s.style).draw.ground ? { palette: 'mono' } : {}) }), { words: false }), s.layout === x.id)).join('')}</div>${next('layout')}`,
    color: () => {
      const p = R.colors(s);
      const bar = (c) => `<span class="bars">${[c.bg, c.main, c.sub, c.accent, c.text].map((v, i) => `<i style="background:${v};flex:${[5, 3, 2, 1, 1][i]}"></i>`).join('')}</span>`;
      const auto = by(R.palettes, by(R.moods, s.mood).palette);
      return `${headHtml('色', '背景・メイン・サブ・差し色・文字の5色に、役割と割合を付けて指示します。')}${quoteNote('color')}
      <div class="opts">${card('palette', { id: '', name: `「${name(R.moods, s.mood)}」に合わせる` }, bar(auto), !s.palette, auto.name)}${R.palettes.map((x) => card('palette', x, bar(x), s.palette === x.id)).join('')}</div>
      <h3>メインの色だけ変える</h3><div class="row"><input type="color" data-main value="${p.main}" aria-label="メインの色"><span data-main-name>${p.main}</span><button type="button" class="small" data-act="resetmain">元の色に戻す</button></div>${next('color')}`;
    },
    extra: () => `${headHtml('文字・光・飾り', '文字は1つ、光は1つ、飾りは3つまで選べます。')}${quoteNote('type')}
      <h3>文字</h3><div class="opts is-type">${R.types.map((x) => card('type', x, `<span class="glyph ${x.id === 'outline' ? 'is-out' : ''}" style="${x.face ? `font:${esc(x.face.replace('1em', x.id === 'tate' ? '18px' : '26px'))}` : ''};${x.id === 'tate' ? 'writing-mode:vertical-rl' : ''}">${x.id === 'none' ? '' : 'あ永A'}</span>`, s.type === x.id)).join('')}</div>
      <h3>光</h3>${quoteNote('light')}<div class="chips">${R.lights.map((x) => chip('light', x, s.light === x.id)).join('')}</div>
      <h3>飾り</h3>${quoteNote('deco')}<div class="chips">${R.decos.map((x) => `<button type="button" class="chip" data-deco="${x.id}" aria-pressed="${s.deco.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div>${next('extra')}`,
    finish: () => `${headHtml('仕上げ', '避けたい見た目と、画像にする方法を選びます。')}
      <h3>画像にする方法</h3><div class="opts is-dest">${R.dests.map((x, i) => `<button type="button" class="opt" data-set="dest" data-value="${x.id}" aria-pressed="${s.dest === x.id}"><b>${x.name}</b><small>${x.note}</small><em>いまの画風には${['不向き', '使える', '向いている'][by(R.styles, s.style).fit[i]]}</em></button>`).join('')}</div>
      <h3>避けること</h3>${quoteNote('ban')}<div class="checks">${R.bans.map((x) => `<label class="check"><input type="checkbox" data-ban="${x.id}" ${s.bans.includes(x.id) ? 'checked' : ''}><span><b>${esc(x.name)}</b><small>${esc(x.text)}</small></span></label>`).join('')}</div>
      <h3>追加の指示</h3><div class="form is-one">${field('note', '選択肢にないこと', '例：右下に小さくカップを置く', true)}</div>
      <h3>プロンプトの長さ</h3><div class="chips">${[['full', '細かく指示する'], ['short', '短くまとめる']].map(([id, n]) => chip('length', { id, name: n }, s.length === id)).join('')}</div>${next('finish')}`,
    mix: () => `${headHtml('手持ちのプロンプトを取り込む', '気に入ったプロンプトを貼ると、画風・レイアウト・配色などの部品に分かれます。使いたい部品だけを、いまのレシピに入れられます。')}
      <label class="field"><span>プロンプト</span><textarea rows="7" data-paste placeholder="ここに貼り付ける">${esc(paste)}</textarea></label>
      <div class="row"><button type="button" class="small" data-act="split">部品に分ける</button>${paste ? '<button type="button" class="small" data-act="clearpaste">消す</button>' : ''}</div>
      <p class="help">貼った文章は、このブラウザの中だけに保存されます。ほかの人のプロンプトは、配布元の利用ルールを確かめて使ってください。</p>
      ${pieces.length ? `<h3>見つかった部品（${pieces.length}）</h3>${pieces.map((x, i) => { const used = s.quotes[x.block] === x.body.slice(0, 4000); return `<div class="kept ${used ? 'is-on' : ''}"><b>${esc(x.title)}</b><p>${esc(x.body)}</p><div class="row"><select data-piece="${i}" aria-label="入れる場所">${R.blocks.filter((b) => b.key || b.id === x.block).map((b) => `<option value="${b.id}" ${b.id === x.block ? 'selected' : ''} ${b.key ? '' : 'disabled'}>${b.name}${b.key ? '' : '（自動で作る部分）'}</option>`).join('')}</select>${by(R.blocks, x.block).key ? `<button type="button" class="small" data-use="${i}">${used ? '使用中' : 'この部分を使う'}</button>` : ''}</div></div>`; }).join('')}` : ''}
      ${Object.keys(s.quotes).length ? `<h3>いま使っている部品</h3><div class="chips">${Object.keys(s.quotes).map((id) => `<button type="button" class="chip" data-unquote="${id}" aria-pressed="true">${name(R.blocks, id)} ×</button>`).join('')}</div>` : ''}`,
    saved: () => `${headHtml('保存したレシピ', 'このブラウザの中だけに保存されます。')}${saved.length ? `<div class="opts is-wide">${saved.map((x) => `<div class="opt">${poster(x.s)}<b>${esc(x.name)}</b><div class="row"><button type="button" class="small" data-load="${esc(x.id)}">開く</button><button type="button" class="small" data-drop="${esc(x.id)}">削除</button></div></div>`).join('')}</div>` : '<div class="none">まだありません。「保存」を押すと、ここに並びます。</div>'}`,
    plan: () => `${headHtml('プロンプトの設計図', 'うまくいくデザインの指示は、次の部品でできています。このツールは、選んだ内容をこの順に並べます。')}
      <ol class="plan">${R.blocks.map((b) => `<li><b>${b.name}</b><span>${b.say}</span></li>`).join('')}</ol>
      <h3>伝わり方が変わる書き方</h3><table class="better"><thead><tr><th>ぼんやりした指示</th><th>伝わる指示</th></tr></thead><tbody>${[
        ['手書き風で', '細い線を2〜3本重ねる。塗りは紙の白が見えるくらいに'],
        ['主役を大きく', '主役を画面の35〜45％に。いちばん先に目に入る位置へ'],
        ['かわいい色で', '背景・メイン・サブ・差し色の4役に分け、差し色は2か所だけ'],
        ['いい感じに合わせて', '描き方は画風、並べ方はレイアウトを優先する'],
        ['ごちゃごちゃさせない', '主役は1つ。飾りは3つまで。合わなければ減らして直す'],
      ].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`,
  };
  function renderStage(top = true) {
    const y = stage.scrollTop;
    stage.innerHTML = `<div class="wrap">${VIEWS[view]()}</div>`;
    stage.scrollTop = top ? 0 : y;
  }

  /* ---------- 右：できあがり ---------- */
  function renderRight() {
    right.innerHTML = `<div class="body"><div class="show" data-show-art></div><p class="help" data-help></p><div data-warn></div><h3>プロンプト</h3><pre class="result" data-result tabindex="0"></pre></div>
      <div class="send"><button type="button" class="go" data-act="open"></button><button type="button" data-act="copy">コピー</button><button type="button" data-act="keep">保存</button><button type="button" data-act="shuffle">おまかせ</button><button type="button" data-act="skill">Claude Code用</button><small data-send-note></small></div>`;
    renderResult();
  }
  function renderResult() {
    $('[data-show-art]').innerHTML = poster(s);
    $('[data-result]').textContent = R.build(s);
    $('[data-help]').textContent = `見本は、線・塗り・配置・色の目安です。実際の絵は、AIがテーマに合わせて描きます。${Object.keys(s.quotes).length ? '取り込んだプロンプトの部分は、見本には出ません。' : ''}`;
    $('[data-warn]').innerHTML = R.warn(s).map((w) => `<p class="warn">${esc(w)}</p>`).join('');
    $('[data-act="open"]').textContent = { gemini: 'コピーしてGeminiを開く', claude: 'Claudeで開く', blender: 'Blender用の指示をコピー' }[s.dest];
    $('[data-send-note]').textContent = { gemini: 'Geminiの入力欄に貼り付けて送ってください。', claude: 'Claudeがコードで絵を描きます。', blender: 'Claude Codeに貼ると、このパソコンのBlenderで描きます。' }[s.dest];
  }
  function update(redraw = true) { save(); renderNav(); if (redraw) renderStage(false); renderResult(); }
  function show(pane) {
    editor.dataset.show = pane;
    $$('.tabs [data-pane]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
  }
  function go(id) { view = id; renderNav(); renderStage(); show('stage'); }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }
  const said = (ok, message) => toast(ok ? message : 'コピーできませんでした。文章を選んでコピーしてください');
  const command = () => `/design-prompt ${R.pack(s)}`;

  const acts = {
    shuffle: () => { s = R.shuffle(s, Object.keys(s.quotes)); update(); toast('組み合わせを変えました。気に入った所は、左の項目から直せます'); },
    copy: async () => said(await copy(R.build(s)), 'コピーしました。使いたいAIに貼り付けてください'),
    skill: async () => said(await copy(command()), 'コピーしました。Claude Codeに貼ると、続きから画像にできます'),
    open: () => {
      const text = R.build(s);
      if (s.dest === 'blender') { acts.skill(); return; }
      if (s.dest === 'gemini') { window.open('https://gemini.google.com/app', '_blank', 'noopener'); copy(text).then((ok) => said(ok, 'コピーしました。開いたGeminiに貼り付けてください')); return; }
      const q = encodeURIComponent(text);
      const fits = q.length <= LINK_LIMIT;
      window.open(`https://claude.ai/new${fits ? `?q=${q}` : ''}`, '_blank', 'noopener');
      copy(text).then((ok) => said(ok, fits ? 'Claudeを開きました。文章が入っていなければ、貼り付けてください（コピー済み）' : 'コピーしました。開いたClaudeに貼り付けてください'));
    },
    keep: () => {
      saved = [{ id: Date.now().toString(36), name: `${s.theme.trim().slice(0, 24) || name(R.styles, s.style)} × ${name(R.moods, s.mood)}`, s: structuredClone(s) }, ...saved];
      save();
      renderNav();
      if (view === 'saved') renderStage();
      toast('保存しました。左の「保存したレシピ」から開けます');
    },
    resetmain: () => { s.main = ''; update(); },
    split: () => {
      pieces = R.split(paste);
      save();
      renderStage(false);
      toast(pieces.length ? `${pieces.length}個の部品に分けました` : 'プロンプトを貼り付けてください');
    },
    clearpaste: () => { paste = ''; pieces = []; save(); renderStage(); },
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.act) acts[d.act]();
    else if (d.view) go(d.view);
    else if (d.pane) show(d.pane);
    else if (d.starter) {
      const { theme, detail, head, sub, who, aim, ref, note } = s;
      s = R.tidy({ theme, detail, head, sub, who, aim, ref, note, ...R.starters[d.starter].set });
      save();
      renderResult();
      go('what');
      toast(`「${R.starters[d.starter].name}」を入れました。テーマを書いてみてください`);
    } else if ('set' in d) {
      s[d.set] = d.value;
      if (d.set === 'palette') s.main = '';
      if (d.set === 'style') s.parts = {};
      ({ style: ['style'], layout: ['layout'], palette: ['color'], type: ['type'], light: ['light'] }[d.set] ?? []).forEach((k) => delete s.quotes[k]);
      update();
    } else if (d.power) { s.power = Number(d.power); update(); } else if (d.deco) {
      if (s.deco.includes(d.deco)) s.deco = s.deco.filter((x) => x !== d.deco);
      else if (s.deco.length >= 3) { toast('飾りは3つまでです。どれかを外してから選んでください'); return; } else s.deco = [...s.deco, d.deco];
      delete s.quotes.deco;
      update();
    } else if (d.use) { const x = pieces[d.use]; s.quotes[x.block] = x.body.slice(0, 4000); update(); toast(`「${name(R.blocks, x.block)}」に入れました`); } else if (d.unquote) { delete s.quotes[d.unquote]; update(); } else if (d.load) { s = structuredClone(saved.find((x) => x.id === d.load).s); update(false); go('what'); } else if (d.drop) {
      const x = saved.find((v) => v.id === d.drop);
      if (!window.confirm(`「${x.name}」を削除します。よいですか？`)) return;
      saved = saved.filter((v) => v !== x);
      update();
    }
  });
  document.addEventListener('input', (e) => {
    const { dataset: d, value, checked } = e.target;
    if (d.text) s[d.text] = value;
    else if ('paste' in d) { paste = value; save(); return; } else if ('main' in d) { s.main = value; delete s.quotes.color; $('[data-main-name]').textContent = value; } else if (d.flag) s[d.flag] = checked;
    else if (d.ban) { s.bans = R.bans.map((x) => x.id).filter((id) => (id === d.ban ? checked : s.bans.includes(id))); delete s.quotes.ban; } else return;
    update(false);
  });
  document.addEventListener('change', (e) => {
    const { dataset: d, value } = e.target;
    if (d.part) { if (value) s.parts[d.part] = value; else delete s.parts[d.part]; delete s.quotes.style; update(); }
    if (d.piece) { pieces[d.piece].block = value; renderStage(false); }
  });

  renderNav();
  renderStage();
  renderRight();
  show('stage');
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
})();
