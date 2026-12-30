// サイト制作の小さなパーツ（操作・入力・案内）。builder-more.js の次に読み込む
// 見た目の役割をクラスで分けておき、デザイン（builder-skins.js）はこの役割に対して効かせる
//   u-box＝囲みの板 / u＝ボタンや札（is-on で選択中） / u-in＝くぼみ・入力欄 / u-k＝つまみ / u-b＝主なボタン
(() => {
  const B = window.__BUILDER__;
  const { esc, ICONS } = B;
  const { text, area, image, link, toggle, select, list, tone, times } = B.h;
  const icon = (key, label) => ({ type: 'icon', key, label });
  const ACT = 'ボタン・切り替え';
  const INPUT = '入力・予約';
  const GUIDE = '案内・表示';
  const svg = (key) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key] ?? ''}</svg>`;
  const LENS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
  // 編集中は中の文字を書き換えられるように、ボタンの代わりに div を使う
  const tag = (c, attrs, body) => (c.edit ? `<div ${attrs}>${body}</div>` : `<button type="button" ${attrs}>${body}</button>`);
  const label = (c, p) => (p.title || c.edit ? `<div class="ui-label">${c.T('title', 'span')}</div>` : '');
  const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' ? Number(v) : d);
  const stepper = (p, inner = '') => `<div class="ui-step u-in" data-step data-min="${num(p.min, 0)}" data-max="${num(p.max, 99)}"><button type="button" class="u" data-by="-1" aria-label="1つ減らす">−</button><output>${num(p.value, 1)}</output>${inner}<button type="button" class="u" data-by="1" aria-label="1つ増やす">＋</button></div>`;
  const SOON = 'いまは見た目だけです。送信先とのつなぎ方は、これから決めます。';

  const small = {
    /* ---------- ボタン・切り替え ---------- */
    pagination: {
      name: 'ページネーション', group: ACT, hint: 'ページ送り 番号 次へ 前へ',
      icon: '<path d="M7 11l-4 4 4 4M33 11l4 4-4 4"/><rect class="on" x="11" y="11" width="8" height="8"/><rect x="22" y="11" width="8" height="8"/>',
      make: () => ({ kind: 'num', count: '5', prev: '前へ', next: '次へ' }),
      fields: [select('kind', '見せ方', [['num', '番号'], ['text', '番号と「前へ・次へ」'], ['dots', '点'], ['count', '1 / 5']]), select('count', 'ページの数', times(9, (i) => [String(i + 2), `${i + 2}ページ`])), text('prev', '「前へ」の文字'), text('next', '「次へ」の文字')],
      render: (p, c) => {
        const n = num(p.count, 5);
        const end = (by, mark, key) => tag(c, `class="u" data-by="${by}" aria-label="${by < 0 ? '前のページ' : '次のページ'}"`, p.kind === 'text' ? c.T(key, 'span') : mark);
        const mid = p.kind === 'count' ? `<span class="ui-now"><b>1</b> / ${n}</span>` : times(n, (i) => `<button type="button" class="u ${p.kind === 'dots' ? 'is-dot' : ''} ${i ? '' : 'is-on'}" data-n="${i}" aria-label="${i + 1}ページ目">${p.kind === 'dots' ? '' : i + 1}</button>`).join('');
        return `<nav class="ui" data-pager aria-label="ページ送り">${end(-1, '‹', 'prev')}${mid}${end(1, '›', 'next')}</nav>`;
      },
    },
    switches: {
      name: 'オンオフスイッチ', group: ACT, hint: 'トグル 切り替え 設定',
      icon: '<rect class="on" x="4" y="4" width="20" height="9" rx="4.500"/><circle cx="19.500" cy="8.500" r="3"/><rect x="4" y="17" width="20" height="9" rx="4.500"/><circle cx="8.500" cy="21.500" r="3"/><path d="M28 8.500h8M28 21.500h8"/>',
      make: () => ({ title: '', items: [{ label: 'お知らせを受け取る', on: true }, { label: '位置情報を使う', on: false }] }),
      fields: [text('title', '見出し（空なら非表示）'), list('items', 'スイッチ', () => ({ label: '項目名', on: false }), [text('label', '名前'), toggle('on', '最初からオンにする')])],
      render: (p, c) => `<div class="ui-w u-box">${label(c, p)}${p.items.map((it, i) => `<div class="ui-line">${c.T(`items.${i}.label`, 'span')}<button type="button" role="switch" class="ui-sw u-in ${it.on ? 'is-on' : ''}" aria-checked="${Boolean(it.on)}" aria-label="${esc(it.label)}"><i class="u-k"></i></button></div>`).join('')}</div>`,
    },
    stepper: {
      name: 'プラスマイナス', group: ACT, hint: '数量 個数 人数 増やす 減らす',
      icon: '<rect x="4" y="9" width="32" height="12" rx="3"/><path d="M8 15h5M27 15h5M29.500 12.500v5M17 9v12M23 9v12"/>',
      make: () => ({ title: '数量', value: '1', min: '1', max: '10', unit: '個' }),
      fields: [text('title', '項目名'), text('value', '最初の数'), text('min', 'いちばん小さい数'), text('max', 'いちばん大きい数'), text('unit', '単位')],
      render: (p, c) => `<div class="ui">${label(c, p)}${stepper(p)}${p.unit || c.edit ? c.T('unit', 'span') : ''}</div>`,
    },
    segment: {
      name: '切り替えボタン', group: ACT, hint: 'セグメント どれか1つ 月額 年額',
      icon: '<rect x="3" y="10" width="34" height="10" rx="5"/><rect class="on" x="5" y="12" width="11" height="6" rx="3"/><path d="M20 15h5M29 15h4"/>',
      make: () => ({ items: ['日', '週', '月'].map((v) => ({ label: v })) }),
      fields: [list('items', '選択肢', () => ({ label: '項目' }), [text('label', '名前')])],
      render: (p, c) => `<div class="ui"><div class="ui-seg u-in" data-one>${p.items.map((_, i) => tag(c, `class="u ${i ? '' : 'is-on'}" data-pick-one`, c.T(`items.${i}.label`, 'span'))).join('')}</div></div>`,
    },
    tags: {
      name: 'タグ・キーワード', group: ACT, hint: 'チップ ハッシュタグ カテゴリー',
      icon: '<rect class="on" x="3" y="6" width="13" height="7" rx="3.500"/><rect x="19" y="6" width="17" height="7" rx="3.500"/><rect x="3" y="17" width="18" height="7" rx="3.500"/><rect x="24" y="17" width="11" height="7" rx="3.500"/>',
      make: () => ({ title: '', items: ['すべて', '新着', '人気', 'おすすめ', '限定'].map((v) => ({ label: v, to: '#' })) }),
      fields: [text('title', '見出し（空なら非表示）'), list('items', 'タグ', () => ({ label: 'タグ', to: '#' }), [text('label', '名前'), link('to', 'リンク先')])],
      render: (p, c) => `<div class="ui" data-one>${label(c, p)}${p.items.map((it, i) => `<a class="u" ${it.to && it.to !== '#' ? `href="${c.href(it.to)}"` : 'role="button" tabindex="0" data-pick-one'}>${c.T(`items.${i}.label`, 'span')}</a>`).join('')}</div>`,
    },
    iconbtns: {
      name: 'アイコンボタン', group: ACT, hint: '丸いボタン ハート 電話 チャット',
      icon: '<circle class="on" cx="8" cy="15" r="5"/><circle cx="20" cy="15" r="5"/><circle cx="32" cy="15" r="5"/>',
      make: () => ({ names: true, items: [['heart', 'お気に入り'], ['chat', '相談する'], ['phone', '電話する'], ['pin', '場所を見る']].map(([k, v]) => ({ icon: k, label: v, to: '#' })) }),
      fields: [list('items', 'ボタン', () => ({ icon: 'star', label: '名前', to: '#' }), [icon('icon', 'アイコン'), text('label', '名前'), link('to', 'リンク先')]), toggle('names', '名前を下に出す')],
      render: (p, c) => `<div class="ui ui-icons">${p.items.map((it, i) => `<a ${it.to && it.to !== '#' ? `href="${c.href(it.to)}"` : 'role="button" tabindex="0" data-flip'} aria-label="${esc(it.label)}"><i class="u">${svg(it.icon)}</i>${p.names ? c.T(`items.${i}.label`, 'small') : ''}</a>`).join('')}</div>`,
    },
    filter: {
      name: '絞り込み一覧', group: ACT, hint: 'フィルター カテゴリーで選ぶ', photos: 'items', big: true,
      icon: '<rect class="on" x="4" y="4" width="9" height="5" rx="2.500"/><rect x="16" y="4" width="9" height="5" rx="2.500"/><rect x="4" y="13" width="9" height="12"/><rect x="16" y="13" width="9" height="12"/><rect x="28" y="13" width="9" height="12"/>',
      make: () => ({ all: 'すべて', items: times(6, (i) => ({ img: '', title: `項目 ${i + 1}`, cat: ['カテゴリーA', 'カテゴリーB', 'カテゴリーC'][i % 3] })) }),
      fields: [text('all', '「すべて」の文字'), list('items', '項目', () => ({ img: '', title: '項目', cat: 'カテゴリーA' }), [image('img', '写真'), text('title', '名前'), text('cat', '分類')])],
      render: (p, c) => `<div data-filter><div class="ui" data-one><button type="button" class="u is-on" data-pick-one data-cat="">${esc(p.all)}</button>${[...new Set(p.items.map((x) => x.cat).filter(Boolean))].map((v) => `<button type="button" class="u" data-pick-one data-cat="${esc(v)}">${esc(v)}</button>`).join('')}</div><div class="grid c3 s-cards ui-under">${p.items.map((it, i) => `<div data-in="${esc(it.cat)}">${c.I(`items.${i}.img`, '写真')}${c.T(`items.${i}.title`, 'h3')}</div>`).join('')}</div></div>`,
    },
    modal: {
      name: 'ポップアップ', group: ACT, hint: 'モーダル 押すと開く窓',
      note: '編集中は、開いた中身をボタンの下に出しています。実際の開き方は「プレビュー」で確かめられます。',
      icon: '<rect x="3" y="4" width="34" height="22"/><rect class="on" x="10" y="9" width="20" height="13"/><path d="M26 11l2 2M28 11l-2 2M14 15h9M14 18h6"/>',
      make: () => ({ button: 'くわしく見る', title: '見出しが入ります', body: 'ここに説明が入ります。', close: '閉じる' }),
      fields: [text('button', 'ボタンの文字'), area('title', '窓の見出し'), area('body', '窓の本文'), text('close', '閉じるボタンの文字')],
      render: (p, c) => {
        const body = `${c.T('title', 'h3')}${c.T('body', 'p')}`;
        return `<div data-modal><div class="ui">${tag(c, 'class="u-b" data-open', c.T('button', 'span'))}</div>${c.edit ? `<div class="ui-w ui-under u-box ui-pop">${body}<div class="u">${c.T('close', 'span')}</div></div>` : `<dialog class="u-box ui-pop">${body}<button type="button" class="u" data-close>${c.T('close', 'span')}</button></dialog>`}</div>`;
      },
    },
    copy: {
      name: 'リンクをコピー', group: ACT, hint: '共有 シェア URL',
      icon: '<rect x="3" y="10" width="23" height="10"/><path d="M7 15h12"/><rect class="on" x="28" y="10" width="9" height="10"/>',
      make: () => ({ title: 'このページを共有する', button: 'コピー', done: 'コピーしました' }),
      fields: [text('title', '見出し（空なら非表示）'), text('button', 'ボタンの文字'), text('done', 'コピーした後の文字')],
      render: (p, c) => `<div class="ui-w" data-copy data-done="${esc(p.done)}">${label(c, p)}<div class="ui-bar u-in"><span class="ui-url">https://…</span>${tag(c, 'class="u-b" data-do', c.T('button', 'span'))}</div></div>`,
    },
    totop: {
      name: '上に戻るボタン', group: ACT, hint: 'ページの先頭へ トップへ',
      icon: '<circle cx="20" cy="15" r="10"/><path d="M20 20v-9M16 14.500l4-4 4 4"/>',
      make: () => ({ title: 'ページの先頭へ' }),
      fields: [text('title', '文字（空なら矢印だけ）')],
      render: (p, c) => `<div class="ui">${tag(c, 'class="u" data-top aria-label="ページの先頭へ戻る"', `<span aria-hidden="true">↑</span>${c.T('title', 'span')}`)}</div>`,
    },

    /* ---------- 入力・予約 ---------- */
    search: {
      name: '検索バー', group: INPUT, hint: '探す キーワード',
      note: '公開したサイトでは、同じページの中から言葉を探して、その場所へ移動します。',
      icon: '<rect x="3" y="9" width="34" height="12" rx="6"/><circle cx="10.500" cy="14.500" r="2.500"/><path d="M12.500 16.500l2 2M18 15h9"/>',
      make: () => ({ hold: 'キーワードを入力', button: '検索', words: '' }),
      fields: [text('hold', '入力前に出す文字'), text('button', 'ボタンの文字（空なら非表示）'), text('words', 'おすすめの言葉（、で区切る）')],
      render: (p, c) => `<form class="ui-w ui-search" data-search-box><div class="ui-bar u-in">${LENS}<input type="search" placeholder="${esc(p.hold)}" aria-label="${esc(p.hold)}">${p.button ? `<button type="${c.edit ? 'button' : 'submit'}" class="u-b">${c.T('button', 'span')}</button>` : ''}</div>${p.words ? `<div class="ui ui-words">${p.words.split(/[、,]/).filter(Boolean).map((w) => `<button type="button" class="u" data-word="${esc(w.trim())}">${esc(w.trim())}</button>`).join('')}</div>` : ''}<p class="ui-say" role="status"></p></form>`,
    },
    calendar: {
      name: 'カレンダー', group: INPUT, hint: '日付 予約 営業日 休業日',
      icon: '<rect x="6" y="5" width="28" height="21" rx="2"/><path d="M6 11h28M13 2.500v5M27 2.500v5M11 16h3M18.500 16h3M26 16h3M11 21h3"/><rect class="on" x="17.500" y="19" width="5" height="4"/>',
      make: () => ({ title: '', start: '0', off: '日', holidays: '', note: '薄い日はお休みです' }),
      fields: [text('title', '見出し（空なら非表示）'), select('start', '週の始まり', [['0', '日曜'], ['1', '月曜']]), text('off', '毎週の休み（例：土日）'), area('holidays', '臨時休業日（1行に1つ。例：2026-01-05）'), text('note', '注意書き')],
      render: (p, c) => `<div class="ui-w u-box ui-cal" data-cal data-start="${esc(p.start)}" data-off="${esc(p.off)}" data-holidays="${esc(p.holidays)}">${label(c, p)}<div class="ui-head"><button type="button" class="u" data-by="-1" aria-label="前の月">‹</button><b aria-live="polite"></b><button type="button" class="u" data-by="1" aria-label="次の月">›</button></div><div class="ui-days"></div>${p.note || c.edit ? c.T('note', 'small') : ''}</div>`,
    },
    slots: {
      name: '予約時間えらび', group: INPUT, hint: '時間帯 空き状況',
      icon: '<rect x="3" y="5" width="10" height="8"/><rect class="on" x="15" y="5" width="10" height="8"/><rect x="27" y="5" width="10" height="8"/><rect x="3" y="17" width="10" height="8"/><rect x="15" y="17" width="10" height="8"/><path d="M29 19l6 4"/>',
      make: () => ({ title: 'ご希望の時間', body: '10:00\n11:00\n13:00 ×\n14:00\n15:00\n16:00 ×' }),
      fields: [text('title', '見出し'), area('body', '時間（1行に1つ。後ろに × を付けると選べません）')],
      render: (p, c) => `<div class="ui-w u-box">${label(c, p)}<div class="ui-slots" data-one>${p.body.split('\n').filter((v) => v.trim()).map((v) => `<button type="button" class="u" data-pick-one ${/[×x]\s*$/.test(v) ? 'disabled' : ''}>${esc(v.replace(/\s*[×x]\s*$/, ''))}</button>`).join('')}</div></div>`,
    },
    field: {
      name: '入力欄', group: INPUT, hint: 'テキスト メール パスワード 1つだけ',
      icon: '<path d="M4 7h10"/><rect x="4" y="11" width="32" height="10" rx="2"/><path d="M8 14v4"/>',
      make: () => ({ title: 'お名前', hold: '例）山田 花子', kind: 'text', help: '' }),
      fields: [text('title', '項目名'), text('hold', '入力前に出す文字'), select('kind', '種類', [['text', '1行の文字'], ['area', '長い文章'], ['email', 'メール'], ['tel', '電話番号'], ['number', '数字'], ['date', '日付'], ['time', '時刻'], ['color', '色']]), text('help', '補足（空なら非表示）')],
      render: (p, c) => `<div class="ui-w">${label(c, p)}${p.kind === 'area' ? `<textarea class="u-in" rows="4" placeholder="${esc(p.hold)}" aria-label="${esc(p.title)}"></textarea>` : `<input class="u-in" type="${esc(p.kind)}" placeholder="${esc(p.hold)}" aria-label="${esc(p.title)}">`}${p.help ? c.T('help', 'small') : ''}</div>`,
    },
    dropdown: {
      name: 'プルダウン', group: INPUT, hint: 'セレクト 一覧から選ぶ',
      icon: '<rect x="4" y="8" width="32" height="9" rx="2"/><path d="M8 12.500h12M28 11l2.500 2.500L33 11M4 21h32M8 25h14"/>',
      make: () => ({ title: 'ご希望のコース', first: '選んでください', body: 'コースA\nコースB\nコースC' }),
      fields: [text('title', '項目名'), text('first', '選ぶ前に出す文字'), area('body', '選択肢（1行に1つ）')],
      render: (p, c) => `<div class="ui-w">${label(c, p)}<div class="ui-select"><select class="u-in" aria-label="${esc(p.title)}"><option>${esc(p.first)}</option>${p.body.split('\n').filter(Boolean).map((v) => `<option>${esc(v)}</option>`).join('')}</select></div></div>`,
    },
    checks: {
      name: 'チェック・ラジオ', group: INPUT, hint: 'チェックボックス ラジオボタン 選ぶ',
      icon: '<rect class="on" x="5" y="4" width="8" height="8"/><path d="M7 8l1.500 2L12 6M17 8h18"/><circle cx="9" cy="21" r="4"/><circle class="on" cx="9" cy="21" r="1.500"/><path d="M17 21h14"/>',
      make: () => ({ title: 'あてはまるもの', kind: 'checkbox', items: ['選択肢 1', '選択肢 2', '選択肢 3'].map((v, i) => ({ label: v, on: !i })) }),
      fields: [text('title', '項目名'), select('kind', '選び方', [['checkbox', 'いくつでも'], ['radio', '1つだけ']]), list('items', '選択肢', () => ({ label: '選択肢', on: false }), [text('label', '名前'), toggle('on', '最初から選んでおく')])],
      render: (p, c) => { const g = `g${Math.random().toString(36).slice(2, 8)}`; return `<div class="ui-w">${label(c, p)}${p.items.map((it, i) => { const inner = `<input type="${p.kind === 'radio' ? 'radio' : 'checkbox'}" name="${g}" ${it.on ? 'checked' : ''} aria-label="${esc(it.label)}"><i class="u-in"></i>${c.T(`items.${i}.label`, 'span')}`; return c.edit ? `<div class="ui-check">${inner}</div>` : `<label class="ui-check">${inner}</label>`; }).join('')}</div>`; },
    },
    range: {
      name: 'つまみスライダー', group: INPUT, hint: '金額 範囲 量を選ぶ',
      icon: '<path d="M4 16h32"/><circle class="on" cx="24" cy="16" r="4"/><path d="M20 7h8"/>',
      make: () => ({ title: 'ご予算', min: '0', max: '100', step: '5', value: '40', unit: '万円' }),
      fields: [text('title', '項目名'), text('min', 'いちばん小さい数'), text('max', 'いちばん大きい数'), text('step', 'きざみ'), text('value', '最初の数'), text('unit', '単位')],
      render: (p, c) => `<div class="ui-w" data-range><div class="ui-line">${c.T('title', 'span')}<b><output>${num(p.value, 0)}</output>${c.T('unit', 'span')}</b></div><input type="range" class="ui-range" min="${num(p.min, 0)}" max="${num(p.max, 100)}" step="${num(p.step, 1)}" value="${num(p.value, 0)}" aria-label="${esc(p.title)}"></div>`,
    },
    rating: {
      name: '星の評価', group: INPUT, hint: 'レビュー 口コミ 点数',
      icon: '<path class="on" d="M8 9l1.800 4 4.200.400-3.200 2.800 1 4.300L8 18.200l-3.800 2.300 1-4.300L2 13.400l4.200-.400z"/><path d="M21 9l1.800 4 4.200.400-3.200 2.800 1 4.300-3.800-2.300-3.800 2.300 1-4.300-3.200-2.800 4.200-.400zM34 9l1.500 4 3.500.400"/>',
      make: () => ({ value: '4', title: '4.0（口コミ 00件）', live: true }),
      fields: [select('value', '星の数', times(5, (i) => [String(i + 1), `${i + 1}つ`])), text('title', '横にそえる文字'), toggle('live', '押して選べるようにする')],
      render: (p, c) => `<div class="ui"><div class="ui-stars" ${p.live ? 'data-stars' : ''} role="img" aria-label="5つ中${esc(p.value)}つ">${times(5, (i) => `<button type="button" class="${i < num(p.value, 0) ? 'is-on' : ''}" ${p.live ? '' : 'tabindex="-1"'} aria-label="${i + 1}つ">★</button>`).join('')}</div>${c.T('title', 'span')}</div>`,
    },
    upload: {
      name: 'ファイル添付', group: INPUT, hint: 'アップロード 写真を送る', note: SOON,
      icon: '<rect x="4" y="4" width="32" height="22" rx="3" stroke-dasharray="3 2"/><path d="M20 20v-9M16 14.500l4-4 4 4"/>',
      make: () => ({ title: 'ここにファイルを放り込む', body: 'または、押して選ぶ' }),
      fields: [text('title', '大きな文字'), text('body', '補足')],
      render: (p, c) => `<div class="ui-w"><${c.edit ? 'div' : 'label'} class="ui-drop u-in"><span aria-hidden="true">↑</span>${c.T('title', 'b')}${c.T('body', 'small')}<input type="file" multiple ${c.edit ? 'disabled' : ''} aria-label="${esc(p.title)}"></${c.edit ? 'div' : 'label'}></div>`,
    },
    letter: {
      name: 'メール登録', group: INPUT, hint: 'メルマガ ニュースレター 購読', note: SOON,
      icon: '<rect x="3" y="8" width="22" height="14"/><path d="M3 9l11 8 11-8"/><rect class="on" x="28" y="8" width="9" height="14"/>',
      make: () => ({ title: 'お知らせをメールで受け取る', hold: 'メールアドレス', button: '登録', note: 'いつでも解除できます' }),
      fields: [text('title', '見出し'), text('hold', '入力前に出す文字'), text('button', 'ボタンの文字'), text('note', '注意書き')],
      render: (p, c) => `<form class="ui-w" data-dummy>${label(c, p)}<div class="ui-bar u-in"><input type="email" required placeholder="${esc(p.hold)}" aria-label="${esc(p.hold)}"><button type="${c.edit ? 'button' : 'submit'}" class="u-b">${c.T('button', 'span')}</button></div>${c.T('note', 'small')}<p class="ui-say" role="status"></p></form>`,
    },
    login: {
      name: 'ログイン画面', group: INPUT, hint: '会員 サインイン パスワード', note: `${SOON}本物のログイン機能には、別の仕組みが必要です。`,
      icon: '<rect x="8" y="3" width="24" height="24" rx="2"/><path d="M12 8h8"/><rect x="12" y="11" width="16" height="4"/><rect x="12" y="17" width="16" height="4"/><path class="on" d="M12 23h16v2H12z"/>',
      make: () => ({ title: 'ログイン', a: 'メールアドレス', b: 'パスワード', button: 'ログイン', sub: 'はじめての方はこちら', to: '#' }),
      fields: [text('title', '見出し'), text('a', '1つ目の欄'), text('b', '2つ目の欄'), text('button', 'ボタンの文字'), text('sub', '下のリンクの文字'), link('to', '下のリンク先')],
      render: (p, c) => `<form class="ui-w u-box ui-form" data-dummy autocomplete="off">${c.T('title', 'h3')}<div>${c.T('a', 'span')}<input class="u-in" type="email" ${c.edit ? 'disabled' : ''} aria-label="${esc(p.a)}"></div><div>${c.T('b', 'span')}<input class="u-in" type="password" ${c.edit ? 'disabled' : ''} autocomplete="off" aria-label="${esc(p.b)}"></div><button type="${c.edit ? 'button' : 'submit'}" class="u-b">${c.T('button', 'span')}</button><a href="${c.href(p.to)}">${c.T('sub', 'small')}</a><p class="ui-say" role="status"></p></form>`,
    },
    product: {
      name: '購入パネル', group: INPUT, hint: '商品 カート 色 サイズ 買う', note: '決済にはつながっていません。ボタンのリンク先に、販売ページのURLを入れて使います。',
      icon: '<rect x="4" y="5" width="14" height="20"/><path d="M22 7h13M22 11h8"/><circle class="on" cx="24" cy="16" r="1.500"/><circle cx="29" cy="16" r="1.500"/><rect class="on" x="22" y="20" width="14" height="5"/>',
      make: () => ({ img: '', title: '商品の名前', price: '0,000円', body: 'ここに商品の説明が入ります。', opts: 'S、M、L', value: '1', min: '1', max: '10', button: 'カートに入れる', to: '#' }),
      fields: [image('img', '写真'), text('title', '商品名'), text('price', '価格'), area('body', '説明'), text('opts', '選択肢（、で区切る。空なら非表示）'), text('button', 'ボタンの文字'), link('to', 'ボタンのリンク先')], big: true,
      render: (p, c) => `<div class="u-box ui-buy">${c.I('img', '商品の写真')}<div>${c.T('title', 'h3')}${c.T('price', 'b')}${c.T('body', 'p')}${p.opts ? `<div class="ui" data-one>${p.opts.split(/[、,]/).filter(Boolean).map((v, i) => `<button type="button" class="u ${i ? '' : 'is-on'}" data-pick-one>${esc(v.trim())}</button>`).join('')}</div>` : ''}<div class="ui">${stepper(p)}<a class="u-b" href="${c.href(p.to)}">${c.T('button', 'span')}</a></div></div></div>`,
    },

    /* ---------- 案内・表示 ---------- */
    crumbs: {
      name: 'パンくずリスト', group: GUIDE, hint: '現在地 階層',
      icon: '<path d="M3 15h7M13 12l3 3-3 3M19 15h6M28 12l3 3-3 3M34 15h3"/>',
      make: () => ({ items: ['ホーム', 'サービス', 'いまのページ'].map((v) => ({ label: v, to: '#' })) }),
      fields: [list('items', '項目', () => ({ label: 'ページ', to: '#' }), [text('label', '名前'), link('to', 'リンク先')])],
      render: (p, c) => `<nav class="ui ui-crumbs" aria-label="現在地">${p.items.map((it, i) => (i === p.items.length - 1 ? `<span class="u is-on" aria-current="page">${c.T(`items.${i}.label`, 'span')}</span>` : `<a class="u" href="${c.href(it.to)}">${c.T(`items.${i}.label`, 'span')}</a><em aria-hidden="true">›</em>`)).join('')}</nav>`,
    },
    menu: {
      name: 'メニューリスト', group: GUIDE, hint: '縦のメニュー サイドバー リンク集',
      icon: '<rect x="8" y="3" width="24" height="24" rx="2"/><rect class="on" x="11" y="6" width="18" height="5"/><path d="M13 15h12M13 20h9"/>',
      make: () => ({ title: '', items: [['star', 'おすすめ'], ['clock', '新着'], ['heart', 'お気に入り'], ['chat', 'お問い合わせ']].map(([k, v]) => ({ icon: k, label: v, to: '#' })) }),
      fields: [text('title', '見出し（空なら非表示）'), list('items', '項目', () => ({ icon: 'star', label: '項目', to: '#' }), [icon('icon', 'アイコン'), text('label', '名前'), link('to', 'リンク先')])],
      render: (p, c) => `<nav class="ui-w u-box ui-menu">${label(c, p)}${p.items.map((it, i) => `<a class="u ${i ? '' : 'is-on'}" href="${c.href(it.to)}">${svg(it.icon)}${c.T(`items.${i}.label`, 'span')}</a>`).join('')}</nav>`,
    },
    toc: {
      name: '目次', group: GUIDE, hint: '見出しから自動で作る',
      note: '同じページの見出しを集めて、自動で並べます。見出しを変えると、開き直したときに反映されます。',
      icon: '<rect x="6" y="3" width="28" height="24"/><path d="M11 9h2M16 9h13M11 15h2M16 15h13M11 21h2M16 21h9"/>',
      make: () => ({ title: '目次' }),
      fields: [text('title', '見出し')],
      render: (p, c) => `<nav class="ui-w u-box ui-toc" data-toc>${label(c, p)}<ol><li>見出しが、ここに並びます</li></ol></nav>`,
    },
    notice: {
      name: 'お知らせバー', group: GUIDE, hint: '通知 アラート 告知 注意',
      icon: '<rect class="on" x="3" y="9" width="34" height="12" rx="2"/><path d="M8 15h18M31 13l3 4M34 13l-3 4"/>',
      make: () => ({ icon: 'bulb', title: 'ここにお知らせが入ります', button: 'くわしく', to: '#', close: true }),
      fields: [icon('icon', 'アイコン'), text('title', 'お知らせ'), text('button', 'リンクの文字（空なら非表示）'), link('to', 'リンク先'), toggle('close', '閉じるボタンを付ける')],
      render: (p, c) => `<div class="u-box ui-notice" data-notice>${svg(p.icon)}${c.T('title', 'span')}${p.button ? `<a href="${c.href(p.to)}">${c.T('button', 'b')}</a>` : ''}${p.close ? '<button type="button" class="ui-x" data-hide aria-label="お知らせを閉じる">×</button>' : ''}</div>`,
    },
    progress: {
      name: '達成度バー', group: GUIDE, hint: 'プログレス 割合 グラフ',
      icon: '<rect x="3" y="7" width="34" height="5" rx="2.500"/><rect class="on" x="3" y="7" width="22" height="5" rx="2.500"/><rect x="3" y="18" width="34" height="5" rx="2.500"/><rect class="on" x="3" y="18" width="14" height="5" rx="2.500"/>',
      make: () => ({ items: [['項目 1', '80'], ['項目 2', '60'], ['項目 3', '45']].map(([a, b]) => ({ label: a, value: b })) }),
      fields: [list('items', '項目', () => ({ label: '項目', value: '50' }), [text('label', '名前'), text('value', '割合（0〜100）')])],
      render: (p, c) => `<div class="ui-w ui-progress">${p.items.map((it, i) => { const v = Math.max(0, Math.min(100, num(it.value, 0))); return `<div class="ui-line">${c.T(`items.${i}.label`, 'span')}<b>${v}%</b></div><div class="u-in" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(it.label)}"><i class="u-k is-on" style="width:${v}%"></i></div>`; }).join('')}</div>`,
    },
    stepbar: {
      name: '進み具合', group: GUIDE, hint: 'ステップ 入力 確認 完了',
      icon: '<path d="M8 13h24"/><circle class="on" cx="7" cy="13" r="4"/><circle cx="20" cy="13" r="4"/><circle cx="33" cy="13" r="4"/><path d="M4 22h6M17 22h6M30 22h6"/>',
      make: () => ({ now: '2', items: ['入力', '確認', '完了'].map((v) => ({ label: v })) }),
      fields: [select('now', 'いまの段階', times(6, (i) => [String(i + 1), `${i + 1}番目`])), list('items', '段階', () => ({ label: '段階' }), [text('label', '名前')])],
      render: (p, c) => `<ol class="ui-steps">${p.items.map((_, i) => `<li class="${i < num(p.now, 1) ? 'is-done' : ''}"><i class="u ${i < num(p.now, 1) ? 'is-on' : ''}">${i + 1 < num(p.now, 1) ? '✓' : i + 1}</i>${c.T(`items.${i}.label`, 'span')}</li>`).join('')}</ol>`,
    },
    chat: {
      name: '会話ふきだし', group: GUIDE, hint: 'チャット LINE風 トーク', photos: 'items',
      icon: '<path d="M4 5h20v9H11l-4 4v-4H4z"/><path class="on" d="M16 17h20v8h-3v3l-4-3H16z"/>',
      make: () => ({ items: [{ side: 'left', img: '', body: 'ここに質問が入ります。' }, { side: 'right', img: '', body: 'ここに答えが入ります。' }] }),
      fields: [list('items', '発言', () => ({ side: 'left', img: '', body: 'ここに言葉が入ります。' }), [select('side', '位置', [['left', '左'], ['right', '右']]), image('img', '顔写真'), area('body', '言葉')])],
      render: (p, c) => `<div class="ui-w ui-chat">${p.items.map((it, i) => `<div class="is-${it.side}">${c.I(`items.${i}.img`, '')}<div class="u-box">${c.T(`items.${i}.body`, 'p')}</div></div>`).join('')}</div>`,
    },
    avatars: {
      name: '利用者の顔ならび', group: GUIDE, hint: 'アバター 実績 人数', photos: 'items',
      icon: '<circle cx="9" cy="15" r="6"/><circle cx="17" cy="15" r="6"/><circle cx="25" cy="15" r="6"/><path d="M33 13h5M33 17h4"/>',
      make: () => ({ title: '00人以上が利用しています', items: times(4, () => ({ img: '' })) }),
      fields: [text('title', '横にそえる文字'), list('items', '顔写真', () => ({ img: '' }), [image('img', '顔写真')])],
      render: (p, c) => `<div class="ui"><div class="ui-faces">${p.items.map((_, i) => c.I(`items.${i}.img`, '')).join('')}</div>${c.T('title', 'span')}</div>`,
    },
    tooltip: {
      name: '補足のふきだし', group: GUIDE, hint: 'ツールチップ 触れると出る説明',
      icon: '<path class="on" d="M8 4h24v9H22l-2 3-2-3H8z"/><path d="M12 23h16"/>',
      make: () => ({ title: 'この言葉の意味', body: '触れると、ここに説明が出ます' }),
      fields: [text('title', '見えている文字'), text('body', '触れたときに出る説明')],
      render: (p, c) => `<div class="ui"><span class="ui-tip ${c.edit ? 'is-open' : ''}" tabindex="0">${c.T('title', 'u')}<span class="u-box" role="tooltip">${c.T('body', 'span')}</span></span></div>`,
    },
    loader: {
      name: '読み込み中', group: GUIDE, hint: 'ローディング くるくる',
      icon: '<circle cx="20" cy="13" r="8" stroke-dasharray="34 16"/><path d="M13 26h14"/>',
      make: () => ({ kind: 'ring', title: '読み込んでいます' }),
      fields: [select('kind', '形', [['ring', '輪が回る'], ['dots', '点がはねる'], ['bars', '棒がのびる'], ['line', '線が走る']]), text('title', '文字（空なら非表示）')],
      render: (p, c) => `<div class="ui-load k-${p.kind}"><div aria-hidden="true"><i></i><i></i><i></i></div>${c.T('title', 'span')}</div>`,
    },
  };
  Object.values(small).forEach((d) => { d.small = true; d.cls = d.big ? 'is-ui' : 'is-ui is-small'; });
  Object.entries(small).forEach(([key, d]) => {
    const { make } = d;
    B.PARTS[key] = { ...d, make: () => ({ tone: 'plain', ...make() }), fields: [...d.fields, tone] };
  });

  // 書き出したサイトにも文字列で埋め込むため、外の変数を使わない
  function siteUi(root, live) {
    const all = (sel, fn) => root.querySelectorAll(sel).forEach(fn);
    const press = (el, fn) => {
      el.addEventListener('click', fn);
      if (el.tagName !== 'BUTTON') el.addEventListener('keydown', (e) => { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(e); } });
    };
    const only = (list, i) => list.forEach((b, k) => { b.classList.toggle('is-on', k === i); });
    all('[data-one]', (el) => {
      const list = [...el.querySelectorAll('[data-pick-one]')];
      list.forEach((b, i) => press(b, () => only(list, i)));
    });
    all('[data-flip]', (el) => press(el, () => el.querySelector('.u').classList.toggle('is-on')));
    all('[role=switch]', (el) => el.addEventListener('click', () => el.setAttribute('aria-checked', String(el.classList.toggle('is-on')))));
    all('[data-pager]', (el) => {
      const nums = [...el.querySelectorAll('[data-n]')];
      const text = el.querySelector('.ui-now');
      const max = text ? Number(text.textContent.split('/')[1]) : nums.length;
      let now = 0;
      const go = (n) => {
        now = Math.max(0, Math.min(max - 1, n));
        only(nums, now);
        if (text) text.firstElementChild.textContent = now + 1;
      };
      nums.forEach((b, i) => b.addEventListener('click', () => go(i)));
      el.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => go(now + Number(b.dataset.by))));
    });
    all('[data-step]', (el) => {
      const out = el.querySelector('output');
      const btns = [...el.querySelectorAll('[data-by]')];
      const set = (n) => {
        const v = Math.max(Number(el.dataset.min), Math.min(Number(el.dataset.max), n));
        out.textContent = v;
        btns[0].disabled = v <= Number(el.dataset.min);
        btns[1].disabled = v >= Number(el.dataset.max);
      };
      btns.forEach((b) => b.addEventListener('click', () => set(Number(out.textContent) + Number(b.dataset.by))));
      set(Number(out.textContent));
    });
    all('[data-range]', (el) => {
      const r = el.querySelector('input');
      const show = () => {
        el.querySelector('output').textContent = Number(r.value).toLocaleString();
        r.style.setProperty('--at', `${(r.value - r.min) / (r.max - r.min || 1) * 100}%`);
      };
      r.addEventListener('input', show);
      show();
    });
    all('[data-stars]', (el) => {
      const list = [...el.children];
      list.forEach((b, i) => b.addEventListener('click', () => list.forEach((x, k) => x.classList.toggle('is-on', k <= i))));
    });
    all('[data-cal]', (el) => {
      const names = '日月火水木金土';
      const first = Number(el.dataset.start) || 0;
      const closed = el.dataset.holidays.split(/\s+/);
      const today = new Date();
      let at = new Date(today.getFullYear(), today.getMonth(), 1);
      let picked = '';
      const id = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const draw = () => {
        el.querySelector('.ui-head b').textContent = `${at.getFullYear()}年${at.getMonth() + 1}月`;
        const box = el.querySelector('.ui-days');
        box.textContent = '';
        for (let i = 0; i < 7; i += 1) {
          const s = document.createElement('small');
          s.textContent = names[(i + first) % 7];
          box.append(s);
        }
        const days = new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate();
        for (let n = 1; n <= days; n += 1) {
          const d = new Date(at.getFullYear(), at.getMonth(), n);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `u ${id(d) === id(today) ? 'is-today' : ''} ${id(d) === picked ? 'is-on' : ''}`;
          b.textContent = n;
          b.disabled = el.dataset.off.includes(names[d.getDay()]) || closed.includes(id(d));
          if (n === 1) b.style.gridColumnStart = (d.getDay() - first + 7) % 7 + 1;
          b.addEventListener('click', () => { picked = id(d); draw(); });
          box.append(b);
        }
      };
      el.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => { at = new Date(at.getFullYear(), at.getMonth() + Number(b.dataset.by), 1); draw(); }));
      draw();
    });
    all('[data-filter]', (el) => el.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('[data-in]').forEach((x) => { x.hidden = Boolean(b.dataset.cat) && x.dataset.in !== b.dataset.cat; });
    })));
    all('[data-modal]', (el) => {
      const box = el.querySelector('dialog');
      if (!box) return;
      el.querySelector('[data-open]').addEventListener('click', () => box.showModal());
      box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
    });
    if (!live) return;

    const page = root === document ? document.documentElement : root;
    all('[data-top]', (el) => el.addEventListener('click', () => (page.querySelector('.site-top') ?? page).scrollIntoView({ behavior: 'smooth' })));
    all('[data-hide]', (el) => el.addEventListener('click', () => el.closest('.sec').remove()));
    all('[data-copy]', (el) => {
      const btn = el.querySelector('[data-do]');
      el.querySelector('.ui-url').textContent = location.href;
      btn.addEventListener('click', () => navigator.clipboard?.writeText(location.href).then(() => { btn.textContent = el.dataset.done; }).catch(() => {}));
    });
    all('[data-dummy]', (el) => el.addEventListener('submit', (e) => {
      e.preventDefault();
      el.querySelector('.ui-say').textContent = '送信先がまだ設定されていないため、送信されていません。';
    }));
    all('.ui-drop input', (el) => el.addEventListener('change', () => { el.parentNode.querySelector('b').textContent = [...el.files].map((f) => f.name).join('、') || el.getAttribute('aria-label'); }));
    all('[data-search-box]', (el) => {
      const input = el.querySelector('input');
      const say = el.querySelector('.ui-say');
      const find = () => {
        const word = input.value.trim().toLowerCase();
        if (!word) return;
        const hit = [...page.querySelectorAll('.sec')].find((s) => !s.contains(el) && s.textContent.toLowerCase().includes(word));
        say.textContent = hit ? '' : '見つかりませんでした';
        hit?.scrollIntoView({ behavior: 'smooth' });
      };
      el.addEventListener('submit', (e) => { e.preventDefault(); find(); });
      el.querySelectorAll('[data-word]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.word; find(); }));
    });
    all('[data-toc] ol', (ol) => {
      const heads = [...page.querySelectorAll('.sec[id]')].map((s) => [s.id, s.querySelector('h2')?.textContent.trim()]).filter(([, t]) => t);
      if (!heads.length) return;
      ol.textContent = '';
      heads.forEach(([id, t]) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${id}`;
        a.textContent = t;
        li.append(a);
        ol.append(li);
      });
    });
  }

  B.SITE_CSS += `
.site :is(.sec,.site-top,.site-bottom){--sf:var(--bg);--tx:var(--fg);--ac:var(--accent);--oac:var(--on);--line:color-mix(in srgb,var(--tx) 20%,transparent)}
.site .tone-soft{--sf:var(--soft)}
.site .tone-accent{--sf:var(--accent);--tx:var(--on);--ac:var(--on);--oac:var(--accent)}
.site .tone-sub{--sf:var(--sub);--tx:var(--onsub);--ac:var(--onsub);--oac:var(--sub)}
.site .tone-dark{--sf:#161616;--tx:#f3f3f3}
.site .is-ui{--ur:min(var(--r),1.400em)}
.site .sec.is-small{padding:28px 40px;--al:center}
.site .sec.is-small.al-left{--al:flex-start}.site .sec.is-small.al-right{--al:flex-end}
.site .sz-s>.in{font-size:13.500px}.site .sz-l>.in{font-size:20px}
.site .is-ui h3{font-size:1.200em}
.site .is-ui small{font-size:.82em;opacity:.8}
.site .ui{display:flex;flex-wrap:wrap;align-items:center;justify-content:var(--al,flex-start);gap:.55em}
.site .ui-w{width:min(100%,27em);margin-inline:auto}
.site .al-left .ui-w{margin-left:0}.site .al-right .ui-w{margin-right:0}
.site .ui-under{margin-top:1.800em}
.site .ui-label{font-weight:700;margin-bottom:.6em}.site .ui>.ui-label{margin:0 .4em 0 0}
.site .ui-line{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.55em 0}
.site .is-ui :is(button,a.u,a.u-b){transition:background .2s,color .2s,box-shadow .2s,transform .2s,border-color .2s}
.site .u{display:inline-flex;align-items:center;justify-content:center;gap:.5em;min-width:2.700em;min-height:2.700em;padding:.2em .8em;border:1px solid var(--line);border-radius:var(--ur);font-weight:700;font-style:normal;line-height:1.4;cursor:pointer}
.site .u:hover{border-color:var(--ac)}
.site .u.is-on{background:var(--ac);color:var(--oac);border-color:var(--ac)}
.site .is-ui :disabled{opacity:.32;cursor:not-allowed}
.site .u-in{border:1px solid var(--line);border-radius:var(--ur);background:color-mix(in srgb,var(--tx) 4%,var(--sf));color:var(--tx)}
.site .u-box{padding:1.500em;border:1px solid var(--line);border-radius:var(--r);background:var(--sf);color:var(--tx)}
.site .u-b{display:inline-flex;align-items:center;justify-content:center;min-height:2.900em;padding:.3em 1.600em;border-radius:var(--ur);background:var(--ac);color:var(--oac);font-weight:700;cursor:pointer;white-space:nowrap}
.site .u-b:hover{opacity:.86}
.site .is-ui :is(input,textarea,select).u-in{display:block;width:100%;min-height:3em;padding:.6em .9em;font:inherit;appearance:none;-webkit-appearance:none}
.site .is-ui input[type=color].u-in{padding:.3em}
.site .is-ui ::placeholder{color:currentColor;opacity:.5}
.site .u.is-dot{min-width:.75em;min-height:.75em;padding:0;border-radius:99px;background:var(--line);border:0}.site .u.is-dot.is-on{min-width:2em;background:var(--ac)}
.site .ui-now{padding:0 .8em}
.site .ui-sw{flex:none;width:3.400em;height:1.900em;padding:.2em;border-radius:99px}
.site .ui-sw .u-k{display:block;width:1.380em;height:1.380em;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgb(0 0 0/.35);transition:translate .25s}
.site .ui-sw.is-on{background:var(--ac);border-color:var(--ac)}.site .ui-sw.is-on .u-k{translate:1.480em 0;background:var(--oac)}
.site .ui-step{display:inline-flex;align-items:center;gap:.2em;padding:.25em}
.site .ui-step output{min-width:2.800em;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}
.site .ui-step .u{border-color:transparent}
.site .ui-seg{display:inline-flex;flex-wrap:wrap;gap:.2em;padding:.25em}.site .ui-seg .u{border-color:transparent;padding-inline:1.500em}
.site .ui-icons{gap:1.300em}.site .ui-icons a{display:grid;justify-items:center;gap:.5em;cursor:pointer}
.site .ui-icons .u{width:3.600em;height:3.600em;padding:0}.site .is-ui .ico{width:1.500em;height:1.500em;flex:none}
.site .ui-bar{display:flex;align-items:center;gap:.6em;padding:.3em .3em .3em 1em}
.site .ui-bar>input{flex:1;min-width:0;min-height:2.900em;border:0;background:none;outline-offset:4px}
.site .ui-bar:focus-within{outline:2px solid var(--ac);outline-offset:2px}.site .ui-bar>input:focus{outline:0}
.site .ui-url{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.7}
.site .ui-words{margin-top:.9em}.site .ui-words .u{min-height:2.200em;font-size:.86em}
.site .ui-say{font-size:.86em;margin-top:.5em}.site .ui-say:empty{display:none}
.site .ui-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:.8em}
.site .ui-days{display:grid;grid-template-columns:repeat(7,1fr);gap:.2em;text-align:center;margin-bottom:.6em}
.site .ui-days .u{min-width:0;min-height:0;aspect-ratio:1;padding:0;border-color:transparent;font-weight:500}.site .ui-days .is-today{border-color:var(--ac)}
.site .ui-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:.55em}.site .ui-slots .u:disabled{text-decoration:line-through}
.site .ui-select{position:relative}.site .ui-select::after{content:"";position:absolute;right:1.200em;top:50%;width:.5em;height:.5em;margin-top:-.4em;border:solid var(--tx);border-width:0 2px 2px 0;rotate:45deg;pointer-events:none}
.site .ui-select option{color:#1b1b1b;background:#fff}
.site .ui-check{position:relative;display:flex;align-items:center;gap:.8em;padding:.5em 0;cursor:pointer}
.site .ui-check>input{position:absolute;width:1.700em;height:1.700em;opacity:0;cursor:pointer;z-index:1}
.site .ui-check>i{flex:none;display:grid;place-items:center;width:1.600em;height:1.600em;border-radius:min(var(--r),.4em)}
.site .ui-check>[type=radio]+i{border-radius:50%}
.site .ui-check>i::after{content:"";width:.42em;height:.78em;margin-top:-.15em;border:solid var(--oac);border-width:0 .18em .18em 0;rotate:42deg;opacity:0}
.site .ui-check>[type=radio]+i::after{width:.6em;height:.6em;margin:0;border:0;border-radius:50%;background:var(--oac)}
.site .ui-check>:checked+i{background:var(--ac);border-color:var(--ac)}.site .ui-check>:checked+i::after{opacity:1}
.site .ui-check>:focus-visible+i{outline:2px solid var(--ac);outline-offset:2px}
.site .ui-range{--at:50%;display:block;width:100%;height:1.800em;appearance:none;-webkit-appearance:none;background:none;cursor:pointer}
.site .ui-range::-webkit-slider-runnable-track{height:.5em;border-radius:99px;background:linear-gradient(90deg,var(--ac) var(--at),color-mix(in srgb,var(--tx) 16%,transparent) 0)}
.site .ui-range::-moz-range-track{height:.5em;border-radius:99px;background:linear-gradient(90deg,var(--ac) var(--at),color-mix(in srgb,var(--tx) 16%,transparent) 0)}
.site .ui-range::-webkit-slider-thumb{-webkit-appearance:none;width:1.500em;height:1.500em;margin-top:-.5em;border-radius:50%;border:.28em solid var(--ac);background:var(--sf);box-shadow:0 2px 6px rgb(0 0 0/.25)}
.site .ui-range::-moz-range-thumb{width:1em;height:1em;border-radius:50%;border:.28em solid var(--ac);background:var(--sf)}
.site .ui-stars{display:inline-flex}.site .ui-stars button{padding:0 .06em;font-size:1.700em;line-height:1;color:var(--line)}.site .ui-stars .is-on{color:var(--star,#f5a623)}
.site .ui-drop{position:relative;display:grid;justify-items:center;gap:.2em;padding:2em 1em;border-style:dashed;border-width:2px;text-align:center;cursor:pointer}.site .ui-drop>span:first-child{font-size:1.700em;line-height:1.3}.site .ui-drop input{position:absolute;inset:0;opacity:0;cursor:pointer}
.site .ui-drop input:disabled{opacity:0}
.site .ui-form{display:grid;gap:1em}.site .ui-form h3{text-align:center}.site .ui-form a{text-align:center;text-decoration:underline}
.site .ui-buy{display:grid;grid-template-columns:1fr 1fr;gap:2em;align-items:center}.site .ui-buy>div:last-child{display:grid;gap:.9em}.site .ui-buy b{font-size:1.500em}.site .ui-buy .ph{aspect-ratio:1}
.site .ui-crumbs{gap:.3em;font-size:.92em}.site .ui-crumbs em{font-style:normal;opacity:.5}
.site .ui-crumbs .u{min-width:0;min-height:0;padding:.25em .5em;border-color:transparent;font-weight:400}.site .ui-crumbs .u.is-on{background:none;color:inherit;font-weight:700}
.site .ui-menu{display:grid;gap:.25em;padding:.9em}.site .ui-menu .ui-label{margin:.3em .6em}.site .ui-menu .u{justify-content:flex-start;gap:.8em;border-color:transparent;padding:.6em .9em}
.site .ui-toc ol{padding-left:1.500em}.site .ui-toc li{padding:.3em 0}.site .ui-toc a:hover{text-decoration:underline}
.site .ui-notice{display:flex;align-items:center;gap:.8em;padding:.9em 1.200em}.site .ui-notice>span{flex:1}.site .ui-notice a{text-decoration:underline;text-underline-offset:.25em;white-space:nowrap}.site .ui-x{width:2em;height:2em;font-size:1.200em;line-height:1}
.site .ui-progress .u-in{height:.8em;margin-bottom:.8em;border-radius:99px;overflow:hidden;padding:0}.site .ui-progress .u-k{display:block;height:100%;border-radius:99px;background:var(--ac)}
.site .ui-steps{display:flex;list-style:none;max-width:34em;margin:0 auto}.site .ui-steps li{position:relative;flex:1;display:grid;justify-items:center;gap:.5em;font-size:.92em;text-align:center}
.site .ui-steps li+li::before{content:"";position:absolute;top:1.400em;right:calc(50% + 1.700em);left:calc(-50% + 1.700em);height:2px;background:var(--line)}.site .ui-steps li.is-done+li.is-done::before{background:var(--ac)}
.site .ui-steps .u{width:2.900em;height:2.900em;padding:0;border-radius:99px;cursor:default}
.site .ui-chat{display:grid;gap:1em}.site .ui-chat>div{display:flex;align-items:flex-end;gap:.7em}.site .ui-chat .is-right{flex-direction:row-reverse}
.site .ui-chat .ph{flex:none;width:2.800em;aspect-ratio:1;border-radius:50%}.site .ui-chat .u-box{padding:.7em 1.100em;border-radius:1.200em 1.200em 1.200em .3em}.site .ui-chat .is-right .u-box{border-radius:1.200em 1.200em .3em 1.200em;background:var(--ac);color:var(--oac);border-color:var(--ac)}
.site .ui-faces{display:flex;padding-right:.5em}.site .ui-faces .ph{width:2.900em;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 3px var(--sf)}.site .ui-faces .ph+.ph{margin-left:-.8em}
.site .ui-tip{position:relative;display:inline-block;cursor:help}.site .ui-tip u{text-decoration-style:dotted;text-underline-offset:.3em}
.site .ui-tip .u-box{position:absolute;bottom:calc(100% + .6em);left:50%;width:max-content;max-width:17em;padding:.6em 1em;translate:-50% .4em;font-size:.88em;opacity:0;visibility:hidden;transition:opacity .2s,translate .2s}
.site .ui-tip:is(:hover,:focus,.is-open) .u-box{opacity:1;visibility:visible;translate:-50% 0}.site .ui-tip.is-open{margin-top:3.400em}
.site .ui-pop{display:grid;gap:1em;justify-items:start}.site dialog.ui-pop{width:min(90vw,30em);margin:auto;font-size:16px}.site dialog.ui-pop:not([open]){display:none}.site dialog::backdrop{background:rgb(0 0 0/.55)}
.site .ui-load{display:grid;justify-items:center;gap:.8em}.site .ui-load>div{display:flex;gap:.45em;align-items:center;height:3em}
.site .ui-load i{width:.7em;height:.7em;border-radius:50%;background:var(--ac);animation:ui-hop .9s ease-in-out infinite alternate}.site .ui-load i:nth-child(2){animation-delay:.2s}.site .ui-load i:nth-child(3){animation-delay:.4s}
.site .k-ring i{width:2.800em;height:2.800em;background:none;border:.3em solid var(--line);border-top-color:var(--ac);animation:ui-turn .9s linear infinite}.site .k-ring i+i{display:none}
.site .k-bars i{width:.45em;height:2.400em;border-radius:99px;animation-name:ui-grow}.site .k-line>div{width:12em;height:.35em;background:var(--line);border-radius:99px;overflow:hidden}.site .k-line i{width:40%;height:100%;border-radius:99px;animation:ui-run 1.300s ease-in-out infinite}.site .k-line i+i{display:none}
@keyframes ui-hop{to{translate:0 -.8em}}@keyframes ui-turn{to{rotate:360deg}}@keyframes ui-grow{to{scale:1 .35}}@keyframes ui-run{0%{translate:-110%}100%{translate:270%}}
@container (max-width:640px){.site .sec.is-small{padding:22px 20px}.site .ui-buy{grid-template-columns:1fr}.site .ui-notice{flex-wrap:wrap}.site .ui-seg .u{padding-inline:1.100em}}
`;

  B.siteUi = siteUi;
})();
