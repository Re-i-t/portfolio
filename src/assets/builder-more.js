// サイト制作ツールの追加分：部品・配色・動き。builder-parts.js の次に読み込む
(() => {
  const B = window.__BUILDER__;
  const { esc } = B;
  const { text, area, image, link, toggle, select, list, tone, cols, times, head } = B.h;
  const icon = (key, label) => ({ type: 'icon', key, label });
  const date = (key, label) => ({ type: 'date', key, label });
  const title = text('title', '見出し');

  const ICONS = {
    check: '<path d="M4 12.500l5 5L20 6.500"/>', star: '<path d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>',
    heart: '<path d="M12 20S3.500 14.800 3.500 8.900A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8.500 1.900C20.500 14.800 12 20 12 20z"/>', bolt: '<path d="M13 2L5 13.500h6L10 22l9-12h-6.500z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6zM8.500 12l2.500 2.500 4.500-5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.500V12l4 2.500"/>',
    yen: '<circle cx="12" cy="12" r="9"/><path d="M8.500 7.500L12 12l3.500-4.500M12 12v5M9 12.500h6M9 15h6"/>', chat: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l4 3.500V16h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', leaf: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-14 14M5 21c1-6 4-9 9-11"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M15.500 5a3.500 3.500 0 0 1 0 6.500M17.500 14.500c2.500.700 4 2.500 4 5.500"/>', pin: '<path d="M12 21s7-6.500 7-12A7 7 0 0 0 5 9c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',
    phone: '<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>', chart: '<path d="M4 20h16M6 20v-6M11 20V9M16 20V4"/>', gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7.500 4.500S11 4 12 7c1-3 4-4 4.500-2.500S15 7 12 7z"/>', bulb: '<path d="M9 18h6M10 21h4M8.500 15A6.500 6.500 0 1 1 15.500 15c-.500.600-.500 1.500-.500 3H9c0-1.500 0-2.400-.500-3z"/>',
  };
  const svg = (key) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key] ?? ICONS.check}</svg>`;
  const DAYS = ['月', '火', '水', '木', '金', '土', '日'];

  Object.assign(B.PARTS, {
    /* ---------- ファーストビュー ---------- */
    screen: {
      name: '画面を見せる', group: 'ファーストビュー', hint: 'アプリやサービス向け', wide: true,
      icon: '<path d="M12 5h16M15 9h10"/><rect x="8" y="14" width="24" height="13"/><path d="M8 18h24M11 16h1M14 16h1"/>',
      make: () => ({ badge: '新しいサービス', title: 'ここに大きな見出しが入ります', lead: '誰に、何を届けるサービスなのかを短く書きます', button: '無料で始める', to: '#', button2: '資料を見る', to2: '#', img: '' }),
      fields: [text('badge', '上の小さなラベル'), area('title', '見出し'), area('lead', '説明'), text('button', 'ボタン1の文字'), link('to', 'ボタン1のリンク先'), text('button2', 'ボタン2の文字'), link('to2', 'ボタン2のリンク先'), image('img', '画面の画像')],
      render: (p, c) => `<div class="s-screen"><div class="copy">${p.badge ? `<div class="badge">${c.T('badge', 'span')}</div>` : ''}${c.T('title', 'h1')}${c.T('lead', 'p')}<div class="pair">${c.B('button', 'to')}<div class="ghost">${c.B('button2', 'to2')}</div></div></div>${c.I('img', '画面の画像')}</div>`,
    },
    collage: {
      name: '写真を重ねる', group: 'ファーストビュー', hint: '3枚の写真で雰囲気を', wide: true, photos: 'slides',
      icon: '<path d="M4 10h11M4 14h9M4 18h7"/><rect x="18" y="5" width="12" height="13"/><rect x="26" y="13" width="10" height="11"/><rect x="17" y="17" width="8" height="8"/>',
      make: () => ({ title: 'ここに大きな見出しが入ります', lead: '誰に、何を届けるページなのかを短く書きます', button: '詳しく見る', to: '#', slides: times(3, () => ({ img: '' })) }),
      fields: [area('title', '見出し'), area('lead', '説明'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先'), list('slides', '写真（3枚まで表示）', () => ({ img: '' }), [image('img', '写真')])],
      render: (p, c) => `<div class="s-collage"><div class="copy">${c.T('title', 'h1')}${c.T('lead', 'p')}${c.B('button', 'to')}</div><div class="pile">${p.slides.slice(0, 3).map((_, i) => c.I(`slides.${i}.img`, '写真')).join('')}</div></div>`,
    },

    /* ---------- 内容を伝える ---------- */
    icons: {
      name: 'アイコンつき特徴', group: '内容を伝える', hint: '絵で伝わる特徴',
      icon: '<circle cx="8" cy="10" r="4"/><circle cx="20" cy="10" r="4"/><circle cx="32" cy="10" r="4"/><path d="M4 19h8M16 19h8M28 19h8M5 23h6M17 23h6M29 23h6"/>',
      make: () => ({ tone: 'plain', cols: '3', title: '特徴', items: ['bolt', 'shield', 'heart'].map((k, i) => ({ icon: k, title: `特徴 ${i + 1}`, body: 'ここに特徴の説明が入ります。' })) }),
      fields: [title, list('items', '特徴', () => ({ icon: 'star', title: '特徴', body: 'ここに特徴の説明が入ります。' }), [icon('icon', 'アイコン'), text('title', '名前'), area('body', '説明')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-icons">${p.items.map((it, i) => `<div>${svg(it.icon)}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>`,
    },
    checklist: {
      name: 'お悩みチェック', group: '内容を伝える', hint: 'こんな方におすすめ',
      icon: '<path d="M7 8l2 2 4-4M7 15l2 2 4-4M7 22l2 2 4-4M17 8h17M17 15h17M17 22h12"/>',
      make: () => ({ tone: 'soft', title: 'こんなお悩みはありませんか？', items: times(4, () => ({ title: 'ここにお悩みが入ります' })) }),
      fields: [title, list('items', '項目', () => ({ title: 'ここにお悩みが入ります' }), [text('title', '内容')]), tone],
      render: (p, c) => `${head(c, p)}<ul class="s-check">${p.items.map((_, i) => `<li>${svg('check')}${c.T(`items.${i}.title`, 'span')}</li>`).join('')}</ul>`,
    },
    carousel: {
      name: '横に流すカード', group: '内容を伝える', hint: '横にスクロールする一覧', photos: 'items',
      icon: '<rect x="3" y="7" width="13" height="15"/><rect x="19" y="7" width="13" height="15"/><path d="M36 7v15M35 25l2 0"/>',
      make: () => ({ tone: 'plain', title: 'ピックアップ', items: times(5, (i) => ({ img: '', title: `項目 ${i + 1}`, body: 'ここに説明が入ります。' })) }),
      fields: [title, list('items', '項目', () => ({ img: '', title: '項目', body: 'ここに説明が入ります。' }), [image('img', '写真'), text('title', '名前'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<div class="s-carousel" data-carousel><div class="rail" tabindex="0">${p.items.map((_, i) => `<div>${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div><div class="moves"><button type="button" data-move-by="-1" aria-label="前へ">‹</button><button type="button" data-move-by="1" aria-label="次へ">›</button></div></div>`,
    },
    tabs: {
      name: 'タブ切り替え', group: '内容を伝える', hint: '押して中身を変える', photos: 'items',
      icon: '<path d="M4 11V6h10v5M14 11V6h10v5M24 11V6h10v5M4 11h32v14H4z"/>',
      make: () => ({ tone: 'plain', title: '見出しが入ります', items: times(3, (i) => ({ tab: `タブ ${i + 1}`, img: '', title: '見出しが入ります', body: 'ここに説明が入ります。' })) }),
      fields: [title, list('items', 'タブ', () => ({ tab: 'タブ', img: '', title: '見出しが入ります', body: 'ここに説明が入ります。' }), [text('tab', 'タブの名前'), image('img', '写真'), text('title', '見出し'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<div class="s-tabs" data-tabs><div role="tablist">${p.items.map((_, i) => `<div role="tab" tabindex="0" data-tab="${i}">${c.T(`items.${i}.tab`, 'span')}</div>`).join('')}</div>${p.items.map((_, i) => `<div class="pane s-media is-left">${c.I(`items.${i}.img`, '写真')}<div class="copy">${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div></div>`).join('')}</div>`,
    },
    compare: {
      name: 'ビフォーアフター', group: '内容を伝える', hint: 'つまみで見比べる',
      icon: '<rect x="4" y="6" width="32" height="18"/><path d="M20 3v24M17 15l-3 0M23 15l3 0"/><circle cx="20" cy="15" r="3"/>',
      make: () => ({ tone: 'plain', title: 'ビフォーアフター', before: '', after: '', labelA: 'ビフォー', labelB: 'アフター' }),
      fields: [title, image('before', '前の写真'), text('labelA', '前の写真のラベル'), image('after', '後の写真'), text('labelB', '後の写真のラベル'), tone],
      render: (p, c) => `${head(c, p)}<div class="s-compare" data-compare><div class="after">${c.I('after', '後の写真')}<div class="tag">${c.T('labelB', 'span')}</div></div><div class="before">${c.I('before', '前の写真')}<div class="tag">${c.T('labelA', 'span')}</div></div><i></i><input type="range" min="0" max="100" value="50" aria-label="見比べる位置"></div>`,
    },
    timeline: {
      name: '年表・沿革', group: '内容を伝える', hint: '歩みを順にたどる',
      icon: '<path d="M10 4v22M16 8h18M16 15h14M16 22h18"/><circle cx="10" cy="8" r="2"/><circle cx="10" cy="15" r="2"/><circle cx="10" cy="22" r="2"/>',
      make: () => ({ tone: 'plain', title: '沿革', items: times(4, () => ({ when: '0000年', title: '出来事が入ります', body: '' })) }),
      fields: [title, list('items', '出来事', () => ({ when: '0000年', title: '出来事が入ります', body: '' }), [text('when', '時期'), text('title', '出来事'), area('body', '説明')]), tone],
      render: (p, c) => `${head(c, p)}<ol class="s-timeline">${p.items.map((_, i) => `<li>${c.T(`items.${i}.when`, 'b')}<div>${c.T(`items.${i}.title`, 'h3')}${c.T(`items.${i}.body`, 'p')}</div></li>`).join('')}</ol>`,
    },
    table: {
      name: '比較表', group: '内容を伝える', hint: '違いを並べて見せる',
      icon: '<rect x="4" y="5" width="32" height="20"/><path d="M4 11h32M4 18h32M14 5v20M25 5v20"/>',
      make: () => ({ tone: 'plain', title: '比べてみる', a: '自社', b: '他社A', c: '他社B', items: ['料金', 'サポート', '導入までの時間'].map((label) => ({ label, a: '◎', b: '○', c: '△' })) }),
      fields: [title, text('a', '1列目（目立つ列）'), text('b', '2列目'), text('c', '3列目'), list('items', '行', () => ({ label: '項目', a: '◎', b: '○', c: '△' }), [text('label', '項目名'), text('a', '1列目'), text('b', '2列目'), text('c', '3列目')]), tone],
      render: (p, c) => `${head(c, p)}<table class="s-table"><thead><tr><td></td>${['a', 'b', 'c'].map((k) => `<th scope="col">${c.T(k, 'span')}</th>`).join('')}</tr></thead><tbody>${p.items.map((_, i) => `<tr><th scope="row">${c.T(`items.${i}.label`, 'span')}</th>${['a', 'b', 'c'].map((k) => `<td>${c.T(`items.${i}.${k}`, 'span')}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
    },
    quote: {
      name: 'ひとこと強調', group: '内容を伝える', hint: '大きな言葉で伝える',
      icon: '<path d="M8 8c-3 1-4 4-4 8h6v-6H7M17 8c-3 1-4 4-4 8h6v-6h-3M24 12h12M24 17h12M8 23h24"/>',
      make: () => ({ tone: 'plain', title: '心に残る言葉を、\nここに大きく置きます。', body: '' }),
      fields: [area('title', '言葉'), text('body', 'そえる一言（空なら非表示）'), tone],
      render: (p, c) => `<div class="s-quote">${c.T('title', 'h2')}${p.body || c.edit ? c.T('body', 'p') : ''}</div>`,
    },
    marquee: {
      name: '流れる文字', group: '内容を伝える', hint: '横に流れ続ける', wide: true,
      icon: '<path d="M2 11h36M2 20h36M5 15.500h8M17 15.500h8M29 15.500h8"/>',
      make: () => ({ tone: 'accent', title: 'YOUR MESSAGE HERE', speed: 'm' }),
      fields: [text('title', '流す文字'), select('speed', '速さ', [['s', 'ゆっくり'], ['m', 'ふつう'], ['l', '速め']]), tone],
      render: (p, c) => (c.edit ? `<div class="s-marquee"><div class="run">${c.T('title', 'span')}</div></div>`
        : `<div class="s-marquee sp-${p.speed}"><div class="run">${times(12, (i) => `<span ${i ? 'aria-hidden="true"' : ''}>${esc(p.title)}</span>`).join('')}</div></div>`),
    },
    banner: {
      name: '画像バナー', group: '内容を伝える', hint: '画像を大きく1枚',
      icon: '<rect x="3" y="9" width="34" height="12"/><path d="M8 18l5-5 4 4 3-3 5 4"/>',
      make: () => ({ tone: 'plain', img: '', to: '#', ratio: '3' }),
      fields: [image('img', '画像'), link('to', '押したときのリンク先'), select('ratio', '形', [['2', '横長'], ['3', 'もっと横長'], ['4', '帯'], ['1.5', '写真くらい']]), tone],
      render: (p, c) => `<a class="s-banner" href="${c.href(p.to)}" style="--ratio:${Number(p.ratio) || 3}">${c.I('img', '画像')}</a>`,
    },
    divider: {
      name: '区切り・余白', group: '内容を伝える', hint: '波や線で区切る', wide: true,
      icon: '<path d="M3 15c5-6 10-6 14 0s10 6 20 0M3 7h34M3 24h34"/>',
      make: () => ({ kind: 'wave', size: 'm' }),
      fields: [select('kind', '形', [['wave', '波'], ['slope', '斜め'], ['line', '線'], ['space', '余白だけ']]), select('size', '高さ', [['s', '低め'], ['m', 'ふつう'], ['l', '高め']])],
      render: (p) => `<div class="s-divider h-${p.size} k-${p.kind}">${{ wave: '<svg viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C200 90 400-10 600 40S1000 90 1200 30V80H0z"/></svg>', slope: '<svg viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80L1200 0V80z"/></svg>', line: '<hr>' }[p.kind] ?? ''}</div>`,
    },

    /* ---------- 信頼を伝える ---------- */
    staff: {
      name: 'スタッフ紹介', group: '信頼を伝える', hint: '人の顔を見せる', photos: 'items',
      icon: '<circle cx="9" cy="10" r="4"/><circle cx="20" cy="10" r="4"/><circle cx="31" cy="10" r="4"/><path d="M4 22c0-4 2-6 5-6s5 2 5 6M15 22c0-4 2-6 5-6s5 2 5 6M26 22c0-4 2-6 5-6s5 2 5 6"/>',
      make: () => ({ tone: 'plain', cols: '3', title: 'スタッフ紹介', items: times(3, () => ({ img: '', name: 'お名前', role: '担当・役職', body: 'ひとこと紹介が入ります。' })) }),
      fields: [title, list('items', 'スタッフ', () => ({ img: '', name: 'お名前', role: '担当・役職', body: '' }), [image('img', '写真'), text('name', 'お名前'), text('role', '担当・役職'), area('body', '紹介')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-staff">${p.items.map((_, i) => `<div>${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.name`, 'h3')}${c.T(`items.${i}.role`, 'small')}${c.T(`items.${i}.body`, 'p')}</div>`).join('')}</div>`,
    },
    message: {
      name: '代表メッセージ', group: '信頼を伝える', hint: '想いを伝える',
      icon: '<circle cx="10" cy="11" r="5"/><path d="M3 25c0-5 3-7 7-7s7 2 7 7M22 8h14M22 13h14M22 18h14M28 23h8"/>',
      make: () => ({ tone: 'soft', title: 'ごあいさつ', img: '', body: 'ここにメッセージが入ります。始めたきっかけや、大切にしていることを書きます。', name: '代表　お名前' }),
      fields: [area('title', '見出し'), image('img', '写真'), area('body', '本文'), text('name', '署名'), tone],
      render: (p, c) => `<div class="s-media is-right s-message">${c.I('img', '写真')}<div class="copy">${c.T('title', 'h2')}${c.T('body', 'p')}<div class="sign">${c.T('name', 'span')}</div></div></div>`,
    },
    posts: {
      name: '記事・ブログ一覧', group: '信頼を伝える', hint: '写真と日付つき', photos: 'items',
      icon: '<rect x="4" y="5" width="9" height="8"/><path d="M16 7h20M16 11h12"/><rect x="4" y="17" width="9" height="8"/><path d="M16 19h20M16 23h12"/>',
      make: () => ({ tone: 'plain', cols: '3', title: 'ブログ', items: times(3, () => ({ img: '', date: '0000.00.00', title: '記事のタイトルが入ります', to: '#' })) }),
      fields: [title, list('items', '記事', () => ({ img: '', date: '0000.00.00', title: '記事のタイトルが入ります', to: '#' }), [image('img', '写真'), text('date', '日付'), text('title', 'タイトル'), link('to', 'リンク先')]), cols, tone],
      render: (p, c) => `${head(c, p)}<div class="grid c${p.cols} s-posts">${p.items.map((it, i) => `<a href="${c.href(it.to)}">${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.date`, 'small')}${c.T(`items.${i}.title`, 'h3')}</a>`).join('')}</div>`,
    },

    /* ---------- 行動につなげる ---------- */
    float: {
      name: '追いかけるボタン', group: '行動につなげる', hint: '画面の下にずっと出る', wide: true, cls: 'is-float',
      note: 'ページのいちばん下に置くと、最初から最後まで画面の下に出続けます。',
      icon: '<rect x="8" y="3" width="24" height="24"/><path d="M12 8h16M12 12h16"/><rect class="on" x="11" y="19" width="18" height="5"/>',
      make: () => ({ title: 'ご相談は無料です', button: 'お問い合わせ', to: '#' }),
      fields: [text('title', '一言（スマホでは非表示）'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先')],
      render: (p, c) => `<div class="s-float">${c.T('title', 'span')}${c.B('button', 'to')}</div>`,
    },
    buttons: {
      name: 'ボタンだけ', group: '行動につなげる', hint: '2つ並べられる',
      icon: '<rect x="4" y="11" width="15" height="8"/><rect x="22" y="11" width="14" height="8"/>',
      make: () => ({ tone: 'plain', button: 'お問い合わせ', to: '#', button2: '詳しく見る', to2: '#' }),
      fields: [text('button', 'ボタン1の文字'), link('to', 'ボタン1のリンク先'), text('button2', 'ボタン2の文字（空なら非表示）'), link('to2', 'ボタン2のリンク先'), tone],
      render: (p, c) => `<div class="pair">${c.B('button', 'to')}<div class="ghost">${c.B('button2', 'to2')}</div></div>`,
    },
    countdown: {
      name: 'カウントダウン', group: '行動につなげる', hint: '締切までの残り時間',
      icon: '<circle cx="20" cy="16" r="10"/><path d="M20 10v6l4 2M16 3h8"/>',
      make: () => ({ tone: 'accent', title: '受付終了まで', until: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), done: '受付は終了しました' }),
      fields: [title, date('until', '締切の日（その日の終わりまで）'), text('done', '終了後に出す文字'), tone],
      render: (p, c) => `${head(c, p)}<div class="s-count" data-until="${esc(p.until)}" data-done="${esc(p.done)}">${['日', '時間', '分', '秒'].map((u) => `<div><b>0</b><small>${u}</small></div>`).join('')}</div>`,
    },
    hours: {
      name: '営業時間', group: '行動につなげる', hint: '曜日ごとの表',
      icon: '<rect x="4" y="6" width="32" height="19"/><path d="M4 12h32M12 6v19M4 18h32M18 6v19M24 6v19M30 6v19"/>',
      make: () => ({ tone: 'plain', title: '営業時間', items: [{ time: '00:00〜00:00', days: '○○○○○○－' }, { time: '00:00〜00:00', days: '○○○○○－－' }], note: '定休日や注意書きが入ります' }),
      fields: [title, list('items', '時間帯', () => ({ time: '00:00〜00:00', days: '○○○○○○－' }), [text('time', '時間'), text('days', '月〜日の記号（7文字）')]), text('note', '注意書き'), tone],
      render: (p, c) => `${head(c, p)}<table class="s-table s-hours"><thead><tr><td></td>${DAYS.map((d) => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${p.items.map((it, i) => `<tr><th scope="row">${c.T(`items.${i}.time`, 'span')}</th>${DAYS.map((_, k) => `<td>${esc([...it.days][k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="s-note">${c.T('note', 'p')}</div>`,
    },
    sns: {
      name: 'SNSリンク', group: '行動につなげる', hint: 'アカウントへ案内',
      icon: '<circle cx="9" cy="15" r="4"/><circle cx="29" cy="7" r="4"/><circle cx="29" cy="23" r="4"/><path d="M13 13l12-5M13 17l12 5"/>',
      make: () => ({ tone: 'plain', title: 'SNSでも発信しています', items: ['Instagram', 'X', 'LINE'].map((name) => ({ name, to: 'https://' })) }),
      fields: [title, list('items', 'SNS', () => ({ name: 'YouTube', to: 'https://' }), [text('name', '名前'), link('to', 'リンク先')]), tone],
      render: (p, c) => `${head(c, p)}<div class="s-sns">${p.items.map((it, i) => `<a href="${c.href(it.to)}" target="_blank" rel="noopener">${c.T(`items.${i}.name`, 'span')}</a>`).join('')}</div>`,
    },
  });

  /* ---------- 配色：メイン / サブ / 背景 / 文字 ---------- */
  const PALETTES = [
    ['青空', '#2563eb', '#f59e0b', '#ffffff', '#1b2430'], ['海辺', '#0e7490', '#f97066', '#f6fcfd', '#12303a'],
    ['森', '#1f6f54', '#d98b3a', '#fbfaf5', '#1e2a25'], ['抹茶', '#5f7a2c', '#b5651d', '#faf9f1', '#2a2d1e'],
    ['夕焼け', '#d94a22', '#f3a712', '#fffaf5', '#2b1d18'], ['さくら', '#c94f73', '#7a9e7e', '#fffafb', '#33232a'],
    ['ラベンダー', '#6b4bd1', '#e77fb3', '#fbfaff', '#241f38'], ['コーヒー', '#7b4b2a', '#c89b5a', '#faf6f0', '#2e211a'],
    ['モノクロ', '#1b1b1b', '#8a8a8a', '#ffffff', '#1b1b1b'], ['はっきり', '#111111', '#ffd60a', '#ffffff', '#111111'],
    ['夜', '#7aa2ff', '#ffd166', '#10141f', '#eef2ff'], ['黒と金', '#c9a24b', '#8c6b2f', '#141312', '#f3eee3'],
  ].map(([name, accent, sub, bg, fg]) => ({ name, accent, sub, bg, fg }));

  // カラーパレットに並べる色（横＝色合い、縦＝明るさ）
  function hsl(h, s, l) {
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(v * 255).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
  const HUES = [0, 18, 36, 50, 90, 145, 172, 198, 220, 258, 295, 335];
  const SWATCHES = [
    ...HUES.map((_, i) => hsl(0, 0, 1 - i / 11)),
    ...[0.94, 0.8, 0.64, 0.5, 0.38, 0.24].flatMap((l) => HUES.map((h) => hsl(h, l > 0.9 ? 0.8 : 0.72, l))),
  ];

  /* ---------- 動き ---------- */
  const MOTIONS = [['none', 'なし'], ['fade', 'ふわっと現れる'], ['up', '下から浮かび上がる'], ['left', '左から入る'], ['right', '右から入る'], ['zoom', '少し大きくなって現れる'], ['blur', 'ぼやけた状態からくっきり'], ['stagger', '1つずつ順番に現れる']];
  const SPEEDS = [['s', '速め'], ['m', 'ふつう'], ['l', 'ゆっくり']];
  const FX = [['', 'なし'], ['flow', '色がゆっくり流れる'], ['orbs', '丸がただよう'], ['dots', '水玉模様'], ['lines', '方眼模様']];
  B.THEME.push(
    select('motion', 'スクロールで現れる動き', MOTIONS),
    select('hover', 'ボタンに触れたとき', [['none', '色だけ変わる'], ['lift', '浮き上がる'], ['grow', '少し大きくなる'], ['shine', '光が走る']]),
    select('photo', '写真に触れたとき', [['none', '何もしない'], ['zoom', 'ゆっくり拡大する']]),
  );

  // 書き出したサイトにも文字列で埋め込むため、外の変数を使わない
  function siteEffects(root, live) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-tabs]').forEach((el) => {
      const tabs = [...el.querySelectorAll('[data-tab]')];
      const panes = [...el.querySelectorAll('.pane')];
      const open = (i) => {
        el.dataset.now = i;
        tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
        panes.forEach((p, k) => { p.hidden = k !== i; });
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => open(i));
        t.addEventListener('keydown', (e) => { if (e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(i); } });
      });
      open(Math.max(0, Math.min(Number(el.dataset.now) || 0, tabs.length - 1)));
    });
    root.querySelectorAll('[data-compare]').forEach((el) => {
      const range = el.querySelector('input');
      const move = () => el.style.setProperty('--pos', `${range.value}%`);
      range.addEventListener('input', move);
      move();
    });
    root.querySelectorAll('[data-carousel]').forEach((el) => {
      const rail = el.querySelector('.rail');
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-move-by]');
        if (b) rail.scrollBy({ left: Number(b.dataset.moveBy) * rail.firstElementChild.offsetWidth, behavior: calm ? 'auto' : 'smooth' });
      });
    });
    root.querySelectorAll('[data-until]').forEach((el) => {
      const end = new Date(`${el.dataset.until}T23:59:59`).getTime();
      const nums = [...el.querySelectorAll('b')];
      const tick = () => {
        const s = Math.floor((end - Date.now()) / 1000);
        if (!(s > 0)) { el.textContent = el.dataset.done; clearInterval(timer); return; }
        [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((n, i) => { nums[i].textContent = n; });
      };
      const timer = setInterval(() => { if (el.isConnected) tick(); else clearInterval(timer); }, 1000);
      tick();
    });
    if (!live || calm || !('IntersectionObserver' in window)) return;

    const countUp = (span) => {
      const goal = span.textContent;
      if (!/^\d[\d,]*$/.test(goal) || !Number(goal.replace(/,/g, ''))) return;
      const max = Number(goal.replace(/,/g, ''));
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        span.textContent = t === 1 ? goal : Math.round(max * (1 - (1 - t) ** 3)).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      e.target.classList.add('is-in');
      e.target.querySelectorAll('.s-stats[data-up] b > span').forEach(countUp);
    }), { rootMargin: '0px 0px -12% 0px' });
    root.querySelectorAll('.sec').forEach((el) => {
      if (el.dataset.anim) el.classList.add('anim');
      seen.observe(el);
    });
  }

  B.SITE_CSS += `
.site .sec{position:relative;isolation:isolate}
.site .tone-sub{background:var(--sub);color:var(--onsub)}
.site .tone-sub .btn{background:var(--onsub);color:var(--sub)}
.site .tone-custom{background:var(--bg);color:var(--fg);--card:color-mix(in srgb,var(--fg) 7%,var(--bg))}
.site .ico{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}
.site .pair{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.site .pair .btn{margin:0}
.site .pair .ghost .btn{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.500px currentColor}
.site .s-screen{padding:88px 40px 0;text-align:center;background:linear-gradient(var(--soft),var(--bg))}
.site .s-screen .copy{max-width:820px;margin:0 auto}
.site .s-screen h1{font-size:48px;line-height:1.35}
.site .s-screen p{margin:16px 0 28px;color:var(--mute)}
.site .badge{display:inline-block;margin-bottom:18px;padding:3px 16px;border-radius:99px;background:var(--sub);color:var(--onsub);font-size:13px;font-weight:700}
.site .s-screen>.ph{max-width:1000px;margin:56px auto 0;aspect-ratio:16/9;border-radius:var(--r) var(--r) 0 0;box-shadow:0 20px 60px rgb(0 0 0/.18)}
.site .s-collage{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;max-width:1240px;margin:0 auto;padding:72px 40px}
.site .s-collage h1{font-size:42px;line-height:1.4}
.site .s-collage p{margin-top:16px;color:var(--mute)}
.site .pile{position:relative;aspect-ratio:1/.95}
.site .pile .ph{position:absolute;aspect-ratio:auto;box-shadow:0 0 0 8px var(--bg)}
.site .pile .ph:nth-child(1){inset:0 14% 24% 12%}.site .pile .ph:nth-child(2){inset:44% 0 0 54%}.site .pile .ph:nth-child(3){inset:58% 56% 6% 0}
.site .s-icons>div{text-align:center}
.site .s-icons .ico{width:64px;height:64px;padding:17px;margin:0 auto 16px;display:block;border-radius:max(var(--r),4px);background:var(--accent);color:var(--on)}
.site .tone-accent .s-icons .ico{background:var(--on);color:var(--accent)}
.site .s-icons p{margin-top:8px;font-size:15px}
.site .s-check{list-style:none;max-width:680px;margin:0 auto;padding:12px 32px;border-radius:var(--r);background:var(--card);color:var(--fg)}
.site .s-check li{display:flex;gap:16px;align-items:center;padding:16px 0;font-weight:700}
.site .s-check li+li{border-top:1px solid var(--rule)}
.site .s-check .ico{flex:none;padding:5px;border-radius:50%;background:var(--sub);color:var(--onsub);stroke-width:3}
.site .rail{display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.site .rail>div{flex:0 0 300px;scroll-snap-align:start}
.site .rail h3{margin-top:16px}
.site .rail p{font-size:15px}
.site .moves{display:flex;justify-content:center;gap:10px;margin-top:28px}
.site .moves button{width:46px;height:46px;border-radius:50%;border:1px solid var(--rule);font-size:22px;line-height:1}
.site .moves button:hover{background:var(--accent);color:var(--on)}
.site .s-tabs>[role=tablist]{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:36px}
.site [role=tab]{padding:9px 24px;border-radius:99px;border:1px solid var(--rule);cursor:pointer;font-weight:700;font-size:15px}
.site [role=tab][aria-selected=true]{background:var(--accent);color:var(--on);border-color:var(--accent)}
.site .pane[hidden]{display:none}
.site .pane h3{font-size:22px;margin-bottom:12px}
.site .s-compare{--pos:50%;position:relative;max-width:860px;margin:0 auto;aspect-ratio:16/10;overflow:hidden;border-radius:var(--r)}
.site .s-compare>div{position:absolute;inset:0}
.site .s-compare .ph{height:100%;aspect-ratio:auto;border-radius:0}
.site .s-compare .before{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
.site .s-compare .before .ph{background-color:color-mix(in srgb,var(--fg) 22%,var(--bg))}
.site .s-compare .tag{position:absolute;top:16px;right:16px;padding:3px 14px;border-radius:99px;background:rgb(0 0 0/.65);color:#fff;font-size:13px}
.site .s-compare .before .tag{right:auto;left:16px}
.site .s-compare>i{position:absolute;top:0;bottom:0;left:var(--pos);width:3px;margin-left:-1.500px;background:#fff;pointer-events:none}
.site .s-compare>i::after{content:"";position:absolute;top:50%;left:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:#fff;box-shadow:0 2px 12px rgb(0 0 0/.3)}
.site .s-compare>input{position:absolute;left:0;right:0;top:50%;width:100%;height:48px;margin-top:-24px;opacity:0;cursor:ew-resize}
.site .s-timeline{list-style:none;max-width:760px;margin:0 auto}
.site .s-timeline li{position:relative;display:grid;grid-template-columns:120px 1fr;gap:48px;padding-bottom:32px}
.site .s-timeline li::before{content:"";position:absolute;left:143px;top:14px;bottom:-14px;width:2px;background:var(--rule)}
.site .s-timeline li:last-child::before{display:none}
.site .s-timeline li::after{content:"";position:absolute;left:138px;top:9px;width:12px;height:12px;border-radius:50%;background:var(--accent)}
.site .tone-accent .s-timeline li::after{background:var(--on)}
.site .s-timeline b{text-align:right;line-height:1.7}
.site .s-table{width:100%;max-width:860px;margin:0 auto;border-collapse:collapse;text-align:center;background:var(--card);color:var(--fg)}
.site .s-table :is(th,td){padding:16px 12px;border:1px solid var(--rule)}
.site .s-table thead td{border-color:transparent var(--rule) var(--rule) transparent;background:var(--card)}
.site .s-table tbody th{text-align:left;font-size:15px}
.site .s-table:not(.s-hours) thead th:nth-child(2){background:var(--accent);color:var(--on)}
.site .s-table:not(.s-hours) tbody td:nth-child(2){background:color-mix(in srgb,var(--accent) 10%,var(--card));font-weight:700}
.site .s-hours thead th{background:var(--accent);color:var(--on)}
.site .s-note{margin-top:14px;text-align:center;font-size:14px}
.site .s-quote{max-width:900px;margin:0 auto;text-align:center}
.site .s-quote h2{font-size:40px;line-height:1.7}
.site .s-quote p{margin-top:20px}
.site .s-marquee{overflow:hidden;padding:22px 0}
.site .run{display:flex;width:max-content;font-size:34px;font-weight:700;line-height:1.4;white-space:nowrap}
.site .run span{padding-right:64px}
.site .s-marquee[class*=sp-] .run{animation:site-run 50s linear infinite}
.site .sp-s .run{animation-duration:90s!important}.site .sp-l .run{animation-duration:28s!important}
@keyframes site-run{to{transform:translateX(-50%)}}
.site .s-banner{display:block}
.site .s-banner .ph{aspect-ratio:var(--ratio)}
.site .s-divider{height:80px;display:grid;align-items:center}
.site .s-divider.h-s{height:40px}.site .s-divider.h-l{height:150px}
.site .s-divider svg{width:100%;height:100%;display:block;fill:var(--edge,var(--soft))}
.site .s-divider hr{width:min(1080px,100% - 80px);margin:0 auto;border:0;border-top:1px solid var(--rule)}
.site .s-staff>div{text-align:center}
.site .s-staff .ph{width:min(200px,100%);aspect-ratio:1;border-radius:50%;margin:0 auto 18px}
.site .s-staff small{display:block;opacity:.75;font-size:13px}
.site .s-staff p{margin-top:8px;font-size:15px}
.site .s-message{grid-template-columns:1.400fr 1fr}
.site .s-message .ph{aspect-ratio:4/5}
.site .s-message .sign{margin-top:28px;text-align:right;font-weight:700}
.site .s-posts small{display:block;margin-top:14px;opacity:.7;font-size:13px}
.site .s-posts h3{font-size:16px}
.site .sec.is-float{position:sticky;bottom:0;z-index:2;background:color-mix(in srgb,var(--bg) 92%,transparent);border-top:1px solid var(--rule);color:var(--fg)}
.site .s-float{display:flex;justify-content:center;align-items:center;gap:28px;padding:12px 20px;font-weight:700}
.site .s-float .btn{margin:0}
.site .s-count{display:flex;justify-content:center;gap:36px;text-align:center;font-weight:700;font-size:20px}
.site .s-count b{display:block;min-width:1.400em;font-size:64px;line-height:1.2;font-variant-numeric:tabular-nums}
.site .s-count small{font-size:14px;font-weight:400}
.site .s-sns{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.site .s-sns a{padding:12px 30px;border:1px solid currentColor;border-radius:var(--r);font-weight:700}
.site .s-sns a:hover{background:var(--accent);color:var(--on);border-color:var(--accent)}

.site .btn{transition:transform .25s,box-shadow .25s,opacity .25s}
.site.hv-lift .btn:hover{opacity:1;transform:translateY(-3px);box-shadow:0 10px 22px rgb(0 0 0/.2)}
.site.hv-grow .btn:hover{opacity:1;transform:scale(1.050)}
.site.hv-shine .btn{position:relative;overflow:hidden}
.site.hv-shine .btn::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgb(255 255 255/.5) 50%,transparent 65%);transform:translateX(-110%)}
.site.hv-shine .btn:hover{opacity:1}
.site.hv-shine .btn:hover::after{transform:translateX(110%);transition:transform .7s}
.site.ph-zoom .ph>img{transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.site.ph-zoom .ph:hover>img{transform:scale(1.060)}

.site .sec{--t:.8s}.site .sec.sp-s{--t:.45s}.site .sec.sp-l{--t:1.400s}
.site .anim>.in,.site .anim[data-anim=stagger] :is(.grid,.s-stats,.s-check,.s-steps,.s-timeline,.s-faq,.s-logos,.rail)>*{transition:opacity var(--t) ease-out,transform var(--t) cubic-bezier(.2,.7,.2,1),filter var(--t) ease-out}
.site .anim:not(.is-in)>.in{opacity:0}
.site .anim[data-anim=up]:not(.is-in)>.in{transform:translateY(48px)}
.site .anim[data-anim=left]:not(.is-in)>.in{transform:translateX(-60px)}
.site .anim[data-anim=right]:not(.is-in)>.in{transform:translateX(60px)}
.site .anim[data-anim=zoom]:not(.is-in)>.in{transform:scale(.92)}
.site .anim[data-anim=blur]:not(.is-in)>.in{filter:blur(14px)}
.site .anim[data-anim=stagger]:not(.is-in) :is(.grid,.s-stats,.s-check,.s-steps,.s-timeline,.s-faq,.s-logos,.rail)>*{opacity:0;transform:translateY(32px)}
${[2, 3, 4, 5, 6, 7, 8].map((n) => `.site .anim[data-anim=stagger].is-in :is(.grid,.s-stats,.s-check,.s-steps,.s-timeline,.s-faq,.s-logos,.rail)>:nth-child(${n}){transition-delay:${(n - 1) * 0.13}s}`).join('')}
.site .sec[data-anim]{overflow-x:clip}

.site .fx{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;--f1:color-mix(in srgb,var(--accent) 26%,var(--bg));--f2:color-mix(in srgb,var(--sub) 26%,var(--bg));--f0:var(--bg)}
.site .tone-accent>.fx{--f0:var(--accent);--f1:color-mix(in srgb,var(--accent) 82%,var(--on));--f2:color-mix(in srgb,var(--accent) 90%,var(--on))}
.site .tone-sub>.fx{--f0:var(--sub);--f1:color-mix(in srgb,var(--sub) 82%,var(--onsub));--f2:color-mix(in srgb,var(--sub) 90%,var(--onsub))}
.site .tone-dark>.fx{--f0:#161616;--f1:color-mix(in srgb,var(--accent) 34%,#161616);--f2:color-mix(in srgb,var(--sub) 28%,#161616)}
.site .fx-flow::before{content:"";position:absolute;inset:0 -200% 0 0;background:linear-gradient(90deg,var(--f0),var(--f1),var(--f2),var(--f0),var(--f1),var(--f2),var(--f0));animation:site-flow 24s linear infinite}
@keyframes site-flow{to{transform:translateX(-50%)}}
.site .fx-orbs i{position:absolute;border-radius:50%;background:var(--f1);animation:site-orb 14s ease-in-out infinite alternate}
.site .fx-orbs i:nth-child(1){width:320px;height:320px;left:-60px;top:-80px}
.site .fx-orbs i:nth-child(2){width:220px;height:220px;right:8%;top:20%;background:var(--f2);animation-duration:18s}
.site .fx-orbs i:nth-child(3){width:160px;height:160px;left:38%;bottom:-50px;animation-duration:11s}
@keyframes site-orb{to{transform:translate(50px,40px) scale(1.150)}}
.site .fx-dots{background:radial-gradient(var(--f1) 3px,transparent 3.500px) 0 0/28px 28px}
.site .fx-lines{background:linear-gradient(var(--f1) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,var(--f1) 1px,transparent 1px) 0 0/32px 32px}
@container (max-width:900px){.site .s-screen h1,.site .s-collage h1{font-size:36px}.site .s-quote h2{font-size:32px}}
@container (max-width:640px){
.site .s-screen{padding:56px 20px 0}.site .s-screen h1,.site .s-collage h1{font-size:29px}
.site .s-collage{grid-template-columns:minmax(0,1fr);padding:48px 24px}
.site .s-message{grid-template-columns:minmax(0,1fr)}
.site .s-quote h2{font-size:25px}.site .run{font-size:24px}
.site .s-check{padding:8px 20px}
.site .rail>div{flex-basis:74%}
.site .s-timeline li{grid-template-columns:1fr;gap:0;padding-left:32px}
.site .s-timeline b{text-align:left}.site .s-timeline li::before{left:5px}.site .s-timeline li::after{left:0}
.site .s-table{font-size:14px}.site .s-table :is(th,td){padding:12px 6px}.site .s-table tbody th{font-size:13px}
.site .s-count{gap:18px}.site .s-count b{font-size:40px}
.site .s-float>span{display:none}.site .s-float .btn{flex:1;text-align:center}}
@media (prefers-reduced-motion:reduce){.site *,.site *::before{animation:none!important}}
`;

  Object.assign(B, { ICONS, PALETTES, SWATCHES, MOTIONS, SPEEDS, FX, siteEffects });
})();
