// サイトに表示するデータ（すべてモック用の架空の内容）
// ニュースや曲を増やすときは、ここに1件ずつ追記すればトップと各ページに反映される
window.SCREW = {
  news: [
    {
      id: 'n006', date: '2026.12.10', cat: 'RELEASE',
      title: '1st ALBUM『螺旋 -RASEN-』12月24日リリース決定。全12曲のトラックリストを公開',
      body: [
        'SCREW、待望の1stフルアルバム『螺旋 -RASEN-』を12月24日（木）に配信・CDでリリースすることが決定しました。',
        '先行シングル「TORQUE」「逆回転」を含む全12曲を収録。客演には盟友たちが参加しています。',
        'CD初回盤には、2026年に行われたワンマンライブの映像を収めたDVDが付属します。',
      ],
    },
    {
      id: 'n005', date: '2026.12.01', cat: 'LIVE',
      title: 'ONE-MAN TOUR 2027「TIGHTEN UP」全国5都市で開催決定',
      body: ['アルバムを引っ提げた初の全国ツアーの開催が決定しました。チケットはオフィシャル先行受付中です。'],
    },
    {
      id: 'n004', date: '2026.11.20', cat: 'GOODS',
      title: 'アルバム発売記念グッズの受注販売を開始',
      body: ['アルバムのアートワークを使用したTシャツ、パーカー、アナログ盤の受注を開始しました。'],
    },
    {
      id: 'n003', date: '2026.11.05', cat: 'MEDIA',
      title: '音楽誌「MONTHLY BEAT」1月号にロングインタビューが掲載',
      body: ['アルバム制作の裏側を語った8ページのロングインタビューが掲載されます。'],
    },
    {
      id: 'n002', date: '2026.10.08', cat: 'RELEASE',
      title: '新曲「TORQUE」配信スタート＆ミュージックビデオ公開',
      body: ['アルバムからの先行シングル第2弾「TORQUE」の配信がスタートしました。'],
    },
    {
      id: 'n001', date: '2026.09.01', cat: 'INFO',
      title: 'オフィシャルサイトをリニューアルしました',
      body: ['いつもSCREWを応援いただきありがとうございます。オフィシャルサイトをリニューアルしました。'],
    },
  ],

  releases: [
    {
      id: 'rasen', type: '1st ALBUM', title: '螺旋 -RASEN-', date: '2026.12.24', c1: '#ff3b1f', c2: '#0b0b0b', v: 'v1',
      lead: '回り続けることでしか前に進めない──。地元のストリートから全国へ。SCREWが3年をかけて描いた、上昇と下降の螺旋。',
      tracks: [['Intro (Thread)'], ['TORQUE'], ['逆回転'], ['錆', 'feat. KANA'], ['夜行性'], ['Skit'], ['TIGHTEN UP'], ['左回りの街', 'feat. DUSK & ROW'], ['ネジ穴'], ['空転'], ['HOMETOWN'], ['螺旋']],
    },
    {
      id: 'torque', type: 'DIGITAL SINGLE', title: 'TORQUE', date: '2026.10.08', c1: '#ecebe6', c2: '#0b0b0b', v: 'v3',
      lead: 'アルバム先行シングル第2弾。重低音のビートに乗せた、自身最速のフロウ。',
      tracks: [['TORQUE'], ['TORQUE (Instrumental)']],
    },
    {
      id: 'reverse', type: 'DIGITAL SINGLE', title: '逆回転', date: '2026.07.15', c1: '#2b2bd9', c2: '#ecebe6', v: 'v4',
      lead: '過去を巻き戻すように綴ったリリック。SNSでのダンス動画が話題に。',
      tracks: [['逆回転'], ['逆回転 (Slowed)']],
    },
    {
      id: 'thread', type: 'EP', title: 'THREAD', date: '2025.11.12', c1: '#1d1d1d', c2: '#ff3b1f', v: 'v2',
      lead: '初のEP作品。のちのアルバムへと繋がる“ネジ山”を刻んだ5曲。',
      tracks: [['THREAD'], ['地下鉄'], ['Loose', 'feat. KANA'], ['ナイトシフト'], ['Outro']],
    },
    {
      id: 'loose', type: 'MIXTAPE', title: 'LOOSE', date: '2024.06.01', c1: '#c9c4b5', c2: '#3a1b14', v: 'v1',
      lead: 'すべてが始まった無料配布ミックステープ。',
      tracks: [['Loose Intro'], ['路地'], ['22時'], ['Freestyle #1'], ['ゆるみ']],
    },
  ],

  tour: {
    name: 'SCREW ONE-MAN TOUR 2027',
    title: 'TIGHTEN UP',
    note: 'チケット一般発売：2027.01.10（土）10:00〜',
  },
  lives: [
    { date: '2027.02.13', day: 'SAT', city: 'FUKUOKA', venue: 'SPIRAL HALL FUKUOKA', status: 'ON SALE' },
    { date: '2027.02.20', day: 'SAT', city: 'OSAKA', venue: 'SPIRAL HALL OSAKA', status: 'SOLD OUT' },
    { date: '2027.02.27', day: 'SAT', city: 'NAGOYA', venue: 'SPIRAL HALL NAGOYA', status: 'ON SALE' },
    { date: '2027.03.06', day: 'SAT', city: 'SAPPORO', venue: 'SPIRAL HALL SAPPORO', status: 'ON SALE' },
    { date: '2027.03.20', day: 'SAT', city: 'TOKYO', venue: 'SPIRAL HALL TOKYO', status: 'SOLD OUT' },
  ],

  videos: [
    { title: 'SCREW - TORQUE (Official Music Video)', note: '2026.10.08 公開', c1: '#5a1206' },
    { title: 'SCREW - 逆回転 (Official Music Video)', note: '2026.07.15 公開', c1: '#16166b' },
    { title: 'SCREW - 錆 feat. KANA (Live at SPIRAL HALL)', note: '2026.05.02 公開', c1: '#3a3a3a' },
    { title: '1st ALBUM『螺旋 -RASEN-』Trailer', note: '2026.12.10 公開', c1: '#4a2a12' },
  ],

  goods: [
    { name: 'RASEN T-SHIRT（BLACK）', price: 5500, kind: 'tee', badge: 'NEW' },
    { name: 'SPIRAL LOGO HOODIE', price: 9900, kind: 'hoodie', badge: 'NEW' },
    { name: 'SCREW LOGO CAP', price: 4400, kind: 'cap' },
    { name: 'TIGHTEN UP TOUR TOWEL', price: 2500, kind: 'towel' },
    { name: '螺旋 -RASEN- 2LP（アナログ盤）', price: 6600, kind: 'vinyl', badge: '受注' },
    { name: 'LOOSE STICKER SET', price: 800, kind: 'sticker', badge: 'SOLD OUT' },
  ],
};
