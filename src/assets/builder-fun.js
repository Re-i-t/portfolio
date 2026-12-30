// サイト制作の、お客さん向け（B2C）のパーツ：キャンペーンと飲食・お店。builder-ui.js の次に読み込む
// 板には u-box、ボタンには btn / u-b を付けておくと、パーツごとのデザイン（builder-skins.js）が効く
(() => {
  const B = window.__BUILDER__;
  const { esc, ICONS } = B;
  const { text, area, image, link, toggle, select, list, tone, cols, times, head } = B.h;
  const icon = (key, label) => ({ type: 'icon', key, label });
  const svg = (key) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key] ?? ''}</svg>`;
  const FIRST = 'ファーストビュー';
  const FUN = 'キャンペーン・お楽しみ';
  const FOOD = '飲食・お店';
  const title = text('title', '見出し');
  const lead = area('lead', '説明');
  const PLAY = '「プレビュー」にすると、実際に遊べます。';
  const LUCK = `${PLAY}当たりはページの中だけの演出です。景品の数の管理や、1人1回の制限には、別の仕組みが必要です。`;
  // ギザギザの丸いバッジ
  const burst = (c, a, b) => `<div class="f-burst" ${c.M(b)}><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${times(32, (i) => {
    const r = i % 2 ? 43 : 50;
    const t = (i / 32) * Math.PI * 2;
    return `${i ? 'L' : 'M'}${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
  }).join('')}Z"/></svg><div>${c.T(a, 'span', true)}${c.T(b, 'b', true)}</div></div>`;

  const parts = {
    /* ---------- ファーストビュー ---------- */
    festa: {
      name: 'キャンペーンの主役', group: FIRST, hint: '期間限定 セール 紙吹雪 バッジ', wide: true,
      icon: '<rect x="3" y="5" width="34" height="20"/><path d="M8 12h14M8 16h10M8 20h7"/><circle cx="29" cy="13" r="5"/><path d="M7 8l1 1M15 8l1-1M34 21l1-1M25 22l1 1"/>',
      make: () => ({ tone: 'accent', period: '0月0日（土）〜 0月0日（日）', title: 'まるごと\nよろこび祭', lead: '期間中だけの、うれしいことを集めました', small: '期間限定', big: '最大50%OFF', button: 'キャンペーンを見る', to: '#', img: '', confetti: true }),
      fields: [text('period', '期間'), area('title', '見出し'), lead, text('small', 'バッジの小さな文字'), text('big', 'バッジの大きな文字'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), image('img', '写真'), toggle('confetti', '紙吹雪を散らす'), tone],
      render: (p, c) => `<div class="f-festa">${p.confetti ? `<div class="f-conf" aria-hidden="true">${'<i></i>'.repeat(18)}</div>` : ''}<div class="copy"><div class="f-period">${c.T('period', 'span')}</div>${c.T('title', 'h1')}${c.T('lead', 'p')}${c.B('button', 'to')}</div><div class="f-show">${c.I('img', 'メインの写真')}${burst(c, 'small', 'big')}</div></div>`,
    },
    dish: {
      name: 'イチオシの一皿', group: FIRST, hint: '料理 メニュー 丸い写真 飲食', wide: true,
      icon: '<path d="M4 9h12M4 14h10M4 19h6"/><circle cx="28" cy="15" r="9"/><circle cx="28" cy="15" r="5.500"/>',
      make: () => ({ tone: 'soft', catch: '季節の限定', title: '見た瞬間、\nおなかが鳴る。', lead: 'ここに料理の説明が入ります。', small: 'いまだけ', big: '0,000円', button: '席を予約する', to: '#', img: '', turn: true }),
      fields: [text('catch', '上の小さな文字'), area('title', '見出し'), lead, text('small', 'バッジの小さな文字'), text('big', 'バッジの大きな文字'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), image('img', '料理の写真'), toggle('turn', 'お皿のふちの飾りを回す'), tone],
      render: (p, c) => `<div class="f-dish"><div class="copy"><div class="f-catch">${c.T('catch', 'span')}</div>${c.T('title', 'h1')}${c.T('lead', 'p')}${c.B('button', 'to')}</div><div class="f-plate ${p.turn ? 'is-turn' : ''}" ${c.M('img')}><i aria-hidden="true"></i>${c.I('img', '料理の写真', true)}${burst(c, 'small', 'big')}</div></div>`,
    },

    /* ---------- キャンペーン・お楽しみ ---------- */
    coupon: {
      name: 'クーポン', group: FUN, hint: '割引券 チケット コード',
      icon: '<path d="M4 8h32v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6zM25 8v14"/><path d="M9 13h10M9 17h7"/>',
      make: () => ({ tone: 'soft', title: 'クーポンをプレゼント', items: [{ big: '10%OFF', name: 'お会計から割引', body: '0月0日まで／1回限り', code: 'HAPPY10' }, { big: '1杯無料', name: 'お好きなドリンク', body: '0月0日まで／お食事の方', code: 'DRINK1' }] }),
      fields: [title, list('items', 'クーポン', () => ({ big: '割引内容', name: 'クーポンの名前', body: '使える条件', code: 'CODE' }), [text('big', '大きな文字'), text('name', '名前'), area('body', '条件'), text('code', 'コード（空なら非表示）')]), tone],
      render: (p, c) => `${head(c, p)}<div class="f-coupons">${p.items.map((it, i) => `<div class="f-coupon"><div class="f-big">${c.T(`items.${i}.big`, 'b')}</div><div>${c.T(`items.${i}.name`, 'h3')}${c.T(`items.${i}.body`, 'p')}${it.code ? `<div class="f-code"><code>${c.T(`items.${i}.code`, 'span')}</code>${c.edit ? '<span class="f-copy">コピー</span>' : `<button type="button" class="f-copy" data-copy-code="${esc(it.code)}">コピー</button>`}</div>` : ''}</div></div>`).join('')}</div>`,
    },
    lottery: {
      name: 'くじ引き', group: FUN, hint: '抽選 ガチャ 当たり 福引', note: LUCK,
      icon: '<circle cx="20" cy="13" r="8"/><path d="M12 13h16M15 21l-3 5h16l-3-5"/><circle cx="20" cy="17" r="1.500"/>',
      make: () => ({ tone: 'soft', title: '運だめし、しませんか？', lead: 'ボタンを押して、今日のくじを引いてみよう', button: 'くじを引く', items: [{ title: '大当たり！', body: 'デザートを1つサービス', rate: '1' }, { title: '当たり', body: '次回使える100円引き', rate: '3' }, { title: 'またどうぞ', body: '明日もチャレンジしてね', rate: '6' }] }),
      fields: [title, lead, text('button', 'ボタンの文字'), list('items', 'くじの結果', () => ({ title: '当たり', body: '内容が入ります', rate: '1' }), [text('title', '結果'), text('body', '内容'), select('rate', '出やすさ', [['1', 'めったに出ない'], ['3', 'ときどき'], ['6', 'よく出る']])]), tone],
      render: (p, c) => `${head(c, p)}<div class="f-lot" data-lot><div class="f-capsule" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="f-result u-box" aria-live="polite">${p.items.map((it, i) => `<div data-prize data-rate="${esc(it.rate)}" ${c.edit || i === 0 ? '' : 'hidden'}>${c.T(`items.${i}.title`, 'b')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>${c.edit ? `<span class="btn" ${c.M('button')}>${c.T('button', 'span', true)}</span>` : `<button type="button" class="btn" ${c.M('button')} data-draw>${c.T('button', 'span', true)}</button>`}</div>`,
    },
    scratch: {
      name: 'スクラッチ', group: FUN, hint: 'こする 削る 当たり', note: LUCK,
      icon: '<rect x="5" y="6" width="30" height="18"/><path d="M9 19l5-8 4 7 5-9 4 8 4-6"/>',
      make: () => ({ tone: 'plain', title: 'こすって、中身をチェック', lead: '銀色のところを、指やマウスでこすってください', prize: '20%OFF', body: 'この画面をお店で見せてください', cover: 'ここをこする' }),
      fields: [title, lead, text('prize', '中に隠れている文字'), text('body', 'その下の説明'), text('cover', '銀色の上の文字'), tone],
      render: (p, c) => `${head(c, p)}<div class="f-scratch" data-scratch data-cover="${esc(p.cover)}"><div>${c.T('prize', 'b')}${c.T('body', 'p')}</div></div>`,
    },
    stamps: {
      name: 'スタンプカード', group: FUN, hint: 'ポイント ためる 特典',
      icon: '<rect x="4" y="5" width="32" height="20"/><circle cx="11" cy="12" r="2.500"/><circle cx="20" cy="12" r="2.500"/><circle cx="29" cy="12" r="2.500"/><circle cx="11" cy="19" r="2.500"/><circle cx="20" cy="19" r="2.500"/><circle cx="29" cy="19" r="2.500"/>',
      make: () => ({ tone: 'soft', title: 'ためて楽しいスタンプカード', lead: '1回のご来店で、1つ押します', total: '10', done: '3', mark: 'star', goal: '10個たまったら、500円引き' }),
      fields: [title, lead, select('total', 'マスの数', [['5', '5個'], ['10', '10個'], ['15', '15個'], ['20', '20個']]), text('done', '押してある見本の数'), icon('mark', 'スタンプの絵'), text('goal', '特典'), tone],
      render: (p, c) => `${head(c, p)}<div class="f-stamps u-box"><ol>${times(Number(p.total) || 10, (i) => `<li class="${i < Number(p.done) ? 'is-done' : ''} ${i === Number(p.total) - 1 ? 'is-goal' : ''}">${i < Number(p.done) ? svg(p.mark) : i === Number(p.total) - 1 ? svg('gift') : i + 1}</li>`).join('')}</ol>${c.T('goal', 'p')}</div>`,
    },
    prizes: {
      name: 'プレゼント賞品', group: FUN, hint: 'A賞 B賞 景品 抽選', photos: 'items',
      icon: '<path d="M5 13h12v11H5zM4 9h14v4H4zM11 9v15M24 11h12M24 16h12M24 21h7"/><path d="M11 9c-3 0-5-1-4-3s4 0 4 3c0-3 3-5 4-3s-1 3-4 3z"/>',
      make: () => ({ tone: 'plain', cols: '3', title: '抽選で当たるプレゼント', items: ['A', 'B', 'C'].map((k, i) => ({ img: '', rank: `${k}賞`, title: '賞品の名前', count: `${[1, 10, 100][i]}名様` })) }),
      fields: [title, list('items', '賞品', () => ({ img: '', rank: '賞', title: '賞品の名前', count: '0名様' }), [image('img', '写真'), text('rank', '賞'), text('title', '賞品'), text('count', '当たる人数')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} f-prizes">${p.items.map((_, i) => `<div class="u-box"><div class="f-rank">${c.T(`items.${i}.rank`, 'span')}</div>${c.I(`items.${i}.img`, '賞品の写真')}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.count`, 'b')}</div>`).join('')}</div>`,
    },
    entry: {
      name: '応募のしかた', group: FUN, hint: '参加方法 手順 かんたん3ステップ',
      icon: '<circle cx="8" cy="14" r="5"/><circle cx="32" cy="14" r="5"/><circle cx="20" cy="14" r="5"/><path d="M13.500 14h1M25.500 14h1"/>',
      make: () => ({ tone: 'sub', title: '参加はかんたん3ステップ', items: [['heart', 'フォローする', '公式アカウントをフォロー'], ['phone', '写真を撮る', 'お気に入りの1枚を撮影'], ['chat', '投稿する', 'ハッシュタグをつけて投稿']].map(([k, t, b]) => ({ icon: k, title: t, body: b })) }),
      fields: [title, list('items', '手順', () => ({ icon: 'star', title: '手順', body: '説明が入ります' }), [icon('icon', 'アイコン'), text('title', '名前'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<ol class="f-entry">${p.items.map((it, i) => `<li class="u-box"><i>${i + 1}</i>${svg(it.icon)}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</li>`).join('')}</ol>`,
    },
    sale: {
      name: 'セール価格', group: FUN, hint: '値下げ 割引 タイムセール 特価', photos: 'items',
      icon: '<path d="M5 8h12M5 5h12M7 15h14M7 20h10"/><circle cx="29" cy="15" r="7"/><path d="M26 18l6-6M26.500 12.500h.500M31 17.500h.500"/>',
      make: () => ({ tone: 'plain', cols: '3', title: 'いまだけの特別価格', items: times(3, (i) => ({ img: '', off: `${[30, 20, 50][i]}%OFF`, title: '商品の名前', old: '0,000円', now: '0,000円' })) }),
      fields: [title, list('items', '商品', () => ({ img: '', off: '10%OFF', title: '商品の名前', old: '0,000円', now: '0,000円' }), [image('img', '写真'), text('off', '割引の札'), text('title', '名前'), text('old', '元の値段'), text('now', 'いまの値段')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} f-sale">${p.items.map((_, i) => `<div class="u-box"><div class="f-tag">${c.T(`items.${i}.off`, 'span')}</div>${c.I(`items.${i}.img`, '商品の写真')}${c.T(`items.${i}.title`, 'h3')}<div class="f-prices"><s>${c.T(`items.${i}.old`, 'span')}</s>${c.T(`items.${i}.now`, 'b')}</div></div>`).join('')}</div>`,
    },
    ranking: {
      name: '人気ランキング', group: FUN, hint: '1位 王冠 売れ筋 人気', photos: 'items',
      icon: '<path d="M14 24V11h12v13M4 24v-8h10M26 24v-5h10v5M3 24h34M17 7l1.500-3 1.500 2 1.500-2L23 7z"/>',
      make: () => ({ tone: 'soft', title: '人気ランキング', items: times(3, () => ({ img: '', title: '商品の名前', body: '人気の理由が入ります', price: '0,000円' })) }),
      fields: [title, list('items', '商品（上から1位）', () => ({ img: '', title: '商品の名前', body: '人気の理由が入ります', price: '0,000円' }), [image('img', '写真'), text('title', '名前'), area('body', '説明'), text('price', '値段')]), tone],
      render: (p, c) => `${head(c, p)}<ol class="f-ranks">${p.items.map((_, i) => `<li class="u-box n${i + 1}"><i>${i < 3 ? '<svg viewBox="0 0 24 14" aria-hidden="true"><path d="M2 13L1 3l6 4 5-7 5 7 6-4-1 10z"/></svg>' : ''}${i + 1}</i>${c.I(`items.${i}.img`, '写真')}<div>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}${c.T(`items.${i}.price`, 'b')}</div></li>`).join('')}</ol>`,
    },
    finder: {
      name: 'おすすめ診断', group: FUN, hint: '質問 診断 気分で選ぶ タイプ', note: PLAY,
      icon: '<path d="M17 11a3.500 3.500 0 1 1 5 3c-1.500.800-2 1.500-2 3M20 20.500v.500"/><path d="M4 6h8M4 11h7M4 16h8M28 6h8M29 11h7M28 16h8"/>',
      make: () => ({ tone: 'soft', title: '今日の気分は、どれ？', items: [['がっつり食べたい', '特製ハンバーグ'], ['さっぱりしたい', '季節の冷たい麺'], ['甘いものがほしい', '焼きたてパンケーキ']].map(([q, a]) => ({ q, a, body: 'おすすめの理由が入ります。' })) }),
      fields: [title, list('items', '選択肢と結果', () => ({ q: '選択肢', a: 'おすすめ', body: 'おすすめの理由が入ります。' }), [text('q', '選択肢'), text('a', 'おすすめ'), area('body', '理由')]), tone],
      render: (p, c) => `${head(c, p)}<div class="f-finder" data-finder><div class="f-choices">${p.items.map((_, i) => (c.edit ? `<div class="u" data-choice>${c.T(`items.${i}.q`, 'span')}</div>` : `<button type="button" class="u" data-choice>${c.T(`items.${i}.q`, 'span')}</button>`)).join('')}</div><div aria-live="polite">${p.items.map((_, i) => `<div class="f-answer u-box" data-answer ${c.edit ? '' : 'hidden'}><small>あなたへのおすすめ</small>${c.T(`items.${i}.a`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div></div>`,
    },
    hashtag: {
      name: 'みんなの投稿', group: FUN, hint: 'ハッシュタグ SNS 写真 口コミ', photos: 'items',
      icon: '<path d="M5 9h10M4 15h10M9 5L7 19M13 5l-2 14"/><rect x="19" y="5" width="8" height="8"/><rect x="29" y="5" width="8" height="8"/><rect x="19" y="15" width="8" height="8"/><rect x="29" y="15" width="8" height="8"/>',
      make: () => ({ tone: 'plain', tag: '#ハッシュタグ', title: 'みんなの楽しみ方', items: times(6, () => ({ img: '', name: '@name' })) }),
      fields: [text('tag', 'ハッシュタグ'), title, list('items', '投稿', () => ({ img: '', name: '@name' }), [image('img', '写真'), text('name', '名前')]), tone],
      render: (p, c) => `<div class="f-hash">${c.T('tag', 'b')}</div>${head(c, p)}<div class="f-posts">${p.items.map((_, i) => `<div>${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.name`, 'span')}</div>`).join('')}</div>`,
    },
    events: {
      name: 'イベント予定', group: FUN, hint: 'スケジュール 日程 催し',
      icon: '<rect x="4" y="5" width="8" height="8"/><path d="M16 7h20M16 11h13"/><rect x="4" y="17" width="8" height="8"/><path d="M16 19h20M16 23h13"/>',
      make: () => ({ tone: 'plain', title: 'これからのイベント', items: times(3, () => ({ day: '00', month: '0月（土）', title: 'イベントの名前', body: '10:00〜16:00／場所が入ります', tag: '参加無料' })) }),
      fields: [title, list('items', 'イベント', () => ({ day: '00', month: '0月（土）', title: 'イベントの名前', body: '時間／場所', tag: '参加無料' }), [text('day', '日'), text('month', '月・曜日'), text('title', '名前'), area('body', '時間・場所'), text('tag', '札（空なら非表示）')]), tone],
      render: (p, c) => `${head(c, p)}<div class="f-events">${p.items.map((it, i) => `<div class="u-box"><div class="f-day">${c.T(`items.${i}.day`, 'b')}${c.T(`items.${i}.month`, 'span')}</div><div>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>${it.tag ? `<div class="f-pill">${c.T(`items.${i}.tag`, 'span')}</div>` : ''}</div>`).join('')}</div>`,
    },

    /* ---------- 飲食・お店 ---------- */
    oshinagaki: {
      name: 'お品書き', group: FOOD, hint: 'メニュー表 値段 料理 ドリンク',
      note: '品名と値段は、この欄で「名前 ／ 値段」のように1行に1品ずつ書きます。',
      icon: '<rect x="5" y="4" width="30" height="22"/><path d="M9 9h8M23 9h8M9 14h3M14 14h.500M16 14h1M9 19h3M14 19h.500M16 19h1M23 14h3M28 14h.500M30 14h1M23 19h3M28 19h.500M30 19h1"/>',
      make: () => ({ tone: 'plain', title: 'お品書き', items: [['お食事', '料理'], ['お飲みもの', '飲みもの']].map(([t, n]) => ({ title: t, body: times(4, (i) => `${n} ${i + 1} ／ 000円`).join('\n') })), foot: '価格はすべて税込です' }),
      fields: [title, list('items', '分類', () => ({ title: '分類の名前', body: '名前 ／ 000円' }), [text('title', '分類'), area('body', '1行に1品（名前 ／ 値段）')]), text('foot', '下の注意書き'), tone],
      render: (p, c) => `${head(c, p)}<div class="f-menu">${p.items.map((it, i) => `<div class="u-box">${c.T(`items.${i}.title`, 'h3')}<ul>${it.body.split('\n').filter((v) => v.trim()).map((v) => {
        const [name, price = ''] = v.split(/\s*[／/]\s*/);
        return `<li><span>${esc(name)}</span><i></i><b>${esc(price)}</b></li>`;
      }).join('')}</ul></div>`).join('')}</div><div class="f-foot">${c.T('foot', 'p')}</div>`,
    },
    dishes: {
      name: '写真つきメニュー', group: FOOD, hint: '料理 辛さ おすすめ 人気', photos: 'items',
      icon: '<circle cx="9" cy="10" r="5"/><circle cx="31" cy="10" r="5"/><circle cx="20" cy="10" r="5"/><path d="M5 20h8M16 20h8M27 20h8M6 24h5M17 24h5M28 24h5"/>',
      make: () => ({ tone: 'soft', cols: '3', title: '人気のメニュー', items: times(3, (i) => ({ img: '', tag: ['店長おすすめ', '人気No.1', ''][i], title: '料理の名前', body: '素材や味わいの説明が入ります。', price: '0,000円', hot: String(i) })) }),
      fields: [title, list('items', '料理', () => ({ img: '', tag: '', title: '料理の名前', body: '説明が入ります。', price: '0,000円', hot: '0' }), [image('img', '写真'), text('tag', '札（空なら非表示）'), text('title', '名前'), area('body', '説明'), text('price', '値段'), select('hot', '辛さ', [['0', '表示しない'], ['1', '1'], ['2', '2'], ['3', '3']])]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} f-dishes">${p.items.map((it, i) => `<div class="u-box">${it.tag ? `<div class="f-tag">${c.T(`items.${i}.tag`, 'span')}</div>` : ''}${c.I(`items.${i}.img`, '料理の写真')}<div class="f-in">${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}<div class="f-line">${c.T(`items.${i}.price`, 'b')}${Number(it.hot) ? `<span class="f-hot" role="img" aria-label="辛さ ${esc(it.hot)}">${times(3, (k) => `<svg class="${k < Number(it.hot) ? 'is-on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 7c2 6-2 13-12 14 4-3 6-6 6-11 1-3 4-4 6-3zM15 7c0-2 1-4 3-4"/></svg>`).join('')}</span>` : ''}</div></div></div>`).join('')}</div>`,
    },
    board: {
      name: '本日のおすすめ黒板', group: FOOD, hint: '日替わり 手書き 看板 カフェ',
      icon: '<rect x="6" y="4" width="28" height="19"/><path d="M11 9h12M11 13h18M11 17h14M10 23l-3 4M30 23l3 4"/>',
      make: () => ({ tone: 'soft', small: "TODAY'S SPECIAL", title: '本日のおすすめ', body: '料理の名前 1\n料理の名前 2\n料理の名前 3', foot: 'なくなり次第、終わりです' }),
      fields: [text('small', '上の小さな文字'), title, area('body', '1行に1品'), text('foot', '下の一言'), tone],
      render: (p, c) => `<div class="f-board"><small>${c.T('small', 'span')}</small>${c.T('title', 'h2')}${c.T('body', 'p')}<em>${c.T('foot', 'span')}</em></div>`,
    },
    kodawari: {
      name: 'こだわり紹介', group: FOOD, hint: '素材 産地 製法 写真を互い違い', photos: 'items',
      icon: '<rect x="4" y="4" width="17" height="9"/><path d="M25 6h11M25 10h8"/><rect x="19" y="17" width="17" height="9"/><path d="M4 19h11M4 23h8"/>',
      make: () => ({ tone: 'plain', title: '3つのこだわり', items: ['素材', '手しごと', '空間'].map((t) => ({ img: '', title: t, body: 'ここにこだわりの説明が入ります。どこで、だれが、どのように作っているかを書くと伝わります。' })) }),
      fields: [title, list('items', 'こだわり', () => ({ img: '', title: 'こだわり', body: 'ここに説明が入ります。' }), [image('img', '写真'), text('title', '名前'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<div class="f-kodawari">${p.items.map((_, i) => `<div>${c.I(`items.${i}.img`, '写真')}<div class="u-box"><i>${i + 1}</i>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div></div>`).join('')}</div>`,
    },
    course: {
      name: 'コース料理', group: FOOD, hint: '宴会 飲み放題 前菜 予約',
      icon: '<rect x="4" y="4" width="14" height="22"/><rect x="22" y="4" width="14" height="22"/><path d="M8 9h6M8 14h6M8 17h6M8 20h6M26 9h6M26 14h6M26 17h6M26 20h6"/>',
      make: () => ({ tone: 'soft', cols: '2', title: 'コースのご案内', button: 'コースを予約する', to: '#', items: ['季節のコース', '特別なコース'].map((t) => ({ title: t, price: '0,000円', note: '全0品／2名様から', body: '前菜\nお造り\n焼き物\nお食事\nデザート' })) }),
      fields: [title, list('items', 'コース', () => ({ title: 'コースの名前', price: '0,000円', note: '全0品', body: '前菜\n主菜\nデザート' }), [text('title', '名前'), text('price', '値段'), text('note', '品数・人数'), area('body', '内容（1行に1品）')]), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} f-course">${p.items.map((_, i) => `<div class="u-box">${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.price`, 'b')}<small>${c.T(`items.${i}.note`, 'span')}</small>${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div><div class="f-mid">${c.B('button', 'to')}</div>`,
    },
    order: {
      name: '選べる楽しみ方', group: FOOD, hint: '店内 持ち帰り 配達 テイクアウト デリバリー',
      icon: '<path d="M5 12h8l-1 11H6zM7 12V9h4v3M17 11h7v9h-7zM24 14h4l2 3v3h-6"/><circle cx="20" cy="22" r="1.500"/><circle cx="28" cy="22" r="1.500"/>',
      make: () => ({ tone: 'plain', cols: '3', title: '選べる3つの楽しみ方', items: [['people', 'お店で', '席を予約する'], ['gift', 'お持ち帰り', '注文する'], ['truck', 'お届け', '配達を頼む']].map(([k, t, b]) => ({ icon: k, title: t, body: '説明が入ります。', button: b, to: '#' })) }),
      fields: [title, list('items', '方法', () => ({ icon: 'star', title: '方法', body: '説明が入ります。', button: '見る', to: '#' }), [icon('icon', 'アイコン'), text('title', '名前'), area('body', '説明'), text('button', 'ボタンの文字'), link('to', 'リンク先')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} f-order">${p.items.map((it, i) => `<div class="u-box">${svg(it.icon)}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}${c.B(`items.${i}.button`, `items.${i}.to`)}</div>`).join('')}</div>`,
    },
    shop: {
      name: '店舗情報', group: FOOD, hint: '営業時間 定休日 席数 電話 住所',
      icon: '<path d="M5 11l3-6h24l3 6M7 11v14h26V11M5 11a3.700 3.700 0 0 0 7.500 0 3.700 3.700 0 0 0 7.500 0 3.700 3.700 0 0 0 7.500 0 3.700 3.700 0 0 0 7.500 0M16 25v-7h8v7"/>',
      make: () => ({ tone: 'soft', title: '店舗情報', img: '', name: 'お店の名前', button: '電話で予約する', to: '#', items: [['clock', '営業時間', '00:00〜00:00'], ['heart', '定休日', '毎週○曜日'], ['people', '席数', '00席'], ['pin', '場所', '住所が入ります']].map(([k, t, v]) => ({ icon: k, key: t, value: v })) }),
      fields: [title, image('img', 'お店の写真'), text('name', 'お店の名前'), list('items', '項目', () => ({ icon: 'star', key: '項目', value: '内容' }), [icon('icon', 'アイコン'), text('key', '項目名'), area('value', '内容')]), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), tone],
      render: (p, c) => `${head(c, p)}<div class="f-shop u-box">${c.I('img', 'お店の写真')}<div>${c.T('name', 'h3')}<dl>${p.items.map((it, i) => `<div>${svg(it.icon)}${c.T(`items.${i}.key`, 'dt')}${c.T(`items.${i}.value`, 'dd')}</div>`).join('')}</dl>${c.B('button', 'to')}</div></div>`,
    },
    pop: {
      name: '店長の手書きPOP', group: FOOD, hint: 'ひとこと おすすめ スタッフ 吹き出し',
      icon: '<path d="M5 5h22v14H14l-5 5v-5H5z"/><path d="M9 10h14M9 14h9"/><circle cx="33" cy="17" r="3"/><path d="M28 26c0-4 2-6 5-6s5 2 5 6"/>',
      make: () => ({ tone: 'plain', title: 'これ、本当に\nおいしいんです！', body: 'おすすめの理由を、話しかけるように書きます。', name: '店長', img: '' }),
      fields: [area('title', '大きな一言'), area('body', '説明'), text('name', '名前'), image('img', '顔写真'), tone],
      render: (p, c) => `<div class="f-pop"><div class="f-say">${c.T('title', 'h2')}${c.T('body', 'p')}</div><div class="f-who">${c.I('img', '')}${c.T('name', 'span')}</div></div>`,
    },
  };
  Object.assign(B.PARTS, parts);

  // LP の「キャンペーン向け」「飲食店向け」のおすすめ構成
  B.LP_SETS = {
    campaign: { name: 'キャンペーン向けの構成で始める', blocks: ['festa', 'coupon', 'prizes', 'entry', 'lottery', 'hashtag', 'faq', 'cta'] },
    food: { name: '飲食店向けの構成で始める', blocks: ['dish', 'kodawari', 'dishes', 'board', 'oshinagaki', 'course', 'order', 'shop'] },
  };

  // 書き出したサイトにも文字列で埋め込むため、外の変数を使わない
  function siteFun(root, live) {
    const all = (sel, fn) => root.querySelectorAll(sel).forEach(fn);
    if (!live) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    all('[data-copy-code]', (b) => b.addEventListener('click', () => {
      const done = (t) => { b.textContent = t; setTimeout(() => { b.textContent = 'コピー'; }, 1600); };
      if (!navigator.clipboard) { done('コピー不可'); return; }
      navigator.clipboard.writeText(b.dataset.copyCode).then(() => done('コピー済み'), () => done('コピー不可'));
    }));
    all('[data-lot]', (el) => {
      const prizes = [...el.querySelectorAll('[data-prize]')];
      const box = el.querySelector('.f-result');
      const btn = el.querySelector('[data-draw]');
      if (!btn || !prizes.length) return;
      box.classList.add('is-wait');
      btn.addEventListener('click', () => {
        const total = prizes.reduce((n, p) => n + Number(p.dataset.rate), 0);
        let left = Math.random() * total;
        const hit = prizes.find((p) => { left -= Number(p.dataset.rate); return left < 0; }) ?? prizes[0];
        btn.disabled = true;
        box.classList.add('is-wait');
        box.classList.remove('is-hit');
        el.classList.add('is-draw');
        setTimeout(() => {
          prizes.forEach((p) => { p.hidden = p !== hit; });
          el.classList.remove('is-draw');
          box.classList.remove('is-wait');
          box.classList.add('is-hit');
          btn.disabled = false;
        }, calm ? 0 : 1300);
      });
    });
    all('[data-finder]', (el) => {
      const choices = [...el.querySelectorAll('[data-choice]')];
      const answers = [...el.querySelectorAll('[data-answer]')];
      choices.forEach((b, i) => b.addEventListener('click', () => {
        choices.forEach((x, k) => x.classList.toggle('is-on', k === i));
        answers.forEach((a, k) => { a.hidden = k !== i; });
      }));
    });
    all('[data-scratch]', (el) => {
      const cv = document.createElement('canvas');
      const w = cv.width = el.offsetWidth * 2;
      const h = cv.height = el.offsetHeight * 2;
      const g = cv.getContext('2d');
      if (!w || !g) return;
      const silver = g.createLinearGradient(0, 0, w, h);
      ['#c3c8cf', '#eef0f3', '#b4bac2', '#e2e5e9', '#bcc2ca'].forEach((c, i) => silver.addColorStop(i / 4, c));
      g.fillStyle = silver;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#5d6670';
      g.font = `700 ${Math.round(h / 9)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(el.dataset.cover, w / 2, h / 2);
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = h / 4.5;
      g.lineCap = 'round';
      let last = null;
      let moved = 0;
      cv.addEventListener('pointerleave', () => { last = null; });
      cv.addEventListener('pointermove', (e) => {
        const r = cv.getBoundingClientRect();
        const at = [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h];
        if (last) {
          g.beginPath();
          g.moveTo(...last);
          g.lineTo(...at);
          g.stroke();
          moved += Math.hypot(at[0] - last[0], at[1] - last[1]);
          if (moved > w * 4) cv.classList.add('is-gone'); // 十分こすったら全部見せる
        }
        last = at;
      });
      el.append(cv);
    });
  }

  B.SITE_CSS += `
.site .f-burst{position:absolute;z-index:2;display:grid;place-items:center;width:9.500em;aspect-ratio:1;rotate:8deg;color:var(--onsub);text-align:center}.site .f-burst>*{grid-area:1/1}
.site .f-burst svg{width:100%;height:100%;fill:var(--sub);filter:drop-shadow(0 6px 12px rgb(0 0 0/.18))}.site .f-burst>div{position:relative;display:grid;max-width:7.600em;line-height:1.3}.site .f-burst span{font-size:13px;font-weight:700}.site .f-burst b{font-size:21px;line-height:1.25}
.site .f-festa,.site .f-dish{position:relative;display:grid;grid-template-columns:1.050fr 1fr;align-items:center;gap:40px;max-width:1240px;min-height:600px;margin:0 auto;padding:64px 56px}
.site .f-festa h1{font-size:64px;line-height:1.2;letter-spacing:.02em}.site .f-dish h1{font-size:52px;line-height:1.4}.site :is(.f-festa,.f-dish) .copy{position:relative;z-index:1}.site :is(.f-festa,.f-dish) .copy p{margin-top:18px}
.site .f-period{display:inline-block;margin-bottom:22px;padding:6px 20px;border-radius:99px;background:var(--bg);color:var(--fg);font-weight:700;font-size:15px}
.site .f-show{position:relative}.site .f-show .ph{aspect-ratio:1/1;border-radius:46% 54% 52% 48%/52% 46% 54% 48%}.site .f-show .f-burst{right:-12px;top:-22px}
.site .tone-accent .f-festa .ph{background:color-mix(in srgb,var(--on) 22%,var(--accent))}
.site .f-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}.site .f-conf i{position:absolute;top:-24px;width:9px;height:16px;background:var(--sub);animation:f-fall 7s linear infinite}
.site .f-conf i:nth-child(3n){background:var(--bg);border-radius:50%;height:10px;width:10px}.site .f-conf i:nth-child(3n+1){background:color-mix(in srgb,var(--sub) 45%,#fff);width:7px}
${times(18, (i) => `.site .f-conf i:nth-child(${i + 1}){left:${(i * 37 + 5) % 98}%;animation-delay:-${((i * 1.7) % 7).toFixed(1)}s;animation-duration:${6 + (i % 5)}s}`).join('')}
@keyframes f-fall{to{transform:translate(46px,900px) rotate(620deg)}}
.site .f-catch{margin-bottom:14px;color:var(--accent);font-weight:700}.site :is(.tone-accent,.tone-sub,.tone-dark) .f-catch{color:inherit}
.site .f-plate{position:relative;display:grid;place-items:center;padding:34px}.site .f-plate>i{position:absolute;inset:0;margin:auto;width:100%;aspect-ratio:1;border-radius:50%;border:3px dotted var(--ac)}.site .f-plate.is-turn>i{animation:f-turn 40s linear infinite}
.site .f-plate .ph{width:100%;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 14px var(--card),0 24px 50px rgb(0 0 0/.2)}.site .f-plate .f-burst{right:0;bottom:6px}@keyframes f-turn{to{rotate:360deg}}
.site .f-coupons{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:24px;max-width:960px;margin:0 auto}
.site .f-coupon{display:grid;grid-template-columns:38% 1fr;color:var(--fg);filter:drop-shadow(0 6px 14px rgb(0 0 0/.1))}.site .f-coupon>div{padding:26px 24px;background:radial-gradient(circle at 0 0,transparent 11px,var(--card) 11.500px) 0 0/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 11px,var(--card) 11.500px) 0 100%/100% 51% no-repeat}
.site .f-coupon .f-big{display:grid;place-items:center;text-align:center;color:var(--on);border-right:2px dashed color-mix(in srgb,var(--on) 60%,transparent);background:radial-gradient(circle at 100% 0,transparent 11px,var(--accent) 11.500px) 0 0/100% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 11px,var(--accent) 11.500px) 0 100%/100% 51% no-repeat}
.site .f-big b{font-size:28px;line-height:1.3}.site .f-coupon p{font-size:13px;color:var(--mute)}.site .f-code{display:flex;gap:8px;align-items:center;margin-top:12px}.site .f-code code{padding:3px 12px;border:1px dashed var(--fg);font:700 15px/1.6 ui-monospace,Menlo,monospace}
.site .f-copy{padding:3px 12px;border-radius:99px;background:var(--fg);color:var(--bg);font-size:12px;font-weight:700;white-space:nowrap}
.site .f-lot{display:grid;justify-items:center;gap:22px;text-align:center}.site .f-capsule{position:relative;width:190px;aspect-ratio:1;border-radius:50%;border:6px solid var(--accent);background:color-mix(in srgb,var(--accent) 18%,var(--card));overflow:hidden}.site .f-capsule::after{content:"";position:absolute;inset:auto 0 0;height:24%;background:var(--accent)}
.site .f-capsule i{position:absolute;width:44px;aspect-ratio:1;border-radius:50%;background:linear-gradient(var(--sub) 50%,#fff 50%);box-shadow:inset 0 0 0 1px rgb(0 0 0/.12);bottom:27%;left:20%}.site .f-capsule i:nth-child(2){left:44%;bottom:25%;rotate:40deg}.site .f-capsule i:nth-child(3){left:62%;bottom:34%;rotate:-30deg;background:linear-gradient(var(--accent) 50%,#fff 50%)}.site .f-capsule i:nth-child(4){left:30%;bottom:46%;rotate:80deg;background:linear-gradient(var(--accent) 50%,#fff 50%)}.site .f-capsule i:nth-child(5){left:51%;bottom:50%;rotate:12deg}
.site .is-draw .f-capsule{animation:f-shake .16s linear infinite}.site .is-draw .f-capsule i{animation:f-jump .32s ease-in-out infinite alternate}.site .is-draw .f-capsule i:nth-child(2n){animation-duration:.22s}@keyframes f-shake{25%{rotate:-5deg}75%{rotate:5deg}}@keyframes f-jump{to{translate:8px -34px;rotate:140deg}}
.site .f-result{display:grid;gap:14px;min-width:min(100%,320px);padding:20px 28px;border-radius:var(--r);background:var(--card);color:var(--fg)}.site .f-result b{font-size:26px;line-height:1.4;color:var(--accent)}.site .f-result.is-wait{visibility:hidden}.site .f-result.is-hit{animation:f-pop .5s cubic-bezier(.3,1.900,.5,1)}@keyframes f-pop{from{scale:.5;opacity:0}}
.site .f-lot .btn{margin:0;font-size:18px}.site .f-lot .btn:disabled{opacity:.5}
.site .f-scratch{position:relative;display:grid;place-items:center;max-width:480px;min-height:220px;margin:0 auto;padding:24px;text-align:center;border-radius:var(--r);background:var(--soft);color:var(--fg);border:3px solid var(--accent);overflow:hidden}.site .f-scratch b{font-size:46px;line-height:1.3;color:var(--accent)}
.site .f-scratch canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;transition:opacity .6s}.site .f-scratch canvas.is-gone{opacity:0;pointer-events:none}
.site .f-stamps{max-width:640px;margin:0 auto;padding:32px;border-radius:var(--r);background:var(--card);color:var(--fg);text-align:center}.site .f-stamps ol{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;list-style:none}
.site .f-stamps li{display:grid;place-items:center;aspect-ratio:1;border:2px dashed var(--rule);border-radius:50%;color:var(--mute);font-weight:700}.site .f-stamps li.is-goal{border:2px solid var(--sub);color:var(--sub)}.site .f-stamps li.is-done{border:3px solid var(--accent);color:var(--accent);rotate:-9deg}.site .f-stamps li.is-done:nth-child(2n){rotate:7deg}
.site .f-stamps .ico{width:52%}.site .f-stamps p{margin-top:22px;font-weight:700;font-size:18px}
.site .f-prizes>div{position:relative;padding:20px;border-radius:var(--r);background:var(--card);color:var(--fg);border:1px solid var(--rule);text-align:center}.site .f-prizes h3{margin-top:16px}.site .f-prizes b{color:var(--accent);font-size:20px}
.site .f-rank{position:absolute;z-index:2;top:-12px;left:14px;padding:8px 16px 16px;background:var(--accent);color:var(--on);font-weight:700;font-size:18px;line-height:1.4;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}.site .f-prizes>div:first-child .f-rank{background:var(--sub);color:var(--onsub)}
.site .f-entry{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:40px;list-style:none}.site .f-entry li{position:relative;padding:36px 20px 26px;border-radius:var(--r);background:var(--card);color:var(--fg);text-align:center}.site .f-entry p{font-size:15px}
.site .f-entry i{position:absolute;top:-20px;left:0;right:0;margin:auto;width:40px;height:40px;border-radius:50%;background:var(--accent);color:var(--on);line-height:40px;font-size:18px;font-style:normal;font-weight:700}.site .f-entry .ico{width:58px;margin:0 auto 10px;color:var(--accent)}
.site .f-entry li+li::before{content:"";position:absolute;left:-29px;top:calc(50% - 9px);border:9px solid transparent;border-left:14px solid var(--tx);border-right:0;opacity:.7}
.site .f-tag{position:absolute;z-index:2;top:14px;left:-8px;padding:4px 16px;background:var(--sub);color:var(--onsub);font-weight:700;font-size:14px;rotate:-3deg;box-shadow:0 3px 8px rgb(0 0 0/.16)}
.site :is(.f-sale,.f-dishes)>div{position:relative;padding:0;border-radius:var(--r);background:var(--card);color:var(--fg)}.site .f-sale>div{padding:16px;border:1px solid var(--rule)}.site .f-sale h3{margin-top:14px}.site .f-prices{display:flex;align-items:baseline;gap:12px}.site .f-prices s{font-size:14px;color:var(--mute)}.site .f-prices b{font-size:26px;color:var(--accent)}
.site .f-ranks{display:grid;gap:18px;max-width:820px;margin:0 auto;list-style:none}.site .f-ranks li{display:grid;grid-template-columns:64px 170px 1fr;gap:22px;align-items:center;padding:16px 22px;border-radius:var(--r);background:var(--card);color:var(--fg)}.site .f-ranks i{display:grid;justify-items:center;font-size:30px;font-style:normal;font-weight:700;line-height:1.2}.site .f-ranks svg{width:34px;fill:currentColor}
.site .f-ranks .n1 i{color:#c9971a}.site .f-ranks .n2 i{color:#8b939c}.site .f-ranks .n3 i{color:#a9683a}.site .f-ranks p{font-size:15px;color:var(--mute)}
.site .f-finder{max-width:760px;margin:0 auto;display:grid;gap:28px}.site .f-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.site .f-choices .u{padding:18px 14px;border-radius:var(--r);background:var(--card);color:var(--fg);border:2px solid var(--accent);font-weight:700;text-align:center;white-space:normal}.site .f-choices .u.is-on{background:var(--accent);color:var(--on)}
.site .f-answer{padding:28px;border-radius:var(--r);background:var(--card);color:var(--fg);text-align:center;animation:f-pop .45s cubic-bezier(.3,1.500,.5,1)}.site .f-answer+.f-answer{margin-top:12px}.site .f-answer h3{font-size:26px;color:var(--accent)}
.site .f-hash{text-align:center;font-size:34px;line-height:1.4;color:var(--accent)}.site :is(.tone-accent,.tone-sub,.tone-dark) .f-hash{color:inherit}.site .f-hash+.s-head h2{font-size:18px}
.site .f-posts{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;max-width:900px;margin:0 auto}.site .f-posts>div{padding:10px 10px 8px;background:#fff;color:#333;box-shadow:0 5px 16px rgb(0 0 0/.14);rotate:-1.500deg;font-size:13px}.site .f-posts>div:nth-child(2n){rotate:1.800deg}.site .f-posts .ph{aspect-ratio:1;border-radius:0;margin-bottom:6px;background:#e6e6e3}
.site .f-events{display:grid;gap:16px;max-width:820px;margin:0 auto}.site .f-events>div{display:grid;grid-template-columns:92px 1fr auto;gap:24px;align-items:center;padding:16px 24px 16px 16px;border:1px solid var(--rule);border-radius:var(--r);background:var(--card);color:var(--fg)}.site .f-day{display:grid;padding:10px 4px;text-align:center;border-radius:min(var(--r),14px);background:var(--accent);color:var(--on);font-size:12px}.site .f-day b{font-size:32px;line-height:1.1}.site .f-events p{font-size:14px;color:var(--mute)}
.site .f-pill{padding:3px 14px;border-radius:99px;background:var(--sub);color:var(--onsub);font-size:13px;font-weight:700}
.site .f-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:32px 56px;max-width:960px;margin:0 auto}.site .f-menu>div{padding:0;border:0;background:none;color:inherit}.site .f-menu h3{margin-bottom:14px;padding-bottom:8px;border-bottom:2px solid var(--ac);font-size:21px;text-align:center}.site .f-menu ul{list-style:none}.site .f-menu li{display:flex;align-items:baseline;gap:10px;padding:8px 0}.site .f-menu li i{flex:1;min-width:20px;border-bottom:2px dotted var(--line)}.site .f-menu li b{white-space:nowrap}
.site .bx .f-menu>div{padding:28px}.site .f-foot{margin-top:28px;text-align:center;font-size:13px;opacity:.75}
.site .f-dishes>div>.ph{border-radius:var(--r) var(--r) 0 0}.site .f-in{padding:20px 22px 22px}.site .f-in p{font-size:14px;margin-top:6px;color:var(--mute)}.site .f-line{display:flex;justify-content:space-between;align-items:center;margin-top:12px}.site .f-line b{font-size:21px;color:var(--accent)}.site .f-hot{display:flex}.site .f-hot svg{width:22px;fill:none;stroke:var(--mute);stroke-width:1.500;opacity:.5}.site .f-hot .is-on{fill:#d8331f;stroke:#d8331f;opacity:1}
.site .f-board{max-width:640px;margin:0 auto;padding:44px 40px;text-align:center;color:#f5f2e8;background:radial-gradient(circle at 30% 20%,rgb(255 255 255/.09),transparent 50%),#2c3a34;border:14px solid #9a6b3f;border-radius:6px;box-shadow:0 14px 30px rgb(0 0 0/.22),inset 0 0 0 2px rgb(0 0 0/.25)}
.site .f-board small{letter-spacing:.16em;font-size:14px;color:#f4cf6a}.site .f-board h2{margin:4px 0 18px;padding-bottom:14px;border-bottom:2px dashed rgb(255 255 255/.5);color:inherit}.site .f-board p{font-size:20px;line-height:2.1}.site .f-board em{display:block;margin-top:18px;font-style:normal;font-size:14px;color:#ffb9a8}
.site .f-kodawari{display:grid;gap:48px}.site .f-kodawari>div{display:grid;grid-template-columns:repeat(12,1fr);align-items:center}.site .f-kodawari .ph{grid-area:1/1/2/8;aspect-ratio:16/10}.site .f-kodawari .u-box{position:relative;z-index:1;grid-area:1/7/2/13;padding:36px;border-radius:var(--r);background:var(--card);color:var(--fg);box-shadow:0 10px 34px rgb(0 0 0/.1)}
.site .f-kodawari>div:nth-child(2n) .ph{grid-area:1/6/2/13}.site .f-kodawari>div:nth-child(2n) .u-box{grid-area:1/1/2/7}.site .f-kodawari i{display:block;font-style:normal;font-weight:700;font-size:44px;line-height:1.1;color:var(--accent)}.site .f-kodawari h3{font-size:23px;margin-bottom:8px}
.site .f-course>div{padding:36px 28px;border-radius:var(--r);background:var(--card);color:var(--fg);text-align:center;border-top:6px solid var(--accent)}.site .f-course b{display:block;font-size:32px;line-height:1.5}.site .f-course small{color:var(--mute);font-size:14px}.site .f-course p{margin-top:16px;padding-top:16px;border-top:1px solid var(--rule);line-height:2.200}.site .f-mid{text-align:center}
.site .f-order>div{padding:30px 24px;border-radius:var(--r);background:var(--card);color:var(--fg);border:1px solid var(--rule);text-align:center}.site .f-order .ico{width:56px;margin:0 auto 10px;color:var(--accent)}.site .f-order .btn{margin-top:18px;padding:10px 24px}
.site .f-shop{display:grid;grid-template-columns:1fr 1fr;padding:0;overflow:hidden;border-radius:var(--r);background:var(--card);color:var(--fg)}.site .f-shop>.ph{height:100%;min-height:300px;aspect-ratio:auto;border-radius:0}.site .f-shop>div:last-child{padding:36px}.site .f-shop h3{font-size:24px}.site .f-shop dl{margin-top:12px}.site .f-shop dl>div{display:grid;grid-template-columns:22px 84px 1fr;gap:12px;align-items:start;padding:11px 0;border-bottom:1px solid var(--rule);font-size:15px}.site .f-shop .ico{width:22px;margin-top:3px;color:var(--accent)}.site .f-shop dt{font-weight:700}
.site :is(.f-order,.f-shop) .btn{background:var(--accent);color:var(--on)}
.site .f-pop{display:grid;grid-template-columns:1fr 150px;gap:36px;align-items:end;max-width:820px;margin:0 auto}.site .f-say{position:relative;padding:32px 36px;background:#fff6b8;color:#2b2417;border-radius:18px;rotate:-1.200deg;box-shadow:0 8px 20px rgb(0 0 0/.13)}.site .f-say::after{content:"";position:absolute;right:-22px;bottom:40px;border:14px solid transparent;border-left:24px solid #fff6b8;border-right:0}.site .f-say h2{display:inline-block;color:inherit}.site .f-say p{margin-top:16px}
.site .f-who{text-align:center;font-weight:700}.site .f-who .ph{aspect-ratio:1;border-radius:50%;margin-bottom:8px}
.site :is([class^=f-],[class*=" f-"]) .ico{display:block;height:auto;fill:none;stroke:currentColor;stroke-width:1.600;stroke-linecap:round;stroke-linejoin:round}
@container (max-width:900px){.site .f-festa h1{font-size:48px}.site .f-dish h1{font-size:40px}.site :is(.f-festa,.f-dish){padding:56px 32px}}
@container (max-width:640px){.site :is(.f-festa,.f-dish){grid-template-columns:minmax(0,1fr);gap:44px;padding:48px 24px 56px;min-height:0}.site .f-festa h1{font-size:42px}.site .f-dish h1{font-size:34px}.site .f-burst{width:8em}.site .f-burst b{font-size:17px}.site .f-burst span{font-size:11px}.site .f-show .f-burst{right:-8px}
.site .f-coupon>div{padding:20px 16px}.site .f-big b{font-size:21px}.site .f-stamps{padding:22px 16px}.site .f-stamps ol{gap:9px}.site .f-ranks li{grid-template-columns:40px 92px 1fr;gap:12px;padding:12px}
.site .f-entry li+li::before{display:none}.site .f-posts{grid-template-columns:repeat(2,1fr)}.site .f-events>div{grid-template-columns:76px 1fr;gap:14px}.site .f-pill{grid-column:2;justify-self:start}
.site .f-kodawari>div,.site .f-kodawari>div:nth-child(2n){grid-template-columns:minmax(0,1fr)}.site .f-kodawari>div:nth-child(n) :is(.ph,.u-box){grid-area:auto}.site .f-kodawari .u-box{margin:-32px 14px 0;padding:24px}.site .f-board{padding:30px 18px;border-width:10px}
.site .f-shop{grid-template-columns:minmax(0,1fr)}.site .f-shop>.ph{height:auto;min-height:0;aspect-ratio:16/10}.site .f-shop>div:last-child{padding:24px}.site .f-pop{grid-template-columns:minmax(0,1fr)}.site .f-who{justify-self:end;width:104px}.site .f-say::after{right:44px;bottom:-22px;border:14px solid transparent;border-top:24px solid #fff6b8;border-bottom:0}}
@media (prefers-reduced-motion:reduce){.site .f-conf i,.site .f-plate>i{animation:none!important}.site .f-conf i{top:auto;bottom:8%}}
`;
  B.siteFun = siteFun;
})();
