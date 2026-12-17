// サイトに表示するデータ
// SKRYU 公式サイト（https://skryu.bitfan.id/）で公開されている事実情報をもとにした、非公式リデザイン案用のデータ。
// 本文は要約・書き下ろし。詳細は各 url（公式サイトの該当ページ）へリンクする。
(() => {
  const OFFICIAL = 'https://skryu.bitfan.id/';
  const OFFICIAL_NEWS = 'https://skryu.bitfan.id/contents/menu/85712';

  window.SKRYU = {
    official: OFFICIAL,
    officialNews: OFFICIAL_NEWS,
    officialContact: 'https://skryu.bitfan.id/owner_contact_forms/new',
    officialStore: 'https://official-goods-store.jp/skryu/',

    news: [
      {
        id: 'n482150', date: '2026.12.16', cat: 'RELEASE',
        title: '「SKRYU Super Live 2026 The Light」ついに映像化決定',
        body: [
          'ライブ「SKRYU Super Live 2026 The Light」の映像作品が、2027年2月17日（水）に発売されます。',
          '通常盤（Blu-ray / DVD）と、ファンクラブ盤（Blu-ray / DVD）の全4形態。2枚組でライブ本編を収録しています。',
        ],
        url: 'https://skryu.bitfan.id/contents/482150',
      },
      {
        id: 'n465254', date: '2026.11.10', cat: 'GOODS',
        title: 'SKRYU You Are The Light Official Goods 販売開始！',
        body: ['フリーライブ「You Are The Light」のオフィシャルグッズの販売が始まりました。'],
        url: 'https://skryu.bitfan.id/contents/465254',
      },
      {
        id: 'n464570', date: '2026.11.08', cat: 'GOODS',
        title: 'You Are The Light Official Goods 発売決定',
        body: ['フリーライブ「You Are The Light」のオフィシャルグッズの発売が決定しました。'],
        url: 'https://skryu.bitfan.id/contents/464570',
      },
      {
        id: 'n-free-result', date: '2026.10.10', cat: 'LIVE',
        title: '「SKRYU フリーライブ “You Are The Light”」抽選結果のお知らせ',
        body: ['フリーライブ「You Are The Light」の参加抽選結果についてのお知らせです。'],
        url: OFFICIAL_NEWS,
      },
      {
        id: 'n-tour-2nd', date: '2026.09.18', cat: 'LIVE',
        title: '【2次プレイガイド先行開始】SKRYU Hall Tour 2027「アホール・ニュー・ワールド」',
        body: ['ホールツアー「アホール・ニュー・ワールド」の2次プレイガイド先行受付が始まりました。'],
        url: OFFICIAL_NEWS,
      },
      {
        id: 'n433278', date: '2026.08.30', cat: 'LIVE',
        title: 'SKRYU Hall Tour 2027「アホール・ニュー・ワールド」開催決定！＆チケット販売開始！',
        body: [
          'SKRYU初のホールツアーが、2027年2月から5月にかけて全国10都市で開催されます。',
          '初日は2月20日の大阪・グランキューブ大阪、ファイナルは5月8日の島根・安来市総合文化ホール アルテピア。チケットは指定席 7,900円（税込）です。',
        ],
        url: 'https://skryu.bitfan.id/contents/433278',
      },
      {
        id: 'n-free-open', date: '2026.08.17', cat: 'LIVE',
        title: '「SKRYU フリーライブ “You Are The Light”」開催決定！',
        body: ['フリーライブ「You Are The Light」の開催が決定しました。'],
        url: OFFICIAL_NEWS,
      },
    ],

    // ディスコグラフィー（公式サイト DISCOGRAPHY の掲載順・日付。ジャケットは画像を使わずCSSで描いた仮デザイン）
    releases: [
      {
        id: 'the-light', type: 'LIVE Blu-ray / DVD', title: 'Super Live 2026 The Light', date: '2027.02.17', c1: '#fca800', c2: '#141414', v: 'v1',
        lead: '「SKRYU Super Live 2026 The Light」を収めたライブ映像作品。2枚組・全4形態。',
        tracks: [], url: 'https://skryu.bitfan.id/contents/482150',
      },
      { id: 'element', type: 'RELEASE', title: 'Element', date: '2024.06.26', c1: '#141414', c2: '#fca800', v: 'v4', tracks: [] },
      { id: 'scroll', type: 'RELEASE', title: 'SCROLL', date: '2024.06.05', c1: '#ecebe6', c2: '#141414', v: 'v3', tracks: [] },
      { id: 'ice-cream', type: 'RELEASE', title: 'Ice Cream', date: '2024.03.14', c1: '#f6b7c9', c2: '#141414', v: 'v2', tracks: [] },
      {
        id: 'emergence', type: '5th EP', title: 'Emergence', date: '2024.01.24', c1: '#2b2bd9', c2: '#ecebe6', v: 'v1',
        lead: 'バイラルヒットとなった「Heated」を収録。', tracks: [],
      },
      {
        id: 'transform-diamond', type: '1st FULL ALBUM', title: 'Transform -Diamond side-', date: '2023.08.02', c1: '#d9e4ec', c2: '#141414', v: 'v4',
        lead: '2部構成でリリースされた1stフルアルバムの後編。', tracks: [],
      },
      {
        id: 'transform-charcoal', type: '1st FULL ALBUM', title: 'Transform -Charcoal side-', date: '2023.07.12', c1: '#2a2a2a', c2: '#ecebe6', v: 'v4',
        lead: '2部構成でリリースされた1stフルアルバムの前編。', tracks: [],
      },
      { id: 'balloon', type: 'RELEASE', title: 'Balloon', date: '2023.06.21', c1: '#ff3b1f', c2: '#ecebe6', v: 'v2', tracks: [] },
      { id: 'milky-way', type: 'RELEASE', title: 'Milky Way (feat. HI-D & GIPPER)', date: '2023.06.02', c1: '#1b1440', c2: '#ecebe6', v: 'v2', tracks: [] },
      { id: 'tokyo-zoo', type: 'RELEASE', title: 'TOKYO ZOO', date: '2023.05.20', c1: '#3c6e47', c2: '#ecebe6', v: 'v1', tracks: [] },
      { id: 'like-water', type: 'RELEASE', title: 'Like Water For Chocolate', date: '2023.03.14', c1: '#5a3a24', c2: '#ecebe6', v: 'v3', tracks: [] },
      {
        id: 'wasuremono', type: 'COLLABORATION EP', title: 'わすれもの', date: '2023.02.22', c1: '#ecebe6', c2: '#2b2bd9', v: 'v2',
        lead: 'WAZGOGGとのコラボEP。「How Many Boogie」を収録。', tracks: [],
      },
      {
        id: 'tokyo-dogimagi', type: '4th EP', title: '東京ドギマギ', date: '2023.01.18', c1: '#fca800', c2: '#d7003a', v: 'v1',
        lead: 'バイラルヒットとなった「超 Super Star」を収録。', tracks: [],
      },
    ],

    tour: {
      name: 'SKRYU HALL TOUR 2027',
      title: 'アホール・ニュー・ワールド',
      note: '全国10都市・SKRYU初のホールツアー／指定席 7,900円（税込）',
      url: 'https://skryu.bitfan.id/contents/433278',
    },
    lives: [
      { date: '2026.12.25', day: 'FRI', city: 'FREE LIVE', venue: 'SKRYU フリーライブ “You Are The Light”', time: '', url: OFFICIAL_NEWS },
      { date: '2027.02.20', day: 'SAT', city: 'OSAKA', venue: 'グランキューブ大阪 メインホール', time: 'OPEN 17:00 / START 18:00' },
      { date: '2027.02.23', day: 'TUE', city: 'TOKYO', venue: 'Kanadevia Hall', time: 'OPEN 17:00 / START 18:00' },
      { date: '2027.03.21', day: 'SUN', city: 'AICHI', venue: 'Niterra日本特殊陶業市民会館 ビレッジホール', time: 'OPEN 16:00 / START 17:00' },
      { date: '2027.03.22', day: 'MON', city: 'SHIZUOKA', venue: '富士市文化会館 ロゼシアター 大ホール', time: 'OPEN 16:00 / START 17:00' },
      { date: '2027.04.03', day: 'SAT', city: 'FUKUOKA', venue: '福岡市民ホール 大ホール', time: 'OPEN 17:00 / START 18:00' },
      { date: '2027.04.25', day: 'SUN', city: 'GUNMA', venue: '高崎芸術劇場 大劇場', time: 'OPEN 16:00 / START 17:00' },
      { date: '2027.04.29', day: 'THU', city: 'EHIME', venue: '松山市総合コミュニティセンター キャメリアホール', time: 'OPEN 16:00 / START 17:00' },
      { date: '2027.05.02', day: 'SUN', city: 'MIYAGI', venue: '仙台電力ホール', time: 'OPEN 16:00 / START 17:00' },
      { date: '2027.05.04', day: 'TUE', city: 'HOKKAIDO', venue: 'カナモトホール', time: 'OPEN 17:00 / START 18:00' },
      { date: '2027.05.08', day: 'SAT', city: 'SHIMANE', venue: '安来市総合文化ホール アルテピア 大ホール', time: 'OPEN 17:00 / START 18:00' },
    ],

    // 動画は公式YouTubeの埋め込みを想定した枠（中身は差し替え前提）
    videos: [
      { title: 'Official Music Video（YouTube埋め込み枠）', note: '公式YouTubeチャンネルの最新MVを表示する想定', c1: '#5a3a00' },
      { title: 'Super Live 2026 The Light（Trailer枠）', note: 'ライブ映像作品のトレーラーを表示する想定', c1: '#1b1440' },
      { title: 'Live Clip（YouTube埋め込み枠）', note: 'ライブ映像の切り抜きを表示する想定', c1: '#3a3a3a' },
      { title: 'Behind the Scenes（YouTube埋め込み枠）', note: '制作の裏側などを表示する想定', c1: '#2a1a12' },
    ],

    // 公式サイトで告知されている映像作品の形態・価格（税込）
    goods: [
      { name: 'Super Live 2026 The Light 通常盤（Blu-ray 2枚組）', price: 8800, kind: 'vinyl', badge: '2027.02.17' },
      { name: 'Super Live 2026 The Light 通常盤（DVD 2枚組）', price: 7700, kind: 'vinyl', badge: '2027.02.17' },
      { name: 'Super Live 2026 The Light FC盤（Blu-ray 2枚組・グッズ付）', price: 16500, kind: 'vinyl', badge: 'FC' },
      { name: 'Super Live 2026 The Light FC盤（DVD 2枚組・グッズ付）', price: 15400, kind: 'vinyl', badge: 'FC' },
    ],
  };
})();
