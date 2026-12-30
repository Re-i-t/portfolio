// デザインレシピの組み立て：選んだものを1本のプロンプトにまとめる。画面（recipe.js）と Claude のスキルの両方が使うので、DOM は使わない
(() => {
  const R = globalThis.__RECIPE__;
  const by = (list, id) => list.find((x) => x.id === id);
  const str = (v) => (typeof v === 'string' ? v : '');
  const PARTS = [['line', '線'], ['fill', '塗り'], ['shade', '影'], ['texture', '質感']];
  const POWER = ['', 'ほんのり', 'ほどよく', 'しっかり'];
  R.PARTS = PARTS;
  R.POWER = POWER;

  R.EMPTY = {
    use: 'sns45', theme: '', subject: 'item', detail: '', head: '', sub: '', who: '', aim: '', ref: false,
    style: 'crayon', parts: {}, mood: 'pop', power: 2, layout: 'center', palette: '', main: '', type: 'gothic', light: 'auto',
    deco: [], bans: ['ai', 'crowd', 'fake', 'logo'], note: '', dest: 'claude', length: 'full', quotes: {},
  };

  // 古い保存や外から渡された内容でも壊れないように、知らない値は初期値に戻す
  R.tidy = (raw) => {
    const s = structuredClone(R.EMPTY);
    if (!raw || typeof raw !== 'object') return s;
    ['theme', 'detail', 'head', 'sub', 'who', 'aim', 'note'].forEach((k) => { s[k] = str(raw[k]).slice(0, 600); });
    [['use', R.uses], ['subject', R.subjects], ['style', R.styles], ['mood', R.moods], ['layout', R.layouts], ['type', R.types], ['light', R.lights], ['dest', R.dests]]
      .forEach(([k, list]) => { if (by(list, raw[k])) s[k] = raw[k]; });
    if (by(R.palettes, raw.palette)) s.palette = raw.palette;
    if (/^#[0-9a-f]{6}$/i.test(raw.main)) s.main = raw.main;
    if ([1, 2, 3].includes(raw.power)) s.power = raw.power;
    if (raw.length === 'short') s.length = 'short';
    s.ref = raw.ref === true;
    PARTS.forEach(([k]) => { if (by(R.styles, raw.parts?.[k])) s.parts[k] = raw.parts[k]; });
    if (Array.isArray(raw.deco)) s.deco = raw.deco.filter((d) => by(R.decos, d)).slice(0, 3);
    if (Array.isArray(raw.bans)) s.bans = raw.bans.filter((d) => by(R.bans, d));
    R.blocks.filter((b) => b.key).forEach((b) => { const q = str(raw.quotes?.[b.id]).trim(); if (q) s.quotes[b.id] = q.slice(0, 4000); });
    return s;
  };

  // 実際に使う色。画風が暗い地を求めるとき（黒板・ネオン）は、地と文字を入れ替える
  R.colors = (s) => {
    const p = { ...by(R.palettes, s.palette || by(R.moods, s.mood).palette) };
    if (s.main) p.main = s.main;
    const ground = by(R.styles, s.style).draw.ground;
    if (ground) [p.bg, p.text] = ground;
    return p;
  };
  const partOf = (s, key) => by(R.styles, s.parts[key]) ?? by(R.styles, s.style);
  R.partOf = partOf;

  /* ---------- 組み合わせの注意 ---------- */
  R.warn = (s) => {
    const st = by(R.styles, s.style);
    const out = [];
    const at = R.dests.findIndex((d) => d.id === s.dest);
    if (st.fit[at] === 0) {
      const good = R.dests.filter((d, i) => st.fit[i] === 2).map((d) => d.name).join('か');
      out.push(`「${st.name}」は${by(R.dests, s.dest).name}に不向きです。${good}がおすすめです`);
    }
    if (s.type === 'none' && (s.head || s.sub)) out.push('「文字を入れない」を選んでいるので、見出しと補足は画像に入りません');
    if (s.type !== 'none' && !s.head && !s.quotes.type) out.push('見出しが空です。このままだと、言葉はAIが考えます');
    if (s.type === 'none' && ['bigtype', 'mag'].includes(s.layout)) out.push('このレイアウトは文字が主役です。文字の種類を選ぶと生きてきます');
    if (s.layout === 'sheet' && s.type !== 'none') out.push('「場面集」は文字なしがおすすめです');
    const groups = PARTS.map(([k]) => partOf(s, k).group);
    if (groups.includes('写真') && groups.some((g) => g !== '写真')) out.push('写真とイラストを混ぜています。どこが写真でどこが絵かを「追加の指示」に書くと安定します');
    if (s.use === 'header' && ['updown', 'koma', 'mag', 'sheet'].includes(s.layout)) out.push('横に長い画像では、このレイアウトは窮屈になります');
    return out;
  };

  /* ---------- 出力先ごとの作り方 ---------- */
  function howTo(s, u) {
    const p = R.colors(s);
    if (s.dest === 'claude') {
      return ['作り方（Claude がコードで描く）', [
        `${u.w}×${u.h} の SVG を1つ書く。外部の画像は読み込まない`,
        '最初に、主役の輪郭を大きな形から順に設計する。円と四角を並べただけの絵にせず、曲線で特徴を出す',
        'かすれ・にじみ・紙のざらつきは、SVG のフィルター（feTurbulence、feDisplacementMap）と模様で表す。線の太さの変化は、線ではなく面で描く',
        '奥の背景、主役、手前の飾り、文字の順に、グループを分けて重ねる',
        '文字は画像の中で読める大きさにし、はみ出しと重なりを確かめる',
        '一度画像にして見直し、形の崩れ・重なり・余白を2回は直してから渡す',
      ]];
    }
    if (s.dest === 'blender') {
      return ['作り方（Blender で描く）', [
        `Blender の Python（bpy）で場面を作り、${u.w}×${u.h} の PNG に書き出す`,
        '主役は、面取りと細分化で角を丸めた部品を組み合わせて作る。基本の立体をそのまま置かない',
        `材質：塗りは「${partOf(s, 'fill').fill}」、表面は「${partOf(s, 'texture').texture}」に合わせ、粗さ・透過・細かな凹凸を決める`,
        `床と背景は ${p.bg} の継ぎ目のない曲面にし、大きな面の光を主、反対側に弱い光を添える`,
        'カメラは望遠寄り（焦点距離70〜85mm）で、レイアウトの面積の割合に合わせる',
        '文字は立体の文字か、最後に重ねる平らな文字にする。色が白っぽくならない表示設定（Standard）を使う',
        '小さい画像で試し描きをして、形・光・切れを直してから本番の大きさで書き出す',
      ]];
    }
    return null;
  }

  /* ---------- 組み立て ---------- */
  R.build = (raw) => {
    const s = R.tidy(raw);
    const u = by(R.uses, s.use);
    const st = by(R.styles, s.style);
    const mood = by(R.moods, s.mood);
    const lay = by(R.layouts, s.layout);
    const type = by(R.types, s.type);
    const light = by(R.lights, s.light);
    const subj = by(R.subjects, s.subject);
    const p = R.colors(s);
    const theme = s.theme.trim() || '（テーマを書いてください）';
    const mixed = PARTS.filter(([k]) => s.parts[k] && s.parts[k] !== s.style);
    const styleName = mixed.length ? `${st.name}（${mixed.map(([k, n]) => `${n}は${by(R.styles, s.parts[k]).name}`).join('、')}）` : st.name;
    const photo = st.group === '写真';
    const body = s.subject === 'person' || s.subject === 'chara';
    const how = howTo(s, u);

    if (s.length === 'short') {
      const q = (id, text) => (s.quotes[id] ? s.quotes[id].replace(/\s*\n\s*/g, ' ') : text);
      const words = s.type === 'none' ? '画像の中に入れない' : `${s.head.trim() ? `見出し「${s.head.trim()}」` : 'テーマに合う短い見出し'}${s.sub.trim() ? `と補足「${s.sub.trim()}」` : ''}を入れる。${q('type', type.text)}`;
      return [
        q('goal', `「${theme}」をテーマに、${u.name}用（${u.w}×${u.h}）の画像を1枚作ってください。`),
        `主役：${q('subject', s.detail.trim() || subj.name)}`,
        `画風：${q('style', `${styleName}。${PARTS.map(([k]) => partOf(s, k)[k]).join('。')}`)}`,
        `雰囲気：${mood.name}（${POWER[s.power]}）。${mood.air}`,
        `レイアウト：${q('layout', lay.text)}`,
        `配色：${q('color', `背景 ${p.bg}、メイン ${p.main}、サブ ${p.sub}、差し色 ${p.accent}`)}`,
        `文字：${words}`,
        light.text || s.quotes.light ? `光：${q('light', light.text)}` : '',
        s.deco.length || s.quotes.deco ? `飾り：${q('deco', s.deco.map((d) => by(R.decos, d).text).join('。'))}` : '',
        `避けること：${q('ban', [st.ban, ...s.bans.map((b) => by(R.bans, b).name)].join('、'))}`,
        s.note.trim() ? `追加の指示：${s.note.trim()}` : '',
        how ? `${how[0]}：${how[1].slice(0, 3).join('。')}` : '',
      ].filter(Boolean).join('\n');
    }

    const out = [];
    const add = (title, rows, id) => {
      if (id && s.quotes[id]) { out.push(`# ${title}\n${s.quotes[id]}`); return; }
      const lines = rows.filter(Boolean);
      if (lines.length) out.push(`# ${title}\n${lines.map((r) => `- ${r}`).join('\n')}`);
    };

    out.push([
      '# 目的',
      s.quotes.goal || `「${theme}」をテーマに、${u.name}用の画像を1枚作ってください。`,
      s.quotes.goal ? `- テーマ：${theme}` : '',
      `- 大きさ：横${u.w}×縦${u.h}（${u.name}）`,
      `- 見る場所の条件：${u.rule}`,
      s.who.trim() ? `- 見せたい相手：${s.who.trim()}` : '',
      s.aim.trim() ? `- 見た人に起きてほしいこと：${s.aim.trim()}` : '',
      s.ref ? '- 添付した画像を、主役の形と色の手本にする。画面の作りや文字は写さない' : '',
    ].filter(Boolean).join('\n'));

    out.push(`# 迷ったときの優先順位\n${[
      ...(body ? ['人や体の形が自然であること。飾りや重なりより優先する'] : []),
      '画面の作りは「レイアウト」に従う',
      '描き方は「画風」に従う。雰囲気のために画材や線を変えない',
      `「${mood.name}」は、色・形の勢い・空気にだけ効かせる`,
      '飾りは、上のどれかの邪魔になるなら減らす',
    ].map((r, i) => `${i + 1}. ${r}`).join('\n')}`);

    add('着想', [
      'テーマの言葉をそのまま絵にして終わらせない',
      '説明がなくても何の話か分かる手がかりを2つ決め、主役の動き・持ち物・置かれた場所に入れる',
      '手がかりは、よく似た別のテーマとは違う点から選ぶ',
    ], 'idea');
    add('主役', [
      s.detail.trim() || `テーマに合う${subj.name}を1つ決める`, subj.rule,
      ['sheet', 'koma'].includes(s.layout) ? 'どの場面でも、同じ主役だと分かる見た目を保つ' : '主役は1つ。ほかは主役より小さく、弱い色にする',
    ], 'subject');
    add(`画風：${s.quotes.style ? '引用した描き方' : styleName}`, [
      ...PARTS.map(([k, n]) => `${n}：${partOf(s, k)[k]}`),
      `形：${st.form}`,
      mixed.length ? '混ぜた描き方は画面全体で統一する。場所によって画材を変えない' : '',
      '特定の作家・作品・ブランドに似せない',
    ], 'style');
    add(`雰囲気：${mood.name}（${POWER[s.power]}）`, [
      mood.air,
      s.power === 1 ? `次のことは1か所だけに、控えめに効かせる：${mood.move}` : mood.move,
      s.power === 3 ? '色の差と大きさの差を、いつもより一段強くする' : '',
    ]);
    add(`レイアウト：${s.quotes.layout ? '引用した画面の作り' : lay.name}`, [lay.text, `視線の順番：${lay.gaze}`, '文字と主役の間、画面の端との間に、同じ幅の余白を保つ'], 'layout');
    add('配色', [
      `背景 ${p.bg}：画面の約55％`, `メイン ${p.main}：約25％。主役に使う`, `サブ ${p.sub}：約12％。主役を引き立てる面に使う`,
      `差し色 ${p.accent}：約5％。いちばん見てほしい所と、離れたもう1か所だけ`, `文字 ${p.text}`,
      photo ? '写真では、衣装・小物・背景の色で配色を作る。色を上からかぶせない' : '画風に合わせた濃淡はよいが、この5色と違う色相は足さない',
    ], 'color');
    const words = s.type === 'none' ? [] : [
      s.head.trim() ? `見出し：「${s.head.trim()}」` : 'テーマを表す短い見出しを1つ、12文字以内で考える',
      s.sub.trim() ? `補足：「${s.sub.trim()}」` : '',
      '書いた言葉のとおりに、1回ずつ正しく入れる。それ以外の文字は足さない',
    ];
    if (s.quotes.type && words.length) add('入れる言葉', words);
    add('文字', s.type === 'none' ? [type.text] : [...words, type.text, '見出しと補足の大きさは、4倍以上の差をつける'], 'type');
    add('光と空気', [light.text], 'light');
    add('飾り', [...s.deco.map((d) => by(R.decos, d).text), s.deco.length ? '主役の動きや視線とつなげて置く。均等に散らさない' : ''], 'deco');
    add('避けること', [st.ban, ...s.bans.map((b) => by(R.bans, b).text)], 'ban');
    add('追加の指示', [s.note.trim().replace(/\n/g, '\n  ')]);
    if (how) add(how[0], how[1]);
    add('仕上げ前の確認', [
      '小さく縮めても、主役と見出しが分かるか',
      '説明なしで、テーマの手がかりが2つ見つかるか',
      s.quotes.style ? '描き方が、画風の指定どおりにそろっているか' : `線・塗り・影・質感が「${styleName}」の指定どおりか`,
      s.type === 'none' ? '文字が紛れ込んでいないか' : '文字に間違いや崩れがないか',
      body ? '手足と指の数、関節の向きが自然か' : '',
      '合わない所があれば、足すのではなく、減らして直す',
    ]);
    add('出力', [s.dest === 'gemini' ? '完成した画像を1枚だけ出す。説明文や別案は付けない' : '完成した画像と、元になるファイルを渡す']);
    return out.join('\n\n');
  };

  /* ---------- 手持ちのプロンプトを部品に分ける ---------- */
  // 見出し（# / 【】 / ■ / 「〇〇：」だけの行 / 英字の見出し）で区切り、言葉から部品を推測する
  R.split = (text) => {
    const head = (line) => {
      const t = line.trim();
      const m = t.match(/^#{1,6}\s+(.+)$/) || t.match(/^[【\[［](.{1,40})[】\]］]$/) || t.match(/^[■◆●▼◎]\s*(.{1,40})$/)
        || t.match(/^\*\*(.{1,40})\*\*[:：]?$/) || t.match(/^([^\s・\-*0-9][^。、]{0,30})[:：]$/) || t.match(/^([A-Z][A-Za-z &/()\-—,]{2,60}):$/);
      return m ? m[1].trim() : '';
    };
    const find = (t) => R.blocks.map((b) => ({ b, at: t.search(new RegExp(b.words, 'i')) })).filter((x) => x.at >= 0).sort((x, y) => x.at - y.at)[0]?.b.id;
    const parts = [];
    let now = { title: '', lines: [] };
    const push = () => {
      const body = now.lines.join('\n').replace(/^[\s─━=＝]+|[\s─━=＝]+$/g, '');
      if (body) parts.push({ title: now.title || '最初の文', body, block: (now.title && find(now.title)) || (now.title && find(body.slice(0, 40))) || 'goal' });
    };
    String(text).split(/\r?\n/).forEach((line) => {
      const h = head(line);
      if (h) { push(); now = { title: h, lines: [] }; } else now.lines.push(line);
    });
    push();
    return parts;
  };

  /* ---------- おまかせ ---------- */
  // 選んだ出力先に向く画風から選び、ぶつかる組み合わせは引き直す
  R.shuffle = (raw, keep = []) => {
    const s = R.tidy(raw);
    const one = (list) => list[Math.floor(Math.random() * list.length)];
    const at = R.dests.findIndex((d) => d.id === s.dest);
    for (let i = 0; i < 40; i += 1) {
      const n = structuredClone(s);
      if (!keep.includes('style')) { n.style = one(R.styles.filter((x) => x.fit[at] === 2)).id; n.parts = {}; }
      if (!keep.includes('mood')) n.mood = one(R.moods).id;
      if (!keep.includes('layout')) n.layout = one(R.layouts).id;
      if (!keep.includes('color')) { n.palette = ''; n.main = ''; }
      if (!keep.includes('type')) n.type = n.layout === 'sheet' ? 'none' : one(R.types.slice(1)).id;
      if (!keep.includes('deco')) n.deco = Math.random() < .6 ? [one(R.decos).id] : [];
      if (R.warn(n).every((w) => w.startsWith('見出し') || w.startsWith('「文字'))) return n;
    }
    return s;
  };
  // 初期値と違う所だけを残した短い形。スキルに渡すときに使う
  R.pack = (raw) => {
    const s = R.tidy(raw);
    return JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k, v]) => ['style', 'mood', 'layout', 'dest'].includes(k) || JSON.stringify(v) !== JSON.stringify(R.EMPTY[k]))));
  };
})();
