// バナー制作のデータ：メディアごとのサイズ、ひな形、パーツ
(() => {
  // view＝スマホなどで実際に見える幅の目安（px）。小さすぎる文字を見つけるために使う
  // safe＝文字を置いてよい範囲（上・右・下・左の、空けておく割合）。limit＝容量の上限（KB）
  const s = (id, name, w, h, o = {}) => ({ id, name, w, h, view: 390, ...o });
  const REEL = [0.14, 0.06, 0.35, 0.06];
  const MEDIA = [
    { name: 'Instagram', sizes: [s('ig-45', '投稿（縦長）', 1080, 1350), s('ig-34', '投稿（3:4）', 1080, 1440), s('ig-11', '投稿（正方形）', 1080, 1080), s('ig-story', 'ストーリーズ・リール', 1080, 1920, { safe: REEL })] },
    { name: 'X', sizes: [s('x-169', '投稿（横長）', 1600, 900), s('x-11', '投稿（正方形）', 1080, 1080), s('x-head', 'ヘッダー', 1500, 500, { view: 600 })] },
    { name: 'LINE', sizes: [s('line-rich', 'リッチメッセージ', 1040, 1040), s('line-menu-l', 'リッチメニュー（大）', 2500, 1686, { limit: 1000 }), s('line-menu-s', 'リッチメニュー（小）', 2500, 843, { limit: 1000 })] },
    { name: 'YouTube・TikTok', sizes: [s('yt-thumb', 'YouTube サムネイル', 1280, 720, { limit: 2000 }), s('yt-head', 'YouTube チャンネルのバナー', 2560, 1440, { view: 1280, safe: [0.353, 0.198, 0.353, 0.198] }), s('tiktok', 'TikTok 縦型', 1080, 1920, { safe: REEL })] },
    { name: 'Facebook', sizes: [s('fb-11', '投稿・広告（正方形）', 1080, 1080), s('fb-45', '投稿・広告（縦長）', 1080, 1350), s('fb-link', 'リンクの画像', 1200, 630)] },
    { name: 'サイトに出すディスプレイ広告', sizes: [s('ad-300', 'レクタングル', 300, 250, { view: 300, limit: 150 }), s('ad-336', 'レクタングル（大）', 336, 280, { view: 336, limit: 150 }), s('ad-728', 'ビッグバナー', 728, 90, { view: 728, limit: 150 }), s('ad-160', 'スカイスクレイパー', 160, 600, { view: 160, limit: 150 }), s('ad-300600', 'ハーフページ', 300, 600, { view: 300, limit: 150 }), s('ad-320', 'スマホ用', 320, 50, { view: 320, limit: 150 }), s('ad-320100', 'スマホ用（大）', 320, 100, { view: 320, limit: 150 }), s('ad-res', 'レスポンシブ（横長）', 1200, 628), s('ad-res11', 'レスポンシブ（正方形）', 1200, 1200)] },
    { name: 'サイト・ブログ', sizes: [s('web-ogp', 'シェア画像（OGP）', 1200, 630), s('web-hero', 'サイトのメイン画像', 1920, 800, { view: 1280 }), s('web-note', 'note の見出し画像', 1280, 670), s('web-side', 'サイト内のバナー', 600, 200, { view: 340 })] },
    { name: 'その他', sizes: [s('pin', 'Pinterest', 1000, 1500), s('sign-w', '店頭モニター（横）', 1920, 1080, { view: 960 }), s('sign-h', '店頭モニター（縦）', 1080, 1920, { view: 540 })] },
  ];

  const FONTS = {
    gothic: ['ゴシック', '"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'],
    mincho: ['明朝', '"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif'],
    round: ['丸ゴシック', '"Hiragino Maru Gothic ProN","Zen Maru Gothic","Kosugi Maru",sans-serif'],
    impact: ['英字・太い', 'Impact,"Arial Black","Hiragino Sans",sans-serif'],
    slim: ['英字・細い', '"Avenir Next","Helvetica Neue","Hiragino Sans",sans-serif'],
  };
  const BOXES = [['none', 'なし'], ['rect', '四角'], ['round', '角丸'], ['pill', '丸い帯'], ['circle', '円'], ['burst', 'ギザギザ'], ['bubble', '吹き出し'], ['ribbon', 'リボン']];

  const WORDS = { label: '期間限定', title: 'ここに見出しを\n入れます', sub: 'いつ・何がお得かを短く書きます', cta: 'くわしく見る', badge: '00%\nOFF', p1: '1つ目のポイント', p2: '2つ目のポイント', p3: '3つ目のポイント' };

  /* ---------- ひな形 ----------
     位置は、幅と高さに対する割合 [x, y, 幅, 高さ]。形ごとに置き場所を変える
     strip＝細長い帯 / land＝横長 / sq＝正方形に近い / tall＝縦長 / story＝上下が隠れる縦長 */
  const T = (role, rect, o = {}) => ({ type: 'text', role, rect, ...o });
  const label = (rect, o) => T('label', rect, { box: 'pill', boxFill: 'sub', color: 'onsub', align: 'center', bold: true, ...o });
  const cta = (rect, o) => T('cta', rect, { box: 'pill', boxFill: 'accent', color: 'on', align: 'center', bold: true, ...o });
  const title = (rect, o) => T('title', rect, { color: 'fg', bold: true, lh: 1.25, va: 'm', ...o });
  const sub = (rect, o) => T('sub', rect, { color: 'fg', va: 'm', ...o });
  const photo = (rect, o) => ({ type: 'image', role: 'photo', rect, ...o });
  const box = (rect, o) => ({ type: 'shape', shape: 'rect', rect, ...o });
  const FULL = [0, 0, 1, 1];

  const TEMPLATES = [
    { id: 'full', name: '写真いっぱい', make: (k) => {
      const w = { color: 'white' };
      return { bg: 'fg', items: [photo(FULL), box(FULL, { fill: 'black', op: k === 'story' ? 45 : 78, fade: { strip: 'left', story: '' }[k] ?? 'down' }), ...({
        strip: [title([.03, .1, .66, .5], w), sub([.03, .6, .66, .3], w), cta([.76, .24, .21, .52])],
        land: [label([.06, .09, .2, .1]), title([.06, .38, .84, .34], { ...w, va: 'b' }), sub([.06, .76, .58, .13], w), cta([.68, .765, .26, .125])],
        sq: [label([.07, .07, .3, .075]), title([.07, .47, .86, .26], { ...w, va: 'b' }), sub([.07, .745, .86, .07], w), cta([.07, .84, .44, .085])],
        tall: [label([.08, .06, .45, .05]), title([.08, .5, .84, .24], { ...w, va: 'b' }), sub([.08, .755, .84, .07], w), cta([.08, .855, .62, .07])],
        story: [label([.08, .16, .36, .04]), title([.08, .22, .84, .22], w), sub([.08, .45, .84, .06], w), cta([.08, .54, .52, .055])],
      })[k]] };
    } },
    { id: 'split', name: '写真と文字', make: (k) => ({ bg: 'bg', items: {
      strip: [photo([0, 0, .28, 1]), title([.31, .1, .44, .5]), sub([.31, .6, .44, .3]), cta([.78, .24, .19, .52])],
      land: [photo([.5, 0, .5, 1]), label([.06, .11, .19, .09]), title([.06, .24, .4, .36]), sub([.06, .62, .4, .12]), cta([.06, .78, .27, .12])],
      sq: [photo([0, 0, 1, .52]), label([.07, .48, .3, .075]), title([.07, .575, .86, .2]), sub([.07, .785, .86, .065]), cta([.07, .865, .44, .085])],
      tall: [photo([0, 0, 1, .5]), label([.08, .475, .45, .05]), title([.08, .54, .84, .21]), sub([.08, .755, .84, .08]), cta([.08, .86, .62, .07])],
      story: [photo([0, .52, 1, .48]), label([.08, .16, .36, .04]), title([.08, .21, .84, .16]), sub([.08, .38, .84, .05]), cta([.08, .445, .52, .05])],
    }[k] }) },
    { id: 'band', name: '色の帯', make: (k) => {
      const o = { color: 'on' };
      const b = { boxFill: 'on', color: 'accent' };
      const r = { strip: [.3, 0, .7, 1], land: [0, .54, 1, .34], sq: [0, .55, 1, .33], tall: [0, .54, 1, .36], story: [0, .35, 1, .29] }[k];
      return { bg: 'soft', items: [photo(FULL), box(r, { fill: 'accent' }), ...({
        strip: [title([.33, .1, .43, .5], o), sub([.33, .6, .43, .3], o), cta([.79, .24, .18, .52], b)],
        land: [title([.05, .565, .62, .18], o), sub([.05, .75, .62, .1], o), cta([.71, .635, .25, .15], b)],
        sq: [title([.06, .565, .88, .18], o), sub([.06, .765, .5, .09], o), cta([.6, .77, .34, .08], b)],
        tall: [title([.08, .555, .84, .17], o), sub([.08, .73, .84, .06], o), cta([.08, .805, .62, .065], b)],
        story: [title([.08, .36, .84, .14], o), sub([.08, .505, .84, .045], o), cta([.08, .565, .52, .055], b)],
      })[k]] };
    } },
    { id: 'sale', name: 'セール', make: (k) => {
      const o = { color: 'on', black: true };
      const b = { boxFill: 'on', color: 'accent' };
      const badge = (rect) => T('badge', rect, { box: 'burst', boxFill: 'sub', color: 'onsub', align: 'center', bold: true, square: true, lh: 1.05, rot: k === 'strip' ? 0 : -8 });
      return { bg: 'accent', pat: 'rays', items: {
        strip: [badge([.01, .03, .15, .94]), title([.18, .08, .56, .52], o), sub([.18, .6, .56, .3], { color: 'on' }), cta([.77, .24, .2, .52], b)],
        land: [title([.05, .14, .6, .46], o), sub([.05, .62, .58, .11], { color: 'on' }), cta([.05, .77, .3, .13], b), badge([.66, .1, .31, .76])],
        sq: [label([.07, .12, .42, .08]), badge([.58, .04, .38, .36]), title([.06, .37, .88, .33], { ...o, align: 'center' }), sub([.07, .71, .86, .07], { color: 'on', align: 'center' }), cta([.2, .815, .6, .1], b)],
        tall: [badge([.17, .05, .66, .3]), title([.07, .37, .86, .28], { ...o, align: 'center' }), sub([.08, .66, .84, .09], { color: 'on', align: 'center' }), cta([.12, .8, .76, .08], b)],
        story: [badge([.28, .145, .44, .19]), title([.07, .345, .86, .17], { ...o, align: 'center' }), sub([.08, .52, .84, .045], { color: 'on', align: 'center' }), cta([.2, .58, .6, .055], b)],
      }[k] };
    } },
    { id: 'frame', name: '上品な枠', make: (k, W, H) => {
      const m = Math.min(W, H) * (k === 'strip' ? .08 : .045);
      const o = { font: 'mincho', align: 'center', bold: false };
      const line = { ...o, box: 'rect', boxFill: 'none', boxLine: 'fg', color: 'fg' };
      const tag = { ...o, box: 'none', color: 'accent', ls: 15, va: 'm' };
      return { bg: 'bg', items: [box([m / W, m / H, 1 - 2 * m / W, 1 - 2 * m / H], { fill: 'none', line: 'accent', lw: Math.max(1, Math.min(W, H) * .003) }), ...({
        strip: [title([.05, .14, .6, .46], o), sub([.05, .58, .6, .28], o), cta([.7, .28, .24, .44], line)],
        land: [label([.25, .15, .5, .07], tag), title([.1, .25, .8, .34], o), sub([.12, .61, .76, .1], o), cta([.35, .76, .3, .11], line)],
        sq: [label([.2, .19, .6, .05], tag), title([.1, .27, .8, .3], o), sub([.12, .6, .76, .08], o), cta([.28, .74, .44, .085], line)],
        tall: [label([.15, .2, .7, .04], tag), title([.12, .27, .76, .26], o), sub([.13, .56, .74, .09], o), cta([.2, .71, .6, .065], line)],
        story: [label([.2, .19, .6, .03], tag), title([.12, .235, .76, .19], o), sub([.13, .44, .74, .06], o), cta([.24, .54, .52, .055], line)],
      })[k]] };
    } },
    { id: 'card', name: '白いカード', make: (k) => {
      const c = { align: 'center' };
      const r = { strip: [.18, .08, .64, .84], land: [.2, .13, .6, .74], sq: [.1, .22, .8, .56], tall: [.09, .27, .82, .46], story: [.09, .19, .82, .42] }[k];
      return { bg: 'soft', items: [photo(FULL), box(r, { fill: 'bg', shadow: true, r: 3 }), ...({
        strip: [title([.21, .14, .4, .44], c), sub([.21, .57, .4, .27], c), cta([.635, .28, .16, .44])],
        land: [label([.38, .19, .24, .09]), title([.24, .3, .52, .26], c), sub([.25, .575, .5, .09], c), cta([.35, .7, .3, .11])],
        sq: [label([.33, .27, .34, .065]), title([.15, .35, .7, .21], c), sub([.16, .57, .68, .06], c), cta([.28, .655, .44, .08])],
        tall: [label([.3, .3, .4, .045]), title([.14, .355, .72, .18], c), sub([.15, .54, .7, .07], c), cta([.22, .63, .56, .06])],
        story: [label([.3, .215, .4, .035]), title([.14, .26, .72, .18], c), sub([.15, .445, .7, .055], c), cta([.24, .52, .52, .055])],
      })[k]] };
    } },
    { id: 'bold', name: '大きな文字', make: (k) => {
      const t = { color: 'white', line: 'black', lw: 14, black: true, lh: 1.15 };
      const l = { box: 'rect' };
      const b = { box: 'rect', boxFill: 'accent', color: 'on', bold: true, align: 'center' };
      return { bg: 'fg', items: [photo(FULL), box(FULL, { fill: 'black', op: 30 }), ...({
        strip: [title([.02, .06, .7, .56], t), sub([.02, .64, .7, .3], b), cta([.75, .22, .23, .56], { boxFill: 'sub', color: 'onsub' })],
        land: [label([.04, .06, .3, .13], l), title([.04, .21, .92, .55], t), sub([.04, .8, .92, .14], b)],
        sq: [label([.05, .06, .5, .09], l), title([.05, .38, .9, .42], t), sub([.05, .83, .9, .1], b)],
        tall: [label([.06, .06, .6, .06], l), title([.06, .4, .88, .34], t), sub([.06, .77, .88, .08], b)],
        story: [label([.07, .16, .5, .045], l), title([.07, .22, .86, .29], t), sub([.07, .54, .86, .065], b)],
      })[k]] };
    } },
    { id: 'round', name: '丸い写真', make: (k) => {
      const c = (rect) => ({ type: 'shape', shape: 'circle', rect, square: true, fill: 'accent' });
      const p = (rect) => photo(rect, { mask: 'circle', square: true });
      return { bg: 'soft', items: {
        strip: [c([-.05, -.6, .24, 2.2]), p([.01, .06, .15, .88]), title([.21, .1, .53, .5]), sub([.21, .6, .53, .3]), cta([.77, .24, .2, .52])],
        land: [c([.5, -.3, .75, 1.6]), p([.55, .1, .42, .8]), label([.06, .12, .2, .09]), title([.06, .25, .44, .36]), sub([.06, .62, .42, .12]), cta([.06, .78, .28, .12])],
        sq: [c([.25, -.42, 1, 1]), p([.41, .04, .55, .48]), label([.07, .1, .28, .07]), title([.07, .53, .86, .2]), sub([.07, .74, .86, .07]), cta([.07, .84, .46, .09])],
        tall: [c([-.15, -.22, 1.3, .7]), p([.13, .07, .74, .38]), title([.08, .5, .84, .2]), sub([.08, .71, .84, .09]), cta([.12, .84, .76, .075])],
        story: [c([-.15, .58, 1.3, .62]), p([.2, .62, .6, .34]), label([.08, .16, .36, .04]), title([.08, .21, .84, .17]), sub([.08, .39, .84, .05]), cta([.08, .46, .52, .055])],
      }[k] };
    } },
    { id: 'points', name: '3つのポイント', make: (k) => {
      const o = { color: 'on' };
      const p = (f) => [0, 1, 2].map((i) => T(`p${i + 1}`, f(i), { box: 'round', boxFill: 'soft', color: 'fg', bold: true, align: k === 'strip' ? 'center' : 'left' }));
      return { bg: 'bg', items: {
        strip: [box([0, 0, .34, 1], { fill: 'accent' }), title([.015, .12, .31, .76], { ...o, align: 'center' }), ...p((i) => [.355 + i * .215, .2, .2, .6])],
        land: [box([0, 0, .43, 1], { fill: 'accent' }), title([.04, .16, .35, .46], o), sub([.04, .65, .35, .16], o), ...p((i) => [.48, .1 + i * .28, .47, .22])],
        sq: [box([0, 0, 1, .42], { fill: 'accent' }), title([.07, .06, .86, .23], o), sub([.07, .3, .86, .08], o), ...p((i) => [.07, .48 + i * .16, .86, .13])],
        tall: [box([0, 0, 1, .36], { fill: 'accent' }), title([.08, .07, .84, .18], o), sub([.08, .26, .84, .07], o), ...p((i) => [.08, .41 + i * .14, .84, .11]), cta([.12, .86, .76, .075])],
        story: [box([0, 0, 1, .36], { fill: 'accent' }), title([.08, .155, .84, .13], o), sub([.08, .29, .84, .045], o), ...p((i) => [.08, .385 + i * .085, .84, .07])],
      }[k] };
    } },
    { id: 'pop', name: '文字だけポップ', make: (k) => {
      const o = { font: 'round', align: 'center', color: 'onsub' };
      const b = { font: 'round', boxFill: 'accent', color: 'on' };
      const l = { font: 'round', box: 'bubble', boxFill: 'white', color: 'black' };
      return { bg: 'sub', pat: 'dots', items: {
        strip: [title([.03, .1, .68, .5], o), sub([.03, .6, .68, .3], o), cta([.75, .24, .22, .52], b)],
        land: [label([.36, .08, .28, .15], l), title([.07, .25, .86, .36], o), sub([.1, .63, .8, .1], o), cta([.33, .77, .34, .14], b)],
        sq: [label([.28, .1, .44, .12], l), title([.07, .25, .86, .36], o), sub([.08, .63, .84, .08], o), cta([.22, .77, .56, .11], b)],
        tall: [label([.22, .13, .56, .08], l), title([.08, .24, .84, .32], o), sub([.1, .58, .8, .1], o), cta([.14, .74, .72, .08], b)],
        story: [label([.28, .16, .44, .06], l), title([.08, .235, .84, .22], o), sub([.1, .46, .8, .055], o), cta([.18, .54, .64, .065], b)],
      }[k] };
    } },
    { id: 'blank', name: 'まっさら', make: () => ({ bg: 'bg', items: [] }) },
  ];

  /* ---------- パーツ。大きさは、短い辺に対する割合 ---------- */
  const PARTS = [
    ['見出し', { type: 'text', text: '見出し', size: .11, bold: true, lh: 1.25, align: 'center', color: 'fg' }, [.8, 0]],
    ['説明の文章', { type: 'text', text: '説明の文章が入ります', size: .045, align: 'center', color: 'fg' }, [.8, 0]],
    ['縦書き', { type: 'text', text: '縦書きの\n見出し', size: .1, bold: true, font: 'mincho', vertical: true, lh: 1.4, color: 'fg' }, [.3, .5]],
    ['ふちどり文字', { type: 'text', text: '目立つ文字', size: .13, bold: true, black: true, align: 'center', color: 'white', line: 'accent', lw: 16, lh: 1.15 }, [.9, 0]],
    ['ボタン', { type: 'text', text: 'くわしく見る', size: .045, bold: true, align: 'center', box: 'pill', boxFill: 'accent', color: 'on' }, [.46, .11]],
    ['ラベル', { type: 'text', text: 'NEW', size: .045, bold: true, align: 'center', box: 'rect', boxFill: 'sub', color: 'onsub' }, [.24, .08]],
    ['割引バッジ', { type: 'text', text: '00%\nOFF', size: .09, bold: true, align: 'center', lh: 1.05, box: 'burst', boxFill: 'sub', color: 'onsub' }, [.36, .36]],
    ['丸いバッジ', { type: 'text', text: '送料\n無料', size: .07, bold: true, align: 'center', lh: 1.2, box: 'circle', boxFill: 'accent', color: 'on' }, [.27, .27]],
    ['吹き出し', { type: 'text', text: 'ひとこと', size: .05, bold: true, align: 'center', box: 'bubble', boxFill: 'white', boxLine: 'fg', color: 'black' }, [.42, .17]],
    ['リボン', { type: 'text', text: '人気No.0', size: .05, bold: true, align: 'center', box: 'ribbon', boxFill: 'accent', color: 'on' }, [.6, .11]],
    ['価格', { type: 'text', text: '0,000円', size: .13, bold: true, black: true, align: 'center', color: 'accent' }, [.7, 0]],
    ['写真の枠', { type: 'image' }, [.5, .4]],
    ['丸い写真', { type: 'image', mask: 'circle' }, [.4, .4]],
    ['四角', { type: 'shape', shape: 'rect', fill: 'accent' }, [.4, .25]],
    ['円', { type: 'shape', shape: 'circle', fill: 'sub' }, [.3, .3]],
    ['線', { type: 'shape', shape: 'rect', fill: 'fg' }, [.5, .006]],
    ['囲み枠', { type: 'shape', shape: 'rect', fill: 'none', line: 'accent', lw: 6 }, [.6, .35]],
    ['文字の下の影', { type: 'shape', shape: 'rect', fill: 'black', op: 75, fade: 'down' }, [1, .5]],
  ];

  window.__BANNER__ = { MEDIA, FONTS, BOXES, WORDS, TEMPLATES, PARTS };
})();
