// サイト制作のパーツ。編集画面（builder.js）と書き出したサイトの両方がこの定義を使う
// パーツを増やすときは PARTS に1つ足すだけでよい（一覧・設定欄・書き出しに自動で反映される）
(() => {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- 設定欄のパーツ ---------- */
  const text = (key, label) => ({ type: 'text', key, label });
  const area = (key, label) => ({ type: 'area', key, label });
  const image = (key, label) => ({ type: 'image', key, label });
  const link = (key, label) => ({ type: 'link', key, label });
  const toggle = (key, label) => ({ type: 'toggle', key, label });
  const select = (key, label, options) => ({ type: 'select', key, label, options });
  const list = (key, label, item, fields) => ({ type: 'list', key, label, item, fields });
  const tone = select('tone', '背景', [['plain', 'なし'], ['soft', 'うすい色'], ['accent', 'メイン'], ['sub', 'サブ'], ['dark', '黒']]);
  const cols = select('cols', '横に並べる数', [['2', '2つ'], ['3', '3つ'], ['4', '4つ']]);
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

  /* ---------- 見た目のパーツ ---------- */
  // c = { T: 文字, I: 写真, B: ボタン, href, edit, src }（builder.js が用意する）
  const head = (c, p) => `<header class="s-head">${c.T('title', 'h2')}${p.lead === undefined ? '' : c.T('lead', 'p')}</header>`;

  const PARTS = {
    slider: {
      name: 'スライダー', group: 'ファーストビュー', hint: '写真が切り替わる', photos: 'slides', wide: true,
      icon: '<rect x="3" y="5" width="34" height="18"/><path d="M8 14l3-3M8 14l3 3M32 14l-3-3M32 14l-3 3"/><circle cx="16" cy="27" r="1"/><circle cx="20" cy="27" r="1"/><circle cx="24" cy="27" r="1"/>',
      make: () => ({ title: 'ここに大きな見出しが入ります', lead: '誰に、何を届けるページなのかを短く書きます', button: '詳しく見る', to: '#', motion: 'slide', sec: '5', height: 'm', slides: times(3, () => ({ img: '' })) }),
      fields: [
        list('slides', '写真', () => ({ img: '' }), [image('img', '写真')]),
        area('title', '見出し'), area('lead', '説明'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'),
        select('motion', '切り替え方', [['slide', '横に流れる'], ['fade', 'ふわっと変わる']]),
        select('sec', '自動で切り替え', [['0', 'しない'], ['3', '3秒ごと'], ['5', '5秒ごと'], ['8', '8秒ごと']]),
        select('height', '高さ', [['s', '低め'], ['m', 'ふつう'], ['l', '高め']]),
      ],
      render: (p, c) => `<div class="s-slider is-${p.motion} h-${p.height}" data-slider data-sec="${esc(p.sec)}">
        <div class="track">${p.slides.map((_, i) => `<div class="slide">${c.I(`slides.${i}.img`, `写真 ${i + 1}`)}</div>`).join('')}</div>
        <div class="over">${c.T('title', 'h1')}${c.T('lead', 'p')}${c.B('button', 'to')}</div>
        ${p.slides.length > 1 ? `<button type="button" class="arrow prev" data-go="-1" aria-label="前の写真">‹</button><button type="button" class="arrow next" data-go="1" aria-label="次の写真">›</button>
        <div class="dots">${p.slides.map((_, i) => `<button type="button" data-dot="${i}" aria-label="${i + 1}枚目の写真"></button>`).join('')}</div>` : ''}</div>`,
    },
    hero: {
      name: '写真と見出し', group: 'ファーストビュー', hint: '1枚で印象づける', wide: true,
      icon: '<rect x="3" y="5" width="34" height="20"/><path d="M7 11h11M7 15h9M7 20h6M21 5v20M24 21l4-6 3 4 2-2 4 4"/>',
      make: () => ({ layout: 'split', title: 'ここに大きな見出しが入ります', lead: '誰に、何を届けるページなのかを短く書きます', button: '詳しく見る', to: '#', img: '' }),
      fields: [select('layout', '並べ方', [['split', '左右に分ける'], ['cover', '写真を全面に'], ['plain', '文字だけ']]), area('title', '見出し'), area('lead', '説明'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), image('img', '写真')],
      render: (p, c) => `<div class="s-hero is-${p.layout}"><div class="copy">${c.T('title', 'h1')}${c.T('lead', 'p')}${c.B('button', 'to')}</div>${p.layout === 'plain' ? '' : c.I('img', 'メインの写真')}</div>`,
    },

    text: {
      name: '文章', group: '内容を伝える', hint: '見出しと本文',
      icon: '<path d="M8 7h16M8 13h24M8 17h24M8 21h18"/>',
      make: () => ({ tone: 'plain', align: 'center', title: '見出しが入ります', body: 'ここに本文が入ります。伝えたいことを、2〜3文でまとめると読みやすくなります。' }),
      fields: [area('title', '見出し'), area('body', '本文'), select('align', '文字の位置', [['center', '中央'], ['left', '左']]), tone],
      render: (p, c) => `<div class="s-text is-${p.align}">${c.T('title', 'h2')}${c.T('body', 'p')}</div>`,
    },
    media: {
      name: '写真と文章', group: '内容を伝える', hint: '横に並べる',
      icon: '<rect x="4" y="7" width="15" height="16"/><path d="M23 10h13M23 15h13M23 20h8"/>',
      make: () => ({ tone: 'plain', side: 'left', title: '見出しが入ります', body: 'ここに説明が入ります。写真とあわせて伝えたいことを書きます。', button: '', to: '#', img: '' }),
      fields: [image('img', '写真'), select('side', '写真の位置', [['left', '左'], ['right', '右']]), area('title', '見出し'), area('body', '本文'), text('button', 'ボタンの文字（空なら非表示）'), link('to', 'ボタンのリンク先'), tone],
      render: (p, c) => `<div class="s-media is-${p.side}">${c.I('img', '写真')}<div class="copy">${c.T('title', 'h2')}${c.T('body', 'p')}${c.B('button', 'to')}</div></div>`,
    },
    features: {
      name: '特徴', group: '内容を伝える', hint: '選ばれる理由',
      icon: '<path d="M4 9h9M4 13h9M4 17h6M16 9h9M16 13h9M16 17h6M28 9h9M28 13h9M28 17h6"/>',
      make: () => ({ tone: 'soft', cols: '3', title: '選ばれる理由', items: times(3, (i) => ({ title: `特徴 ${i + 1}`, body: 'ここに特徴の説明が入ります。' })) }),
      fields: [text('title', '見出し'), list('items', '特徴', () => ({ title: '特徴', body: 'ここに特徴の説明が入ります。' }), [text('title', '名前'), area('body', '説明')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-features">${p.items.map((_, i) => `<div>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>`,
    },
    cards: {
      name: '商品・サービス', group: '内容を伝える', hint: '写真つきの一覧', photos: 'items',
      icon: '<rect x="4" y="6" width="9" height="9"/><rect x="16" y="6" width="9" height="9"/><rect x="28" y="6" width="9" height="9"/><path d="M4 19h9M16 19h9M28 19h9M4 23h6M16 23h6M28 23h6"/>',
      make: () => ({ tone: 'plain', cols: '3', title: 'サービス', items: times(3, (i) => ({ img: '', title: `サービス ${i + 1}`, body: 'ここに説明が入ります。' })) }),
      fields: [text('title', '見出し'), list('items', '項目', () => ({ img: '', title: 'サービス', body: 'ここに説明が入ります。' }), [image('img', '写真'), text('title', '名前'), area('body', '説明')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-cards">${p.items.map((_, i) => `<div>${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>`,
    },
    gallery: {
      name: 'ギャラリー', group: '内容を伝える', hint: '写真を並べる', photos: 'items',
      icon: '<rect x="4" y="5" width="10" height="9"/><rect x="16" y="5" width="10" height="9"/><rect x="28" y="5" width="9" height="9"/><rect x="4" y="16" width="10" height="9"/><rect x="16" y="16" width="10" height="9"/><rect x="28" y="16" width="9" height="9"/>',
      make: () => ({ tone: 'plain', cols: '3', title: 'ギャラリー', items: times(6, () => ({ img: '' })) }),
      fields: [text('title', '見出し'), list('items', '写真', () => ({ img: '' }), [image('img', '写真')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-gallery">${p.items.map((_, i) => c.I(`items.${i}.img`, '写真')).join('')}</div>`,
    },
    video: {
      name: '動画', group: '内容を伝える', hint: 'YouTubeを載せる',
      icon: '<rect x="6" y="5" width="28" height="20"/><path d="M17 10v10l8-5z"/>',
      make: () => ({ tone: 'plain', title: '動画で見る', url: '' }),
      fields: [text('title', '見出し'), text('url', 'YouTubeのURL'), tone],
      render: (p, c) => {
        const id = String(p.url).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1];
        return `${head(c, p)}<div class="s-video">${id ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="動画" allowfullscreen></iframe>` : '<span>YouTubeのURLを入れると、ここに動画が出ます</span>'}</div>`;
      },
    },

    stats: {
      name: '数字で見る', group: '信頼を伝える', hint: '実績を数字で',
      icon: '<path d="M7 9v10M5 10l2-1M17 9h5v5h-5v5h5M29 9h5v10h-5M30 14h4"/>',
      make: () => ({ tone: 'accent', up: true, title: '数字で見る', items: times(3, () => ({ num: '00', unit: '件', label: '何の数字かを書きます' })) }),
      fields: [text('title', '見出し'), list('items', '数字', () => ({ num: '00', unit: '件', label: '何の数字かを書きます' }), [text('num', '数字'), text('unit', '単位'), text('label', '説明')]), toggle('up', '表示されたときに数字が増えていく'), tone],
      render: (p, c) => `${head(c, p)}<div class="s-stats" ${p.up ? 'data-up' : ''}>${p.items.map((_, i) => `<div><b>${c.T(`items.${i}.num`, 'span')}<small>${c.T(`items.${i}.unit`, 'span')}</small></b>${c.T(`items.${i}.label`, 'p')}</div>`).join('')}</div>`,
    },
    voices: {
      name: 'お客様の声', group: '信頼を伝える', hint: '感想を載せる', photos: 'items',
      icon: '<path d="M5 6h30v14H18l-6 5v-5H5zM11 11h18M11 15h12"/>',
      make: () => ({ tone: 'soft', cols: '2', title: 'お客様の声', items: times(2, () => ({ img: '', body: 'ここにお客様の感想が入ります。', name: 'お名前・ご職業など' })) }),
      fields: [text('title', '見出し'), list('items', '声', () => ({ img: '', body: 'ここにお客様の感想が入ります。', name: 'お名前・ご職業など' }), [image('img', '顔写真'), area('body', '感想'), text('name', 'お名前')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-voices">${p.items.map((_, i) => `<figure><blockquote>${c.T(`items.${i}.body`, 'p')}</blockquote><figcaption>${c.I(`items.${i}.img`, '')}${c.T(`items.${i}.name`, 'span')}</figcaption></figure>`).join('')}</div>`,
    },
    logos: {
      name: 'ロゴ一覧', group: '信頼を伝える', hint: '取引先や掲載先', photos: 'items',
      icon: '<rect x="4" y="11" width="9" height="7"/><circle cx="20" cy="14.500" r="4"/><path d="M27 18l5-8 5 8z"/>',
      make: () => ({ tone: 'plain', title: 'お取引先', items: times(5, () => ({ img: '' })) }),
      fields: [text('title', '見出し'), list('items', 'ロゴ', () => ({ img: '' }), [image('img', 'ロゴ')]), tone],
      render: (p, c) => `${head(c, p)}<div class="s-logos">${p.items.map((_, i) => c.I(`items.${i}.img`, 'ロゴ')).join('')}</div>`,
    },
    news: {
      name: 'お知らせ', group: '信頼を伝える', hint: '日付つきの一覧',
      icon: '<path d="M5 8h7M16 8h19M5 12h30M5 16h7M16 16h19M5 20h30M5 24h7M16 24h15"/>',
      make: () => ({ tone: 'plain', title: 'お知らせ', items: times(3, () => ({ date: '0000.00.00', title: 'お知らせの見出しが入ります' })) }),
      fields: [text('title', '見出し'), list('items', 'お知らせ', () => ({ date: '0000.00.00', title: 'お知らせの見出しが入ります' }), [text('date', '日付'), text('title', '内容')]), tone],
      render: (p, c) => `${head(c, p)}<dl class="s-rows">${p.items.map((_, i) => `<div>${c.T(`items.${i}.date`, 'dt')}${c.T(`items.${i}.title`, 'dd')}</div>`).join('')}</dl>`,
    },
    company: {
      name: '会社概要', group: '信頼を伝える', hint: '項目の表',
      icon: '<rect x="5" y="5" width="30" height="20"/><path d="M5 10h30M5 15h30M5 20h30M15 5v20"/>',
      make: () => ({ tone: 'plain', title: '会社概要', items: ['会社名', '代表者', '設立', '所在地', '事業内容'].map((k) => ({ key: k, value: 'ここに入ります' })) }),
      fields: [text('title', '見出し'), list('items', '項目', () => ({ key: '項目', value: 'ここに入ります' }), [text('key', '項目名'), area('value', '内容')]), tone],
      render: (p, c) => `${head(c, p)}<dl class="s-rows">${p.items.map((_, i) => `<div>${c.T(`items.${i}.key`, 'dt')}${c.T(`items.${i}.value`, 'dd')}</div>`).join('')}</dl>`,
    },

    steps: {
      name: 'ご利用の流れ', group: '行動につなげる', hint: '順番に説明する',
      icon: '<circle cx="8" cy="12" r="4"/><circle cx="20" cy="12" r="4"/><circle cx="32" cy="12" r="4"/><path d="M12 12h4M24 12h4M4 21h8M16 21h8M28 21h8"/>',
      make: () => ({ tone: 'plain', title: 'ご利用の流れ', items: ['お問い合わせ', 'ご相談', 'スタート'].map((t) => ({ title: t, body: 'ここに説明が入ります。' })) }),
      fields: [text('title', '見出し'), list('items', '手順', () => ({ title: '手順', body: 'ここに説明が入ります。' }), [text('title', '名前'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<ol class="s-steps">${p.items.map((_, i) => `<li><i>${i + 1}</i><div>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div></li>`).join('')}</ol>`,
    },
    price: {
      name: '料金表', group: '行動につなげる', hint: 'プランを比べる',
      icon: '<rect x="4" y="7" width="9" height="17"/><rect x="16" y="4" width="9" height="21"/><rect x="28" y="7" width="9" height="17"/><path d="M6 12h5M18 10h5M30 12h5"/>',
      make: () => ({ tone: 'soft', cols: '3', title: '料金', items: times(3, (i) => ({ name: `プラン ${i + 1}`, price: '0,000円', body: '含まれる内容\n含まれる内容\n含まれる内容', main: i === 1 })) }),
      fields: [text('title', '見出し'), list('items', 'プラン', () => ({ name: 'プラン', price: '0,000円', body: '含まれる内容', main: false }), [text('name', '名前'), text('price', '金額'), area('body', '内容（1行に1つ）'), toggle('main', 'おすすめとして目立たせる')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-price">${p.items.map((it, i) => `<div class="${it.main ? 'is-main' : ''}">${c.T(`items.${i}.name`, 'h3')}${c.T(`items.${i}.price`, 'b')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>`,
    },
    faq: {
      name: 'よくある質問', group: '行動につなげる', hint: '開いて答えを見る',
      icon: '<path d="M5 7h26M5 14h26M5 21h26M33 6l2 2 2-2M33 13l2 2 2-2M33 20l2 2 2-2"/>',
      make: () => ({ tone: 'plain', title: 'よくある質問', items: times(3, () => ({ q: '質問が入りますか？', a: 'ここに答えが入ります。' })) }),
      fields: [text('title', '見出し'), list('items', '質問', () => ({ q: '質問が入りますか？', a: 'ここに答えが入ります。' }), [text('q', '質問'), area('a', '答え')]), tone],
      render: (p, c) => `${head(c, p)}<div class="s-faq">${p.items.map((_, i) => (c.edit
        ? `<div class="qa">${c.T(`items.${i}.q`, 'h3')}${c.T(`items.${i}.a`, 'p')}</div>`
        : `<details class="qa"><summary>${c.T(`items.${i}.q`, 'span')}</summary>${c.T(`items.${i}.a`, 'p')}</details>`)).join('')}</div>`,
    },
    cta: {
      name: 'ボタンの帯', group: '行動につなげる', hint: '申し込みへ誘導',
      icon: '<rect x="3" y="7" width="34" height="16"/><path d="M12 12h16"/><rect x="14" y="16" width="12" height="4"/>',
      make: () => ({ tone: 'accent', title: 'まずはお気軽にご相談ください', lead: 'ここに一言そえます', button: 'お問い合わせ', to: '#' }),
      fields: [area('title', '見出し'), area('lead', '一言'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), tone],
      render: (p, c) => `<div class="s-cta">${c.T('title', 'h2')}${c.T('lead', 'p')}${c.B('button', 'to')}</div>`,
    },
    form: {
      name: 'お問い合わせ', group: '行動につなげる', hint: '入力フォーム',
      note: 'いまは見た目だけです。送信先（メールなど）とのつなぎ方は、これから決めます。',
      icon: '<rect x="6" y="5" width="28" height="4"/><rect x="6" y="12" width="28" height="7"/><rect x="14" y="22" width="12" height="4"/>',
      make: () => ({ tone: 'soft', title: 'お問い合わせ', button: '送信する', items: [{ label: 'お名前', kind: 'text', need: true }, { label: 'メールアドレス', kind: 'email', need: true }, { label: 'お問い合わせ内容', kind: 'area', need: true }] }),
      fields: [text('title', '見出し'), list('items', '入力欄', () => ({ label: '項目名', kind: 'text', need: false }), [text('label', '項目名'), select('kind', '種類', [['text', '1行'], ['area', '長い文章'], ['email', 'メール'], ['tel', '電話番号'], ['date', '日付']]), toggle('need', '必須にする')]), text('button', 'ボタンの文字'), tone],
      render: (p, c) => `${head(c, p)}<form class="s-form">${p.items.map((it, i) => {
        const attrs = `${it.need ? 'required' : ''} ${c.edit ? 'tabindex="-1"' : ''} aria-label="${esc(it.label)}"`;
        return `<div>${c.T(`items.${i}.label`, 'span')}${it.need ? '<em>必須</em>' : ''}${it.kind === 'area' ? `<textarea rows="5" ${attrs}></textarea>` : `<input type="${esc(it.kind)}" ${attrs}>`}</div>`;
      }).join('')}<button type="${c.edit ? 'button' : 'submit'}" class="btn" ${c.M('button')}>${c.T('button', 'span', true)}</button><p class="sent" role="status"></p></form>`,
    },
    map: {
      name: 'アクセス', group: '行動につなげる', hint: '地図と住所',
      icon: '<path d="M4 8l10-3 12 3 10-3v18l-10 3-12-3-10 3zM14 5v18M26 8v18"/>',
      make: () => ({ tone: 'plain', title: 'アクセス', img: '', body: '住所が入ります\n最寄り駅からの道順が入ります', address: '' }),
      fields: [text('title', '見出し'), image('img', '地図や外観の写真'), area('body', '住所・道順'), text('address', '「地図で見る」で開く住所（空なら非表示）'), tone],
      render: (p, c) => `${head(c, p)}<div class="s-media is-left">${c.I('img', '地図や外観の写真')}<div class="copy">${c.T('body', 'p')}${p.address ? `<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.address)}">地図で見る</a>` : ''}</div></div>`,
    },
  };

  /* ---------- ヘッダー・フッター ---------- */
  const HEADER = {
    name: 'ヘッダー',
    fields: [
      text('name', 'サイト名'), image('logo', 'ロゴ画像（あれば名前の代わりに表示）'),
      { ...list('menu', 'グローバルメニュー', () => ({ label: 'メニュー', to: '#' }), [text('label', '名前'), link('to', 'リンク先')]), auto: true },
      text('button', '右端のボタン（空なら非表示）'), link('to', 'ボタンのリンク先'),
      select('layout', '並べ方', [['side', '左にロゴ・右にメニュー'], ['center', '中央にロゴ・下にメニュー']]),
      toggle('sticky', 'スクロールしても上に残す'),
    ],
    render: (p, c) => `<div class="s-top is-${p.layout}"><a class="logo" href="${c.home}">${p.logo && c.src(p.logo) ? `<img src="${esc(c.src(p.logo))}" alt="${esc(p.name)}">` : c.T('name', 'span')}</a>
      <button type="button" class="burger" aria-label="メニューを開く" aria-expanded="false"><i></i><i></i></button>
      <nav>${p.menu.map((m, i) => `<a href="${c.href(m.to)}">${c.T(`menu.${i}.label`, 'span')}</a>`).join('')}${c.B('button', 'to')}</nav></div>`,
  };
  const FOOTER = {
    name: 'フッター',
    fields: [
      text('name', 'サイト名'), area('note', '住所や連絡先など'),
      { ...list('menu', 'フッターのメニュー', () => ({ label: 'メニュー', to: '#' }), [text('label', '名前'), link('to', 'リンク先')]), auto: true },
      text('copy', 'コピーライト'),
      tone,
    ],
    render: (p, c) => `<div class="s-bottom"><div>${c.T('name', 'b')}${c.T('note', 'p')}</div><nav>${p.menu.map((m, i) => `<a href="${c.href(m.to)}">${c.T(`menu.${i}.label`, 'span')}</a>`).join('')}</nav>${c.T('copy', 'small')}</div>`,
  };

  // 配色と動きは builder-more.js にある
  const THEME = [
    select('font', '文字の種類', [['gothic', 'ゴシック'], ['mincho', '明朝'], ['round', '丸ゴシック']]),
    select('radius', '角の丸み', [['0', 'なし'], ['8', '少し'], ['20', '大きく']]),
  ];

  // 選んだ直後に並ぶ、おすすめの構成
  const STARTERS = {
    lp: [{ name: 'トップ', file: 'index.html', blocks: ['slider', 'text', 'features', 'media', 'voices', 'price', 'steps', 'faq', 'form'] }],
    site: [
      { name: 'ホーム', file: 'index.html', blocks: ['slider', 'text', 'cards', 'news', 'cta'] },
      { name: '私たちについて', file: 'about.html', blocks: ['hero', 'media', 'stats', 'company'] },
      { name: 'サービス', file: 'service.html', blocks: ['hero', 'cards', 'steps', 'faq', 'cta'] },
      { name: 'お問い合わせ', file: 'contact.html', blocks: ['form', 'map'] },
    ],
  };

  /* ---------- 書き出したサイトでも動く処理 ---------- */
  // この関数は文字列にしてサイトへ埋め込むため、外の変数を使わない
  function siteRuntime(root, live) {
    root.querySelectorAll('[data-slider]').forEach((el) => {
      const slides = [...el.querySelectorAll('.slide')];
      const dots = [...el.querySelectorAll('[data-dot]')];
      const track = el.querySelector('.track');
      if (!slides.length) return;
      let now = Math.min(Number(el.dataset.now) || 0, slides.length - 1);
      let timer = 0;
      const show = (next) => {
        now = (next + slides.length) % slides.length;
        el.dataset.now = now;
        if (el.classList.contains('is-slide')) track.style.transform = `translateX(${-100 * now}%)`;
        slides.forEach((s, i) => s.classList.toggle('is-on', i === now));
        dots.forEach((d, i) => d.classList.toggle('is-on', i === now));
      };
      const play = () => {
        clearInterval(timer);
        const sec = Number(el.dataset.sec);
        if (!live || !sec || slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        timer = setInterval(() => { if (el.isConnected) show(now + 1); else clearInterval(timer); }, sec * 1000);
      };
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-go], [data-dot]');
        if (!b) return;
        show(b.dataset.go ? now + Number(b.dataset.go) : Number(b.dataset.dot));
        play();
      });
      show(now);
      play();
    });
    root.querySelectorAll('.burger').forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-expanded', String(b.closest('.s-top').classList.toggle('is-open')));
    }));
    if (!live) return;
    root.querySelectorAll('.s-form').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      f.querySelector('.sent').textContent = '送信先がまだ設定されていないため、送信されていません。';
    }));
  }

  /* ---------- 作るサイトの見た目 ---------- */
  const SITE_CSS = `
.site{--bg:#fff;--fg:#1b1b1b;container-type:inline-size;background:var(--bg);color:var(--fg);font-size:16px;line-height:1.9;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
.site,.site .sec,.site .site-top,.site .site-bottom{--mute:color-mix(in srgb,var(--fg) 68%,var(--bg));--soft:color-mix(in srgb,var(--accent) 9%,var(--bg));--rule:color-mix(in srgb,var(--fg) 16%,transparent);--card:var(--bg)}
.site.font-gothic{font-family:"Hiragino Sans","Noto Sans JP","Yu Gothic",system-ui,sans-serif}
.site.font-mincho{font-family:"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif}
.site.font-round{font-family:"Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Hiragino Sans",sans-serif}
.site *{box-sizing:border-box;margin:0;padding:0}
.site a{color:inherit;text-decoration:none}
.site img{display:block;max-width:100%}
.site{overflow-x:clip}.site [data-moved]{translate:var(--mx) var(--my)}.site span[data-moved]{display:inline-block}
.site button,.site input,.site textarea{font:inherit;color:inherit}
.site button{cursor:pointer;border:0;background:none}
.site h1,.site h2,.site h3{line-height:1.5;font-weight:700;text-wrap:balance;white-space:pre-line}
.site p,.site dd{white-space:pre-line}
.site .sec{padding:88px 40px;scroll-margin-top:72px}
.site .sec.is-wide{padding:0}
.site .in{max-width:1080px;margin:0 auto}
.site .is-wide>.in{max-width:none}
.site .tone-soft{background:var(--soft)}
.site .tone-accent{background:var(--accent);color:var(--on)}
.site .tone-dark{background:#161616;color:#f3f3f3}
.site .s-head{text-align:center;margin-bottom:48px}
.site h2{font-size:30px}
.site h3{font-size:18px}
.site .btn{display:inline-block;margin-top:28px;padding:14px 34px;border-radius:var(--r);background:var(--accent);color:var(--on);font-weight:700;line-height:1.6}
.site .tone-accent .btn{background:var(--on);color:var(--accent)}
.site .btn:hover{opacity:.85}
.site .ph{position:relative;overflow:hidden;border-radius:var(--r);background:color-mix(in srgb,var(--fg) 8%,var(--bg));aspect-ratio:4/3}
.site .ph>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.site .grid{display:grid;gap:32px}
.site .c2{grid-template-columns:repeat(2,minmax(0,1fr))}.site .c3{grid-template-columns:repeat(3,minmax(0,1fr))}.site .c4{grid-template-columns:repeat(4,minmax(0,1fr))}
.site .s-slider{position:relative;overflow:hidden;height:620px;color:#fff;background:#555}
.site .s-slider.h-s{height:440px}.site .s-slider.h-l{height:760px}
.site .track{display:flex;height:100%}
.site .is-slide .track{transition:transform .7s cubic-bezier(.3,.7,.2,1)}
.site .slide{flex:0 0 100%;height:100%}
.site .slide .ph{height:100%;aspect-ratio:auto;border-radius:0;background:#8b8b88}
.site .slide:nth-child(even) .ph{background:#777773}
.site .is-fade .track{display:block;position:relative}
.site .is-fade .slide{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 1s,visibility 1s}
.site .is-fade .slide.is-on{opacity:1;visibility:visible}
.site .over{position:absolute;inset:auto 0 0;padding:120px 88px 72px;background:linear-gradient(transparent,rgb(0 0 0/.55));pointer-events:none}
.site .over>*{pointer-events:auto;max-width:760px}
.site .over h1{font-size:46px;line-height:1.35}
.site .over p{margin-top:12px}
.site .arrow{position:absolute;top:50%;width:48px;height:48px;margin-top:-24px;border-radius:50%;background:rgb(255 255 255/.9);color:#1b1b1b;font-size:26px;line-height:44px}
.site .prev{left:20px}.site .next{right:20px}
.site .dots{position:absolute;bottom:24px;left:0;right:0;display:flex;justify-content:center;gap:4px}
.site .dots button{width:28px;height:24px;position:relative}
.site .dots button::after{content:"";position:absolute;left:4px;right:4px;top:11px;height:3px;background:#fff;opacity:.45}
.site .dots .is-on::after{opacity:1}
.site .s-hero{display:grid;min-height:560px}
.site .s-hero h1{font-size:44px;line-height:1.4}
.site .s-hero .copy{align-self:center;padding:72px 56px}
.site .s-hero .copy p{margin-top:16px;color:var(--mute)}
.site .s-hero .ph{border-radius:0;aspect-ratio:auto;min-height:320px}
.site .s-hero.is-split{grid-template-columns:1fr 1fr}
.site .s-hero.is-plain{min-height:420px;text-align:center}
.site .s-hero.is-cover>*{grid-area:1/1}
.site .s-hero.is-cover .ph{background:#777773}
.site .s-hero.is-cover .copy{position:relative;z-index:1;color:#fff;text-align:center;text-shadow:0 1px 16px rgb(0 0 0/.55);justify-self:center;max-width:860px}
.site .s-hero.is-cover .copy p{color:#fff}
.site .s-hero.is-cover .btn{text-shadow:none}
.site .s-text{max-width:720px;margin:0 auto}
.site .s-text.is-center{text-align:center}
.site .s-text p{margin-top:20px}
.site .s-media{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.site .s-media.is-right .ph{order:2}
.site .s-media h2{font-size:26px;margin-bottom:16px}
.site .s-features>div{padding:28px;border-radius:var(--r);background:var(--card);color:var(--fg)}
.site .tone-plain .s-features>div{padding:24px 0 0;border-radius:0;border-top:2px solid var(--accent)}
.site .s-features p,.site .s-cards p{margin-top:8px;font-size:15px}
.site .s-cards h3{margin-top:18px}
.site .s-gallery{gap:12px}
.site .s-video{max-width:860px;margin:0 auto;aspect-ratio:16/9;display:grid;place-items:center;text-align:center;padding:0;background:color-mix(in srgb,var(--fg) 8%,var(--bg));color:var(--mute);border-radius:var(--r);overflow:hidden}
.site .s-video iframe{width:100%;height:100%;border:0}
.site .s-stats{display:flex;flex-wrap:wrap;justify-content:center;gap:32px 72px;text-align:center}
.site .s-stats b{font-size:60px;line-height:1.2;font-variant-numeric:tabular-nums}
.site .s-stats small{font-size:20px;margin-left:4px}
.site .s-voices figure{display:flex;flex-direction:column;justify-content:space-between;gap:24px;padding:32px;background:var(--card);color:var(--fg);border-radius:var(--r)}
.site .tone-plain .s-voices figure{border:1px solid var(--rule)}
.site .s-voices figcaption{display:flex;align-items:center;gap:14px;font-size:14px}
.site .s-voices .ph{flex:none;width:52px;aspect-ratio:1;border-radius:50%}
.site .s-logos{display:flex;flex-wrap:wrap;justify-content:center;gap:20px}
.site .s-logos .ph{width:168px;aspect-ratio:2/1}
.site .s-logos .ph.has{background:none}
.site .s-logos .ph>img{object-fit:contain}
.site .s-rows{max-width:860px;margin:0 auto;border-top:1px solid var(--rule)}
.site .s-rows>div{display:grid;grid-template-columns:160px 1fr;gap:24px;padding:18px 4px;border-bottom:1px solid var(--rule)}
.site .s-rows dt{font-variant-numeric:tabular-nums;opacity:.75}
.site .s-steps{list-style:none;max-width:760px;margin:0 auto}
.site .s-steps li{position:relative;display:grid;grid-template-columns:44px 1fr;gap:24px;padding-bottom:36px}
.site .s-steps li:last-child{padding:0}
.site .s-steps li:not(:last-child)::before{content:"";position:absolute;left:21px;top:44px;bottom:0;width:2px;background:var(--rule)}
.site .s-steps i{width:44px;height:44px;border-radius:50%;background:var(--accent);color:var(--on);font-style:normal;font-weight:700;text-align:center;line-height:44px}
.site .tone-accent .s-steps i{background:var(--on);color:var(--accent)}
.site .s-steps h3{line-height:44px}
.site .s-price>div{padding:36px 28px;background:var(--card);color:var(--fg);border:1px solid var(--rule);border-radius:var(--r);text-align:center}
.site .s-price .is-main{border:3px solid var(--accent)}
.site .s-price b{display:block;font-size:32px;line-height:1.4;margin:8px 0 16px}
.site .s-price p{font-size:15px;line-height:2.2}
.site .s-faq{max-width:760px;margin:0 auto;border-top:1px solid var(--rule)}
.site .qa{padding:22px 4px;border-bottom:1px solid var(--rule)}
.site .qa summary{cursor:pointer;font-weight:700;font-size:17px}
.site .qa h3{font-size:17px}
.site .qa p{margin-top:10px}
.site .s-cta{text-align:center}
.site .s-cta p{margin-top:12px}
.site .s-form{max-width:620px;margin:0 auto;text-align:center}
.site .s-form>div{text-align:left;margin-bottom:22px}
.site .s-form>div>span{font-weight:700;font-size:15px}
.site .s-form em{margin-left:10px;font-style:normal;font-size:12px;color:#c8321e}
.site .s-form :is(input,textarea){display:block;width:100%;margin-top:6px;padding:12px 14px;border:1px solid var(--rule);border-radius:min(var(--r),10px);background:var(--bg);color:var(--fg)}
.site .s-form .btn{margin-top:12px}
.site .sent{margin-top:14px;font-size:14px}
.site .site-top{position:relative;z-index:3;background:var(--bg);color:var(--fg);border-bottom:1px solid var(--rule)}
.site .site-top.is-sticky{position:sticky;top:0}
.site .s-top{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:72px;padding:12px 40px}
.site .logo{font-weight:700;font-size:19px}
.site .logo img{height:40px;width:auto}
.site .s-top nav{display:flex;align-items:center;flex-wrap:wrap;gap:8px 28px;font-size:14px}
.site .s-top nav a:not(.btn):hover{color:var(--accent)}
.site .s-top .btn{margin:0;padding:9px 20px}
.site .s-top.is-center{flex-direction:column;gap:10px;padding-block:20px}
.site .burger{display:none;width:44px;height:44px;padding:12px 10px}
.site .burger i{display:block;height:2px;background:var(--fg);margin:4px 0}
.site .site-bottom{padding:56px 40px 32px}
.site .s-bottom{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:1fr auto;gap:32px;font-size:14px}
.site .s-bottom b{font-size:18px}
.site .s-bottom nav{display:grid;gap:4px;align-content:start}
.site .s-bottom small{grid-column:1/-1;padding-top:24px;opacity:.7;font-size:12px}
@container (max-width:900px){.site .c4,.site .c3{grid-template-columns:repeat(2,minmax(0,1fr))}.site .s-media{gap:32px}.site .over h1,.site .s-hero h1{font-size:36px}.site .s-hero .copy{padding:56px 40px}}
@container (max-width:640px){
.site [data-moved]{translate:var(--px) var(--py)}
.site .sec{padding:60px 20px}.site h2{font-size:24px}.site .s-head{margin-bottom:32px}
.site .c2,.site .c3,.site .c4,.site .s-media,.site .s-hero.is-split{grid-template-columns:minmax(0,1fr)}
.site .s-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}
.site .s-media.is-right .ph{order:0}
.site .s-slider,.site .s-slider.h-l{height:560px}.site .s-slider.h-s{height:400px}
.site .over{padding:100px 24px 60px}.site .over h1,.site .s-hero h1{font-size:29px}.site .arrow{display:none}
.site .s-hero .copy{padding:48px 24px}
.site .s-rows>div{grid-template-columns:1fr;gap:2px}
.site .s-logos .ph{width:130px}.site .s-stats b{font-size:46px}
.site .s-top,.site .s-top.is-center{flex-direction:row;flex-wrap:wrap;min-height:60px;padding:8px 20px}
.site .burger{display:block}
.site .s-top nav{display:none;flex:0 0 100%;flex-direction:column;align-items:stretch;gap:0;padding-bottom:16px;font-size:16px}
.site .s-top.is-open nav{display:flex}
.site .s-top nav a:not(.btn){padding:12px 0;border-bottom:1px solid var(--rule)}
.site .s-top .btn{margin-top:16px;text-align:center}
.site .s-bottom{grid-template-columns:1fr}}
`;

  window.__BUILDER__ = { PARTS, HEADER, FOOTER, THEME, STARTERS, SITE_CSS, siteRuntime, esc, h: { text, area, image, link, toggle, select, list, tone, cols, times, head } };
})();
