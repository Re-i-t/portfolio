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
// レース枠の表の列（期待値＝予想勝率(%)×オッズ、評価＝着差から自動）
const COLS = ['着', '枠', '馬', '馬名', '結果コメント', 'タイム', '着差', '評価', '人気', 'オッズ', '予想勝率', '期待値',
  '騎手', '上がり', '通過', '脚質', '不利', '注目', '出典'];
const COL_WIDTHS = { 着: 40, 枠: 40, 馬: 40, 馬名: 130, 結果コメント: 360, タイム: 60, 着差: 50, 評価: 95, 人気: 45, オッズ: 55, 予想勝率: 70, 期待値: 60,
  騎手: 80, 上がり: 50, 通過: 80, 脚質: 45, 不利: 40, 注目: 45, 出典: 140 };
// 着差（1着とのタイム差・秒）→ 評価
function evalMargin_(v) {
  const s = String(v === undefined || v === null ? '' : v).normalize('NFKC').trim();
  if (s === '') return '';
  const m = Number(s.replace(/[^\d.\-]/g, ''));
  if (!isFinite(m)) return '';
  return m <= 0.05 ? '勝ちに等しい' : m <= 0.35 ? '惜しい競馬' : '大きく離される';
}
// 予想ルール：天気・馬場に応じたコースの補正や、軽視する不利など（予想ページが読んで計算に使う）
const RULE_SHEET = '予想ルール';
const RULE_COLS = ['種類', '競馬場', '芝ダ', '距離', '天候', '馬場状態', '内外', '前後', 'キーワード', '内容', '有効', '出典'];
const RULE_WIDTHS = [110, 60, 45, 70, 60, 70, 45, 45, 120, 380, 45, 140];
// 豆知識：予想に役立つ考え方のメモ（予想ページの「豆知識」に分類ごとに表示）
const TIP_SHEET = '豆知識';
const TIP_COLS = ['分類', '見出し', '内容', 'ポイント', '出典', '日付'];
const TIP_WIDTHS = [110, 260, 420, 320, 140, 90];
const LABELS = ['日付', 'R', '頭数', 'メモ'];
// 結果コメント列の上の3行に「項目名：値」で書く項目
const LINES = [['開催', '競馬場', '天候', '馬場状態', '発走'], ['レース名', '条件', '格'], ['コース', 'ペース', '出典']];
const PAIR_KEYS = LINES.flat();
const VENUES = ['札幌', '函館', '福島', '新潟', '東京', '中山', '中京', '京都', '阪神', '小倉',
  '大井', '川崎', '船橋', '浦和', '門別', '盛岡', '水沢', '金沢', '笠松', '名古屋', '園田', '姫路', '高知', '佐賀', '帯広'];
const BORDER = '#bdbdbd';
// 馬別記録：1行＝ある馬が、あるレースで走った記録（気になる馬の過去走だけを書く用）
const HORSE_SHEET = '馬別記録';
const HORSE_COLS = ['馬名', '日付', '競馬場', 'R', 'レース名', '格', 'コース', '馬場状態', '天候', '頭数', '着', 'タイム', '着差', '評価', '枠', '馬番', '人気', '騎手',
  '上がり', '通過', '脚質', '不利', '注目', '結果コメント', '出典'];
const HORSE_WIDTHS = [130, 90, 60, 40, 140, 45, 130, 70, 50, 45, 40, 60, 50, 95, 40, 45, 45, 80, 50, 80, 45, 40, 45, 360, 140];

// ---------------- メニュー ----------------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('競馬')
    .addItem('レース枠を追加', 'menuAddRaceBlock')
    .addItem('馬別記録シートを開く（なければ作る）', 'menuHorseSheet')
    .addItem('予想ルールシートを開く（なければ作る）', 'menuRuleSheet')
    .addItem('使い方・表を最新にする', 'writeGuide')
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

// 馬別記録の列を最新にする（中身が空なら作り直し、記録があれば足りない列を右端に足す）
function upgradeHorseSheet_() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(HORSE_SHEET);
  if (!sh) return horseSheet_();
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(baseName_);
  const missing = HORSE_COLS.filter((c) => !head.includes(c));
  if (!missing.length) return sh;
  if (sh.getLastRow() <= 1) {
    ss.deleteSheet(sh);
    return horseSheet_();
  }
  const start = head.filter(Boolean).length + 1;
  sh.getRange(1, start, 1, missing.length).setValues([missing]).setFontWeight('bold').setBackground('#e5f3e8').setHorizontalAlignment('center');
  return sh;
}

// 馬メモに「苦手コース」の列がなければ、「得意コース」のすぐ右に足す
function upgradeMemoSheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName('馬メモ');
  if (!sh || sh.getLastColumn() < 1) return;
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(baseName_);
  addRetiredColumn_(sh, head);
  if (head.includes('苦手コース')) return;
  const good = head.indexOf('得意コース');
  const at = good >= 0 ? good + 1 : head.filter(Boolean).length;
  sh.insertColumnAfter(at);
  sh.getRange(1, at + 1).setValue('苦手コース（例 東京・京都）').setFontWeight('bold').setHorizontalAlignment('center')
    .setBackground(sh.getRange(1, 1).getBackground());
  sh.setColumnWidth(at + 1, 150);
}

// 馬メモに「引退」の列がなければ右端に足す。「引退」と入れた馬は灰色になり、予想で読み込まれない
function addRetiredColumn_(sh, head) {
  const found = head.indexOf('引退') + 1;
  const at = found || sh.getLastColumn() + 1;
  if (sh.getMaxColumns() < at) sh.insertColumnAfter(sh.getMaxColumns());
  sh.getRange(1, at).setValue('引退').setFontWeight('bold').setHorizontalAlignment('center')
    .setBackground(sh.getRange(1, 1).getBackground()).setFontColor(sh.getRange(1, 1).getFontColor());
  sh.setColumnWidth(at, 60);
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, at, rows, 1).setHorizontalAlignment('center')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['引退'], true).setAllowInvalid(true).build());
  const letter = sh.getRange(1, at).getA1Notation().replace(/\d+/, '');
  const formula = `=$${letter}2="引退"`;
  const has = sh.getConditionalFormatRules().some((x) => x.getBooleanCondition() && String(x.getBooleanCondition().getCriteriaValues()[0]).replace(/\s/g, '') === formula);
  if (has) return;
  const rule = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula)
    .setBackground('#eeeeee').setFontColor('#888888').setRanges([sh.getRange(2, 1, rows, at)]).build();
  sh.setConditionalFormatRules([...sh.getConditionalFormatRules(), rule]);
}

// 予想ルール：あとから決める予想の決まりごと（天気・馬場ごとのコースの補正、軽視する不利など）
function menuRuleSheet() {
  const sh = ruleSheet_();
  SpreadsheetApp.getActive().setActiveSheet(sh);
  sh.setActiveRange(sh.getRange(Math.max(2, sh.getLastRow() + 1), 1));
}
function ruleSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(RULE_SHEET);
  if (sh) return sh;
  sh = ss.insertSheet(RULE_SHEET, ss.getSheets().length);
  sh.getRange(1, 1, 1, RULE_COLS.length).setValues([RULE_COLS])
    .setFontWeight('bold').setBackground('#fff0ea').setHorizontalAlignment('center');
  sh.setFrozenRows(1);
  RULE_WIDTHS.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  const col = (name) => RULE_COLS.indexOf(name) + 1;
  const rows = sh.getMaxRows() - 1;
  sh.getRange(2, col('内容'), rows, 1).setWrap(true);
  const list = (name, items) => sh.getRange(2, col(name), rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(items, true).setAllowInvalid(true).build());
  list('種類', ['コース補正', '不利の扱い', 'その他']);
  list('競馬場', VENUES);
  list('芝ダ', ['芝', 'ダ']);
  list('天候', ['晴', '曇', '雨', '小雨', '雪']);
  list('馬場状態', ['良', '稍重', '重', '不良', '道悪']);
  list('有効', ['○', '×']);
  return sh;
}

function tipSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(TIP_SHEET);
  if (sh) return sh;
  sh = ss.insertSheet(TIP_SHEET, ss.getSheets().length);
  sh.getRange(1, 1, 1, TIP_COLS.length).setValues([TIP_COLS])
    .setFontWeight('bold').setBackground('#fff7dc').setHorizontalAlignment('center');
  sh.setFrozenRows(1);
  TIP_WIDTHS.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(2, 1, sh.getMaxRows() - 1, TIP_COLS.length).setWrap(true).setVerticalAlignment('top');
  return sh;
}

// 手で「着差」を書いたら、同じ行の「評価」を自動で入れる（馬別記録）
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() !== HORSE_SHEET || e.range.getRow() < 2) return;
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(baseName_);
    const m = head.indexOf('着差') + 1, ev = head.indexOf('評価') + 1;
    if (!m || !ev || e.range.getColumn() > m || e.range.getLastColumn() < m) return;
    for (let r = e.range.getRow(); r <= e.range.getLastRow(); r += 1) {
      sh.getRange(r, ev).setValue(evalMargin_(sh.getRange(r, m).getValue()));
    }
  } catch (_) { /* 何もしない */ }
}

// ---------------- 使い方（初心者向け） ----------------
// 種類：t=タイトル h=見出し p=本文 e=例 w=注意 空=すき間
const GUIDE = [
  ['t', '競馬ノートの使い方（はじめての方へ）'],
  ['p', 'ここに書いた記録を、予想ページが読んで点数をつけます。書いたら予想ページを開き直すだけで反映されます。'],
  ['p', '書き方に迷ったら、Claude に「〇〇を記録して」と頼めば代わりに書きます。'],
  [''],
  ['h', '① ふだんの流れ'],
  ['p', '1. 予想したいレースが決まったら　→「レース記録」に出走表を書く（着は空欄のまま）'],
  ['p', '2. 出走馬の過去のレースを調べたら　→「馬別記録」にその馬のことを書く'],
  ['p', '3. YouTube や予想サイトを見たら　→「予想家」に印（◎○▲）を書く'],
  ['p', '4. レースが終わったら　→「レース記録」の同じ枠に、着順と感想を書き足す'],
  [''],
  ['h', '② どのシートに書く？（迷ったらここを見る）'],
  ['p', 'レース1つを、出走馬まとめて記録したい　　　　　→ レース記録'],
  ['p', 'ある馬の過去のレースを、その馬のことだけ書きたい　→ 馬別記録'],
  ['p', 'その日は何が有利だったか（内が伸びた・前が残った）→ 馬場傾向'],
  ['p', 'その競馬場・コースの、いつもの特徴　　　　　　　→ コース特性'],
  ['p', 'その馬の得意・不得意（距離・脚質・道悪など）　　→ 馬メモ'],
  ['p', 'YouTuber や予想家の予想　　　　　　　　　　　　→ 予想家'],
  ['p', 'それ以外の気づき（騎手・厩舎・血統など）　　　　→ メモ'],
  ['p', '予想のときに必ず考える決まりごと（雨の日の癖など）→ 予想ルール'],
  [''],
  ['h', '③ レース記録　…　1レースを1つの「枠」で書く'],
  ['p', '・枠の作り方：上のメニュー「競馬 → レース枠を追加」を押すと、一番下に空の枠ができます'],
  ['p', '・左の灰色の文字（日付・R・頭数・メモ・着）は目印です。消さずに、その右のマスに書きます'],
  ['p', '・日付は 2026/12/21 の形、R は何レース目か（11 など）、頭数は出走する頭数'],
  ['p', '・右側の長いマスには「項目名：値」で書きます。項目と項目の間は空白を1つ'],
  ['e', '例）開催：5回中山6日目　競馬場：中山　馬場状態：良'],
  ['e', '例）レース名：朝日杯フューチュリティステークス　格：G1'],
  ['e', '例）コース：芝1600m 外回り'],
  ['p', '・下の表は1行に1頭。着（何着か）・枠・馬（馬番）・馬名・結果コメント（レースを見た感想）'],
  ['p', '・まだ走っていないレースは「着」を空欄に。これで予想ページの予想対象になります'],
  ['p', '・不利：出遅れや進路をふさがれる等で、着順より強かったと思うなら「1」'],
  ['p', '・注目：次のレースでも注目したいなら ★ を1〜3個'],
  ['p', '・右の 人気・騎手・上がり・通過・脚質 は、分かる所だけでOK'],
  ['p', '・終わったレースは タイム（例 2:31.5）と 着差（1着とのタイム差。例 0.3）も書くと、評価が自動で入ります'],
  [''],
  ['h', '③-2 期待値（買う価値があるか）の出し方'],
  ['p', '・これから走るレースの枠に「オッズ」と「予想勝率」を書くと、「期待値」が自動で計算されます'],
  ['p', '・期待値 ＝ 予想勝率（%）× オッズ。100 を超えると「買う価値あり」の目安です'],
  ['e', '例）勝率 30% でオッズ 2.2倍 → 30 × 2.2 ＝ 期待値 66（買う価値は低め）'],
  ['p', '・予想勝率は、全頭の合計がちょうど 100% になるように割り振ります（枠の右上「勝率合計」で確認できます）'],
  ['e', '目安（10頭立て・大本命がいる時）：1番人気 50%　2番人気 20%　3番人気 15%　4番人気 10%　5〜10番人気 合わせて5%（各1%前後）'],
  ['p', '・予想勝率を空欄にすると、予想ページが点数から自動で割り振ります（書いた馬はその数字を優先）'],
  [''],
  ['h', '③-3 着差の評価（自動で入ります）'],
  ['p', '・着差 0.0（1着、またはハナ差など） → 勝ちに等しい'],
  ['p', '・着差 0.1〜0.3 → 惜しい競馬'],
  ['p', '・着差 0.4以上 → 大きく離される'],
  [''],
  ['h', '④ 馬別記録　…　1行＝1頭が1つのレースで走った記録'],
  ['p', '・気になる馬の過去のレースを、その馬のことだけ書くときに使います'],
  ['p', '・最低限これだけ：馬名・日付・競馬場・レース名・着'],
  ['p', '・余裕があれば：コース（芝1600m など）・馬場状態・人気・騎手・脚質・結果コメント'],
  ['p', '・R が分からなければ空欄でOK（レース名で見分けます）'],
  ['p', '・3レース分なら3行。同じレースの他の馬も書きたいときは、馬名を変えて行を足すだけ'],
  ['e', '例）馬名：ドウデュース　日付：2023/11/26　競馬場：東京　レース名：ジャパンカップ　コース：芝2400m　着：4　結果コメント：直線しぶとく伸びた'],
  [''],
  ['h', '⑤ 馬場傾向　…　1行＝ある日の、ある競馬場で「何が有利だったか」の記録'],
  ['p', '・日付・競馬場・芝ダ（芝 か ダ）・馬場状態（良/稍重/重/不良）を書く'],
  ['p', '・内外：内側を走った馬が有利だったら ＋、外側が有利だったら −（−2〜＋2）。ふつうなら 0'],
  ['p', '・前後：前にいた馬（逃げ・先行）が有利だったら ＋、後ろから来た馬（差し・追込）が有利だったら −'],
  ['p', '・メモ：「内ラチ沿いがよく伸びた」など、見たままでOK'],
  ['p', '・馬場は日によって変わるので、予想では1日だけの結果で決めません。3日分以上たまったら、コース特性と合わせた平均を目安に使います'],
  [''],
  ['h', '⑥ コース特性　…　1行＝1コースのいつもの特徴'],
  ['p', '・主要なコースは最初から入れてあります。新しく知ったことだけ書き足せばOK'],
  ['p', '・距離を空欄にすると、その競馬場全体の特徴として使われます'],
  ['p', '・内外・前後の数字の意味は「馬場傾向」と同じです'],
  [''],
  ['h', '⑦ 馬メモ　…　1行＝1頭の「こういう馬」という情報'],
  ['p', '・馬名・脚質（逃/先/差/追）・得意距離（1600-2000 のように）・馬場適性（道悪◎ など）・得意コース・苦手コース・メモ'],
  ['p', '・得意コース／苦手コース には競馬場名を書きます（例 中山・阪神）。予想のとき、そのレースの競馬場が入っていれば加点／減点します'],
  ['p', '・レースの結果ではなく、その馬の性質を書きます（結果は レース記録 か 馬別記録 へ）'],
  ['p', '・引退した馬は、右端の「引退」の列で「引退」を選びます。行が灰色になり、予想のときに読み込まなくなります（記録は残ります）'],
  [''],
  ['h', '⑧ 予想家　…　1行＝1人の予想家が1頭につけた印'],
  ['p', '・日付・競馬場・R・レース名・予想家（名前）・URL・馬名・印（◎○▲△☆）・コメント'],
  ['p', '・1人が3頭に印をつけていたら3行。◎と○だけでもOK'],
  [''],
  ['h', '⑨ メモ　…　どこにも入らない気づき'],
  ['p', '・日付・分類（騎手／厩舎／血統 など）・対象（名前）・メモ'],
  [''],
  ['h', '⑨-2 予想ルール　…　予想のときに必ず考える「決まりごと」'],
  ['p', '・コース補正：「雨の日の中山芝は外が伸びる」のように、天候や馬場で変わるコースの癖。条件と 内外・前後 の数字を書く'],
  ['p', '・不利の扱い：「出遅れは軽視（不利として割り引かない）」のように。キーワードに 出遅れ などの言葉を書く'],
  ['p', '・その他：上に入らない決まりごと。予想ページの画面に「適用中のルール」として表示されます'],
  ['p', '・空欄の条件は「どれでもOK」の意味。有効を × にすると一時的に使わなくなります'],
  ['e', '例）種類：コース補正　競馬場：中山　芝ダ：芝　天候：雨　内外：-1　内容：雨の日は外差しが決まりやすい'],
  [''],
  ['h', '⑨-3 豆知識　…　予想に役立つ考え方のメモ'],
  ['p', '・分類（血統・馬体重 など）・見出し・内容 を書くと、予想ページの「豆知識」に分類ごとに並びます'],
  ['p', '・ポイントは1行に1つ（セルの中で改行は Ctrl+Enter / Mac は ⌘+Enter）'],
  [''],
  ['h', '⑩ 守ってほしいこと'],
  ['w', '・シートの名前と、各シートの1行目（見出し）は変えない（予想ページがこの名前で読み取ります）'],
  ['w', '・日付は 2026/12/21 の形で書く'],
  ['w', '・馬名は毎回同じ書き方にそろえる（カタカナ・全角）'],
  ['w', '・間違えたら上書きでOK。行を消す必要はありません'],
  [''],
  ['p', '各シートの見出しのマスにマウスを乗せると、その列の書き方メモが出ます。'],
];

// 各シートの見出しに付けるメモ（列名 → 書き方）
const HEADER_NOTES = {
  '馬別記録': {
    '馬名': '馬の名前。毎回同じ書き方に（カタカナ・全角）\n1行＝この馬が1つのレースで走った記録',
    '日付': 'レースの日。例）2026/12/21', '競馬場': '例）中山（一覧から選べます）', 'R': '何レース目か。例）11\n分からなければ空欄でOK',
    'レース名': '例）朝日杯フューチュリティステークス', '格': 'G1・G2・G3・OP など（一覧から選べます）', 'コース': '例）芝1600m 外回り／ダ1800m',
    '馬場状態': '良・稍重・重・不良', '着': '何着だったか。まだ走っていなければ空欄', '人気': '何番人気か',
    'タイム': '走破タイム。例）1:33.5', '着差': '1着とのタイム差（秒）。例）0.3\n1着なら 0（2着との差をマイナスで書いてもOK）', '評価': '着差を書くと自動で入ります', '脚質': '逃・先・差・追（逃げ・先行・差し・追込）',
    '不利': '不利があり、着順より強かったと思うなら 1', '注目': '次も注目したいなら ★〜★★★', '結果コメント': 'レースを見た感想。この馬のことだけでOK', '出典': 'どこで見た情報か（動画名・サイト名など）',
  },
  '馬場傾向': {
    '日付': '例）2026/12/21', '競馬場': '例）中山', '芝ダ': '芝 か ダ', '馬場状態': '良・稍重・重・不良',
    '内外': 'その日、内が有利だったら ＋1〜＋2、外が有利だったら −1〜−2、ふつうは 0', '前後': 'その日、逃げ・先行が有利だったら ＋、差し・追込が有利だったら −、ふつうは 0',
    'メモ': '見たままでOK。例）内ラチ沿いがよく伸びた',
  },
  'コース特性': {
    '競馬場': '例）中山', '芝ダ': '芝 か ダ', '距離': '例）1600\n空欄なら競馬場全体の特徴', '内外': '内枠が有利なら ＋、外枠が有利なら −', '前後': '逃げ・先行が有利なら ＋、差し・追込が有利なら −', '特徴': 'そのコースのいつもの特徴',
  },
  '馬メモ': {
    '馬名': '馬の名前（1頭1行）', '引退': '引退した馬だけ「引退」を選ぶ\n予想で読み込まなくなります', '脚質': '逃・先・差・追', '得意距離': '例）1600-2000', '馬場適性': '例）道悪◎ ／ 良馬場向き', '得意コース': '得意な競馬場。例）中山・阪神\n予想で加点', '苦手コース': '苦手な競馬場。例）東京・京都\n予想で減点', 'メモ': 'その馬の性質。結果は レース記録・馬別記録 へ',
  },
  '予想家': {
    '日付': 'レースの日', 'R': '何レース目か', '予想家': '予想した人の名前（YouTuber名など）', 'URL': '動画やページのURL', '馬名': '印をつけた馬', '印': '◎ ○ ▲ △ ☆ など', 'コメント': 'その馬を推す理由を短く',
  },
  'メモ': { '分類': '騎手／厩舎／血統 など', '対象': '誰・何についてのメモか', 'メモ': '自由に' },
  '豆知識': {
    '分類': '例）血統／馬体重の秘密。同じ分類はまとめて表示', '見出し': '例）地味な血統を押さえよう', '内容': '説明の本文',
    'ポイント': '箇条書きにしたいこと。1行に1つ（セル内改行）', '出典': 'どこで知ったか', '日付': '書いた日',
  },
  '予想ルール': {
    '種類': 'コース補正／不利の扱い／その他', '競馬場': '空欄ならどこでも', '芝ダ': '空欄ならどちらでも', '距離': '例）1600 や 1600-2000。空欄ならどれでも',
    '天候': '例）雨。空欄ならどれでも', '馬場状態': '良・稍重・重・不良、または 道悪（稍重〜不良）', '内外': 'コース補正：内が有利になるなら ＋、外なら −',
    '前後': 'コース補正：前が有利になるなら ＋、差しなら −', 'キーワード': '不利の扱い：軽視する不利の言葉（例 出遅れ）。結果コメントにこの言葉がある不利は割り引かない',
    '内容': 'ルールの説明（画面にも表示）', '有効': '○ で使う／× で使わない（空欄は使う）',
  },
};

function writeGuide() {
  const ss = SpreadsheetApp.getActive();
  // 表を最新の形に（レース枠の列・馬別記録の列・予想ルールシート）
  const upgraded = upgradeBlocks_();
  upgradeHorseSheet_();
  upgradeMemoSheet_();
  ruleSheet_();
  tipSheet_();
  fixPassing_();
  const sh = ss.getSheetByName('使い方') || ss.insertSheet('使い方', 0);
  sh.clear();
  sh.clearNotes();
  sh.setColumnWidth(1, 900);
  sh.setHiddenGridlines(true);
  GUIDE.forEach((g, i) => {
    const r = sh.getRange(i + 1, 1);
    r.setValue(g[1] || '').setWrap(true).setVerticalAlignment('middle').setFontSize(11).setFontColor('#2e3a31');
    if (g[0] === 't') r.setFontSize(16).setFontWeight('bold').setFontColor('#2f8550');
    if (g[0] === 'h') r.setFontSize(12).setFontWeight('bold').setFontColor('#ffffff').setBackground('#47a26a');
    if (g[0] === 'e') r.setFontColor('#d66e53').setBackground('#fff0ea');
    if (g[0] === 'w') r.setBackground('#fff7dc');
    sh.setRowHeight(i + 1, g[0] === 't' ? 36 : g[0] ? 24 : 10);
  });
  ss.setActiveSheet(sh);
  ss.moveActiveSheet(1);
  // 各シートの見出しにメモ
  let notes = 0;
  Object.keys(HEADER_NOTES).forEach((name) => {
    const t = name === HORSE_SHEET ? horseSheet_() : ss.getSheetByName(name);
    if (!t || t.getLastColumn() < 1) return;
    const head = t.getRange(1, 1, 1, t.getLastColumn()).getDisplayValues()[0].map(baseName_);
    Object.keys(HEADER_NOTES[name]).forEach((col) => {
      const i = head.indexOf(col);
      if (i >= 0) { t.getRange(1, i + 1).setNote(HEADER_NOTES[name][col]); notes += 1; }
    });
  });
  const rs = ss.getSheetByName(RACE_SHEET);
  if (rs) rs.getRange(1, 1).setNote('1レース＝1つの枠。新しい枠はメニュー「競馬 → レース枠を追加」で作れます。\n書き方はシート「使い方」の③を見てください。');
  return { ok: true, lines: GUIDE.length, notes, upgradedBlocks: upgraded };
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
    if (body.action === 'guide') return json_(writeGuide());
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
  const header = values[block.head].map((c) => baseName_(c));
  while (header.length && !header[header.length - 1]) header.pop();
  const missing = Object.keys(Object.assign({}, ...horses)).filter((k) => !header.includes(k) && COLS.includes(k));
  if (missing.length) {
    // 古い形の枠なら、今の列の並びに組み直してからもう一度
    if (race.__upgraded) throw new Error(`このレース枠に ${missing.join('・')} の列を作れませんでした`);
    upgradeBlocks_();
    return upsertRace_(Object.assign({}, race, { __upgraded: true }), horses);
  }
  let added = 0, updated = 0;
  let last = block.lastData; // 0始まり
  horses.forEach((h) => {
    const name = norm_(h['馬名']);
    if (!name) return;
    const current = sh.getRange(block.head + 2, 4, Math.max(1, last - block.head), 1).getDisplayValues().map((r) => norm_(r[0]));
    const idx = current.indexOf(name);
    if (idx >= 0) {
      writeHorse_(sh, block.head + 2 + idx, h, false, header);
      updated += 1;
    } else {
      sh.insertRowAfter(last + 1);
      last += 1;
      writeHorse_(sh, last + 1, h, true, header);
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
  const sh = sheetName === HORSE_SHEET ? horseSheet_() : sheetName === RULE_SHEET ? ruleSheet_() : sheetName === TIP_SHEET ? tipSheet_()
    : SpreadsheetApp.getActive().getSheetByName(sheetName);
  if (!sh) throw new Error(`シート「${sheetName}」がありません`);
  const values = sh.getDataRange().getDisplayValues();
  const header = values[0].map((h) => baseName_(h));
  const col = (name) => header.indexOf(baseName_(name));
  const unknown = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => col(k) < 0);
  if (unknown.length) throw new Error(`シート「${sheetName}」にない列名：${unknown.join(', ')}`);
  const cmp = (name, v) => (/日付?$/.test(baseName_(name)) ? normDate_(v) : norm_(v));
  let added = 0, updated = 0;
  rows.forEach((r) => {
    if (col('評価') >= 0 && r['着差'] !== undefined && r['着差'] !== '' && !r['評価']) r = Object.assign({}, r, { 評価: evalMargin_(r['着差']) });
    if (col('通過') >= 0) sh.getRange(2, col('通過') + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat('@');
    let rowIndex = -1;
    if (keys.length) {
      rowIndex = values.findIndex((v, i) => i > 0 && keys.every((k) => cmp(k, v[col(k)]) === cmp(k, r[k])));
    }
    if (rowIndex < 0) {
      const line = new Array(header.length).fill('');
      Object.keys(r).forEach((k) => { line[col(k)] = r[k]; });
      // appendRow だと新しい行の書式が標準になり、通過「4-4-4」が日付に化ける。文字の書式にしてから書く
      const at = sh.getLastRow() + 1;
      if (at > sh.getMaxRows()) sh.insertRowAfter(sh.getMaxRows());
      if (col('通過') >= 0) sh.getRange(at, col('通過') + 1).setNumberFormat('@');
      sh.getRange(at, 1, 1, line.length).setValues([line]);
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
    if (lab === '頭数') {
      // 予想勝率の合計（100% になるように割り振る目安）
      const k = colLetter_(COLS.indexOf('予想勝率') + 1);
      // 結果コメント列の上（E〜M）は「項目名：値」の欄なので、その右（上がり・通過の列）に置く
      const top = r + 3, bottom = r + 2 + Math.max(horses.length, 1);
      sh.getRange(r, COLS.indexOf('上がり') + 1).setValue('勝率合計').setFontSize(9).setFontColor('#666666').setHorizontalAlignment('right');
      sh.getRange(r, COLS.indexOf('通過') + 1).setFormula(`=IF(COUNT(${k}${top}:${k}${bottom})=0,"",SUM(${k}${top}:${k}${bottom})&"%")`)
        .setFontWeight('bold').setHorizontalAlignment('center');
    }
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

// 「通過」（例 3-3-3）はスプレッドシートが日付（2003/3/3）と勘違いしやすいので、書式を文字にしておく。
// すでに日付に化けたもの（Date）は元の並びに戻す（年の下2桁＝1コーナーの順位）
function passText_(v) {
  if (v instanceof Date) {
    const t = Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-M-d').split('-');
    // 「7-7」のような2つ並びは、入力した年の7月7日になる（出走は最大18頭なので、19以上は年とみなす）
    const y = Number(t[0]) - 2000;
    return y > 18 ? `${t[1]}-${t[2]}` : `${y}-${t[1]}-${t[2]}`;
  }
  return v;
}
function fixPassing_() {
  const ss = SpreadsheetApp.getActive();
  let fixed = 0;
  [ss.getSheetByName(RACE_SHEET), ss.getSheetByName(HORSE_SHEET)].forEach((sh) => {
    if (!sh || sh.getLastRow() < 2) return;
    const values = sh.getDataRange().getValues();
    values.forEach((row, r) => {
      row.forEach((v, c) => {
        if (!(v instanceof Date)) return;
        // その列の見出しが「通過」の行だけ（レース記録は枠ごとに見出しがある）
        let k = r - 1;
        while (k >= 0 && values[k][c] !== '通過' && values[k][0] !== '着' && values[k][0] !== '馬名') k -= 1;
        if (k < 0 || values[k][c] !== '通過') return;
        sh.getRange(r + 1, c + 1).setNumberFormat('@').setValue(passText_(v));
        fixed += 1;
      });
    });
    if (sh.getName() === HORSE_SHEET) {
      const c = values[0].indexOf('通過');
      if (c >= 0) sh.getRange(2, c + 1, sh.getMaxRows() - 1, 1).setNumberFormat('@');
    }
  });
  return fixed;
}

// 馬1頭の行を書く。header はその枠の見出し（列名の並び）。送った項目だけ上書きし、式は残す
function writeHorse_(sh, row, h, styleRow, header) {
  const cols = header || COLS;
  const range = sh.getRange(row, 1, 1, cols.length);
  const pc = cols.indexOf('通過');
  if (pc >= 0) sh.getRange(row, pc + 1).setNumberFormat('@');
  if (styleRow) {
    box_(range.breakApart().setBackground(null).setFontColor('#000000').setFontWeight('normal').setFontSize(10)
      .setHorizontalAlignment('center').setVerticalAlignment('middle'));
    const c = cols.indexOf('結果コメント');
    if (c >= 0) sh.getRange(row, c + 1).setHorizontalAlignment('left').setWrap(true);
  }
  const current = range.getValues()[0];
  const formulas = range.getFormulas()[0];
  if (pc >= 0) current[pc] = passText_(current[pc]);
  const next = cols.map((c, i) => (h[c] !== undefined && h[c] !== '' && h[c] !== null ? h[c] : (formulas[i] || current[i])));
  range.setValues([next]);
  setRowFormulas_(sh, row, cols);
}

// 評価（着差から）と期待値（予想勝率×オッズ）の式を、空いていれば入れる
function setRowFormulas_(sh, row, cols) {
  const a1 = (name) => { const i = cols.indexOf(name); return i < 0 ? '' : colLetter_(i + 1) + row; };
  const put = (name, f) => {
    const i = cols.indexOf(name);
    if (i < 0) return;
    const cell = sh.getRange(row, i + 1);
    if (!cell.getFormula() && cell.getValue() === '') cell.setFormula(f);
  };
  if (a1('着差')) put('評価', `=IF(${a1('着差')}="","",IF(VALUE(${a1('着差')})<=0.05,"勝ちに等しい",IF(VALUE(${a1('着差')})<=0.35,"惜しい競馬","大きく離される")))`);
  if (a1('オッズ') && a1('予想勝率')) put('期待値', `=IF(OR(${a1('オッズ')}="",${a1('予想勝率')}=""),"",ROUND(${a1('オッズ')}*${a1('予想勝率')},1))`);
}
function colLetter_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

// 古い形のレース枠を、今の列（COLS）の並びに組み直す。値は列名で引き継ぐ
function upgradeBlocks_() {
  const sh = raceSheet_();
  const values = sh.getDataRange().getValues();
  const formulas = sh.getDataRange().getFormulas();
  let changed = 0;
  findBlocks_(sh.getDataRange().getDisplayValues()).forEach((b) => {
    if (b.head === undefined) return;
    const same = COLS.every((c, i) => values[b.head][i] === c);
    const last = Math.max(b.lastData, b.head);
    if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());
    if (!same) {
      const idx = values[b.head].map((c) => baseName_(c));
      const rows = [];
      for (let r = b.head + 1; r <= last; r += 1) {
        rows.push(COLS.map((c) => { const j = idx.indexOf(c); return j < 0 || formulas[r][j] ? '' : values[r][j]; }));
      }
      const width = Math.max(COLS.length, idx.length);
      sh.getRange(b.head + 1, 1, last - b.head + 1, width).clearContent();
      box_(sh.getRange(b.head + 1, 1, 1, COLS.length).setValues([COLS]).setBackground('#8c8c8c').setFontColor('#ffffff')
        .setFontWeight('bold').setHorizontalAlignment('center'));
      if (rows.length) {
        sh.getRange(b.head + 2, COLS.indexOf('通過') + 1, rows.length, 1).setNumberFormat('@');
        rows.forEach((row) => { row[COLS.indexOf('通過')] = passText_(row[COLS.indexOf('通過')]); });
        const rg = sh.getRange(b.head + 2, 1, rows.length, COLS.length);
        box_(rg.setValues(rows).setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle'));
        sh.getRange(b.head + 2, COLS.indexOf('結果コメント') + 1, rows.length, 1).setHorizontalAlignment('left').setWrap(true);
      }
      changed += 1;
    }
    for (let r = b.head + 2; r <= last + 1; r += 1) setRowFormulas_(sh, r, COLS);
  });
  COLS.forEach((c, i) => sh.setColumnWidth(i + 1, COL_WIDTHS[c] || 60));
  return changed;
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
