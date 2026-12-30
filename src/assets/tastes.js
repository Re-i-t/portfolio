// クリエイティブ制作ツールの「テイスト」。サイト制作（builder.js）とバナー制作（banner.js）の両方が使う
// 1つのテイスト = 配色・書体・角の丸み・動き ＋ site（サイト用の CSS）＋ cv（バナー用の描き方。banner-taste.js が読む）
// テイストを増やすときは、下の add() を1つ足すだけでよい（見本・設定欄・書き出しに自動で反映される）
(() => {
  /* ---------- 書体（Google Fonts。使うものだけ読み込む） ---------- */
  // [名前, font-family, Google Fonts での指定, 太さが1種類だけか]
  const SANS = '"Hiragino Sans","Noto Sans JP",sans-serif';
  const FONTS = {
    zenkaku: ['すっきりゴシック', `"Zen Kaku Gothic New",${SANS}`, 'Zen+Kaku+Gothic+New:wght@400;700;900'],
    zenmaru: ['やさしい丸ゴシック', `"Zen Maru Gothic",${SANS}`, 'Zen+Maru+Gothic:wght@400;700;900'],
    pop: ['ぽってりポップ', `"Mochiy Pop One",${SANS}`, 'Mochiy+Pop+One', 1],
    potta: ['ぷっくり筆ポップ', `"Potta One",${SANS}`, 'Potta+One', 1],
    rock: ['元気なポップ', `"RocknRoll One",${SANS}`, 'RocknRoll+One', 1],
    dela: ['どっしり極太', `"Dela Gothic One",${SANS}`, 'Dela+Gothic+One', 1],
    reggae: ['勢いのある極太', `"Reggae One",${SANS}`, 'Reggae+One', 1],
    rampart: ['立体の飾り文字', `"Rampart One",${SANS}`, 'Rampart+One', 1],
    train: ['二重線の飾り文字', `"Train One",${SANS}`, 'Train+One', 1],
    stick: ['棒のような文字', `"Stick",${SANS}`, 'Stick', 1],
    dot: ['ドット文字', `"DotGothic16",${SANS}`, 'DotGothic16', 1],
    lub: ['縦長の見出し', `"WDXL Lubrifont JP N",${SANS}`, 'WDXL+Lubrifont+JP+N', 1],
    hachi: ['丸文字の手書き', `"Hachi Maru Pop",${SANS}`, 'Hachi+Maru+Pop', 1],
    yomogi: ['ゆるい手書き', `"Yomogi",${SANS}`, 'Yomogi', 1],
    yusei: ['マーカーの手書き', `"Yusei Magic",${SANS}`, 'Yusei+Magic', 1],
    kurenai: ['細いペン字', `"Zen Kurenaido",${SANS}`, 'Zen+Kurenaido', 1],
    klee: ['鉛筆の楷書', `"Klee One",${SANS}`, 'Klee+One:wght@400;600'],
    kiwi: ['レトロな丸明朝', `"Kiwi Maru",serif`, 'Kiwi+Maru:wght@400;500'],
    decol: ['飾りのある明朝', `"Kaisei Decol",serif`, 'Kaisei+Decol:wght@400;700'],
    shippori: ['上品な明朝', `"Shippori Mincho",serif`, 'Shippori+Mincho:wght@400;700;800'],
    antique: ['アンティーク明朝', `"Zen Antique",serif`, 'Zen+Antique', 1],
    boku: ['筆文字', `"Yuji Boku",serif`, 'Yuji+Boku', 1],
    notosans: ['定番のゴシック', `"Noto Sans JP",${SANS}`, 'Noto+Sans+JP:wght@400;700;900'],
    mplus: ['すっきり細身', `"M PLUS 1p",${SANS}`, 'M+PLUS+1p:wght@400;700;900'],
    mplusr: ['なめらかな丸ゴシック', `"M PLUS Rounded 1c",${SANS}`, 'M+PLUS+Rounded+1c:wght@400;700;900'],
    biz: ['読みやすいUD', `"BIZ UDPGothic",${SANS}`, 'BIZ+UDPGothic:wght@400;700'],
    plex: ['知的なゴシック', `"IBM Plex Sans JP",${SANS}`, 'IBM+Plex+Sans+JP:wght@400;700'],
    line: ['やわらかいゴシック', `"LINE Seed JP",${SANS}`, 'LINE+Seed+JP:wght@400;700'],
    murecho: ['のびやかなゴシック', `"Murecho",${SANS}`, 'Murecho:wght@400;700;900'],
    notoserif: ['定番の明朝', `"Noto Serif JP","Hiragino Mincho ProN","Noto Serif JP",serif`, 'Noto+Serif+JP:wght@400;700;900'],
    zenmin: ['やわらかい明朝', `"Zen Old Mincho","Hiragino Mincho ProN","Noto Serif JP",serif`, 'Zen+Old+Mincho:wght@400;700;900'],
    tokumin: ['力強い明朝', `"Kaisei Tokumin","Hiragino Mincho ProN","Noto Serif JP",serif`, 'Kaisei+Tokumin:wght@400;700'],
    inter: ['Inter', `"Inter",${SANS}`, 'Inter:wght@400;700;900'],
    mont: ['Montserrat', `"Montserrat",${SANS}`, 'Montserrat:wght@400;700;900'],
    poppins: ['Poppins', `"Poppins",${SANS}`, 'Poppins:wght@400;700;900'],
    space: ['Space Grotesk', `"Space Grotesk",${SANS}`, 'Space+Grotesk:wght@400;700'],
    syne: ['Syne', `"Syne",${SANS}`, 'Syne:wght@400;700'],
    unbounded: ['Unbounded', `"Unbounded",${SANS}`, 'Unbounded:wght@400;700'],
    oswald: ['Oswald', `"Oswald",${SANS}`, 'Oswald:wght@400;700'],
    mono: ['JetBrains Mono', `"JetBrains Mono",${SANS}`, 'JetBrains+Mono:wght@400;700'],
    bebas: ['Bebas Neue', `"Bebas Neue",${SANS}`, 'Bebas+Neue', 1],
    playfair: ['Playfair Display', `"Playfair Display","Hiragino Mincho ProN","Noto Serif JP",serif`, 'Playfair+Display:wght@400;700;900'],
    cormorant: ['Cormorant', `"Cormorant Garamond","Hiragino Mincho ProN","Noto Serif JP",serif`, 'Cormorant+Garamond:wght@400;700'],
  };
  // 書体を選ぶ欄での並び
  const FONT_GROUPS = [
    ['ゴシック', ['gothic', 'zenkaku', 'notosans', 'mplus', 'biz', 'plex', 'line', 'murecho']],
    ['明朝', ['mincho', 'notoserif', 'shippori', 'zenmin', 'tokumin', 'decol', 'antique', 'kiwi']],
    ['丸ゴシック', ['round', 'zenmaru', 'mplusr']],
    ['英字が主役（日本語はゴシックか明朝）', ['inter', 'mont', 'poppins', 'space', 'syne', 'unbounded', 'oswald', 'bebas', 'mono', 'playfair', 'cormorant']],
    ['手書き・筆', ['klee', 'kurenai', 'yomogi', 'yusei', 'hachi', 'boku']],
    ['太字・飾り', ['pop', 'potta', 'rock', 'dela', 'reggae', 'rampart', 'train', 'stick', 'dot', 'lub']],
  ];
  const fontHref = (keys) => {
    const use = [...new Set(keys)].filter((k) => FONTS[k]);
    return use.length ? `https://fonts.googleapis.com/css2?${use.map((k) => `family=${FONTS[k][2]}`).join('&')}&display=swap` : '';
  };
  const links = new Map();
  // 書体の読み込みを始める。つながらないときは、パソコンに入っている書体で表示する
  function useFonts(keys) {
    return Promise.all([...new Set(keys)].filter((k) => FONTS[k]).map((k) => {
      if (!links.has(k)) {
        links.set(k, new Promise((resolve) => {
          const el = document.createElement('link');
          el.rel = 'stylesheet';
          el.href = fontHref([k]);
          el.onload = () => resolve(true);
          el.onerror = () => { links.delete(k); resolve(false); };
          document.head.append(el);
        }));
      }
      return links.get(k);
    }));
  }

  /* ---------- 色 ---------- */
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const y = rgb(b); return `#${rgb(a).map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, '0')).join('')}`; };
  const fade = (hex, o) => `rgb(${rgb(hex).join(' ')}/${o})`;
  const bright = (hex) => { const [r, g, b] = rgb(hex); return (r * 299 + g * 587 + b * 114) / 255000; };

  /* ---------- 飾りの形（24×24。サイトの模様とバナーの両方で使う） ---------- */
  const SHAPES = {
    star: ['M12 1.500l3.200 7 7.600.900-5.600 5.200 1.500 7.500L12 18.300 5.300 22l1.500-7.500L1.200 9.400l7.600-.900z'],
    spark: ['M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12C8 11 11 8 12 0z'],
    heart: ['M12 22S1.500 15 1.500 8A5.500 5.500 0 0 1 12 5.500 5.500 5.500 0 0 1 22.500 8C22.500 15 12 22 12 22z'],
    petal: ['M12 1C6 6 5 14 11 22l1-2.500 1 2.500C19 14 18 6 12 1z'],
    sakura: ['M12 11C8 7 9 3 11 1l1 1.500L13 1c2 2 3 6-1 10zM12 11c2-5 6-6 9-5l-1 1.700 1.900.700c-1 3-4 5-9.900 2.600zM12 11c5 0 8 3 8 6l-2-.100-.100 2c-3 .100-6-2-5.900-7.900zM12 11c0 5-3 8-6 8l0-2-2 .100c0-3 3-6 8-6.100zM12 11C7 13 3 11 2 8.500l1.900-.700L3 6c3-1 7 0 9 5z'],
    leaf: ['M3 21C1 10 9 2 22 2c0 13-8 20-17 17L3 23z'],
    maple: ['M12 1l2.500 5L17 4.500l-.500 5 5-1.500-1.500 3.500 3 1.500-5.500 4 .500 2.500-5-.500V24h-2v-5l-5 .500.500-2.500L1 13l3-1.500L2.500 8l5 1.500-.500-5L9.500 6z'],
    bat: ['M12 8l1.500-2 .500 3c2-1 4-4 9-3-2 2-1.500 5-2 8-2-1.500-3.500-1-4.500 1-1.500-1.500-3-.500-4.500 3-1.500-3.500-3-4.500-4.500-3-1-2-2.500-2.500-4.500-1C2.500 11 3 8 1 6c5-1 7 2 9 3l.500-3z'],
    ghost: ['M4 22V11a8 8 0 0 1 16 0v11l-3-2.500-2.500 2.500L12 19.500 9.500 22 7 19.500zM9 9.500a1.500 2 0 1 0 0 4 1.500 2 0 0 0 0-4zM15 9.500a1.500 2 0 1 0 0 4 1.500 2 0 0 0 0-4z'],
    cloud: ['M6 20a5.500 5.500 0 0 1-.500-11A7 7 0 0 1 18.500 10 5 5 0 0 1 18 20z'],
    moon: ['M15 1a11 11 0 1 0 8 14A9 9 0 0 1 15 1z'],
    dot: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
    tri: ['M12 3l10 18H2z'],
    bit: ['M7 2h10v20H7z'],
    block: ['M4 4h16v16H4z'],
    flower: ['M12 8a4.500 4.500 0 1 1 3.800 2.200 4.500 4.500 0 1 1-1.400 5.300 4.500 4.500 0 1 1-4.800 0 4.500 4.500 0 1 1-1.400-5.300A4.500 4.500 0 1 1 12 8z'],
    ring: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 1],
    flake: ['M12 1v22M2.500 6.500l19 11M21.500 6.500l-19 11M9 3l3 3 3-3M9 21l3-3 3 3M3 10.500l4-1-1-4M21 13.500l-4 1 1 4M21 10.500l-4-1 1-4M3 13.500l4 1-1 4', 1],
    zig: ['M1 15l5-7 5 7 5-7 6 7', 1],
    wave: ['M1 12c3-6 6-6 9 0s7 6 13 0', 1],
    cross: ['M4 4l16 16M20 4L4 20', 1],
    plus: ['M12 3v18M3 12h18', 1],
    swirl: ['M12 12c1-2 4-1 4 1.500S13 18 10 17s-5-4-4-8 6-6 10-5 7 6 6 10', 1],
    note: ['M9 18.500a3.500 3 0 1 1-2-2.700V4l13-2v14.500a3.500 3 0 1 1-2-2.700V7L9 8.500z'],
  };

  /* ---------- サイト用の模様（CSS の背景） ---------- */
  const svg = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}")`;
  const glyph = (name, c, x, y, size, turn = 0, o = 1, w = 2) => {
    const [d, line] = SHAPES[name];
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 24}) translate(-12 -12)" opacity="${o}"><path d="${d}" ${line ? `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${c}" fill-rule="evenodd"`}/></g>`;
  };
  const SPOTS = [[40, 46, 1, 12], [168, 28, .6, -20], [112, 104, .8, 40], [226, 120, 1, -12], [58, 172, .7, 24], [160, 206, 1, -36], [250, 226, .6, 8], [24, 244, .5, 60]];
  // 形をちらした模様。names と colors は順番に使う
  const scatter = (names, colors, size = 22, o = .5, tile = 280) => svg(280, 280, SPOTS.map(([x, y, k, t], i) => glyph(names[i % names.length], colors[i % colors.length], x, y, size * k, t, o)).join('')) + ` 0 0/${tile}px`;
  const noise = (o = .12, freq = .8, c = '0 0 0') => { const [r, g, b] = c.split(' '); return svg(240, 240, `<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 1.600 0 0 0 -.550"/></filter><rect width="240" height="240" filter="url(#n)" opacity="${o}"/>`); };
  const dots = (c, g = 24, r = 3) => `radial-gradient(${c} ${r}px,transparent ${r + .6}px) 0 0/${g}px ${g}px`;
  const dots2 = (c, g = 28, r = 4) => `radial-gradient(${c} ${r}px,transparent ${r + .6}px) 0 0/${g}px ${g}px,radial-gradient(${c} ${r}px,transparent ${r + .6}px) ${g / 2}px ${g / 2}px/${g}px ${g}px`;
  const grid = (c, g = 32, w = 1) => `linear-gradient(${c} ${w}px,transparent ${w}px) 0 0/${g}px ${g}px,linear-gradient(90deg,${c} ${w}px,transparent ${w}px) 0 0/${g}px ${g}px`;
  const lines = (c, g = 34, w = 1) => `repeating-linear-gradient(transparent 0 ${g - w}px,${c} ${g - w}px ${g}px)`;
  const stripe = (c, g = 14, a = 45) => `repeating-linear-gradient(${a}deg,${c} 0 ${g}px,transparent ${g}px ${g * 2}px)`;
  const checker = (c, g = 40) => `conic-gradient(${c} 25%,transparent 0 50%,${c} 0 75%,transparent 0) 0 0/${g}px ${g}px`;
  const rays = (c, n = 18) => `repeating-conic-gradient(from 0deg at 50% 50%,${c} 0 ${180 / n}deg,transparent 0 ${360 / n}deg)`;
  const glow = (list) => list.map(([c, x, y, r = 40]) => `radial-gradient(circle at ${x}% ${y}%,${c},transparent ${r}%)`).join(',');
  const seigaiha = (c, s = 60) => svg(80, 40, [[40, 40], [0, 20], [80, 20], [40, 0], [0, 60], [80, 60]].map(([x, y]) => [38, 27, 16].map((r) => `<circle cx="${x}" cy="${y + 20}" r="${r}" fill="none" stroke="${c}" stroke-width="1.500"/>`).join('')).join('')) + ` 0 0/${s}px`;
  const asanoha = (c, s = 60) => svg(60, 104, `<path d="M30 0v104M0 17.300L60 52M60 17.300L0 52M0 52l60 34.700M60 52L0 86.700M0 17.300v69.400M60 17.300v69.400M30 34.700L0 17.300 30 0l30 17.300zM30 34.700V0M0 52l30-17.300L60 52 30 69.300zM30 69.300L0 86.700 30 104l30-17.300z" fill="none" stroke="${c}"/>`) + ` 0 0/${s}px`;

  // 手描きの線・かすれをつくるフィルター（使うものだけページに入れる）
  const FILTERS = {
    pencil: '<feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="4" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.600 2.250" result="m"/><feComposite in="b" in2="m" operator="in"/>',
    crayon: '<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="6" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -6 3.900" result="m"/><feComposite in="b" in2="m" operator="in"/>',
    stamp: '<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="3" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="4" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.900" result="m"/><feComposite in="b" in2="m" operator="in"/>',
    rough: '<feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="7"/>',
    water: '<feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="26"/>',
  };
  const filterSvg = (names = Object.keys(FILTERS)) => (names.length ? `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${names.map((n) => `<filter id="tz-${n}" x="-10%" y="-10%" width="120%" height="120%">${FILTERS[n]}</filter>`).join('')}</svg>` : '');
  const HAND = '255px 18px 225px 18px/18px 225px 18px 255px'; // 手で引いたような四角
  const HAND2 = '18px 225px 18px 255px/255px 18px 225px 18px';

  const TASTES = [];
  const add = (group, id, name, hint, [accent, sub, bg, fg], set, site, cv) => TASTES.push({ id, group, name, hint, colors: { accent, sub, bg, fg }, font: 'zenkaku', head: '', radius: '8', motion: 'up', hover: 'lift', skin: '', ...set, site, cv });

  /* ==========================================================
     site(k) の戻り値：bg＝ページの模様 / soft＝うすい色の欄の模様 / h＝大きな見出し / mark＝見出しの下の飾り
       b＝ボタン / c＝カード / p＝写真の枠 / img＝写真の色味 / veil＝写真に重ねる質感 / x＝そのほか（& が置きかわる）
       fx＝光る・動く効果（& が置きかわる）。ボタンの塗り色は書かない（色つきの欄で読めなくなるため）
     cv：t＝大きな文字 / s＝小さな文字 / b＝下じき / shape＝下じきの形 / paper＝背景 / deco＝飾り / over＝全体の質感 / img＝写真
     ========================================================== */
  // skin：パーツのデザイン（builder-skins.js）。ボタンやカードの見た目はそちらが受け持つ
  const MODERN = 'モダン・スタイリッシュ';
  const blur3 = (k, o) => glow([[fade(k.a, o), 8, 5, 30], [fade(k.s, o), 95, 18, 32], [fade('#54d6ff', o), 14, 55, 28], [fade(k.a, o * .8), 90, 75, 32]]);
  add(MODERN, 'liquid', 'リキッドガラス', '水のように光を集める、透明なガラス', ['#3b6cff', '#ff6fb5', '#e9eeff', '#141a33'], { skin: 'liquid', head: 'inter', radius: '32', motion: 'blur', hover: 'grow' }, (k) => ({
    bg: `background:${blur3(k, .55)},${k.b}`, h: 'font-weight:700;letter-spacing:-.01em',
    p: 'border-radius:32px;box-shadow:inset 0 0 0 1px rgb(255 255 255/.7),0 14px 36px rgb(30 40 110/.22)',
  }), { b: [['soft', .22, .2, .07], ['glass', 'self'], ['line', 'w', .02]], paper: [['blobs', { cs: ['a', 's', '#54d6ff', 'a', 's'], o: .8 }]], deco: [['balls', { cs: ['w', '#54d6ff', 's'], n: 7, glass: 1 }]] });

  add(MODERN, 'smoke', 'ダークガラス', '暗がりに浮かぶ、黒いガラスの板', ['#8ea2ff', '#ff7ab8', '#0d0f16', '#f1f3f9'], { skin: 'smoke', head: 'inter', radius: '20', motion: 'blur', hover: 'glow' }, (k) => ({
    bg: `background:${blur3(k, .28)},${k.b}`, h: 'font-weight:700;letter-spacing:-.01em',
    p: 'border-radius:20px;box-shadow:0 0 0 1px rgb(255 255 255/.18),0 20px 50px rgb(0 0 0/.5)',
  }), { b: [['soft', .4, .2, .07], ['glass', 'self'], ['line', '#c9d2ff', .012]], paper: [['blobs', { cs: ['a', 's', '#54d6ff'], o: .4 }]], deco: [['balls', { cs: ['a', 's'], n: 5, glass: 1 }]], img: 'night2' });

  add(MODERN, 'neu', '白の凹凸', '白一色。光と影だけで形を見せる', ['#5a6577', '#9aa5b5', '#e8ebf0', '#3a4250'], { skin: 'neu', radius: '20', motion: 'fade', hover: 'press' }, (k) => ({
    h: `color:${mix(k.f, k.b, .78)};text-shadow:.045em .045em .09em ${mix(k.b, '#1c2a44', .74)},-.035em -.035em .07em #fff`,
    p: `border:10px solid ${k.b};box-shadow:9px 9px 20px ${mix(k.b, '#1c2a44', .8)},-9px -9px 20px #fff`, img: 'saturate(.7)',
  }), { t: [['relief', 'self']], b: [['relief', 'b']], boxText: 'f', paper: [], deco: [['bumps', { n: 4 }]] });

  add(MODERN, 'neub', '黒の凹凸', '黒一色。光と影だけで形を見せる', ['#c3cad6', '#7f8896', '#24272c', '#e4e7ec'], { skin: 'neub', radius: '20', motion: 'fade', hover: 'press' }, (k) => ({
    h: `text-shadow:.05em .05em .1em #000,-.03em -.03em .06em ${mix(k.b, '#ffffff', .78)}`,
    p: `border:10px solid ${k.b};box-shadow:9px 9px 20px ${mix(k.b, '#000000', .4)},-9px -9px 20px ${mix(k.b, '#ffffff', .88)}`, img: 'grayscale(.5)',
  }), { t: [['relief', 'self']], b: [['relief', 'b']], boxText: 'f', paper: [], deco: [['bumps', { n: 4 }]], img: 'night2' });

  add(MODERN, 'emboss', '紙のエンボス', '厚い白い紙に、型押しした凹凸', ['#6b675f', '#a8a297', '#f6f5f2', '#45433e'], { skin: 'emboss', head: 'zenmin', motion: 'fade', hover: 'press' }, (k) => ({
    bg: `background:${noise(.07, .7)},${k.b}`, h: `color:${mix(k.f, k.b, .78)};letter-spacing:.08em;text-shadow:1px 1px 1px #fff,-1px -1px 1px ${mix(k.b, '#1c2a44', .6)}`,
    p: `box-shadow:1px 1px 1px #fff,-1px -1px 1px ${mix(k.b, '#1c2a44', .7)}`, img: 'saturate(.6) contrast(.95)',
  }), { t: [['relief', 'self', .4]], b: [['relief', 'b', .4]], boxText: 'f', paper: [['noise', { o: .07 }]], deco: [['bumps', { n: 3, q: .4 }]] });

  add(MODERN, 'mesh', 'グラデーションメッシュ', '大きな色がなめらかに混ざる', ['#6a4dff', '#ff5c8a', '#fbf7ff', '#1c1633'], { skin: 'grad', head: 'poppins', radius: '20', motion: 'up', hover: 'shine' }, (k) => ({
    bg: `background:${glow([[fade('#ffb36b', .5), 5, 2, 32], [fade(k.s, .42), 92, 10, 36], [fade(k.a, .36), 50, 38, 36], [fade('#5cd6ff', .45), 6, 70, 34], [fade(k.s, .34), 95, 88, 34]])},${k.b}`,
    h: 'font-weight:900;letter-spacing:-.01em', p: `box-shadow:0 18px 44px ${fade(k.a, .28)}`,
  }), { b: [['soft', .22, .2, .07], ['grad', ['self', 's'], 1]], paper: [['blobs', { cs: ['#ffb36b', 's', 'a', '#5cd6ff', 's'], o: .75 }]], deco: [] });

  add(MODERN, 'bento', 'ベントーグリッド', '余白と角丸の箱を、すっきり並べる', ['#111827', '#2f6bff', '#f2f3f5', '#111827'], { skin: 'float', head: 'inter', radius: '32', motion: 'stagger', hover: 'lift' }, () => ({
    h: 'font-weight:900;letter-spacing:-.02em', p: 'border-radius:28px;box-shadow:0 1px 2px rgb(0 0 0/.06),0 16px 40px rgb(0 0 0/.1)',
  }), { b: [['soft', .16, .14, .05], ['fill', 'self']], black: 1, paper: [], deco: [['tiles', { cs: ['w', 'w', 's'] }]] });

  add(MODERN, 'nightui', 'ダークテック', '黒地に、細く光るふち。開発ツール風', ['#7cf5d0', '#7c8cff', '#0a0c12', '#edf1f7'], { skin: 'glow', head: 'space', motion: 'up', hover: 'glow' }, (k) => ({
    bg: `background:${grid('rgb(255 255 255/.035)', 48)},${glow([[fade(k.s, .3), 50, 0, 34], [fade(k.a, .12), 90, 60, 30]])},${k.b}`,
    h: `font-weight:700;letter-spacing:-.02em;text-shadow:0 0 .8em ${fade(k.s, .6)}`, p: `box-shadow:0 0 0 1px ${fade(k.a, .4)},0 0 40px ${fade(k.s, .25)}`,
  }), { b: [['glow', 'self', .25, 1], ['fill', 'self']], paper: [['blobs', { cs: ['s', 'a'], o: .28 }], ['grid', { c: 'w', o: .05 }]], deco: [], img: 'night2' });

  add(MODERN, 'monotone', '白と黒だけ', '色を使わず、余白と太い文字で見せる', ['#0a0a0a', '#6d6d6d', '#ffffff', '#0a0a0a'], { skin: 'mono', head: 'mont', radius: '0', motion: 'mask', hover: 'fill' }, () => ({
    h: 'font-weight:900;letter-spacing:-.02em;line-height:1.3', p: 'border-radius:0', img: 'grayscale(1) contrast(1.1)',
  }), { shape: 'square', black: 1, paper: [], deco: [['edges', { c: 'k' }]] });

  add(MODERN, 'chromeui', 'メタリック', '磨いた金属のつやと、鋭い光', ['#262b35', '#8a94a5', '#e6e9ee', '#161a22'], { skin: 'metal', head: 'unbounded', motion: 'wipe', hover: 'shine' }, (k) => ({
    bg: `background:linear-gradient(115deg,#f4f6f9,#cfd5de 22%,#f2f4f7 40%,#bcc4d0 62%,#eef0f4 80%,#d2d8e1),${k.b}`,
    h: 'text-shadow:0 1px 0 #fff', p: 'border:4px solid #f4f6f9;box-shadow:0 0 0 1px #8e96a3,0 14px 34px rgb(0 0 0/.25)', img: 'saturate(.5) contrast(1.1)',
  }), { t: [['drop', 'w', 0, .025], ['fill', 'self']], b: [['soft', .3, .14, .05], ['gloss', 'self']], paper: [['steel', {}]], deco: [] });

  add(MODERN, 'hairline', '極細ライン', '細い線と大きな余白。静かで上質', ['#2b2b2b', '#a08d6d', '#faf9f7', '#262626'], { skin: 'line', head: 'cormorant', radius: '0', motion: 'fade', hover: 'arrow' }, (k) => ({
    h: 'font-weight:400;letter-spacing:.06em', mark: `width:1px;height:44px;background:${k.s}`, p: 'border-radius:0',
  }), { light: 1, b: [['fill', 'self']], shape: 'square', paper: [], deco: [['decoframe', { c: 's' }]], track: 6 });

  const POP = 'たのしい・かわいい';
  add(POP, 'puffy', 'ぷくぷく3Dポップ', 'ふくらんだ風船のような立体', ['#ff5fa2', '#ffc531', '#fff4fa', '#4a2140'], { font: 'zenmaru', head: 'pop', radius: '32', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${glow([[fade(k.s, .35), 8, 6, 22], [fade(k.a, .22), 94, 18, 26], [fade('#7ad7ff', .35), 12, 62, 24], [fade(k.s, .3), 90, 84, 24]])},${k.b}`,
    h: `color:${k.al};-webkit-text-stroke:.02em ${k.ad};text-shadow:0 .015em 0 #fff,0 .03em 0 ${k.a},0 .06em 0 ${k.ad},0 .09em 0 ${k.ad},0 .16em .16em ${fade(k.ad, .4)};letter-spacing:.04em`,
    b: 'border-radius:99px;background-image:linear-gradient(rgb(255 255 255/.55),transparent 48%,rgb(0 0 0/.12));box-shadow:inset 0 3px 4px rgb(255 255 255/.75),inset 0 -6px 8px rgb(0 0 0/.18),0 8px 0 -1px rgb(0 0 0/.16),0 14px 22px rgb(0 0 0/.18)',
    c: `padding:32px;border:0;border-radius:36px;background-image:linear-gradient(145deg,rgb(255 255 255/.9),${fade(k.a, .1)});box-shadow:inset 4px 4px 8px #fff,inset -8px -8px 16px ${fade(k.a, .22)},0 16px 30px ${fade(k.a, .25)}`,
    p: `border-radius:36px;border:8px solid #fff;box-shadow:inset 0 0 0 1px #fff,0 14px 28px ${fade(k.a, .35)}`,
    x: `& .ico{border-radius:50%}& .s-steps i{box-shadow:inset 0 3px 4px rgb(255 255 255/.7),inset 0 -4px 6px rgb(0 0 0/.2),0 5px 10px ${fade(k.a, .4)}}`,
    fx: '& .s-icons .ico,& .s-head h2{animation:tz-float 3.200s ease-in-out infinite}& .btn:hover{animation:tz-jelly .6s}',
  }), { t: [['soft', .3, .2, .1], ['out', 'w', .11], ['ext', 'ad', 0, .08], ['puff', 'pop']], b: [['soft', .28, .16, .08], ['puff', 'self']], paper: [['blobs', { cs: ['s', 'a', '#7ad7ff', 's'], o: .4 }]], deco: [['balls', { cs: ['a', 's', '#7ad7ff'], n: 9 }]], frame: { w: .02, c: 'w' } });

  add(POP, 'clay', 'ねんどクレイ', 'マットでやわらかい、粘土の人形のよう', ['#e8825a', '#7fb7a3', '#f6ebe0', '#4b3a32'], { font: 'zenmaru', head: 'zenmaru', radius: '32', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${noise(.1, .5)},${k.b}`,
    h: `font-weight:900;color:${k.a};text-shadow:-.012em -.012em .01em rgb(255 255 255/.7),.02em .03em .02em ${k.ad},.04em .08em .12em rgb(60 30 10/.3)`,
    b: 'border-radius:26px;box-shadow:inset 5px 5px 10px rgb(255 255 255/.4),inset -6px -6px 12px rgb(0 0 0/.18),6px 10px 18px rgb(80 50 30/.28)',
    c: 'padding:32px;border:0;border-radius:32px;box-shadow:inset 6px 6px 12px rgb(255 255 255/.75),inset -8px -8px 16px rgb(120 80 50/.16),10px 14px 28px rgb(80 50 30/.2)',
    p: 'border-radius:32px;box-shadow:0 0 0 10px #fff8ef,8px 16px 28px 8px rgb(80 50 30/.24)',
  }), { t: [['soft', .3, .14, .08], ['ext', 'ad', .015, .035], ['puff', 'pop', 'matte']], b: [['soft', .3, .14, .08], ['puff', 'self', 'matte']], paper: [['noise', { o: .1 }]], deco: [['balls', { cs: ['a', 's', 'b'], n: 7, matte: 1 }]], over: .06 });

  add(POP, 'candy', 'つやつやキャンディ', '飴やゼリーのような、透きとおるつや', ['#ff3d6e', '#38c6d9', '#fff7f2', '#46202c'], { font: 'zenmaru', head: 'potta', radius: '32', motion: 'zoom', hover: 'shine' }, (k) => ({
    bg: `background:${stripe(fade(k.a, .06), 22)},${k.b}`,
    h: `color:${k.a};text-shadow:0 -.02em 0 rgb(255 255 255/.9),0 .03em 0 ${k.ad},0 .1em .12em ${fade(k.a, .4)}`,
    mark: `width:120px;height:14px;border-radius:9px;background:${stripe('#fff', 8)},${k.a};box-shadow:inset 0 2px 3px rgb(255 255 255/.7),inset 0 -3px 4px rgb(0 0 0/.2)`,
    b: 'border-radius:99px;background-image:linear-gradient(rgb(255 255 255/.55),rgb(255 255 255/.12) 44%,transparent 46%,rgb(255 255 255/.22));box-shadow:inset 0 -5px 10px rgb(0 0 0/.2),inset 0 0 0 2px rgb(255 255 255/.4),0 8px 18px rgb(0 0 0/.2)',
    c: `padding:32px;border:3px solid ${fade(k.a, .35)};border-radius:28px;background-image:linear-gradient(165deg,#fff 40%,${fade(k.a, .12)});box-shadow:0 10px 24px ${fade(k.a, .18)}`,
    p: `border-radius:28px;border:6px solid ${k.a}`,
  }), { t: [['soft', .28, .16, .08], ['out', 'w', .1], ['gloss', 'pop']], b: [['soft', .25, .12, .06], ['gloss', 'self']], paper: [['stripe', { c: 'a', o: .07 }]], deco: [['balls', { cs: ['a', 's'], n: 7 }]] });

  add(POP, 'comic', 'アメコミ', '太い線と網点、集中線', ['#e8262a', '#ffd400', '#fffdf3', '#111111'], { font: 'zenkaku', head: 'dela', radius: '0', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${dots2(fade(k.s, .45), 18, 3)},${k.b}`,
    soft: `background:${dots(fade(k.a, .28), 12, 2.6)},${k.s}`,
    h: `color:${k.s};-webkit-text-stroke:.035em ${k.f};paint-order:stroke fill;text-shadow:.05em .05em 0 ${k.f},.07em .07em 0 ${k.f};transform:rotate(-2deg)`,
    b: `border:3px solid ${k.f};box-shadow:5px 5px 0 ${k.f};transform:rotate(-1deg)`,
    c: `padding:28px;border:4px solid ${k.f}!important;border-radius:0;box-shadow:7px 7px 0 ${k.f}`,
    p: `border:4px solid ${k.f};border-radius:0;box-shadow:7px 7px 0 ${k.f}`,
    img: 'contrast(1.350) saturate(1.500)', veil: `background:${dots(fade(k.f, .5), 6, 1)};mix-blend-mode:overlay`,
    x: `& .s-icons .ico{border:4px solid ${k.f};border-radius:0}`,
  }), { t: [['ext', 'k', .09, .09], ['out', 'k', .07], ['fill', 'pop2']], b: [['drop', 'k', .07, .07], ['fill', 'self'], ['line', 'k', .035]], paper: [['halftone', { c: 's' }]], deco: [['speed', { c: 'k' }]], frame: { w: .014, c: 'k' }, img: 'halftone' });

  add(POP, 'kawaii', 'ゆめかわ', 'パステルの空に、星とハート', ['#c58bf2', '#ff9ccb', '#fdf6ff', '#5b4270'], { font: 'zenmaru', head: 'hachi', radius: '32', motion: 'blur', hover: 'grow' }, (k) => ({
    bg: `background:${scatter(['star', 'heart', 'spark'], [k.s, k.a, '#8fd8f5'], 20, .45)},linear-gradient(160deg,${mix(k.s, k.b, .25)},${k.b} 40%,${mix('#8fd8f5', k.b, .3)})`,
    h: `color:${mix(k.a, '#43256b', .62)};text-shadow:0 0 .02em #fff,-.04em 0 0 #fff,.04em 0 0 #fff,0 -.04em 0 #fff,0 .04em 0 #fff,.03em .09em 0 ${fade(k.s, .8)}`,
    b: `border-radius:99px;border:3px solid #fff;background-image:linear-gradient(120deg,${fade(k.s, .7)},transparent);box-shadow:0 0 0 2px ${k.s},0 8px 16px ${fade(k.a, .3)}`,
    c: `padding:30px;border:3px dotted ${k.s}!important;border-radius:32px;background-color:rgb(255 255 255/.85)`,
    p: `border-radius:32px;border:6px solid #fff;box-shadow:0 0 0 3px ${k.s}`,
    img: 'saturate(.85) brightness(1.080)', veil: `background:linear-gradient(${fade(k.s, .25)},${fade(k.a, .25)});mix-blend-mode:soft-light`,
    fx: '& .s-head h2{animation:tz-float 4s ease-in-out infinite}',
  }), { t: [['drop', 's', .04, .09], ['out', 'w', .09], ['grad', ['a', 's']]], b: [['drop', 's', 0, .06], ['fill', 'self'], ['line', 'w', .06]], paper: [['blobs', { cs: ['s', '#8fd8f5', 'a'], o: .45 }]], deco: [['scatter', { s: ['star', 'heart', 'spark'], cs: ['s', 'a', '#8fd8f5', 'w'], n: 18 }]], img: 'dream' });

  add(POP, 'sticker', 'シール・ステッカー', '白いふちどりで、ぺたぺた貼ったよう', ['#ff7a1a', '#22b573', '#e9f3ff', '#20304a'], { font: 'zenmaru', head: 'rock', radius: '20', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${scatter(['flower', 'star', 'zig', 'heart'], [k.a, k.s, '#ffd23e', '#ff8fb8'], 28, .55)},${k.b}`,
    h: 'color:var(--accent);paint-order:stroke fill;-webkit-text-stroke:.24em #fff;filter:drop-shadow(0 .05em .05em rgb(0 0 0/.3));transform:rotate(-2deg)',
    b: 'border:5px solid #fff;box-shadow:0 4px 9px rgb(0 0 0/.3);transform:rotate(1.500deg)',
    c: 'padding:28px;border:7px solid #fff!important;border-radius:26px;box-shadow:0 5px 14px rgb(0 0 0/.22)',
    p: 'border:10px solid #fff;box-shadow:0 5px 14px rgb(0 0 0/.25);transform:rotate(-1.200deg)',
    x: '& .grid>:nth-child(even){transform:rotate(1.200deg)}& .grid>:nth-child(odd){transform:rotate(-1deg)}',
  }), { t: [['soft', .35, .1, .05, .15], ['out', 'w', .15], ['fill', 'pop']], b: [['soft', .35, .12, .05], ['line', 'w', .14], ['fill', 'self']], tilt: 2, paper: [['dots', { c: 'w', o: .7 }]], deco: [['scatter', { s: ['flower', 'star', 'heart', 'note'], cs: ['a', 's', '#ffd23e', '#ff8fb8'], n: 11, seal: 1, min: .08, max: .13 }]], img: 'frame' });

  add(POP, 'toy', 'おもちゃブロック', '積み木のような厚みと、原色', ['#e33b2e', '#1f73d8', '#fff8e6', '#23262e'], { font: 'zenmaru', head: 'dela', radius: '8', motion: 'up', hover: 'none' }, (k) => ({
    bg: `background:${dots('rgb(0 0 0/.05)', 40, 11)},${k.b}`,
    h: `color:${k.a};text-shadow:${[1, 2, 3, 4, 5].map((n) => `.0${n}em .0${n}em 0 ${k.ad}`).join(',')}`,
    mark: 'width:132px;height:20px;background:radial-gradient(circle at 50% 40%,rgb(255 255 255/.4) 0 5px,rgb(0 0 0/.15) 5.500px 7px,transparent 7.500px) 0 0/22px 20px,linear-gradient(90deg,#e33b2e 33%,#ffc81f 0 66%,#1f73d8 0)',
    b: 'box-shadow:inset 0 3px 0 rgb(255 255 255/.35),0 7px 0 color-mix(in srgb,var(--accent) 65%,#000),0 12px 16px rgb(0 0 0/.2)',
    c: `padding:30px;border:0;border-top:14px solid ${k.s};box-shadow:0 8px 0 rgb(0 0 0/.14),0 14px 22px rgb(0 0 0/.12)`,
    p: 'border:8px solid #ffc81f;box-shadow:0 8px 0 #cf9d0c',
    x: '& .btn:hover{opacity:1;transform:translateY(5px);box-shadow:0 2px 0 color-mix(in srgb,var(--accent) 65%,#000)}& .grid>:nth-child(3n+2)>*{--accent:#1f73d8}',
  }), { t: [['ext', 'ad', .08, .08], ['fill', 'pop'], ['out', 'w', .012]], b: [['ext', 'dark', 0, .12], ['fill', 'self'], ['shine']], paper: [['dots', { c: 'k', o: .05, g: 9, r: .28 }]], deco: [['blocks', { cs: ['a', 's', '#ffc81f', '#2fae5b'] }]] });

  add(POP, 'party', 'パーティー・お祝い', '紙ふぶきと旗かざり', ['#f0386b', '#2ab7ca', '#fffaf0', '#2d2440'], { font: 'zenmaru', head: 'rock', radius: '20', motion: 'stagger', hover: 'grow' }, (k) => ({
    bg: `background:${scatter(['bit', 'dot', 'wave', 'tri'], [k.a, k.s, '#fed766', '#8a63d2'], 17, .5, 240)},${k.b}`,
    h: `color:${k.a};text-shadow:.05em .05em 0 #fed766`,
    mark: `width:168px;height:24px;background:${svg(84, 24, '<path d="M0 1h84" stroke="#2d2440" stroke-width="2"/><path d="M2 2h22L13 22z" fill="#f0386b"/><path d="M30 2h22L41 22z" fill="#fed766"/><path d="M58 2h22L69 22z" fill="#2ab7ca"/>')}`,
    b: 'border-radius:99px;box-shadow:0 5px 0 #fed766',
    c: `padding:30px;border:3px solid ${k.s}!important;border-radius:24px;box-shadow:8px 8px 0 #fed766`,
    p: 'border-radius:24px;box-shadow:-8px 8px 0 #fed766',
    fx: '&{animation:tz-fall 14s linear infinite}',
  }), { t: [['drop', '#fed766', .06, .06], ['out', 'w', .05], ['fill', 'pop']], b: [['drop', '#fed766', .06, .09], ['fill', 'self']], deco: [['scatter', { s: ['bit', 'dot', 'wave', 'tri', 'swirl'], cs: ['a', 's', '#fed766', '#8a63d2'], n: 46, min: .018, max: .05 }], ['flags', { cs: ['a', '#fed766', 's', '#8a63d2'] }]] });

  add(POP, 'memphis', '80年代メンフィス', '図形をちりばめた、にぎやかな面白さ', ['#ff4f79', '#00b8a9', '#fffbea', '#1c1c2b'], { font: 'zenkaku', head: 'rampart', radius: '0', motion: 'left', hover: 'lift' }, (k) => ({
    bg: `background:${scatter(['zig', 'tri', 'ring', 'wave', 'plus'], [k.f, k.s, k.a, '#ffc93c'], 30, .38, 320)},${k.b}`,
    h: `color:${k.f};text-shadow:.06em .06em 0 ${fade(k.a, .5)}`,
    b: `border:3px solid #1c1c2b;box-shadow:6px 6px 0 #ffc93c`,
    c: `padding:28px;border:3px solid #1c1c2b!important;border-radius:0;box-shadow:10px 10px 0 ${k.s}`,
    p: `border:3px solid #1c1c2b;border-radius:0;box-shadow:10px 10px 0 #ffc93c`,
  }), { t: [['drop', 'a', .05, .05], ['fill', 'self']], b: [['hatch', 'k', .1, .12], ['fill', 'self'], ['line', 'k', .03]], paper: [['scatter', { s: ['zig', 'tri', 'ring', 'wave', 'plus', 'block'], cs: ['f', 's', 'a', '#ffc93c'], n: 26, all: 1, min: .05, max: .11 }]], deco: [['scatter', { s: ['zig', 'tri', 'ring', 'wave'], cs: ['s', 'a', '#ffc93c'], n: 12, min: .05, max: .1 }]] });

  const HANDS = 'やさしい・手づくり';
  add(HANDS, 'pencil', 'やさしい手書き', 'パステルと鉛筆。ペンの筆跡が残る線', ['#e79aa8', '#8fbfb0', '#fffdf6', '#5a5048'], { font: 'klee', head: 'yomogi', radius: '20', motion: 'fade', hover: 'grow' }, (k) => ({
    bg: `background:${noise(.09, .9)},${k.b}`,
    soft: `background:${stripe(fade(k.a, .1), 3, 125)},${mix(k.a, k.b, .1)}`,
    h: 'filter:url(#tz-pencil)',
    mark: `width:190px;height:14px;background:${svg(190, 14, `<path d="M3 8c30-6 60 4 92-1s60 0 92-2M12 11c40-4 90 1 160-3" fill="none" stroke="${k.a}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`)}`,
    b: `border:2px solid ${k.ad};border-radius:${HAND};background-image:${stripe('rgb(255 255 255/.28)', 3, 118)}`,
    c: `padding:28px;border:2px solid ${fade(k.f, .65)}!important;border-radius:${HAND};background-image:${stripe(fade(k.s, .1), 3, 118)}`,
    p: `border:2px solid ${fade(k.f, .7)};border-radius:${HAND2};box-shadow:3px 4px 0 -1px ${fade(k.f, .25)}`,
    img: 'saturate(.75) contrast(.92) brightness(1.080)', veil: `background:${noise(.35, .8, '1 1 1')}`,
    x: '& .grid>:nth-child(even) :is(.ph),& .grid>:nth-child(even):is(figure,div){border-radius:' + HAND2 + '}', filters: ['pencil'],
  }), { t: [['tex', 'self', 'pencil']], s: [['tex', 'self', 'soft']], b: [['tex', 'self', 'pencil'], ['sketch', 'dark', .02]], shape: 'rough', paper: [['noise', { o: .09 }], ['scribble', { cs: ['a', 's'] }]], deco: [['scatter', { s: ['flower', 'heart', 'star', 'swirl', 'leaf'], cs: ['a', 's', '#f3cf7a'], n: 10, hand: 1 }]], over: .1, img: 'pencil' });

  add(HANDS, 'crayon', 'クレヨン・らくがき', 'こどもの絵のような、かすれた太い線', ['#ef5b4c', '#3f9be0', '#fffef8', '#3c3a45'], { font: 'zenmaru', head: 'hachi', radius: '20', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${noise(.12, .6)},${k.b}`,
    h: `color:${k.a};-webkit-text-stroke:.04em ${k.a};filter:url(#tz-crayon)`,
    mark: `width:200px;height:20px;background:${svg(200, 20, '<path d="M4 12c14-14 20 10 34 0s20-10 34 0 20 8 34 0 20-10 34 0 20 8 54-2" fill="none" stroke="#f5b82e" stroke-width="6" stroke-linecap="round"/>')};filter:url(#tz-crayon)`,
    b: `border:4px solid ${k.ad};border-radius:${HAND}`,
    c: `padding:30px;border:5px solid ${fade(k.s, .8)}!important;border-radius:${HAND}`,
    p: `border:6px solid #f5b82e;border-radius:${HAND2}`,
    x: `& .grid>:nth-child(3n+2):is(figure,div){border-color:${k.a}!important}& .grid>:nth-child(3n):is(figure,div){border-color:#57b35a!important}`, filters: ['crayon'],
  }), { t: [['tex', 'pop', 'crayon']], b: [['tex', 'self', 'crayon']], shape: 'rough', paper: [['noise', { o: .1 }]], deco: [['scatter', { s: ['flower', 'star', 'cloud', 'heart', 'swirl', 'zig'], cs: ['a', 's', '#f5b82e', '#57b35a'], n: 12, hand: 1, tex: 'crayon', min: .07, max: .14 }]], over: .08, img: 'handframe' });

  add(HANDS, 'water', '水彩', 'にじみと、すきとおる色', ['#5b8fc7', '#e59bb0', '#fdfdfb', '#36424f'], { font: 'klee', head: 'kurenai', radius: '20', motion: 'blur', hover: 'none' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .28), 6, 4, 24], [fade(k.s, .3), 96, 22, 26], [fade('#f2d58a', .3), 8, 58, 20], [fade(k.a, .22), 90, 90, 28]])},${noise(.08, .5)},${k.b}`,
    soft: `background:${glow([[fade(k.s, .3), 14, 20, 40], [fade(k.a, .28), 84, 80, 44]])},${k.b}`,
    h: 'letter-spacing:.06em',
    mark: `width:220px;height:26px;margin-top:-14px;border-radius:50%;background:linear-gradient(90deg,${fade(k.s, .1)},${fade(k.s, .55)} 30%,${fade(k.a, .45)} 70%,${fade(k.a, .05)});filter:url(#tz-water);position:relative;z-index:-1`,
    b: `border-radius:${HAND};background-image:radial-gradient(ellipse at 25% 30%,rgb(255 255 255/.32),transparent 50%),radial-gradient(ellipse at 80% 80%,rgb(0 0 0/.12),transparent 50%);box-shadow:inset 0 0 12px rgb(0 0 0/.18)`,
    c: `padding:30px;border:0!important;border-radius:${HAND};background-image:radial-gradient(ellipse at 20% 10%,${fade(k.a, .18)},transparent 60%),radial-gradient(ellipse at 90% 90%,${fade(k.s, .22)},transparent 60%);box-shadow:inset 0 0 22px ${fade(k.a, .18)}`,
    p: 'border-radius:0;-webkit-mask:radial-gradient(closest-side,#000 82%,transparent) center/112% 112%;mask:radial-gradient(closest-side,#000 82%,transparent) center/112% 112%',
    img: 'saturate(.8) brightness(1.100) contrast(.9)', veil: `background:${noise(.3, .4, '1 1 1')};mix-blend-mode:soft-light`, filters: ['water'],
  }), { t: [['wash', 'self']], b: [['wash', 'self']], shape: 'blob', paper: [['wash', { cs: ['a', 's', '#f2d58a', 'a'], n: 8 }], ['noise', { o: .06 }]], deco: [['wash', { cs: ['a', 's'], n: 5, edge: 1 }], ['splat', { cs: ['a', 's'] }]], over: .07, img: 'pencil' });

  add(HANDS, 'marker', 'ノートとマーカー', '蛍光ペンを引いた、授業ノート', ['#2f5fd0', '#ffe45c', '#ffffff', '#2b2f38'], { font: 'klee', head: 'yusei', radius: '8', motion: 'left', hover: 'none' }, (k) => ({
    bg: `background:linear-gradient(90deg,transparent 0 52px,${fade('#e2466b', .45)} 52px 54px,transparent 0),${lines(fade('#7fb1e0', .4), 34)},${k.b}`,
    soft: `background:${grid(fade('#7fb1e0', .35), 24)},${k.b}`,
    h: '', b: 'border-radius:6px;transform:rotate(-1deg);box-shadow:2px 3px 0 rgb(0 0 0/.2)',
    c: 'padding:28px;border:0!important;border-radius:2px;background-image:linear-gradient(rgb(255 238 140/.55),rgb(255 238 140/.55));box-shadow:2px 6px 12px rgb(0 0 0/.18)',
    p: 'border:8px solid #fff;border-radius:2px;box-shadow:1px 4px 12px rgb(0 0 0/.25);transform:rotate(-.800deg)',
    x: `& :is(.s-head,.s-media,.s-text,.s-quote,.s-cta) h2{display:inline;background:linear-gradient(transparent 58%,${fade(k.s, .95)} 58% 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone}& .s-head p,& .s-text p,& .s-cta p{margin-top:22px}& .tone-accent h2{color:#2b2f38;background:${k.s}}& .grid>:nth-child(even):is(figure,div){transform:rotate(1deg)}`,
  }), { t: [['under', 's'], ['fill', 'self']], b: [['tex', 'self', 'marker']], shape: 'rough', paper: [['ruled', { c: '#7fb1e0', m: '#e2466b' }]], deco: [['tape', { cs: ['s', 'a'] }], ['scatter', { s: ['swirl', 'star', 'cross'], cs: ['a', '#e2466b'], n: 6, hand: 1 }]], img: 'frame' });

  add(HANDS, 'cutout', '切り絵・ペーパー', '色紙を重ねた影と、段差', ['#e4572e', '#2e86ab', '#fdf3e3', '#33272a'], { font: 'zenmaru', head: 'potta', radius: '8', motion: 'up', hover: 'lift' }, (k) => ({
    bg: `background:${noise(.14, .7)},${k.b}`,
    soft: `background:${noise(.14, .7)},radial-gradient(120% 60% at 0 0,${fade(k.s, .22)} 60%,transparent 60.200%),radial-gradient(120% 60% at 100% 100%,${fade(k.a, .2)} 60%,transparent 60.200%),${mix('#f3c969', k.b, .4)}`,
    h: 'text-shadow:.02em .03em 0 rgb(255 255 255/.6),.03em .06em .07em rgb(0 0 0/.35)',
    b: 'clip-path:polygon(1% 6%,99% 0,98% 95%,0 100%);padding-block:17px',
    c: `padding:30px;border:0!important;border-radius:3px;background-image:${noise(.12, .7)};box-shadow:2px 3px 4px rgb(0 0 0/.25),10px 12px 0 -2px ${fade(k.s, .85)},11px 14px 8px -2px rgb(0 0 0/.25)`,
    p: `border-radius:3px;box-shadow:0 0 0 10px #fff,3px 6px 10px 10px rgb(0 0 0/.25)`,
  }), { t: [['soft', .4, .1, .06], ['fill', 'self']], b: [['soft', .4, .1, .06], ['fill', 'self']], shape: 'cut', paper: [['hills', { cs: ['s', '#f3c969', 'a'] }]], deco: [['hills', { cs: ['s', '#f3c969', 'a'], low: 1 }]], over: .12, img: 'frame' });

  add(HANDS, 'kraft', 'クラフト紙', '茶色い紙と、タグのはんこ', ['#8a3b22', '#3f5a44', '#d9bd94', '#33241a'], { font: 'klee', head: 'kiwi', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${noise(.32, .35)},${noise(.2, .9, '1 1 1')},${k.b}`,
    h: 'letter-spacing:.05em',
    mark: `width:160px;border-top:2px dashed ${k.f}`,
    b: 'outline:1px dashed currentColor;outline-offset:-6px;padding:17px 38px',
    c: 'padding:30px;border:1px dashed rgb(0 0 0/.5)!important;border-radius:2px;background-color:#f6ead6;box-shadow:2px 4px 8px rgb(60 30 10/.35)',
    p: 'border:10px solid #f8f1e3;border-radius:0;box-shadow:2px 4px 10px rgb(60 30 10/.4)',
    img: 'sepia(.35) saturate(.85)', veil: `background:${noise(.2, .8)}`,
  }), { t: [['tex', 'self', 'stamp']], b: [['tex', 'self', 'stamp'], ['stitch', 'w', .02]], paper: [['fiber', {}]], deco: [['tape', { cs: ['#efe2c6', '#efe2c6'] }]], over: .2, img: 'sepia' });

  add(HANDS, 'stitch', 'ぬいもの・フェルト', '布の質感と、ぬい目', ['#c8553d', '#588b8b', '#f7efe5', '#40312b'], { font: 'zenmaru', head: 'kiwi', radius: '20', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${stripe('rgb(0 0 0/.025)', 2, 0)},${stripe('rgb(0 0 0/.025)', 2, 90)},${k.b}`,
    soft: `background:${stripe('rgb(255 255 255/.12)', 3, 0)},${stripe('rgb(255 255 255/.12)', 3, 90)},${grid(fade(k.a, .18), 60, 20)},${k.b}`,
    h: 'text-shadow:0 .02em 0 rgb(255 255 255/.8),0 .05em .06em rgb(0 0 0/.22)',
    mark: `width:180px;height:12px;background:${svg(24, 12, `<path d="M4 2l10 8M14 2L4 10" stroke="${k.a}" stroke-width="2.500" stroke-linecap="round"/>`)}`,
    b: 'outline:2px dashed rgb(255 255 255/.85);outline-offset:-7px;padding:18px 40px;box-shadow:0 3px 5px rgb(0 0 0/.3),inset 0 0 14px rgb(0 0 0/.16)',
    c: `padding:34px;border:0!important;outline:2.500px dashed ${k.a};outline-offset:-11px;box-shadow:0 3px 8px rgb(0 0 0/.22)`,
    p: `border:12px solid ${k.s};outline:2px dashed #fff;outline-offset:-8px;box-shadow:0 3px 8px rgb(0 0 0/.25)`,
  }), { t: [['soft', .3, .06, .04], ['fill', 'self'], ['weave']], b: [['soft', .35, .08, .05], ['fill', 'self'], ['weave'], ['stitch', 'w', .025]], paper: [['weave', {}]], deco: [['stitch', { c: 'a' }], ['scatter', { s: ['flower', 'heart'], cs: ['a', 's'], n: 6, felt: 1, min: .09, max: .13 }]] });

  add(HANDS, 'chalk', '黒板とチョーク', '粉っぽい白い線。カフェの看板にも', ['#f6e27a', '#f2a3b3', '#26382f', '#f4f3ea'], { font: 'klee', head: 'yusei', radius: '8', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${glow([['rgb(255 255 255/.07)', 20, 12, 30], ['rgb(255 255 255/.06)', 80, 50, 36]])},${noise(.14, .5, '1 1 1')},${k.b}`,
    h: 'filter:url(#tz-crayon)',
    mark: `width:210px;height:14px;background:${svg(210, 14, `<path d="M4 5c50-3 140 2 202-1M20 11c60-3 120 0 168-1" fill="none" stroke="${k.a}" stroke-width="3" stroke-linecap="round"/>`)};filter:url(#tz-crayon)`,
    b: `border-radius:${HAND};outline:2px solid rgb(255 255 255/.5);outline-offset:4px`,
    c: `padding:30px;border:3px solid rgb(255 255 255/.75)!important;border-radius:${HAND};background-color:rgb(255 255 255/.04)`,
    p: 'border:12px solid #8a6240;border-radius:4px;box-shadow:inset 0 0 0 2px rgb(0 0 0/.4),0 4px 12px rgb(0 0 0/.4)',
    img: 'saturate(.7) contrast(1.050)', filters: ['crayon'],
  }), { t: [['tex', 'self', 'chalk']], s: [['tex', 'self', 'soft']], b: [['tex', 'self', 'chalk'], ['sketch', 'w', .02]], shape: 'rough', paper: [['smear', {}], ['noise', { o: .12, c: 'w' }]], deco: [['wood', {}], ['scatter', { s: ['swirl', 'star', 'spark', 'wave'], cs: ['a', 's', 'w'], n: 8, hand: 1, tex: 'chalk' }]] });

  add(HANDS, 'stamp', '版画・スタンプ', 'インクのかすれと、少しのずれ', ['#c9402b', '#23527c', '#f3ead8', '#26211d'], { font: 'zenkaku', head: 'dela', radius: '0', motion: 'none', hover: 'none' }, (k) => ({
    bg: `background:${noise(.2, .7)},${k.b}`,
    h: `color:${k.a};text-shadow:.03em .025em 0 ${fade(k.s, .55)};filter:url(#tz-stamp)`,
    b: 'outline:2px solid var(--accent);outline-offset:4px',
    c: `padding:30px;border:4px solid ${k.f}!important;border-radius:0;background-color:transparent`,
    p: `border-radius:0;outline:3px solid ${k.f};outline-offset:5px`,
    img: 'grayscale(1) contrast(1.700)', veil: `background:${k.s};mix-blend-mode:screen`, filters: ['stamp'],
  }), { t: [['offset', 's', .03, .025], ['tex', 'pop', 'stamp']], b: [['tex', 'self', 'stamp'], ['line2', 'self', .03]], paper: [['noise', { o: .2 }]], over: .16, img: 'duo' });

  const LIGHT = '光る・デジタル';
  add(LIGHT, 'neon', '夜のネオン', '暗い壁に、ピカピカ光るネオン管', ['#ff3df2', '#25e6ff', '#0b0918', '#f3ecff'], { font: 'zenmaru', head: 'zenmaru', radius: '20', motion: 'fade', hover: 'grow' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .2), 10, 8, 30], [fade(k.s, .16), 92, 40, 34], [fade(k.a, .14), 20, 88, 30]])},${svg(80, 40, '<path d="M0 0h80M0 20h80M0 40h80M20 0v20M60 20v20" stroke="#fff" stroke-opacity=".050" stroke-width="2"/>')},${k.b}`,
    h: `font-weight:700;color:#fff;text-shadow:0 0 .04em #fff,0 0 .12em ${k.a},0 0 .3em ${k.a},0 0 .6em ${k.a},0 0 1em ${fade(k.a, .7)}`,
    mark: `width:150px;height:4px;border-radius:4px;background:#fff;box-shadow:0 0 6px ${k.s},0 0 16px ${k.s},0 0 30px ${k.s}`,
    b: `background:transparent!important;color:#fff!important;border:2.500px solid #fff;border-radius:99px;text-shadow:0 0 8px ${k.s};box-shadow:0 0 8px ${k.s},0 0 22px ${k.s},inset 0 0 12px ${fade(k.s, .8)}!important`,
    c: `padding:30px;border:2px solid ${mix(k.a, '#ffffff', .4)}!important;border-radius:20px;background-color:rgb(255 255 255/.03);box-shadow:0 0 10px ${k.a},0 0 26px ${fade(k.a, .6)},inset 0 0 18px ${fade(k.a, .35)}`,
    p: `border:2px solid #fff;box-shadow:0 0 10px ${k.s},0 0 28px ${k.s}`,
    img: 'brightness(.8) contrast(1.200) saturate(1.400)', veil: `background:linear-gradient(135deg,${fade(k.a, .55)},${fade(k.s, .5)});mix-blend-mode:color`,
    x: `& .grid>:nth-child(even):is(figure,div){box-shadow:0 0 10px ${k.s},0 0 26px ${fade(k.s, .6)},inset 0 0 18px ${fade(k.s, .3)}}& .tone-accent,& .tone-sub{background:#160f2c;color:#fff}& .s-icons .ico{color:${k.s}!important}`,
    fx: '& :is(h1,h2){animation:tz-flick 5s infinite}& .btn{animation:tz-pulse 1.800s ease-in-out infinite alternate}& .s-head h2::after{animation:tz-flick 3.700s .4s infinite}',
  }), { t: [['neon', 'a']], s: [['glow', 's', .25, 1], ['fill', 'w']], b: [['tube', 's']], boxText: 'w', paper: [['bricks', { c: 'w', o: .06 }], ['blobs', { cs: ['a', 's'], o: .4 }]], deco: [['tubes', { cs: ['a', 's'] }], ['scatter', { s: ['star', 'spark', 'ring'], cs: ['s', 'a', '#ffe95c'], n: 7, neon: 1, min: .05, max: .1 }]], img: 'night' });

  add(LIGHT, 'cyber', 'サイバー・近未来', 'HUDの枠線と、切り欠いた角', ['#00f0d0', '#ff2e63', '#0a1018', '#dff8ff'], { font: 'zenkaku', head: 'stick', radius: '0', motion: 'left', hover: 'shine' }, (k) => ({
    bg: `background:${grid(fade(k.a, .08), 44)},linear-gradient(${fade(k.a, .06)},transparent 30%),${k.b}`,
    h: `letter-spacing:.08em;text-shadow:0 0 .3em ${fade(k.a, .8)}`,
    mark: `width:220px;height:8px;background:linear-gradient(90deg,${k.a} 0 60px,transparent 0 68px,${k.a} 0 76px,transparent 0 84px,${fade(k.a, .5)} 0)`,
    b: 'clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);letter-spacing:.1em',
    c: `padding:30px;border:1px solid ${fade(k.a, .5)}!important;border-radius:0;background-color:${fade(k.a, .05)};background-image:linear-gradient(${k.a},${k.a}),linear-gradient(${k.a},${k.a}),linear-gradient(${k.a},${k.a}),linear-gradient(${k.a},${k.a});background-size:22px 3px,3px 22px,22px 3px,3px 22px;background-position:0 0,0 0,100% 100%,100% 100%;background-repeat:no-repeat`,
    p: `border:1px solid ${k.a};border-radius:0;clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px)`,
    img: 'grayscale(1) contrast(1.250)', veil: `background:repeating-linear-gradient(transparent 0 3px,rgb(0 0 0/.35) 3px 4px),linear-gradient(${fade(k.a, .5)},${fade(k.s, .4)})`,
    fx: `&{animation:tz-scan 6s linear infinite}& .s-head h2::after{animation:tz-blink 1.600s steps(2) infinite}`,
  }), { t: [['glow', 'a', .25, 2], ['fill', 'self']], b: [['glow', 'self', .12, 1], ['fill', 'self']], shape: 'chip', paper: [['grid', { c: 'a', o: .12 }], ['blobs', { cs: ['a', 's'], o: .16 }]], deco: [['hud', { c: 'a', c2: 's' }]], over: 'scan', img: 'cyber' });

  add(LIGHT, 'synth', '80sシンセウェーブ', '夕日と、光る地平線の格子', ['#ff4fa3', '#ffb03a', '#1b0b3b', '#fdeaff'], { font: 'zenkaku', head: 'dela', radius: '0', motion: 'up', hover: 'shine' }, (k) => ({
    bg: `background:linear-gradient(#12062e,#3b1266 35%,#8a1d7c 70%,#1b0b3b)`,
    h: `color:#fff;text-shadow:0 -.02em 0 #7ff0ff,0 .03em 0 ${k.a},0 .06em 0 ${k.ad},0 0 .5em ${k.a}`,
    mark: `width:220px;height:3px;background:linear-gradient(90deg,transparent,${k.s},${k.a},#7ff0ff,transparent)`,
    b: 'background-image:linear-gradient(rgb(255 200 90/.7),transparent 60%);transform:skewX(-10deg);box-shadow:0 0 18px color-mix(in srgb,var(--accent) 70%,transparent)',
    c: `padding:30px;border:2px solid #7ff0ff!important;border-radius:0;background-color:rgb(20 6 50/.75);box-shadow:0 0 16px rgb(127 240 255/.4),inset 0 -40px 50px ${fade(k.a, .25)}`,
    p: `border:2px solid ${k.a};border-radius:0;box-shadow:0 0 18px ${k.a}`,
    img: 'contrast(1.200) saturate(1.300)', veil: `background:repeating-linear-gradient(transparent 0 5px,rgb(0 0 0/.18) 5px 7px),linear-gradient(${fade(k.s, .5)},${fade(k.a, .6)} 60%,#3b1266);mix-blend-mode:hard-light;opacity:.7`,
    x: `& .tone-soft{background:linear-gradient(transparent 0 100%),${grid(fade('#7ff0ff', .16), 50, 2)},#260b52}`,
    fx: '& .s-head h2::after{animation:tz-pulse 1.400s infinite alternate}',
  }), { t: [['glow', 'a', .3, 2], ['ext', 'ad', 0, .05], ['chrome']], b: [['glow', 'self', .2, 1], ['grad', ['s', 'self']]], shape: 'skew', paper: [['horizon', {}]], deco: [['horizonline', {}]], img: 'synth' });

  add(LIGHT, 'pixel', 'ドット絵ゲーム', '昔のゲーム画面のような、カクカクの枠', ['#e63946', '#2a9d3f', '#cfe8ff', '#14213d'], { font: 'dot', head: 'dot', radius: '0', motion: 'none', hover: 'none' }, (k) => ({
    bg: `background:${svg(160, 80, '<path d="M16 32h8v-8h8v-8h24v8h8v8h8v8H8v-8zM96 64h8v-8h24v8h8v8H88v-8z" fill="#fff" shape-rendering="crispEdges"/>')},${k.b}`,
    soft: `background:${checker('rgb(0 0 0/.05)', 32)},${mix(k.s, '#ffffff', .25)}`,
    h: `-webkit-font-smoothing:none;text-shadow:.07em .07em 0 ${fade(k.a, .85)}`,
    b: 'border:0;box-shadow:0 -4px 0 #14213d,0 4px 0 #14213d,-4px 0 0 #14213d,4px 0 0 #14213d,inset -4px -4px 0 rgb(0 0 0/.3),inset 4px 4px 0 rgb(255 255 255/.4);margin-left:4px',
    c: 'padding:26px;border:4px solid #14213d!important;border-radius:0;background-color:#fff;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 8px #14213d',
    p: 'border:4px solid #14213d;border-radius:0;box-shadow:0 -4px 0 -0px #fff,0 0 0 4px #fff,0 0 0 8px #14213d',
    x: '& .btn:hover{opacity:1;transform:translate(0,4px)}& img{image-rendering:pixelated}& .s-head h2::before{content:"▶ ";font-size:.7em}',
    fx: '& .s-head h2::before{animation:tz-blink 1s steps(2) infinite}',
  }), { t: [['drop', 'ink', .06, .06], ['fill', 'self']], b: [['fill', 'self'], ['pixedge']], shape: 'pixel', paper: [['pixsky', {}]], deco: [['pixbits', { cs: ['#ffd23e', 'a', 's'] }]], img: 'pixel' });

  add(LIGHT, 'holo', 'ホログラム', '見る角度で変わる、虹色の光', ['#7b61ff', '#19c8d8', '#f4f3ff', '#25233a'], { font: 'zenkaku', head: 'zenkaku', radius: '20', motion: 'blur', hover: 'shine' }, (k) => ({
    bg: `background:linear-gradient(125deg,#e7ddff,#d5f6ff 22%,#fff0fa 40%,#e3ffe9 58%,#ffe9f3 76%,#dfe4ff);background-size:200% 200%`,
    h: `font-weight:900;text-shadow:-.025em 0 0 rgb(0 220 255/.55),.025em 0 0 rgb(255 60 180/.5)`,
    b: 'background-image:linear-gradient(115deg,rgb(255 120 220/.6),rgb(120 240 255/.6) 40%,rgb(190 255 160/.5) 60%,rgb(255 180 120/.6));background-size:220% 100%;box-shadow:inset 0 0 0 1px rgb(255 255 255/.7),0 8px 20px rgb(120 90 255/.25)',
    c: 'padding:30px;border:1px solid #fff!important;border-radius:22px;background-color:rgb(255 255 255/.5);background-image:linear-gradient(125deg,rgb(255 150 230/.25),rgb(130 230 255/.3) 45%,rgb(200 255 170/.25));box-shadow:0 10px 30px rgb(120 90 255/.18)',
    p: 'border:3px solid #fff;box-shadow:0 0 0 1px rgb(150 130 255/.5),0 12px 30px rgb(120 90 255/.25)',
    veil: 'background:linear-gradient(115deg,rgb(255 60 200/.4),rgb(60 230 255/.4) 40%,rgb(170 255 90/.35) 65%,rgb(255 150 60/.4));mix-blend-mode:color-dodge;opacity:.55',
    fx: '&,& .btn{animation:tz-slide 9s ease-in-out infinite alternate}',
  }), { t: [['offset', '#19dcff', -.025, 0], ['offset', '#ff4fc0', .025, 0], ['fill', 'self']], b: [['soft', .2, .15, .05], ['rainbow'], ['line', 'w', .02]], boxText: 'k', paper: [['holo', {}]], deco: [['scatter', { s: ['spark'], cs: ['w', '#fff'], n: 14 }]], img: 'holo' });

  add(LIGHT, 'glass', 'すりガラス', '色のにじみの上に、透ける板', ['#4f6bff', '#ff7ac6', '#eef1ff', '#1b2140'], { font: 'zenkaku', head: 'zenkaku', radius: '20', motion: 'blur', hover: 'lift' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .5), 8, 5, 26], [fade(k.s, .5), 95, 20, 28], [fade('#5fe0d0', .5), 15, 50, 24], [fade(k.a, .4), 90, 72, 30], [fade(k.s, .4), 20, 94, 26]])},${k.b}`,
    soft: 'background:rgb(255 255 255/.3)',
    h: 'font-weight:700',
    b: 'background-image:linear-gradient(rgb(255 255 255/.35),transparent);box-shadow:inset 0 0 0 1px rgb(255 255 255/.5),0 8px 22px rgb(40 50 120/.25)',
    c: 'padding:32px;border:1px solid rgb(255 255 255/.8)!important;border-radius:24px;background-color:rgb(255 255 255/.38);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 10px 34px rgb(40 50 120/.16),inset 0 1px 0 #fff',
    p: 'border:1px solid rgb(255 255 255/.8);border-radius:24px;box-shadow:0 12px 34px rgb(40 50 120/.2)',
    x: '& .site-top{background:rgb(255 255 255/.6);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}',
  }), { b: [['soft', .2, .18, .06], ['glass', 'self'], ['line', 'w', .012]], paper: [['blobs', { cs: ['a', 's', '#5fe0d0', 'a', 's'], o: .75 }]], deco: [['balls', { cs: ['a', 's', '#5fe0d0'], n: 5, glass: 1 }]] });

  add(LIGHT, 'aurora', 'オーロラ・グラデーション', '夜空にゆれる、大きな色の流れ', ['#6ee7b7', '#a78bfa', '#0d1224', '#eef6ff'], { font: 'zenkaku', head: 'zenkaku', radius: '20', motion: 'blur', hover: 'shine' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .4), 15, 4, 36], [fade(k.s, .45), 80, 16, 40], [fade('#38bdf8', .3), 30, 50, 34], [fade(k.s, .3), 90, 80, 36]])},${k.b};background-size:140% 140%`,
    h: `font-weight:700;background:linear-gradient(100deg,${k.a},#e8fbff 45%,${k.s});-webkit-background-clip:text;background-clip:text;color:transparent`,
    b: `background-image:linear-gradient(100deg,transparent,${fade(k.s, .75)});border-radius:99px;box-shadow:0 0 26px ${fade(k.a, .4)}`,
    c: `padding:30px;border:1px solid rgb(255 255 255/.18)!important;border-radius:22px;background-color:rgb(255 255 255/.06)`,
    p: `box-shadow:0 0 0 1px rgb(255 255 255/.2),0 14px 50px ${fade(k.s, .4)}`,
    x: '& :is(.over,.is-cover,.tone-accent,.tone-sub) :is(h1,h2){background:none;color:inherit}',
    fx: '&{animation:tz-slide 16s ease-in-out infinite alternate}',
  }), { t: [['glow', 's', .3, 1], ['grad', ['a', '#e8fbff', 's'], 1]], b: [['glow', 'self', .2, 1], ['grad', ['self', 's'], 1]], boxText: 'k', paper: [['aurora', { cs: ['a', 's', '#38bdf8'] }], ['stars', { n: 70 }]], deco: [['stars', { n: 40 }]], img: 'night2' });

  add(LIGHT, 'space', '宇宙・星空', '星雲と惑星。静かで広い', ['#ffd76a', '#7d8bff', '#080b1c', '#eef0ff'], { font: 'zenkaku', head: 'zenkaku', radius: '20', motion: 'fade', hover: 'grow' }, (k) => ({
    bg: `background:${svg(300, 300, [...Array(46)].map((_, i) => `<circle cx="${(i * 97) % 300}" cy="${(i * 61 + i * i * 7) % 300}" r="${[.6, 1, .8, 1.6][i % 4]}" fill="#fff" opacity="${[.9, .5, .7][i % 3]}"/>`).join(''))},${glow([[fade(k.s, .3), 85, 8, 34], [fade('#b14fd0', .25), 8, 45, 36], [fade(k.s, .22), 80, 88, 34]])},${k.b}`,
    h: `letter-spacing:.1em;text-shadow:0 0 .5em ${fade(k.s, .9)}`,
    mark: `width:90px;height:34px;background:${svg(90, 34, `<circle cx="45" cy="17" r="11" fill="${k.a}"/><ellipse cx="45" cy="17" rx="26" ry="6" fill="none" stroke="${k.s}" stroke-width="2.500" transform="rotate(-14 45 17)"/>`)}`,
    b: `border-radius:99px;box-shadow:0 0 24px ${fade(k.a, .5)}`,
    c: `padding:30px;border:1px solid ${fade(k.s, .45)}!important;border-radius:20px;background-color:rgb(125 139 255/.09)`,
    p: `border-radius:20px;box-shadow:0 0 0 1px ${fade(k.s, .5)},0 0 40px ${fade(k.s, .35)}`,
    img: 'brightness(.9) contrast(1.100)', veil: `background:linear-gradient(${fade(k.s, .35)},rgb(177 79 208/.35));mix-blend-mode:color`,
    fx: '& .s-head h2::after{animation:tz-float 4s ease-in-out infinite}&{animation:tz-drift 120s linear infinite}',
  }), { t: [['glow', 's', .35, 2], ['fill', 'self']], b: [['glow', 'self', .25, 1], ['fill', 'self']], paper: [['blobs', { cs: ['s', '#b14fd0', 's'], o: .5 }], ['stars', { n: 150 }]], deco: [['stars', { n: 60 }], ['planet', { cs: ['a', 's'] }]], img: 'night2' });

  add(LIGHT, 'glitch', 'グリッチ', '乱れた映像のような、色ずれ', ['#ff0050', '#00f2ea', '#101014', '#f5f5f7'], { font: 'zenkaku', head: 'dela', radius: '0', motion: 'none', hover: 'none' }, (k) => ({
    bg: `background:repeating-linear-gradient(transparent 0 3px,rgb(255 255 255/.03) 3px 4px),${k.b}`,
    h: `text-shadow:-.045em .01em 0 ${k.s},.045em -.01em 0 ${k.a}`,
    b: `box-shadow:-5px 3px 0 ${fade(k.s, .9)},5px -3px 0 ${fade(k.a, .5)}`,
    c: `padding:28px;border:1px solid rgb(255 255 255/.3)!important;border-radius:0;box-shadow:-6px 0 0 -1px ${k.s},6px 0 0 -1px ${k.a}`,
    p: `border-radius:0;box-shadow:-7px 0 0 ${k.s},7px 0 0 ${k.a}`,
    img: 'contrast(1.300) saturate(1.200)', veil: 'background:repeating-linear-gradient(transparent 0 2px,rgb(0 0 0/.3) 2px 4px)',
    fx: '& :is(h1,h2){animation:tz-glitch 3.400s steps(1) infinite}',
  }), { t: [['offset', 's', -.045, .01], ['offset', 'a', .045, -.01], ['fill', 'self'], ['slice']], b: [['offset', 's', -.06, .03], ['fill', 'self']], paper: [['noise', { o: .14, c: 'w' }]], deco: [['bars', { cs: ['a', 's', 'w'] }]], over: 'scan', img: 'glitch' });

  add(LIGHT, 'terminal', '黒い画面とコード', 'プログラマーの画面。緑の文字', ['#4ade80', '#fbbf24', '#0b0f0c', '#d6f5dd'], { font: 'zenkaku', head: 'dot', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:repeating-linear-gradient(transparent 0 2px,${fade(k.a, .03)} 2px 4px),${k.b}`,
    h: `color:${k.a};text-shadow:0 0 .3em ${fade(k.a, .5)}`,
    b: 'font-family:"DotGothic16",monospace',
    c: `padding:44px 26px 26px;border:1px solid ${fade(k.a, .45)}!important;border-radius:8px;background-color:#0f1611;background-image:radial-gradient(circle at 16px 15px,#ff5f57 4.500px,transparent 5px),radial-gradient(circle at 34px 15px,#febc2e 4.500px,transparent 5px),radial-gradient(circle at 52px 15px,#28c840 4.500px,transparent 5px),linear-gradient(${fade(k.a, .12)} 30px,transparent 0)`,
    p: `border:1px solid ${fade(k.a, .5)};border-radius:0`,
    img: 'grayscale(1) contrast(1.200) brightness(.9)', veil: `background:repeating-linear-gradient(transparent 0 2px,rgb(0 0 0/.3) 2px 3px),${fade(k.a, .55)};mix-blend-mode:multiply`,
    x: '& .s-head h2::before{content:"$ ";opacity:.6}& .s-head h2::after{content:"";display:inline-block;width:.5em;height:.9em;margin-left:.15em;vertical-align:-.1em;background:currentColor}',
    fx: '& .s-head h2::after{animation:tz-blink 1.100s steps(2) infinite}',
  }), { t: [['glow', 'self', .18, 1], ['fill', 'pop'], ['caret']], b: [['fill', 'self']], paper: [['code', { c: 'a' }]], deco: [['window', { c: 'a' }]], over: 'scan', img: 'green' });

  const CALM = '上品・おちつき';
  add(CALM, 'luxury', 'ラグジュアリー', '黒と金。細い線と、広い余白', ['#c9a45c', '#8a6d3b', '#121110', '#f2ebdd'], { font: 'shippori', head: 'shippori', radius: '0', motion: 'fade', hover: 'shine' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .1), 50, 0, 40]])},${k.b}`,
    h: `font-weight:400;letter-spacing:.16em;background:linear-gradient(100deg,${k.ad},${k.al} 30%,${k.a} 50%,#fff3d0 62%,${k.ad});background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent`,
    mark: `width:120px;height:13px;margin-top:22px;background:linear-gradient(90deg,transparent,${k.a}) 0 50%/46px 1px no-repeat,linear-gradient(90deg,${k.a},transparent) 100% 50%/46px 1px no-repeat,${svg(120, 13, `<path d="M60 1l5.500 5.500L60 12l-5.500-5.500z" fill="none" stroke="${k.a}"/>`)}`,
    b: 'padding:17px 46px;font-weight:400;letter-spacing:.2em;background-image:linear-gradient(105deg,rgb(255 255 255/.4),transparent 40%,rgb(255 255 255/.3) 60%,transparent)',
    c: `padding:38px 30px;border:1px solid ${fade(k.a, .6)}!important;border-radius:0;outline:1px solid ${fade(k.a, .3)};outline-offset:5px`,
    p: `border-radius:0;outline:1px solid ${k.a};outline-offset:8px`,
    img: 'saturate(.75) contrast(1.080) brightness(.92)',
    x: '& :is(.over,.is-cover,.tone-accent,.tone-sub) :is(h1,h2){background:none;color:inherit}& .grid{gap:44px}',
    fx: '& .s-head h2{animation:tz-slide 7s ease-in-out infinite alternate}',
  }), { t: [['metal', 'a']], b: [['metal', 'a']], boxText: 'k', track: 6, light: 1, paper: [['blobs', { cs: ['a'], o: .16 }]], deco: [['gold', { c: 'a' }]], img: 'calm' });

  add(CALM, 'minimal', 'ミニマル', '色も線も減らして、余白で見せる', ['#1a1a1a', '#9a9a94', '#fbfbfa', '#1a1a1a'], { font: 'zenkaku', head: 'zenkaku', radius: '0', motion: 'fade', hover: 'none' }, () => ({
    h: 'font-weight:400;letter-spacing:.08em',
    b: 'padding:15px 40px;font-weight:400;letter-spacing:.12em',
    c: 'padding:0;border:0!important;border-radius:0;background:none',
    x: '& .sec:not(.is-wide){padding-block:128px}& .grid{gap:56px}& .s-head{text-align:left;margin-bottom:64px}@container (max-width:640px){& .sec:not(.is-wide){padding-block:80px}}',
  }), { light: 1, track: 4, img: 'calm' });

  add(CALM, 'nordic', '北欧', '落ち着いた色と、草花の図案', ['#2f5d62', '#dba14b', '#f5f1e8', '#2c3539'], { font: 'zenmaru', head: 'zenmaru', radius: '20', motion: 'up', hover: 'lift' }, (k) => ({
    soft: `background:${svg(120, 120, [[30, 34], [90, 94]].map(([x, y]) => `<path d="M${x} ${y + 26}V${y - 8}" stroke="${k.a}" stroke-width="2" opacity=".3"/>${[0, 9, 18].map((d) => `<ellipse cx="${x - 7}" cy="${y + d}" rx="7" ry="3.500" transform="rotate(30 ${x - 7} ${y + d})" fill="${k.a}" opacity=".25"/><ellipse cx="${x + 7}" cy="${y + d}" rx="7" ry="3.500" transform="rotate(-30 ${x + 7} ${y + d})" fill="${k.a}" opacity=".25"/>`).join('')}<circle cx="${x}" cy="${y - 13}" r="6" fill="${k.s}" opacity=".6"/>`).join(''))},${mix(k.a, k.b, .07)}`,
    h: 'font-weight:700;letter-spacing:.04em',
    mark: `width:78px;height:14px;background:${dots(k.s, 26, 5)}`,
    b: 'border-radius:99px', c: 'padding:32px;border:0!important;border-radius:24px;background-color:#fff',
    p: 'border-radius:24px', img: 'saturate(.85)',
  }), { b: [['fill', 'self']], paper: [['folk', { cs: ['a', 's'] }]], deco: [['folk', { cs: ['a', 's'], edge: 1 }]], img: 'calm' });

  add(CALM, 'botanical', 'ボタニカル', '葉のシルエットと、自然の緑', ['#4a7c59', '#c08a4a', '#f7f8f1', '#28362c'], { font: 'zenkaku', head: 'decol', radius: '8', motion: 'fade', hover: 'lift' }, (k) => ({
    bg: `background:${scatter(['leaf'], [k.a, mix(k.a, '#d8e4b0', .5)], 62, .16, 420)},${k.b}`,
    h: 'letter-spacing:.05em',
    mark: `width:130px;height:24px;background:${svg(130, 24, `<path d="M4 12h122" stroke="${k.a}"/>${[-34, -20, 20, 34].map((d, i) => glyph('leaf', k.a, 65 + d, i % 2 ? 8 : 16, 13, d < 0 ? -80 : 10)).join('')}<circle cx="65" cy="12" r="4" fill="${k.s}"/>`)}`,
    b: 'border-radius:2px 18px 2px 18px', c: `padding:32px;border:1px solid ${fade(k.a, .35)}!important;border-radius:2px 34px 2px 34px;background-color:rgb(255 255 255/.8)`,
    p: 'border-radius:2px 44px 2px 44px', img: 'saturate(.9)', veil: `background:${fade(k.a, .14)}`,
  }), { b: [['fill', 'self']], shape: 'leaf', paper: [['blobs', { cs: ['a', 's'], o: .14 }]], deco: [['leaves', { cs: ['a', 's'] }]], img: 'calm' });

  add(CALM, 'magazine', 'ファッション雑誌', '大きな明朝と、細い罫線', ['#b3202a', '#1b1b1b', '#f7f5f1', '#1b1b1b'], { font: 'zenkaku', head: 'shippori', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    h: 'font-weight:400;font-size:1.55em;letter-spacing:.02em;line-height:1.3',
    b: 'letter-spacing:.14em;font-weight:400',
    c: `padding:22px 0;border:0!important;border-top:1px solid ${k.f}!important;border-radius:0;background:none`,
    p: 'border-radius:0', img: 'contrast(1.080) saturate(.8)',
    x: `& h2{font-size:42px}& h1{font-size:60px}& .s-head{display:grid;text-align:left;border-top:4px double ${k.f};padding-top:20px}@container (max-width:640px){& h2{font-size:30px}& h1{font-size:36px}}`,
  }), { light: 1, b: [['fill', 'self']], shape: 'square', deco: [['mast', { c: 'self' }]], img: 'calm' });

  add(CALM, 'news', '新聞', 'ざらっとした紙と、段組みの罫線', ['#222222', '#8b1e1e', '#efeadd', '#1d1b18'], { font: 'shippori', head: 'antique', radius: '0', motion: 'none', hover: 'none' }, (k) => ({
    bg: `background:${noise(.2, .8)},${k.b}`,
    h: 'letter-spacing:.02em;line-height:1.3',
    b: 'outline:1px solid var(--accent);outline-offset:3px',
    c: `padding:4px 20px;border:0!important;border-left:1px solid ${k.f}!important;border-radius:0;background:none`,
    p: `border:1px solid ${k.f};border-radius:0`,
    img: 'grayscale(1) contrast(1.300)', veil: `background:${dots('rgb(0 0 0/.35)', 4, .8)},${fade('#d8cba8', .25)}`,
    x: `& .s-head{border-block:4px double ${k.f};padding:18px 0}`,
  }), { t: [['tex', 'self', 'soft']], b: [['fill', 'self'], ['line2', 'self', .025]], shape: 'square', paper: [['noise', { o: .16 }]], deco: [['mast', { c: 'self', dbl: 1 }]], over: .14, img: 'print' });

  add(CALM, 'marble', '大理石', '白い石の模様と、金の細線', ['#a88746', '#5d6166', '#f6f5f3', '#2f3134'], { font: 'shippori', head: 'shippori', radius: '0', motion: 'blur', hover: 'shine' }, (k) => ({
    bg: `background:${svg(500, 500, `<filter id="m"><feTurbulence type="turbulence" baseFrequency=".006 .011" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .450 0 0 0 0 .460 0 0 0 0 .490 -7 0 0 0 1"/></filter><rect width="500" height="500" filter="url(#m)" opacity=".28"/>`)},${k.b}`,
    h: 'font-weight:400;letter-spacing:.12em',
    mark: `width:90px;height:1px;background:${k.a}`,
    b: 'letter-spacing:.14em;background-image:linear-gradient(105deg,rgb(255 255 255/.4),transparent 45%,rgb(255 255 255/.3))',
    c: `padding:34px;border:1px solid ${k.a}!important;border-radius:0;background-color:rgb(255 255 255/.75)`,
    p: `border-radius:0;border:1px solid ${k.a};padding:0;box-shadow:0 0 0 8px #fff,0 0 0 9px ${k.a}`, img: 'saturate(.7)',
  }), { light: 1, track: 4, b: [['metal', 'a']], boxText: 'k', paper: [['marble', {}]], deco: [['gold', { c: 'a' }]], img: 'calm' });

  add(CALM, 'cafe', '喫茶・純喫茶', '琥珀色の明かりと、レトロな丸い字', ['#9c3d1e', '#d9a441', '#f4e4c8', '#3a2115'], { font: 'zenkaku', head: 'kiwi', radius: '20', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${glow([[fade(k.s, .35), 50, 0, 40]])},${noise(.1, .7)},${k.b}`,
    soft: `background:${checker(fade(k.a, .12), 56)},${k.b}`,
    h: `letter-spacing:.08em;text-shadow:.02em .03em 0 ${fade(k.s, .8)}`,
    mark: `width:150px;height:12px;background:${svg(30, 12, `<path d="M0 6q7.500-8 15 0t15 0" fill="none" stroke="${k.a}" stroke-width="2"/>`)}`,
    b: 'border-radius:99px;outline:1.500px solid currentColor;outline-offset:-6px;padding:16px 40px',
    c: `padding:32px;border:2px solid ${k.a}!important;border-radius:18px;background-color:#fdf5e4;box-shadow:inset 0 0 0 5px #fdf5e4,inset 0 0 0 6px ${k.a}`,
    p: `border-radius:120px 120px 12px 12px;border:4px solid ${k.a}`, img: 'sepia(.4) saturate(1.100)',
  }), { t: [['drop', 's', .025, .035], ['fill', 'self']], b: [['fill', 'self'], ['inline', 'w', .02]], paper: [['noise', { o: .1 }], ['blobs', { cs: ['s'], o: .35 }]], deco: [['retroframe', { c: 'a' }]], over: .08, img: 'sepia' });

  const JP = '和・レトロ';
  add(JP, 'wa', '和モダン', '青海波の文様と、朱の差し色', ['#b7282e', '#1f3a5f', '#faf7ef', '#22201c'], { font: 'shippori', head: 'shippori', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    soft: `background:${seigaiha(fade(k.s, .22), 70)},${k.b}`,
    h: 'font-weight:700;letter-spacing:.18em',
    mark: `width:12px;height:12px;border-radius:50%;background:${k.a};margin-top:20px`,
    b: 'letter-spacing:.2em;padding:16px 42px',
    c: `padding:34px 28px;border:0!important;border-top:3px solid ${k.a}!important;border-radius:0;background-color:#fff;box-shadow:0 2px 14px rgb(0 0 0/.08)`,
    p: 'border-radius:0', img: 'saturate(.85)',
    x: `& .tone-accent{background-image:${asanoha('rgb(255 255 255/.14)', 46)}}& .tone-sub{background-image:${seigaiha('rgb(255 255 255/.14)', 64)}}`,
  }), { track: 8, b: [['fill', 'self']], shape: 'square', paper: [['seigaiha', { c: 's', o: .2 }]], deco: [['wacorner', { cs: ['a', 's'] }]], img: 'calm' });

  add(JP, 'sumi', '墨と筆', '筆のかすれと、和紙', ['#1c1a19', '#b8292b', '#f6f2e7', '#1c1a19'], { font: 'shippori', head: 'boku', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${noise(.14, .25)},${noise(.1, .9)},${k.b}`,
    h: 'font-size:1.4em;letter-spacing:.06em',
    mark: `width:240px;height:26px;background:${svg(240, 26, '<path d="M4 15C40 6 150 5 236 9c-30 3-60 3-90 5 30 0 40 1 60 3-60 2-150 5-202-2z" fill="#1c1a19"/>')};filter:url(#tz-stamp)`,
    b: `border-radius:${HAND};filter:url(#tz-rough);padding:15px 40px`,
    c: 'padding:30px;border:0!important;border-left:3px solid currentColor!important;border-radius:0;background-color:rgb(255 255 255/.45)',
    p: 'border-radius:0;box-shadow:0 0 0 1px rgb(0 0 0/.3)', img: 'grayscale(1) contrast(1.150)', veil: `background:${noise(.3, .5, '.96 .94 .88')}`,
    x: '& h2{font-size:40px}& h1{font-size:58px}@container (max-width:640px){& h2{font-size:31px}& h1{font-size:38px}}', filters: ['stamp', 'rough'],
  }), { t: [['tex', 'self', 'brush']], b: [['tex', 'self', 'brush']], shape: 'brush', paper: [['fiber', { soft: 1 }]], deco: [['ink', { c: 'k', c2: 's' }]], over: .1, img: 'mono' });

  add(JP, 'showa', '昭和レトロ', '放射線と、だいだい色の看板', ['#d8401f', '#e9a820', '#f7ebd0', '#2c1d14'], { font: 'zenkaku', head: 'dela', radius: '8', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${noise(.14, .6)},${k.b}`,
    soft: `background:${noise(.12, .6)},${rays(fade(k.s, .5), 16)},${k.b}`,
    h: `color:${k.a};text-shadow:.03em .03em 0 ${k.b},.06em .06em 0 ${k.f}`,
    b: `border:3px solid ${k.f};box-shadow:0 5px 0 ${k.f}`,
    c: `padding:30px;border:4px double ${k.a}!important;border-radius:14px;background-color:#fff8e4`,
    p: `border:6px solid ${k.s};border-radius:14px;box-shadow:0 0 0 3px ${k.f}`, img: 'sepia(.45) saturate(1.300) contrast(1.050)', veil: `background:${noise(.25, .8)}`,
  }), { t: [['ext', 'k', .06, .06], ['out', 'b', .035], ['fill', 'pop']], b: [['ext', 'k', 0, .08], ['fill', 'self'], ['line', 'k', .025]], paper: [['rays', { c: 's', o: .55 }]], deco: [['retroframe', { c: 'a' }]], over: .16, img: 'sepia' });

  add(JP, 'taisho', '大正ロマン', '矢絣と、アンティークな飾り枠', ['#7a2e4d', '#3f6b5c', '#f5ebdc', '#33222b'], { font: 'shippori', head: 'antique', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    soft: `background:${svg(48, 80, `<path d="M0 0l12 14v40L0 40zM24 0L12 14v40l12-14z" fill="${k.a}" opacity=".18"/><path d="M24 40l12 14v40L24 80zM48 40L36 54v40l12-14zM24-40l12 14V14L24 0zM48-40L36-26V14L48 0z" fill="${k.s}" opacity=".18"/>`)},${k.b}`,
    h: 'letter-spacing:.12em',
    mark: `width:170px;height:22px;background:${svg(170, 22, `<path d="M2 11h50c8 0 8-8 16-8s6 10 17 10 9-10 17-10 8 8 16 8h50" fill="none" stroke="${k.a}" stroke-width="1.500"/><circle cx="85" cy="17" r="3" fill="${k.a}"/>`)}`,
    b: 'border-radius:4px;outline:1px solid currentColor;outline-offset:-5px;padding:16px 38px;letter-spacing:.1em',
    c: `padding:36px 30px;border:1px solid ${k.a}!important;border-radius:22px;background-color:rgb(255 255 255/.55);outline:3px double ${fade(k.a, .5)};outline-offset:-9px`,
    p: `border-radius:50%/12%;border:4px double ${k.a}`, img: 'sepia(.35)',
  }), { track: 6, b: [['fill', 'self'], ['inline', 'w', .02]], paper: [['yagasuri', { cs: ['a', 's'] }]], deco: [['retroframe', { c: 'a', fancy: 1 }]], over: .08, img: 'sepia' });

  add(JP, 'y2k', '平成Y2K', '銀のつやと、水色のハート', ['#ff57b2', '#5bb8ff', '#eef4ff', '#2b2a55'], { font: 'zenmaru', head: 'rock', radius: '32', motion: 'zoom', hover: 'shine' }, (k) => ({
    bg: `background:${scatter(['heart', 'spark', 'ring', 'star'], [k.a, k.s, '#b7a6ff'], 24, .55)},linear-gradient(#dcecff,#fbe6ff)`,
    h: `color:${k.a};paint-order:stroke fill;-webkit-text-stroke:.14em #fff;filter:drop-shadow(0 0 .02em ${k.f}) drop-shadow(0 .05em 0 ${fade(k.s, .8)})`,
    b: 'border-radius:99px;border:2px solid #fff;background-image:linear-gradient(rgb(255 255 255/.8),rgb(255 255 255/.1) 48%,transparent 52%,rgb(255 255 255/.35));box-shadow:0 0 0 2px #a9b4d6,0 6px 12px rgb(60 60 140/.25)',
    c: 'padding:30px;border:3px solid #fff!important;border-radius:26px;background-color:#fff;background-image:linear-gradient(#f3f6ff,#dfe6fb 50%,#f8f4ff);box-shadow:0 0 0 2px #a9b4d6,0 8px 18px rgb(60 60 140/.18)',
    p: 'border-radius:26px;border:6px solid #fff;box-shadow:0 0 0 2px #a9b4d6,0 0 0 6px #ffc4e6', img: 'saturate(1.200) brightness(1.060) contrast(.95)',
    fx: '& .s-head h2{animation:tz-wob 2.400s ease-in-out infinite}',
  }), { t: [['drop', 's', 0, .07, .1], ['out', 'k2', .13], ['out', 'w', .1], ['gloss', 'pop']], b: [['line', '#a9b4d6', .1], ['line', 'w', .06], ['gloss', 'self']], paper: [['blobs', { cs: ['s', 'a', '#b7a6ff'], o: .45 }]], deco: [['scatter', { s: ['heart', 'spark', 'star', 'ring'], cs: ['a', 's', '#b7a6ff', 'w'], n: 15 }]], img: 'dream' });

  add(JP, 'deco', 'アール・デコ', '1920年代の幾何学模様と、金', ['#c8a04d', '#1f6f78', '#0f1f2b', '#f3e9d2'], { font: 'zenkaku', head: 'train', radius: '0', motion: 'fade', hover: 'shine' }, (k) => ({
    bg: `background:${svg(80, 80, `<g fill="none" stroke="${k.a}" stroke-opacity=".160">${[38, 28, 18, 8].map((r) => `<path d="M${40 - r} 80a${r} ${r} 0 0 1 ${r * 2} 0M${-r} 40a${r} ${r} 0 0 1 ${r * 2} 0M${80 - r} 40a${r} ${r} 0 0 1 ${r * 2} 0"/>`).join('')}</g>`)},${k.b}`,
    h: `color:${k.a};letter-spacing:.12em`,
    mark: `width:180px;height:20px;background:${svg(180, 20, `<path d="M0 10h62M118 10h62M70 2l20 16L110 2M78 2l12 9 12-9" fill="none" stroke="${k.a}" stroke-width="2"/>`)}`,
    b: 'clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%);padding:15px 48px;letter-spacing:.14em',
    c: `padding:36px 30px;border:2px solid ${k.a}!important;border-radius:0;outline:1px solid ${k.a};outline-offset:-9px`,
    p: `border:2px solid ${k.a};border-radius:0;clip-path:polygon(24px 0,calc(100% - 24px) 0,100% 24px,100% calc(100% - 24px),calc(100% - 24px) 100%,24px 100%,0 calc(100% - 24px),0 24px)`, img: 'sepia(.3) contrast(1.100)',
  }), { t: [['metal', 'a']], b: [['metal', 'a']], boxText: 'k', shape: 'hex', paper: [['fans', { c: 'a', o: .22 }]], deco: [['decoframe', { c: 'a' }]], img: 'calm' });

  add(JP, 'film', 'フィルム写真', '色あせと光もれ、粒子のざらつき', ['#c96f3b', '#4d7a78', '#f3ede2', '#38302a'], { font: 'zenkaku', head: 'kurenai', radius: '0', motion: 'blur', hover: 'none' }, (k) => ({
    bg: `background:${noise(.14, .9)},${glow([['rgb(255 140 60/.18)', 100, 0, 34]])},${k.b}`,
    h: 'letter-spacing:.1em', b: '',
    c: 'padding:28px;border:0!important;border-radius:2px;background-color:#fffdf8;box-shadow:0 3px 14px rgb(0 0 0/.12)',
    p: 'border:12px solid #fffdf8;border-bottom-width:42px;border-radius:2px;box-shadow:0 4px 16px rgb(0 0 0/.22)',
    img: 'sepia(.22) saturate(.85) contrast(.9) brightness(1.080)', veil: `background:${noise(.35, .9)},linear-gradient(110deg,rgb(255 120 40/.4),transparent 32%,transparent 75%,rgb(255 200 80/.25))`,
  }), { s: [['fill', 'self']], deco: [['leak', {}]], paper: [['noise', { o: .1 }]], over: .2, img: 'film' });

  const BOLD = 'はっきり・力強い';
  add(BOLD, 'brutal', 'ネオブルータリズム', '黒い太線と、ずらした影', ['#ff5c39', '#ffe14d', '#fdf8ec', '#111111'], { font: 'zenkaku', head: 'zenkaku', radius: '0', motion: 'none', hover: 'none' }, (k) => ({
    soft: `background:${k.s};color:#111`,
    h: 'font-weight:900;letter-spacing:-.02em',
    b: 'border:3px solid #111;box-shadow:6px 6px 0 #111',
    c: 'padding:28px;border:3px solid #111!important;border-radius:0;box-shadow:8px 8px 0 #111',
    p: 'border:3px solid #111;border-radius:0;box-shadow:8px 8px 0 #111',
    x: '& .btn:hover{opacity:1;transform:translate(6px,6px);box-shadow:0 0 0 #111}& .site-top{border-bottom:3px solid #111}& .grid>:nth-child(3n+2):is(figure,div){background-color:#b8f1d0;color:#111}& .grid>:nth-child(3n):is(figure,div){background-color:#cfd6ff;color:#111}',
  }), { black: 1, b: [['drop', 'k', .09, .09], ['fill', 'self'], ['line', 'k', .035]], shape: 'square', deco: [['edges', { c: 'k' }]], img: 'hard' });

  add(BOLD, 'swiss', 'スイス・グリッド', '赤と大きな文字。整った格子', ['#e30613', '#111111', '#ffffff', '#111111'], { font: 'zenkaku', head: 'zenkaku', radius: '0', motion: 'left', hover: 'none' }, (k) => ({
    h: 'font-weight:900;letter-spacing:-.03em;line-height:1.2',
    b: '', c: `padding:20px 0;border:0!important;border-top:5px solid ${k.f}!important;border-radius:0;background:none`,
    p: 'border-radius:0', img: 'grayscale(1) contrast(1.200)',
    x: `& h2{font-size:46px}& h1{font-size:66px}& .s-head{text-align:left}& .s-head h2::before{content:"";display:block;width:56px;height:56px;border-radius:50%;background:${k.a};margin-bottom:20px}@container (max-width:640px){& h2{font-size:32px}& h1{font-size:38px}}`,
  }), { black: 1, track: -3, b: [['fill', 'self']], shape: 'square', deco: [['swiss', { c: 'a' }]], img: 'mono' });

  add(BOLD, 'sport', 'スポーツ・スピード', 'ななめの線と、前へ進む勢い', ['#ff3b1d', '#1a1f2e', '#f4f6f8', '#141823'], { font: 'zenkaku', head: 'reggae', radius: '0', motion: 'left', hover: 'shine' }, (k) => ({
    bg: `background:linear-gradient(115deg,transparent 60%,${fade(k.a, .06)} 60% 74%,transparent 74% 77%,${fade(k.a, .06)} 77% 82%,transparent 82%) 0 0/100% 900px,${k.b}`,
    soft: `background:${stripe(fade(k.f, .05), 10, 115)},${mix(k.f, k.b, .06)}`,
    h: `transform:skewX(-8deg);text-shadow:.05em .04em 0 ${fade(k.a, .5)}`,
    mark: `width:170px;height:9px;background:repeating-linear-gradient(115deg,${k.a} 0 18px,transparent 18px 25px)`,
    b: 'transform:skewX(-12deg);padding-inline:44px',
    c: `padding:28px;border:0!important;border-left:8px solid ${k.a}!important;border-radius:0;clip-path:polygon(0 0,100% 0,100% calc(100% - 26px),calc(100% - 26px) 100%,0 100%);background-color:#fff`,
    p: 'border-radius:0;clip-path:polygon(7% 0,100% 0,93% 100%,0 100%)', img: 'contrast(1.200) saturate(1.150)',
    x: '& .btn:hover{opacity:1;transform:skewX(-12deg) translateX(5px)}',
  }), { slant: 1, t: [['drop', 'a', .05, .04], ['out', 'ink', .04], ['fill', 'self']], b: [['fill', 'self']], shape: 'skew', paper: [['slash', { c: 'a' }]], deco: [['slash', { c: 'a', edge: 1 }]], img: 'hard' });

  add(BOLD, 'street', 'ストリート・スプレー', 'コンクリートの壁に、スプレーの落書き', ['#ff2d78', '#c6ff1a', '#2b2c30', '#f6f6f4'], { font: 'zenkaku', head: 'reggae', radius: '0', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${noise(.35, .5)},${glow([[fade(k.a, .28), 6, 10, 22], [fade(k.s, .16), 95, 42, 24], [fade('#29c7ff', .2), 10, 80, 24]])},${k.b}`,
    h: `color:${k.s};text-shadow:0 0 .12em ${fade(k.s, .6)},.05em .05em 0 ${k.a};transform:rotate(-2deg)`,
    mark: `width:200px;height:22px;background:${svg(200, 22, `<path d="M6 8c60-6 130 4 188-2" stroke="${k.a}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M60 10v9M120 10v7" stroke="${k.a}" stroke-width="3" stroke-linecap="round"/>`)};filter:drop-shadow(0 0 4px ${k.a})`,
    b: 'transform:rotate(-1.500deg);box-shadow:4px 4px 0 #000', c: 'padding:28px;border:3px solid #000!important;border-radius:0;background-color:#3a3b41;box-shadow:6px 6px 0 #000',
    p: 'border:8px solid #f6f6f4;border-radius:0;transform:rotate(-1deg)', img: 'contrast(1.350) grayscale(.4)', veil: `background:${noise(.3, .7)}`,
  }), { tilt: -3, t: [['glow', 'k', .1, 1], ['drop', 'a', .05, .05], ['spray', 'pop2']], b: [['spray', 'self']], shape: 'rough', paper: [['noise', { o: .3 }], ['spray', { cs: ['a', 's', '#29c7ff'] }]], deco: [['spray', { cs: ['a', 's', '#29c7ff'], edge: 1 }], ['drips', { cs: ['a', 's'] }]], over: .16, img: 'hard' });

  add(BOLD, 'site', '工事中・注意', '黄色と黒の、しましまテープ', ['#ffc400', '#1b1b1b', '#fafafa', '#1b1b1b'], { font: 'zenkaku', head: 'lub', radius: '0', motion: 'left', hover: 'none' }, (k) => ({
    h: 'letter-spacing:.04em',
    mark: `width:220px;height:14px;background:repeating-linear-gradient(-45deg,${k.f} 0 12px,${k.a} 12px 24px)`,
    b: `border:3px solid ${k.f}`,
    c: `padding:44px 26px 26px;border:3px solid ${k.f}!important;border-radius:0;background-image:repeating-linear-gradient(-45deg,${k.f} 0 12px,${k.a} 12px 24px);background-size:100% 16px;background-repeat:no-repeat`,
    p: `border:3px solid ${k.f};border-radius:0`, img: 'contrast(1.200)',
    x: `& .tone-soft::before{content:"";position:absolute;inset:0 0 auto;height:16px;background:repeating-linear-gradient(-45deg,${k.f} 0 14px,${k.a} 14px 28px)}`,
  }), { b: [['fill', 'self'], ['line', 'k', .03]], shape: 'square', deco: [['hazard', { c: 'a' }]], img: 'hard' });

  add(BOLD, 'business', '信頼のビジネス', '紺と白。きちんとした、読みやすさ', ['#12408c', '#1c9ad6', '#ffffff', '#1c2733'], { font: 'zenkaku', head: 'zenkaku', radius: '8', motion: 'up', hover: 'lift' }, (k) => ({
    soft: `background:linear-gradient(135deg,transparent 60%,${fade(k.s, .08)} 60% 80%,${fade(k.a, .08)} 80%),#f3f6fa`,
    h: 'font-weight:700', mark: `width:64px;height:4px;background:linear-gradient(90deg,${k.a} 60%,${k.s} 0)`,
    b: 'border-radius:4px', c: `padding:30px;border:1px solid #dbe3ec!important;border-top:4px solid ${k.a}!important;border-radius:6px;background-color:#fff;box-shadow:0 4px 16px rgb(20 50 100/.08)`,
    p: 'border-radius:6px',
  }), { b: [['fill', 'self']], shape: 'square', paper: [['facets', { cs: ['a', 's'] }]], deco: [['facets', { cs: ['a', 's'], edge: 1 }]] });

  add(BOLD, 'saas', 'ITサービス', '青紫のグラデーションと、軽い影', ['#5b5bf7', '#12b5a5', '#ffffff', '#171a2f'], { font: 'zenkaku', head: 'zenkaku', radius: '20', motion: 'up', hover: 'lift' }, (k) => ({
    bg: `background:${glow([[fade(k.a, .14), 50, 0, 30], [fade(k.s, .12), 0, 30, 24], [fade(k.a, .1), 100, 60, 28]])},${k.b}`,
    soft: `background:${dots(fade(k.f, .1), 22, 1)},#f7f8fe`,
    h: 'font-weight:900;letter-spacing:-.01em',
    b: 'border-radius:12px;background-image:linear-gradient(120deg,transparent,rgb(170 70 255/.55));box-shadow:0 6px 18px color-mix(in srgb,var(--accent) 35%,transparent),inset 0 1px 0 rgb(255 255 255/.35)',
    c: 'padding:30px;border:1px solid #e6e8f4!important;border-radius:18px;background-color:#fff;box-shadow:0 1px 2px rgb(20 20 60/.06),0 14px 34px rgb(20 20 60/.08)',
    p: 'border-radius:18px;border:1px solid #e6e8f4;box-shadow:0 18px 44px rgb(20 20 60/.14)',
  }), { b: [['soft', .18, .14, .05], ['grad', ['self', '#a046ff'], 1]], paper: [['blobs', { cs: ['a', 's', '#a046ff'], o: .22 }]], deco: [['facets', { cs: ['a', 's'], edge: 1, round: 1 }]] });

  add(BOLD, 'blueprint', '設計図', '青い紙に、白い線と寸法', ['#ffffff', '#ffd84d', '#1d4e9e', '#f2f7ff'], { font: 'klee', head: 'stick', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    bg: `background:${grid('rgb(255 255 255/.16)', 120)},${grid('rgb(255 255 255/.08)', 24)},${k.b}`,
    h: 'letter-spacing:.1em',
    mark: `width:240px;height:16px;background:${svg(240, 16, '<path d="M1 1v14M239 1v14M1 8h238M1 8l9-4M1 8l9 4M239 8l-9-4M239 8l-9 4" stroke="#fff" fill="none"/>')}`,
    b: 'outline:1px dashed currentColor;outline-offset:4px',
    c: 'padding:28px;border:1.500px solid #fff!important;border-radius:0;background-color:rgb(255 255 255/.05);outline:1px dashed rgb(255 255 255/.5);outline-offset:6px',
    p: 'border:1.500px solid #fff;border-radius:0', img: 'grayscale(1) contrast(1.200)', veil: `background:${k.b};mix-blend-mode:screen;opacity:.85`,
  }), { b: [['fill', 'self'], ['line2', 'self', .02]], shape: 'square', paper: [['grid', { c: 'w', o: .12, g: 24 }], ['grid', { c: 'w', o: .2, g: 6 }]], deco: [['measure', { c: 'w' }]], img: 'blue' });

  add(BOLD, 'duo', '2色刷り', '重ねた2色だけで見せる、ポスター', ['#ff4b3e', '#2447d8', '#fff6e9', '#16266e'], { font: 'zenkaku', head: 'dela', radius: '0', motion: 'up', hover: 'none' }, (k) => ({
    bg: `background:${noise(.16, .8)},${k.b}`,
    soft: `background:${noise(.16, .8)},radial-gradient(circle at 12% 30%,${fade(k.a, .35)} 0 140px,transparent 141px),radial-gradient(circle at 90% 80%,${fade(k.s, .25)} 0 200px,transparent 201px),${k.b}`,
    h: `color:${k.s};text-shadow:.045em .035em 0 ${fade(k.a, .75)}`,
    b: 'box-shadow:5px 5px 0 var(--sub)', c: `padding:30px;border:0!important;border-radius:0;background-color:${fade(k.a, .16)};box-shadow:8px 8px 0 ${fade(k.s, .85)}`,
    p: `border-radius:0;box-shadow:10px 10px 0 ${k.a}`, img: 'grayscale(1) contrast(1.300)', veil: `background:${k.s};mix-blend-mode:screen;box-shadow:inset 0 0 0 999px ${fade(k.a, .12)}`,
  }), { t: [['offset', 'a', .045, .035], ['fill', 'self']], b: [['offset', 's', .06, .06], ['fill', 'self']], paper: [['circles', { cs: ['a', 's'] }]], deco: [['circles', { cs: ['a', 's'], edge: 1 }]], over: .18, img: 'duo' });

  const SEASON = '季節・イベント';
  add(SEASON, 'spring', '春・さくら', '花びらと、うす紅の空', ['#d9658b', '#7fa66a', '#fff7f9', '#4a2f39'], { font: 'zenmaru', head: 'decol', radius: '20', motion: 'fade', hover: 'lift' }, (k) => ({
    bg: `background:${scatter(['sakura', 'petal'], [mix(k.a, '#ffffff', .5), mix(k.a, '#ffffff', .32)], 34, .7, 340)},linear-gradient(${mix(k.a, k.b, .14)},${k.b} 600px)`,
    h: 'letter-spacing:.06em', mark: `width:34px;height:34px;background:${svg(24, 24, glyph('sakura', k.a, 12, 13, 24))} center/contain`,
    b: 'border-radius:99px', c: `padding:30px;border:1px solid ${fade(k.a, .3)}!important;border-radius:26px;background-color:rgb(255 255 255/.85)`, p: 'border-radius:26px', img: 'brightness(1.060) saturate(.92)',
    fx: '&{animation:tz-fall 26s linear infinite}',
  }), { b: [['fill', 'self']], paper: [['blobs', { cs: ['a', 's'], o: .2 }]], deco: [['scatter', { s: ['sakura', 'petal', 'petal'], cs: ['#f4a9c0', '#f9ccd9', 'a'], n: 26, min: .03, max: .1 }]], img: 'dream' });

  add(SEASON, 'summer', '夏・海', '波と泡、ラムネの青', ['#0a8fcb', '#ff8a3c', '#effbff', '#0d3b52'], { font: 'zenmaru', head: 'rock', radius: '32', motion: 'up', hover: 'grow' }, (k) => ({
    bg: `background:${scatter(['ring', 'dot'], [k.a, mix(k.a, '#ffffff', .3)], 26, .3)},linear-gradient(${mix(k.a, '#ffffff', .22)},${k.b} 700px)`,
    soft: `background:${svg(120, 24, `<path d="M0 12q15-14 30 0t30 0 30 0 30 0v12H0z" fill="${k.a}" opacity=".18"/>`)} 0 100%/120px 24px repeat-x,${mix(k.a, k.b, .08)}`,
    h: `color:${k.a};text-shadow:.03em .04em 0 #fff,.05em .07em 0 ${fade(k.a, .3)}`,
    mark: `width:160px;height:12px;background:${svg(40, 12, `<path d="M0 6q10-9 20 0t20 0" fill="none" stroke="${k.s}" stroke-width="3"/>`)}`,
    b: 'border-radius:99px;background-image:linear-gradient(rgb(255 255 255/.35),transparent 55%)', c: `padding:30px;border:0!important;border-radius:28px;background-color:#fff;box-shadow:0 10px 26px ${fade(k.a, .18)}`, p: 'border-radius:28px;border:6px solid #fff', img: 'saturate(1.200) brightness(1.040)',
    fx: '& .tone-soft{animation:tz-tide 6s linear infinite}',
  }), { t: [['drop', 'ink', .03, .05], ['fill', 'self']], b: [['gloss', 'self']], paper: [['blobs', { cs: ['a', 'w'], o: .3 }]], deco: [['tide', { cs: ['a', 'w'] }], ['scatter', { s: ['ring', 'dot'], cs: ['w', '#a9e3f7'], n: 18, min: .02, max: .07 }]] });

  add(SEASON, 'autumn', '秋・もみじ', '落ち葉と、こっくりした赤茶', ['#b5481f', '#c99a2e', '#fbf3e4', '#3b2418'], { font: 'zenkaku', head: 'decol', radius: '8', motion: 'fade', hover: 'lift' }, (k) => ({
    bg: `background:${scatter(['maple', 'leaf'], [k.a, k.s, '#8a5a2b'], 38, .35, 360)},${k.b}`,
    h: 'letter-spacing:.05em', mark: `width:34px;height:34px;background:${svg(24, 24, glyph('maple', k.a, 12, 12, 23))} center/contain`,
    b: '', c: `padding:30px;border:1px solid ${fade(k.s, .6)}!important;border-radius:8px;background-color:#fffaf0`, p: `box-shadow:0 0 0 6px #fffaf0,0 0 0 7px ${k.s}`, img: 'sepia(.2) saturate(1.150)',
    fx: '&{animation:tz-fall 34s linear infinite}',
  }), { b: [['fill', 'self']], paper: [['blobs', { cs: ['s', 'a'], o: .22 }]], deco: [['scatter', { s: ['maple', 'leaf', 'maple'], cs: ['a', 's', '#8a5a2b', '#d9722b'], n: 20, min: .05, max: .14 }]], img: 'sepia' });

  add(SEASON, 'winter', '冬・雪', 'しずかに降る雪と、冷たい青', ['#2f6db5', '#8fb8d8', '#f3f8fd', '#1d3147'], { font: 'zenkaku', head: 'kurenai', radius: '20', motion: 'fade', hover: 'lift' }, (k) => ({
    bg: `background:${scatter(['flake', 'dot'], [mix(k.a, '#ffffff', .5), '#ffffff'], 30, .6, 320)},linear-gradient(${mix(k.a, k.b, .22)},${k.b} 800px)`,
    h: 'letter-spacing:.08em', mark: `width:30px;height:30px;background:${svg(24, 24, glyph('flake', k.a, 12, 12, 22))} center/contain`,
    b: 'border-radius:99px', c: 'padding:30px;border:1px solid #fff!important;border-radius:22px;background-color:rgb(255 255 255/.75);box-shadow:0 10px 26px rgb(47 109 181/.12)', p: 'border-radius:22px;border:5px solid #fff', img: 'saturate(.75) brightness(1.080) hue-rotate(6deg)',
    fx: '&{animation:tz-fall 22s linear infinite}',
  }), { t: [['glow', 'ink', .1, 1], ['fill', 'self']], b: [['fill', 'self']], paper: [['blobs', { cs: ['a', 'w'], o: .3 }]], deco: [['scatter', { s: ['flake', 'dot', 'dot'], cs: ['w', '#dcecf9', '#b9d5ec'], n: 40, min: .015, max: .1 }]], img: 'cool' });

  add(SEASON, 'xmas', 'クリスマス', '赤と緑、金の星とイルミネーション', ['#c62b32', '#d9ab45', '#0f3a2b', '#fbf5e6'], { font: 'zenmaru', head: 'decol', radius: '20', motion: 'fade', hover: 'shine' }, (k) => ({
    bg: `background:${scatter(['flake', 'star', 'dot'], ['#ffffff', k.s], 22, .35)},${glow([['rgb(255 220 140/.16)', 50, 0, 40]])},${k.b}`,
    h: `color:${mix(k.s, '#ffffff', .45)};text-shadow:0 0 .4em ${fade(k.s, .6)}`,
    mark: `width:200px;height:24px;background:${svg(100, 24, '<path d="M0 4q25 16 50 4t50-4" fill="none" stroke="#7fae8c" stroke-width="2"/><circle cx="14" cy="14" r="4.500" fill="#ff5a5f"/><circle cx="38" cy="15" r="4.500" fill="#ffd45c"/><circle cx="62" cy="11" r="4.500" fill="#5ac8fa"/><circle cx="86" cy="10" r="4.500" fill="#8be28b"/>')}`,
    b: `border-radius:99px;border:2px solid ${k.s};background-image:linear-gradient(rgb(255 255 255/.3),transparent 50%)`, c: `padding:32px;border:2px solid ${k.s}!important;border-radius:20px;background-color:rgb(255 255 255/.07)`, p: `border:5px solid ${k.s};border-radius:20px`, img: 'saturate(1.150) contrast(1.050)',
    fx: '& .s-head h2::after{animation:tz-lamp 1.600s steps(2) infinite}',
  }), { t: [['glow', 's', .25, 1], ['metal', 's']], b: [['fill', 'self'], ['line', 's', .035]], paper: [['blobs', { cs: ['s'], o: .3 }]], deco: [['lamps', { cs: ['#ff5a5f', '#ffd45c', '#5ac8fa', '#8be28b'] }], ['scatter', { s: ['flake', 'star', 'dot'], cs: ['w', 's'], n: 24, min: .015, max: .07 }]] });

  add(SEASON, 'halloween', 'ハロウィン', 'コウモリとおばけ、紫の夜', ['#ff8a1f', '#8c52ff', '#1a1026', '#fbeeff'], { font: 'zenmaru', head: 'potta', radius: '20', motion: 'zoom', hover: 'grow' }, (k) => ({
    bg: `background:${scatter(['bat', 'ghost', 'star', 'bat', 'moon'], [k.s, '#f4eaff', k.a], 32, .4, 340)},${glow([[fade(k.s, .35), 80, 6, 36], [fade(k.a, .18), 10, 60, 34]])},${k.b}`,
    h: `color:${k.a};text-shadow:0 .05em 0 ${k.ad},0 0 .5em ${fade(k.a, .5)};transform:rotate(-1.500deg)`,
    mark: `width:54px;height:30px;background:${svg(24, 18, glyph('bat', k.s, 12, 8, 24))} center/contain no-repeat`,
    b: `border-radius:14px 26px 12px 24px;box-shadow:0 5px 0 rgb(0 0 0/.45)`, c: `padding:30px;border:3px solid ${k.s}!important;border-radius:18px 30px 16px 28px;background-color:rgb(255 255 255/.06)`, p: `border:5px solid ${k.a};border-radius:18px 30px 16px 28px`, img: 'contrast(1.150) brightness(.9)', veil: `background:linear-gradient(${fade(k.s, .45)},${fade(k.a, .3)});mix-blend-mode:color`,
    fx: '& .s-head h2::after{animation:tz-float 2s ease-in-out infinite}',
  }), { tilt: -2, t: [['glow', 'a', .25, 1], ['ext', 'ad', 0, .06], ['fill', 'pop']], b: [['drop', 'k', 0, .1], ['fill', 'self']], shape: 'cut', paper: [['blobs', { cs: ['s', 'a'], o: .45 }]], deco: [['scatter', { s: ['bat', 'ghost', 'star', 'bat'], cs: ['s', '#f4eaff', 'a', 'k'], n: 15, min: .06, max: .15 }], ['web', { c: 'w' }]], img: 'night2' });

  add(SEASON, 'newyear', 'お正月', '紅白と金、めでたい文様', ['#c8102e', '#c9a24b', '#fffaf0', '#2a1a14'], { font: 'shippori', head: 'boku', radius: '0', motion: 'fade', hover: 'none' }, (k) => ({
    soft: `background:${asanoha(fade(k.s, .4), 54)},${k.b}`,
    bg: `background:radial-gradient(circle at 50% -140px,${fade(k.a, .12)} 0 420px,transparent 421px) no-repeat,${k.b}`,
    h: 'letter-spacing:.1em', mark: `width:180px;height:16px;background:linear-gradient(90deg,${k.a} 50%,#fff 0),${k.a};border:2px solid ${k.s};border-radius:99px`,
    b: `border:2px solid ${k.s};letter-spacing:.14em`, c: `padding:34px;border:1px solid ${k.s}!important;border-radius:0;background-color:#fff;box-shadow:0 0 0 5px #fff,0 0 0 6px ${k.a}`, p: `border-radius:0;border:4px solid ${k.s}`,
    x: `& .tone-accent{background-image:${seigaiha('rgb(255 255 255/.18)', 66)}}`,
  }), { b: [['fill', 'self'], ['line', 's', .03]], shape: 'square', paper: [['asanoha', { c: 's', o: .35 }]], deco: [['wacorner', { cs: ['a', 's'], sun: 1 }]] });

  /* ---------- サイト用の CSS に組み立てる ---------- */
  const CARD = ':is(.s-features>div,.s-voices figure,.s-price>div,.s-check,.ui-w.u-box:not(.ui-menu),.ui-buy)';
  const PHOTO = '.ph:not(.slide *,.s-hero *,.s-banner *,.s-compare *,.s-logos *,.s-voices *,.s-staff *,.pile *,.ui-faces *,.ui-chat *)';
  const OUTLINED = ['comic', 'sticker', 'y2k', 'neon']; // ふちどりや光があり、どこに置いても読めるもの
  const VIVID = [...OUTLINED, 'street', 'xmas', 'halloween', 'terminal'];
  const MOVES = `
@keyframes tz-flick{0%,18%,22%,62%,64%,100%{opacity:1}20%{opacity:.35}63%{opacity:.6}}
@keyframes tz-pulse{to{filter:brightness(1.350) saturate(1.200)}}
@keyframes tz-blink{50%{opacity:0}}
@keyframes tz-float{50%{translate:0 -8px}}
@keyframes tz-wob{25%{rotate:-1.500deg}75%{rotate:1.500deg}}
@keyframes tz-jelly{30%{scale:1.120 .9}60%{scale:.94 1.080}}
@keyframes tz-slide{to{background-position:100% 50%}}
@keyframes tz-scan{to{background-position:0 44px,0 44px,0 0,0 0}}
@keyframes tz-drift{to{background-position:300px 300px,0 0,0 0,0 0,0 0}}
@keyframes tz-fall{to{background-position:60px 1360px,0 0,0 0}}
@keyframes tz-tide{to{background-position:120px 100%,0 0}}
@keyframes tz-lamp{50%{filter:hue-rotate(160deg) brightness(1.300)}}
@keyframes tz-glitch{0%,86%,100%{transform:none}88%{transform:translate(-5px,2px) skewX(6deg)}91%{transform:translate(6px,-2px)}94%{transform:translate(-3px,0) skewX(-8deg)}}`;
  const NOFX = '@media (prefers-reduced-motion:reduce){.site,.site *,.site *::before,.site *::after{animation:none!important}}';
  // scope：この CSS を効かせる範囲。編集画面では見本を並べるため、テイストごとに分ける
  function tasteCss(id, colors, scope = '.site.taste', moves = true) {
    const t = TASTES.find((x) => x.id === id);
    if (!t) return '';
    const { accent: a, sub: s, bg: b, fg: f } = colors ?? t.colors;
    const k = { a, s, b, f, ad: mix(a, '#000000', .62), al: mix(a, '#ffffff', .7) };
    const c = t.site(k);
    const rule = (sel, css) => (css ? `${sel}{${css}}\n` : '');
    const raw = (css) => (css ? `${css.replace(/&(?!quot)/g, scope)}\n` : '');
    return [
      moves ? MOVES : '',
      rule(`${scope}.t-bg`, c.bg), rule(`${scope}.t-bg .tone-soft`, c.soft),
      rule(`${scope} :is(h1,h2)`, c.h),
      // 色つきの見出しは、写真や色のついた欄の上では白などに変えて読めるようにする
      /(^|;)color:/.test(c.h ?? '') && !VIVID.includes(id) ? rule(`${scope} :is(.over,.is-cover) h1`, `color:#fff;-webkit-text-stroke:0;text-shadow:0 .035em 0 ${k.ad},0 .07em 0 ${k.ad},0 .1em .3em rgb(0 0 0/.55)`) : '',
      /(^|;)color:/.test(c.h ?? '') && !OUTLINED.includes(id) ? rule(`${scope} :is(.tone-accent,.tone-sub) :is(h1,h2)`, 'color:inherit;-webkit-text-stroke:0;text-shadow:none') : '', rule(`${scope} .s-head h2::after`, c.mark && `content:"";display:block;max-width:100%;margin:16px auto 0;text-shadow:none;${c.mark}`),
      rule(`${scope} :is(.btn,.u-b,.s-icons .ico)`, c.b), rule(`${scope} ${CARD}`, c.c), rule(`${scope} ${PHOTO}`, c.p),
      rule(`${scope}.t-photo .ph>img`, c.img && `filter:${c.img}`), rule(`${scope}.t-photo .ph.has:not(.is-over)::after`, c.veil && `content:"";position:absolute;inset:0;z-index:1;pointer-events:none;${c.veil}`),
      raw(c.x), c.fx ? raw(c.fx.replace(/&/g, '&.t-move')) : '', moves ? NOFX : '',
    ].join('');
  }
  const siteFilters = (id) => { const t = TASTES.find((x) => x.id === id); return t ? t.site({ a: '#000000', s: '#000000', b: '#000000', f: '#000000', ad: '#000000', al: '#000000' }).filters ?? [] : []; };
  // 書体のクラス。見出しだけ別の書体にできる
  const BASE = { gothic: ['ゴシック', '"Hiragino Sans","Noto Sans JP","Yu Gothic",system-ui,sans-serif'], mincho: ['明朝', '"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif'], round: ['丸ゴシック', '"Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Hiragino Sans",sans-serif'] };
  const fontCss = (keys) => [...new Set(keys)].map((k) => [k, FONTS[k] ?? BASE[k]]).filter(([, f]) => f).map(([k, f]) => `.site.font-${k}{font-family:${f[1]}}.site.head-${k} :is(h1,h2,h3,.logo){font-family:${f[1]}${f[3] ? ';font-weight:400' : ''}}.site .pf-${k}.pf-${k}{font-family:${f[1]}}.site .hf-${k}.hf-${k}.hf-${k} :is(h1,h2,h3,.logo){font-family:${f[1]}${f[3] ? ';font-weight:400' : ''}}`).join('\n');

  window.__TASTE__ = { BASE, TASTES, GROUPS: [...new Set(TASTES.map((t) => t.group))], FONTS, FONT_GROUPS, SHAPES, fontHref, useFonts, fontCss, tasteCss, siteFilters, filterSvg, mix, rgb, fade, bright, find: (id) => TASTES.find((t) => t.id === id) };
})();
