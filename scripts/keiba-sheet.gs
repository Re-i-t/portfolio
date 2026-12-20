/**
 * 競馬ノート（Google スプレッドシート）用 Apps Script
 *
 * 使い方：スプレッドシートの「拡張機能 → Apps Script」にこのファイルの中身を丸ごと貼り付ける。
 * 手順の詳細はリポジトリの docs/keiba-sheet.md。
 *
 *  - doGet  … 予想ページがシートの内容を読む（?key=読み取り用の鍵）
 *  - doPost … Claude がレース記録や各シートに書き込む（本文の key に書き込み用の鍵）
 *  - メニュー「競馬」… レース枠の追加・鍵の発行
 */

const RACE_SHEET = 'レース記録';
const COLS = ['着', '枠', '馬', '馬名', '結果コメント', '人気', '騎手', '上がり', '通過', '脚質', '不利', '注目', '出典'];
const LABELS = ['日付', 'R', '頭数', 'メモ'];
// 結果コメント列の上の3行に「項目名：値」で書く項目
const LINES = [['開催', '競馬場', '天候', '馬場状態', '発走'], ['レース名', '条件', '格'], ['コース', 'ペース', '出典']];
const PAIR_KEYS = LINES.flat();
const VENUES = ['札幌', '函館', '福島', '新潟', '東京', '中山', '中京', '京都', '阪神', '小倉',
  '大井', '川崎', '船橋', '浦和', '門別', '盛岡', '水沢', '金沢', '笠松', '名古屋', '園田', '姫路', '高知', '佐賀', '帯広'];
const BORDER = '#bdbdbd';
// 馬別記録：1行＝ある馬が、あるレースで走った記録（気になる馬の過去走だけを書く用）
const HORSE_SHEET = '馬別記録';
const HORSE_COLS = ['馬名', '日付', '競馬場', 'R', 'レース名', '格', 'コース', '馬場状態', '天候', '頭数', '着', '枠', '馬番', '人気', '騎手',
  '上がり', '通過', '脚質', '不利', '注目', '結果コメント', '出典'];
const HORSE_WIDTHS = [130, 90, 60, 40, 140, 45, 130, 70, 50, 45, 40, 40, 45, 45, 80, 50, 80, 45, 40, 45, 360, 140];

// ---------------- メニュー ----------------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('競馬')
    .addItem('レース枠を追加', 'menuAddRaceBlock')
    .addItem('馬別記録シートを開く（なければ作る）', 'menuHorseSheet')
    .addSeparator()
    .addItem('初期設定（鍵の発行・確認）', 'setup')
    .addToUi();
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('READ_KEY')) props.setProperty('READ_KEY', Utilities.getUuid().replace(/-/g, ''));
  if (!props.getProperty('WRITE_KEY')) props.setProperty('WRITE_KEY', Utilities.getUuid().replace(/-/g, ''));
  const msg = '読み取り用の鍵（予想ページ用）\n' + props.getProperty('READ_KEY') +
    '\n\n書き込み用の鍵（Claude 用。人に見せない）\n' + props.getProperty('WRITE_KEY') +
    '\n\nこの2つと、ウェブアプリの URL を docs/keiba-sheet.md の手順どおり設定してください。';
  try { SpreadsheetApp.getUi().alert('競馬ノートの鍵', msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (_) { Logger.log(msg); }
}

function menuAddRaceBlock() {
  const sh = raceSheet_();
  const start = nextBlockRow_(sh);
  writeBlock_(sh, start, {}, new Array(18).fill({}));
  sh.setActiveRange(sh.getRange(start + 1, 4));
}

function menuHorseSheet() {
  const sh = horseSheet_();
  SpreadsheetApp.getActive().setActiveSheet(sh);
  sh.setActiveRange(sh.getRange(Math.max(2, sh.getLastRow() + 1), 1));
}

function horseSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(HORSE_SHEET);
  if (sh) return sh;
  const after = ss.getSheetByName(RACE_SHEET);
  sh = ss.insertSheet(HORSE_SHEET, after ? after.getIndex() : ss.getSheets().length);
  sh.getRange(1, 1, 1, HORSE_COLS.length).setValues([HORSE_COLS])
    .setFontWeight('bold').setBackground('#e5f3e8').setHorizontalAlignment('center');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);
  HORSE_WIDTHS.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  const col = (name) => HORSE_COLS.indexOf(name) + 1;
  const rows = sh.getMaxRows() - 1;
  sh.getRange(2, col('日付'), rows, 1).setNumberFormat('yyyy/mm/dd');
  sh.getRange(2, col('結果コメント'), rows, 1).setWrap(true);
  const list = (name, items) => sh.getRange(2, col(name), rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(items, true).setAllowInvalid(true).build());
  list('競馬場', VENUES);
  list('格', ['G1', 'G2', 'G3', 'L', 'OP', '3勝', '2勝', '1勝', '新馬', '未勝利']);
  list('馬場状態', ['良', '稍重', '重', '不良']);
  list('脚質', ['逃', '先', '差', '追']);
  list('不利', ['1']);
  list('注目', ['★', '★★', '★★★']);
  sh.getRange(1, col('馬名')).setNote('1行＝その馬が1つのレースで走った記録。\n同じレースの他の馬を書きたいときは、馬名を変えて行を足すだけでOK。\n「レース記録」に同じレース（日付・競馬場・R）があれば、予想ページで自動的にまとまります。');
  sh.getRange(1, col('コース')).setNote('例：芝1600m（外回り）／ダ1800m');
  sh.getRange(1, col('R')).setNote('分からなければ空欄でOK（レース名で照合します）');
  return sh;
}

// ---------------- 読み取り ----------------
function doGet(e) {
  const key = (e && e.parameter && e.parameter.key) || '';
  if (!key || (key !== prop_('READ_KEY') && key !== prop_('WRITE_KEY'))) return json_({ ok: false, error: '鍵が違います' });
  const sheets = {};
  SpreadsheetApp.getActive().getSheets().forEach((sh) => {
    if (sh.getName() === '使い方') return;
    sheets[sh.getName()] = sh.getDataRange().getDisplayValues();
  });
  return json_({ ok: true, updated: new Date().toISOString(), url: SpreadsheetApp.getActive().getUrl(), sheets });
}

// ---------------- 書き込み ----------------
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (_) { return json_({ ok: false, error: 'JSON が読めません' }); }
  if (!body.key || body.key !== prop_('WRITE_KEY')) return json_({ ok: false, error: '鍵が違います' });
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (body.action === 'race') return json_(upsertRace_(body.race || {}, body.horses || []));
    if (body.action === 'rows') return json_(upsertRows_(body.sheet, body.rows || [], body.keys || []));
    return json_({ ok: false, error: 'action は race か rows を指定してください' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * レース1つを書き込む。同じ「日付・競馬場・R」のブロックがあれば更新、なければ末尾に新しいブロックを作る。
 * race:   { タイトル, 日付, 開催, 競馬場, 天候, 馬場状態, 発走, R, レース名, 条件, 格, 頭数, コース, ペース, 出典, メモ }
 * horses: [{ 着, 枠, 馬, 馬名, 結果コメント, 人気, 騎手, 上がり, 通過, 脚質, 不利, 注目, 出典 }]
 *         既にいる馬（馬名で照合）は、送った項目だけ上書き。空の項目は変えない
 */
function upsertRace_(race, horses) {
  const sh = raceSheet_();
  const date = normDate_(race['日付']);
  const venue = race['競馬場'] || venueOf_(race['開催'] || race['タイトル'] || '');
  const R = String(race['R'] || '').replace(/R$/i, '').trim();
  if (!date || !R) throw new Error('race には 日付 と R が必要です');

  const values = sh.getDataRange().getDisplayValues();
  const block = findBlocks_(values).find((b) => b.date === date && b.R === R && (!venue || !b.venue || b.venue === venue));
  if (!block) {
    const start = nextBlockRow_(sh);
    writeBlock_(sh, start, race, horses);
    return { ok: true, result: 'created', row: start, horses: horses.length };
  }

  // 見出し部分（1始まりの行番号に直して書く）
  if (race['タイトル'] && block.titleRow >= 0) sh.getRange(block.titleRow + 1, 1).setValue(race['タイトル']);
  [['日付', race['日付'] ? date.replace(/-/g, '/') : ''], ['R', race['R'] ? R : ''], ['頭数', race['頭数']], ['メモ', race['メモ']]]
    .forEach(([lab, v]) => { if (v !== undefined && v !== '' && block.rows[lab] !== undefined) sh.getRange(block.rows[lab] + 1, 4).setValue(v); });
  const pairs = Object.assign({}, block.pairs);
  PAIR_KEYS.forEach((k) => { if (race[k] !== undefined && race[k] !== '') pairs[k] = String(race[k]); });
  ['日付', 'R', '頭数'].forEach((lab, i) => {
    if (block.rows[lab] !== undefined) sh.getRange(block.rows[lab] + 1, 5).setValue(pairLine_(LINES[i], pairs));
  });

  // 馬の行
  if (block.head === undefined) throw new Error('このブロックに「着」で始まる見出し行がありません');
  let added = 0, updated = 0;
  let last = block.lastData; // 0始まり
  horses.forEach((h) => {
    const name = norm_(h['馬名']);
    if (!name) return;
    const current = sh.getRange(block.head + 2, 4, Math.max(1, last - block.head), 1).getDisplayValues().map((r) => norm_(r[0]));
    const idx = current.indexOf(name);
    if (idx >= 0) {
      writeHorse_(sh, block.head + 2 + idx, h, false);
      updated += 1;
    } else {
      sh.insertRowAfter(last + 1);
      last += 1;
      writeHorse_(sh, last + 1, h, true);
      added += 1;
    }
  });
  return { ok: true, result: 'updated', row: block.dateRow + 1, added, updated };
}

/**
 * 表形式のシート（馬場傾向・コース特性・馬メモ・予想家・メモ）に行を書く。
 * rows: [{ 列名: 値 }]（列名は1行目の「（」より前の部分で照合）
 * keys: 同じ行とみなす列名。例 馬場傾向 ['日付','競馬場','芝ダ']。指定がなければ常に追記
 */
function upsertRows_(sheetName, rows, keys) {
  const sh = sheetName === HORSE_SHEET ? horseSheet_() : SpreadsheetApp.getActive().getSheetByName(sheetName);
  if (!sh) throw new Error(`シート「${sheetName}」がありません`);
  const values = sh.getDataRange().getDisplayValues();
  const header = values[0].map((h) => baseName_(h));
  const col = (name) => header.indexOf(baseName_(name));
  const unknown = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => col(k) < 0);
  if (unknown.length) throw new Error(`シート「${sheetName}」にない列名：${unknown.join(', ')}`);
  const cmp = (name, v) => (/日付?$/.test(baseName_(name)) ? normDate_(v) : norm_(v));
  let added = 0, updated = 0;
  rows.forEach((r) => {
    let rowIndex = -1;
    if (keys.length) {
      rowIndex = values.findIndex((v, i) => i > 0 && keys.every((k) => cmp(k, v[col(k)]) === cmp(k, r[k])));
    }
    if (rowIndex < 0) {
      const line = new Array(header.length).fill('');
      Object.keys(r).forEach((k) => { line[col(k)] = r[k]; });
      sh.appendRow(line);
      values.push(line.map(String));
      added += 1;
    } else {
      Object.keys(r).forEach((k) => {
        if (r[k] !== '' && r[k] !== undefined && r[k] !== null) sh.getRange(rowIndex + 1, col(k) + 1).setValue(r[k]);
      });
      updated += 1;
    }
  });
  return { ok: true, sheet: sheetName, added, updated };
}

// ---------------- レース記録シートの読み取り ----------------
function findBlocks_(v) {
  const starts = [];
  v.forEach((row, i) => { if (String(row[0]).trim() === '日付') starts.push(i); });
  return starts.map((dateRow, bi) => {
    const end = bi + 1 < starts.length ? starts[bi + 1] - 1 : v.length; // 次のブロックのタイトル行の手前まで
    const b = { dateRow, end, rows: {}, titleRow: -1 };
    for (let i = dateRow - 1; i >= Math.max(0, dateRow - 3); i -= 1) {
      if (String(v[i][0]).trim()) { b.titleRow = i; break; }
    }
    for (let i = dateRow; i < end; i += 1) {
      const a = String(v[i][0]).trim();
      if (LABELS.includes(a) && b.rows[a] === undefined) b.rows[a] = i;
      if (a === '着' && b.head === undefined) b.head = i;
    }
    b.date = normDate_(v[dateRow][3]);
    b.R = b.rows.R !== undefined ? String(v[b.rows.R][3]).replace(/R$/i, '').trim() : '';
    b.pairs = {};
    ['日付', 'R', '頭数'].forEach((lab) => { if (b.rows[lab] !== undefined) Object.assign(b.pairs, parsePairs_(v[b.rows[lab]][4])); });
    b.venue = b.pairs['競馬場'] || venueOf_(b.pairs['開催'] || (b.titleRow >= 0 ? v[b.titleRow][0] : ''));
    b.lastData = b.head;
    if (b.head !== undefined) {
      for (let i = b.head + 1; i < end; i += 1) if (String(v[i][3]).trim() || String(v[i][0]).trim()) b.lastData = i;
    }
    return b;
  });
}

function parsePairs_(text) {
  const s = String(text || '');
  const re = new RegExp('(' + PAIR_KEYS.join('|') + ')[:：]', 'g');
  const hits = [];
  let m;
  while ((m = re.exec(s))) hits.push({ k: m[1], start: m.index, end: re.lastIndex });
  const out = {};
  hits.forEach((h, i) => { out[h.k] = s.slice(h.end, i + 1 < hits.length ? hits[i + 1].start : s.length).trim(); });
  return out;
}

const pairLine_ = (keys, pairs) => keys.filter((k) => pairs[k]).map((k) => `${k}：${pairs[k]}`).join('　');

// ---------------- 書式付きで書く ----------------
function raceSheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(RACE_SHEET);
  if (!sh) throw new Error(`シート「${RACE_SHEET}」がありません`);
  return sh;
}

function nextBlockRow_(sh) {
  const last = sh.getLastRow();
  return last ? last + 3 : 1;
}

function box_(range) {
  return range.setBorder(true, true, true, true, true, true, BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function writeBlock_(sh, start, race, horses) {
  const date = normDate_(race['日付']);
  let r = start;
  if (sh.getMaxRows() < start + 6 + horses.length) sh.insertRowsAfter(sh.getMaxRows(), start + 6 + horses.length - sh.getMaxRows());
  const title = race['タイトル'] || ((date ? date.slice(0, 4) + '年' : '') + (race['レース名'] || '')) || '（レース名）';
  sh.getRange(r, 1, 1, 5).merge().setValue(title).setFontSize(15).setFontWeight('bold').setFontColor('#444444');
  sh.setRowHeight(r, 30);
  r += 1;
  const pairs = {};
  PAIR_KEYS.forEach((k) => { if (race[k]) pairs[k] = String(race[k]); });
  [['日付', date ? date.replace(/-/g, '/') : ''], ['R', race['R'] || ''], ['頭数', race['頭数'] || '']].forEach(([lab, val], i) => {
    labelCell_(sh, r, lab);
    box_(sh.getRange(r, 4).setValue(val).setFontWeight('bold').setHorizontalAlignment('center').setBackground('#f4f4f4'));
    if (lab === '日付') sh.getRange(r, 4).setNumberFormat('yyyy/mm/dd');
    box_(sh.getRange(r, 5, 1, 9).merge().setValue(pairLine_(LINES[i], pairs) || LINES[i].map((k) => k + '：').join('　'))
      .setBackground('#f4f4f4').setWrap(true).setVerticalAlignment('middle'));
    r += 1;
  });
  labelCell_(sh, r, 'メモ');
  box_(sh.getRange(r, 4, 1, 10).merge().setValue(race['メモ'] || '').setBackground('#f4f4f4').setWrap(true).setVerticalAlignment('middle'));
  r += 1;
  box_(sh.getRange(r, 1, 1, COLS.length).setValues([COLS]).setBackground('#8c8c8c').setFontColor('#ffffff')
    .setFontWeight('bold').setHorizontalAlignment('center'));
  r += 1;
  horses.forEach((h) => { writeHorse_(sh, r, h, true); r += 1; });
}

function labelCell_(sh, row, text) {
  box_(sh.getRange(row, 1, 1, 3).merge().setValue(text).setFontWeight('bold').setBackground('#e3e3e3')
    .setHorizontalAlignment('center').setVerticalAlignment('middle'));
}

function writeHorse_(sh, row, h, styleRow) {
  const range = sh.getRange(row, 1, 1, COLS.length);
  if (styleRow) {
    box_(range.breakApart().setBackground(null).setFontColor('#000000').setFontWeight('normal').setFontSize(10)
      .setHorizontalAlignment('center').setVerticalAlignment('middle'));
    sh.getRange(row, 5).setHorizontalAlignment('left').setWrap(true);
  }
  const current = range.getValues()[0];
  const next = COLS.map((c, i) => (h[c] !== undefined && h[c] !== '' && h[c] !== null ? h[c] : current[i]));
  range.setValues([next]);
}

// ---------------- 小物 ----------------
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function norm_(s) { return String(s === undefined || s === null ? '' : s).normalize('NFKC').replace(/\s+/g, ''); }
function baseName_(s) { return String(s || '').split(/[（(]/)[0].trim(); }
function venueOf_(s) {
  const t = String(s || '');
  return VENUES.find((v) => t.includes(v)) || '';
}
function normDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-MM-dd');
  const m = String(v || '').normalize('NFKC').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return m ? `${m[1]}-${('0' + m[2]).slice(-2)}-${('0' + m[3]).slice(-2)}` : '';
}
