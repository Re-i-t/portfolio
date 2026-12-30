// 用語集とプロンプト作成の画面。中身（用語・作業の型）は glossary-data.js
// 足した用語と保存したプロンプトは、このブラウザの中（localStorage）だけに保存する
(() => {
  const { cats, terms: BASE, WIRES, TASKS } = window.__GLOSSARY__;
  const { download } = window.__KIT__;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const KEY = 'studio-glossary';
  const LINK_LIMIT = 6000; // リンクに載せて渡せる長さの目安。超えたら貼り付けてもらう

  const editor = $('[data-editor]');
  const nav = $('[data-nav]');
  const list = $('[data-list]');
  const right = $('[data-right]');
  const dialog = $('[data-dialog]');
  const form = $('[data-form]');

  const EMPTY = { task: 'free', values: {}, picks: [], mine: [], saved: [] };
  let state = load();
  let view = 'tasks'; // 'tasks' / 'saved' / 'mine' / 分野の id
  let word = '';
  let editing = '';

  /* ---------- 保存 ---------- */
  // 読み込んだファイルや古い保存内容でも壊れないように、形をそろえる
  function tidy(raw) {
    const arr = (v) => (Array.isArray(v) ? v : []);
    const str = (v) => (typeof v === 'string' ? v : '');
    const values = Object.fromEntries(Object.entries(raw?.values && typeof raw.values === 'object' ? raw.values : {}).map(([k, v]) => [k, str(v)]));
    const picks = (v) => arr(v).filter((p) => p && typeof p.id === 'string').map((p) => ({ id: p.id, note: str(p.note) }));
    return {
      task: TASKS.some((t) => t.id === raw?.task) ? raw.task : 'free',
      values,
      picks: picks(raw?.picks),
      mine: arr(raw?.mine).filter((t) => t && t.id && t.name).map((t) => ({ id: str(t.id), name: str(t.name), en: str(t.en), desc: str(t.desc), cat: str(t.cat) || 'その他', group: '自分で足した用語', mine: true })),
      saved: arr(raw?.saved).filter((s) => s && s.id).map((s) => ({ id: str(s.id), name: str(s.name), text: str(s.text), task: str(s.task), values: s.values && typeof s.values === 'object' ? s.values : {}, picks: picks(s.picks) })),
    };
  }
  function load() {
    try { return tidy(JSON.parse(localStorage.getItem(KEY))); } catch { return structuredClone(EMPTY); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('保存できませんでした。ブラウザの空き容量を確認してください'); }
  }
  let toastTimer = 0;
  function toast(message) {
    const el = $('[data-toast]');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3200);
  }

  const all = () => [...BASE, ...state.mine];
  const find = (id) => all().find((t) => t.id === id);
  const catName = (id) => cats.find((c) => c.id === id)?.name ?? id;
  const ownCats = () => [...new Set(state.mine.map((t) => t.cat))].filter((c) => !cats.some((x) => x.id === c));
  const task = () => TASKS.find((t) => t.id === state.task);
  const valueKey = (f) => `${state.task}.${f.key}`;
  const picked = (id) => state.picks.some((p) => p.id === id);

  /* ---------- プロンプトを組み立てる ---------- */
  function build() {
    const t = task();
    const filled = t.fields.filter((f) => state.values[valueKey(f)]?.trim());
    const empty = t.fields.filter((f) => !state.values[valueKey(f)]?.trim());
    const parts = [`# 依頼\n${t.ask}`];
    if (filled.length) parts.push(`# 前提\n${filled.map((f) => `- ${f.label}：${state.values[valueKey(f)].trim().replace(/\n/g, '\n  ')}`).join('\n')}`);
    const picks = state.picks.map((p) => ({ ...p, term: find(p.id) })).filter((p) => p.term);
    if (picks.length) {
      parts.push(`# 取り入れてほしいこと\n${picks.map(({ term, note }, i) => `${i + 1}. ${term.name}${term.en ? `（${term.en}）` : ''}：${term.desc}${note.trim() ? `\n   指定：${note.trim()}` : ''}`).join('\n')}`);
    }
    if (t.steps.length) parts.push(`# 進め方\n${t.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`);
    if (t.out) parts.push(`# 受け取りたい形\n${t.out}`);
    const rules = [
      ...(t.facts ? ['数字や事実には、出典のリンクと公開日をつける', '確認できた事実と、あなたの推測を分けて書く', '見つからなかった情報は、埋めずに「不明」と書く'] : []),
      ...(empty.length && filled.length + picks.length ? [`次の点はまだ決まっていません。必要なら、始める前に質問してください：${empty.map((f) => f.label).join('、')}`] : []),
      '指示があいまいな所は、推測で進めずに確認する',
    ];
    parts.push(`# 守ってほしいこと\n${rules.map((r) => `- ${r}`).join('\n')}`);
    return parts.join('\n\n');
  }

  /* ---------- 用語の一覧 ---------- */
  const SCENE_A = '<svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice"><path d="M-40-20h240v140h-240z" style="fill:#cfe8f3"/><g class="far"><circle cx="122" cy="26" r="9" style="fill:#ffd166"/><path d="M-40 66L4 34 40 62 74 30 116 64 146 44 200 70V100H-40Z" style="fill:#8fb9c9"/></g><path d="M-40 64h240v60h-240z" style="fill:#7fb39a"/><g class="who"><circle cx="80" cy="50" r="4.6" style="fill:#f3c9a5"/><path d="M75.4 49.5a4.6 4.6 0 0 1 9.2 0l-1-1.500h-7Z" style="fill:#3a2a22"/><path d="M73 74V62a7 7 0 0 1 14 0v12Z" style="fill:#d94a22"/><path d="M75 73h4v12h-4zM81 73h4v12h-4z" style="fill:#26313b"/><path d="M78 49.8h.1M82 49.8h.1M78.800 52q1.200 1 2.400 0" style="stroke:#3a2a22;stroke-width:.7;stroke-linecap:round"/></g></svg>';
  const SCENE_B = '<svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice"><path d="M-40-20h240v140h-240z" style="fill:#2b2350"/><circle cx="80" cy="48" r="25" style="fill:#ffd166"/><path d="M-40 78h240v40h-240zM6 78V52h20v26zM30 78V60h16v18zM112 78V56h14v22zM130 78V44h22v34z" style="fill:#171232"/></svg>';
  const SCENE_TOP = '<svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice"><path d="M-40-20h240v140h-240z" style="fill:#d9b48a"/><circle cx="76" cy="50" r="25" style="fill:#fff"/><circle cx="76" cy="50" r="17" style="fill:#f0ede6"/><circle cx="71" cy="47" r="7" style="fill:#d94a22"/><circle cx="83" cy="52" r="6" style="fill:#7fb39a"/><circle cx="122" cy="32" r="12" style="fill:#fff"/><circle cx="122" cy="32" r="8.5" style="fill:#6b442b"/><path d="M36 32v36M112 56v24" style="stroke:#8593a0;stroke-width:3;stroke-linecap:round"/></svg>';
  const WORDS = { mask: '<span>MESSAGE</span>', type: '<span>MESSAGE</span>', underline: '<span>くわしく見る</span>', marquee: '<span>NEW ARRIVAL ・ NEW ARRIVAL ・ NEW ARRIVAL ・ NEW ARRIVAL ・ </span>', count: '<span></span>' };
  const THREE = ['stagger', 'parallax', 'sticky', 'horizontal', 'snap', 'skeleton'];
  function demoHtml(demo) {
    const key = demo.slice(2);
    if (demo[0] === 'w') return `<div class="demo" aria-hidden="true"><svg viewBox="0 0 120 72">${WIRES[key]}</svg></div>`;
    if (demo[0] === 'v') return `<div class="demo ${demo}" aria-hidden="true"><div class="sc a">${key === 'top' ? SCENE_TOP : SCENE_A}</div><div class="sc b">${SCENE_B}</div></div>`;
    if (WORDS[key]) return `<div class="demo txt ${demo}" aria-hidden="true"><b>${WORDS[key]}</b></div>`;
    return `<div class="demo ${demo} ${THREE.includes(key) ? 'show3' : ''}" aria-hidden="true"><i></i><i></i><i></i></div>`;
  }
  const wordHtml = (t) => `<article class="word ${picked(t.id) ? 'is-on' : ''}" data-word="${esc(t.id)}">${t.demo ? demoHtml(t.demo) : ''}<div><button type="button" class="put" data-put="${esc(t.id)}" aria-pressed="${picked(t.id)}" aria-label="${esc(t.name)}をプロンプトに入れる">${picked(t.id) ? '✓' : '+'}</button><h4>${esc(t.name)}</h4>${t.en ? `<small>${esc(t.en)}</small>` : ''}<p>${esc(t.desc)}</p>${t.mine ? `<button type="button" class="edit" data-edit="${esc(t.id)}">編集する</button>` : ''}</div></article>`;
  const wordsHtml = (items) => {
    const withDemo = items.filter((t) => t.demo);
    const plain = items.filter((t) => !t.demo);
    return `${withDemo.length ? `<div class="words">${withDemo.map(wordHtml).join('')}</div>` : ''}${withDemo.length && plain.length ? '<br>' : ''}${plain.length ? `<div class="words is-text">${plain.map(wordHtml).join('')}</div>` : ''}`;
  };
  const headHtml = (title, lead) => `<h2>${esc(title)}</h2><p class="lead">${esc(lead)}</p>`;

  // ひらがなとカタカナの違い、大文字と小文字の違いを気にせず探せるようにする
  const fold = (s) => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  function search(q) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return all().map((t) => {
      const name = fold(`${t.name} ${t.en}`);
      const talk = fold(t.talk ?? '');
      const rest = fold(`${t.desc} ${t.group} ${catName(t.cat)}`);
      return { t, hit: words.every((w) => name.includes(w) || talk.includes(w) || rest.includes(w)), first: words.some((w) => name.includes(w)) * 2 + words.some((w) => talk.includes(w)) };
    }).filter((x) => x.hit).sort((a, b) => b.first - a.first).map((x) => x.t);
  }

  function renderNav() {
    const btn = (id, name, n) => `<button type="button" data-view="${esc(id)}" aria-pressed="${!word && view === id}"><span>${esc(name)}</span>${n === undefined ? '' : `<small>${n}</small>`}</button>`;
    const count = (id) => all().filter((t) => t.cat === id).length;
    nav.innerHTML = `${btn('tasks', '作業の型から始める')}${btn('saved', '保存したもの', state.saved.length)}
      <p>つくる言葉</p>${cats.slice(0, 6).map((c) => btn(c.id, c.name, count(c.id))).join('')}
      <p>ビジネスの言葉</p>${cats.slice(6).map((c) => btn(c.id, c.name, count(c.id))).join('')}
      <p>自分の言葉</p>${ownCats().map((c) => btn(c, c, count(c))).join('')}${btn('mine', '足した用語すべて', state.mine.length)}`;
  }
  function renderList() {
    if (word) {
      const hits = search(word);
      list.innerHTML = `${headHtml(`「${word}」の検索結果`, hits.length ? `${hits.length}語見つかりました` : '')}${hits.length ? wordsHtml(hits) : '<div class="none">見つかりませんでした。短い言葉に変えるか、右上の「用語を足す」で登録できます。</div>'}`;
      return;
    }
    if (view === 'tasks') {
      const kinds = [...new Set(TASKS.map((t) => t.kind))];
      list.innerHTML = `${headHtml('何をお願いしますか？', '型を選ぶと、右の欄に必要な項目が出ます。用語を足しながら、プロンプトを仕上げます。')}${kinds.map((k) => `<h3>${k}</h3><div class="tasks">${TASKS.filter((t) => t.kind === k).map((t) => `<button type="button" data-task="${t.id}" aria-pressed="${t.id === state.task}"><b>${esc(t.name)}</b><span>${esc(t.hint)}</span></button>`).join('')}</div>`).join('')}`;
      return;
    }
    if (view === 'saved') {
      list.innerHTML = `${headHtml('保存したプロンプト', 'このブラウザの中だけに保存されます。')}${state.saved.map((s) => `<div class="kept"><b>${esc(s.name)}</b><p>${esc(s.text)}</p><div class="row"><button type="button" class="small" data-open="${esc(s.id)}">開いて続きを作る</button><button type="button" class="small" data-copy-saved="${esc(s.id)}">コピー</button><button type="button" class="small" data-drop="${esc(s.id)}">削除</button></div></div>`).join('') || '<div class="none">まだありません。右の欄の「保存」で、ここに残せます。</div>'}`;
      return;
    }
    if (view === 'mine') {
      list.innerHTML = `${headHtml('足した用語すべて', '自分で登録した言葉です。ファイルに書き出しておくと、別の端末にも移せます。')}<div class="row"><button type="button" class="small" data-act="backup">用語と保存分を書き出す</button><button type="button" class="small" data-act="restore">ファイルから読み込む</button></div><br>${state.mine.length ? wordsHtml(state.mine) : '<div class="none">まだありません。右上の「用語を足す」から登録できます。</div>'}`;
      return;
    }
    const items = all().filter((t) => t.cat === view);
    const groups = [...new Set(items.map((t) => t.group))];
    list.innerHTML = `${headHtml(catName(view), cats.find((c) => c.id === view)?.hint ?? '自分で作った分野')}${groups.map((g) => `<h3>${esc(g)}</h3>${wordsHtml(items.filter((t) => t.group === g))}`).join('')}`;
  }

  /* ---------- プロンプトの欄 ---------- */
  function renderRight() {
    const t = task();
    const field = (f) => {
      const attrs = `data-value="${f.key}" placeholder="${esc(f.ph)}"`;
      const value = state.values[valueKey(f)] ?? '';
      return `<label class="field"><span>${esc(f.label)}</span>${f.long ? `<textarea rows="2" ${attrs}>${esc(value)}</textarea>` : `<input type="text" ${attrs} value="${esc(value)}">`}</label>`;
    };
    right.innerHTML = `<div class="body"><h2>プロンプトを作る</h2>
      <label class="field"><span>作業の型</span><select data-select>${TASKS.map((x) => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${esc(x.kind)}：${esc(x.name)}</option>`).join('')}</select></label>
      ${t.steps.length ? `<details class="steps"><summary>この作業の進め方</summary><ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></details>` : ''}
      ${t.fields.map(field).join('')}
      <h3>取り入れる言葉</h3>
      ${state.picks.map((p, i) => ({ p, i, x: find(p.id) })).filter(({ x }) => x).map(({ p, i, x }) => `<div class="pick-row"><div><b>${esc(x.name)}</b><button type="button" data-unput="${i}" aria-label="${esc(x.name)}を外す">×</button></div><input type="text" data-note="${i}" value="${esc(p.note)}" placeholder="どこに、どのくらい（例：見出しに、0.5秒で）" aria-label="${esc(x.name)}の指定"></div>`).join('') || '<p class="help">用語の「+」を押すと、ここに入ります。</p>'}
      ${t.cats.length ? `<p class="help">この作業でよく使う分野</p><div class="hints">${t.cats.map((c) => `<button type="button" data-view="${c}">${esc(catName(c))}</button>`).join('')}</div>` : ''}
      <h3>できあがり</h3><pre class="result" data-result tabindex="0"></pre></div>
      <div class="send"><button type="button" class="go" data-act="claude">Claudeで開く</button><button type="button" data-act="copy">コピー</button><button type="button" data-act="keep">保存</button><button type="button" data-act="clear">空にする</button><small>「Claudeで開く」を押したときだけ、この文章がClaudeに渡ります。</small></div>`;
    renderResult();
  }
  function renderResult() {
    $('[data-result]').textContent = build();
    const n = state.picks.filter((p) => find(p.id)).length;
    $('[data-count]').textContent = n ? `（${n}）` : '';
  }
  function renderAll() { renderNav(); renderList(); renderRight(); }

  function show(pane) {
    editor.dataset.show = pane;
    $$('[data-pane]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
  }
  function go(next) {
    view = next;
    word = '';
    $('[data-search]').value = '';
    renderNav();
    renderList();
    list.scrollTop = 0;
    show('stage');
  }
  function chooseTask(id) {
    state.task = id;
    save();
    renderList();
    renderRight();
    right.scrollTop = 0;
    if (innerWidth <= 860) show('right');
  }
  function toggle(id) {
    state.picks = picked(id) ? state.picks.filter((p) => p.id !== id) : [...state.picks, { id, note: '' }];
    save();
    // 一覧は作り直さず、押したカードだけを変える（見本の動きが最初に戻らないように）
    $$('[data-word]', list).filter((el) => el.dataset.word === id).forEach((el) => {
      const on = picked(id);
      el.classList.toggle('is-on', on);
      const b = $('.put', el);
      b.textContent = on ? '✓' : '+';
      b.setAttribute('aria-pressed', String(on));
    });
    renderRight();
  }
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

  /* ---------- 用語を足す ---------- */
  function openForm(id = '') {
    editing = id;
    const t = state.mine.find((x) => x.id === id);
    $('#dlg-title').textContent = t ? '用語を編集する' : '用語を足す';
    $('#cat-names').innerHTML = [...cats.map((c) => c.name), ...ownCats()].map((n) => `<option value="${esc(n)}">`).join('');
    form.elements.name.value = t?.name ?? word;
    form.elements.en.value = t?.en ?? '';
    form.elements.desc.value = t?.desc ?? '';
    form.elements.cat.value = t ? catName(t.cat) : (cats.find((c) => c.id === view)?.name ?? '');
    $('[data-act=remove]').hidden = !t;
    dialog.showModal();
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (k) => form.elements[k].value.trim();
    if (!v('name') || !v('desc') || !v('cat')) { toast('言葉、説明、分野を入れてください'); return; }
    const cat = cats.find((c) => c.name === v('cat'))?.id ?? v('cat');
    const next = { id: editing || `mine-${uid()}`, name: v('name'), en: v('en'), desc: v('desc'), cat, group: '自分で足した用語', mine: true };
    state.mine = editing ? state.mine.map((t) => (t.id === editing ? next : t)) : [...state.mine, next];
    save();
    dialog.close();
    word = '';
    $('[data-search]').value = '';
    view = cat;
    renderAll();
    show('stage');
    $$('[data-word]', list).find((el) => el.dataset.word === next.id)?.scrollIntoView({ block: 'center' });
    toast(`「${next.name}」を保存しました`);
  });

  /* ---------- 操作 ---------- */
  const acts = {
    add: () => openForm(),
    cancel: () => dialog.close(),
    remove: () => {
      const t = find(editing);
      if (!window.confirm(`「${t.name}」を削除します。よいですか？`)) return;
      state.mine = state.mine.filter((x) => x.id !== editing);
      state.picks = state.picks.filter((p) => p.id !== editing);
      save();
      dialog.close();
      if (!all().some((x) => x.cat === view)) view = 'mine';
      renderAll();
    },
    copy: async () => toast(await copy(build()) ? 'コピーしました。使いたいAIに貼り付けてください' : 'コピーできませんでした。文章を選んでコピーしてください'),
    claude: () => {
      const text = build();
      const q = encodeURIComponent(text);
      const fits = q.length <= LINK_LIMIT;
      window.open(`https://claude.ai/new${fits ? `?q=${q}` : ''}`, '_blank', 'noopener');
      copy(text).then((ok) => { if (ok) toast(fits ? 'Claudeを開きました。文章が入っていなければ、貼り付けてください（コピー済み）' : '長い文章なので、Claudeの入力欄に貼り付けてください（コピー済み）'); });
    },
    keep: () => {
      const t = task();
      const first = t.fields.map((f) => state.values[valueKey(f)]?.trim()).find(Boolean);
      const name = `${t.name}${first ? `：${first.slice(0, 24)}` : ''}`;
      const values = Object.fromEntries(Object.entries(state.values).filter(([k]) => k.startsWith(`${state.task}.`)));
      state.saved = [{ id: uid(), name, text: build(), task: state.task, values, picks: structuredClone(state.picks) }, ...state.saved];
      save();
      renderNav();
      if (view === 'saved' && !word) renderList();
      toast('保存しました。左の「保存したもの」から開けます');
    },
    clear: () => {
      if (!window.confirm('入力した内容と、選んだ用語を空にします。よいですか？')) return;
      t_clear();
    },
    backup: () => {
      const { mine, saved } = state;
      download(new Blob([JSON.stringify({ mine, saved }, null, 2)], { type: 'application/json' }), 'glossary.json');
    },
    restore: () => $('[data-file]').click(),
  };
  function t_clear() {
    state.values = Object.fromEntries(Object.entries(state.values).filter(([k]) => !k.startsWith(`${state.task}.`)));
    state.picks = [];
    save();
    renderList();
    renderRight();
  }
  $('[data-file]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      if (!Array.isArray(raw?.mine) && !Array.isArray(raw?.saved)) throw new Error('形が違います');
      const add = tidy(raw);
      const merge = (now, more) => [...now.filter((x) => !more.some((y) => y.id === x.id)), ...more];
      state.mine = merge(state.mine, add.mine);
      state.saved = merge(state.saved, add.saved);
      save();
      renderAll();
      toast(`用語${add.mine.length}語と、プロンプト${add.saved.length}件を読み込みました`);
    } catch { toast('読み込めませんでした。この用語集で書き出したファイルを選んでください'); }
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.act) acts[d.act]();
    else if (d.view) go(d.view);
    else if (d.task) chooseTask(d.task);
    else if (d.put) toggle(d.put);
    else if (d.unput) toggle(state.picks[d.unput].id);
    else if (d.edit) openForm(d.edit);
    else if (d.pane) show(d.pane);
    else if (d.open) {
      const s = state.saved.find((x) => x.id === d.open);
      Object.assign(state, tidy({ ...state, task: s.task, values: { ...state.values, ...s.values }, picks: s.picks }));
      save();
      renderAll();
      if (innerWidth <= 860) show('right');
    } else if (d.copySaved) copy(state.saved.find((x) => x.id === d.copySaved).text).then((ok) => toast(ok ? 'コピーしました' : 'コピーできませんでした'));
    else if (d.drop) {
      const s = state.saved.find((x) => x.id === d.drop);
      if (!window.confirm(`「${s.name}」を削除します。よいですか？`)) return;
      state.saved = state.saved.filter((x) => x.id !== d.drop);
      save();
      renderNav();
      renderList();
    }
  });
  right.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-select]')) { chooseTask(el.value); return; }
    if (el.dataset.value) state.values[`${state.task}.${el.dataset.value}`] = el.value;
    else if (el.dataset.note) state.picks[el.dataset.note].note = el.value;
    save();
    renderResult();
  });
  $('[data-search]').addEventListener('input', (e) => {
    word = e.target.value.trim();
    renderNav();
    renderList();
    list.scrollTop = 0;
    show('stage');
  });

  renderAll();
  show('stage');
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
})();
