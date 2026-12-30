# このリポジトリでの作業メモ（Claude 向け）

- `src/` を編集 → `node scripts/build.mjs` で `dist/` に暗号化ビルド。`dist/` はコミットしない
- 隠しページ `/secret/` はログイン後のメニュー（`src/secret/index.html`）。
  中身は 競馬予想 `secret/keiba/` ・ TOEIC `secret/toeic/` ・ 作品一覧 `secret/gallery.html`
  ページを増やしたらメニューにカードを1枚足す

## トップページ（間取り図）

- `src/index.html` = 間取り図と、部屋の中身の文章（`home-content` の JSON）。文章の差し替えはこの JSON だけでよい
- `src/assets/rooms.js` = 部屋の SVG イラスト、`home.js` = 動き、`home.css` = 見た目（`style.css` は隠しページとビューア用で、トップでは使わない）
- 詳細パネルの左のプレビューは JSON の `shots`（実際の画面。画像は `assets/preview/`）か `mock`（見本の線画。`home.js` の `MOCKS`）。`works` の項目は作品の画面が自動で出る。ツールの見た目を大きく変えたら画像も撮り直し、ファイル名を変える（画像にはキャッシュ対策の番号が付かない）
- 趣味の部屋のレコードプレイヤーは `record.js`・`record.css`（本体の画像は `assets/record/`）。曲は JSON の `play.items.record.records` に1行ずつ足す
  - 「〇〇の△△のサビを流して」と頼まれたら：YouTube の公式動画（「アーティスト名 - Topic」の公式音源か公式MV）を探し、埋め込み可かを確かめ、`youtube`（動画ID）・`from`・`to`（秒）・`color`（盤の中央の色）を書く。ジャケットは動画の画像の中央を使う（MV はジャケットにならないので Topic を優先し、なければ `art`）
  - 曲名や秒数があいまいなら、推定であることを伝えて確認してもらう
  - YouTube の規約により、動画の画面は隠さず 200×200px 以上で見せる。市販の曲の音声ファイルやジャケット画像はリポジトリに置かない（公開のため）
- Studio のツール（モニター＝クリエイティブ制作ツール、本棚＝用語集、壁のボード＝デザインレシピ）は `src/tools/` にある。画面の骨組みと配色は `assets/builder.css`、保存・ZIP は `assets/tool-kit.js` を共有する
  - `builder/` = 入口とサイト制作。パーツは `builder-parts.js`・`builder-more.js`・`builder-ui.js`（検索バーやカレンダーなどの小さなパーツ）・`builder-fun.js`（キャンペーン・飲食などお客さん向け。始め方の構成 `LP_SETS` も）。`PARTS` に足すと一覧・設定欄・書き出しに反映。配色セットは `builder-more.js`、編集画面は `builder.js`
    - パーツごとのデザイン（ガラス・凹凸など）と、動きの選択肢・見本カードは `builder-skins.js`。`skin()` を1つ足すと全パーツで選べる
    - 微調整バー（置いた物を mm 単位で動かす）は `props.look.move` に保存。`c.T` / `c.I` / `c.B` で出した物は自動で動かせ、それ以外は `c.M(名前)` を要素に付ける
    - 小さなパーツは役割のクラス（`u-box` 台、`u` 押すもの、`u-in` 入力欄、`u-b` 主ボタン）で組むと、どのデザインも効く
    - `siteRuntime` / `siteEffects` / `siteUi` / `siteFun` は文字列にして書き出すので、外の変数を使わない
  - `banner/` = バナー制作。サイズ・ひな形・パーツは `banner-data.js`、編集画面は `banner.js`（表示と書き出しは同じ `paint()`）
  - テイスト（色・書体・質感・動きのセット）は `tastes.js` に1つずつ `add()` で足すと両ツールに出る。サイト用は CSS、バナー用は `cv` の指定で、`cv` を描く処理は `banner-taste.js`。書体の一覧も `tastes.js` の `FONT_GROUPS`（両ツール共通）
  - `glossary/` = 用語集とプロンプト作成。用語と作業の型は `glossary-data.js`（1行1語）、画面は `glossary.js`
  - `recipe/` = デザインレシピ（画風・雰囲気・レイアウトなどを選んで画像用プロンプトを作る）。選択肢は `recipe-data.js`、組み立ては `recipe-core.js`（DOM を使わない）、画面と見本の絵は `recipe.js`
    - Claude Code のスキル `~/.claude/skills/design-prompt/` も `recipe-data.js`・`recipe-core.js` を読む。選択肢はここだけ直せばよい
    - 他人が公開したプロンプトの本文は載せない（リポジトリは公開）。文章はすべて自作にする
  - どのツールも左上に `.to-home`（ポートフォリオに戻る）を置く
- `assets/` の JS / CSS は暗号化されない。名前・経歴・連絡先などは必ず `index.html` 側に書く

## 競馬予想ページへの記録を頼まれたら

記録はすべて Google スプレッドシート「競馬ノート」に集約している（リポジトリに CSV は置かない）。
「〇〇のレースの記録を▲▲と書いて」「この動画（サイト）の予想を記録して」などの依頼は、
**`docs/keiba-sheet.md` の「振り分け」と「Claude が記録するときの手順」に従い**、`node scripts/keiba-sheet.mjs` でスプレッドシートに書く。

- 接続先と鍵はリポジトリ直下の `.env`（git に入れない）：`KEIBA_SHEET_EXEC` / `KEIBA_READ_KEY` / `KEIBA_WRITE_KEY`
- 過去のレースは必ずタイムと着差（1着とのタイム差）も書く。天気ごとのコースの癖・軽視する不利などの条件は「予想ルール」シートへ
- 書く前に `node scripts/keiba-sheet.mjs read <シート名>` で中身を見て、馬名の表記を揃える
- コラム（予想ページの「🔰」＝「豆知識」シート）は、新しい記事を増やす前に既存の記事へ統合できないか必ず確かめる。手順は docs/keiba-sheet.md の「コラムの書き方」
- スプレッドシートに書けば予想ページに即反映される（commit・push は不要）
- `.env` が未設定なら、docs/keiba-sheet.md の初期設定をユーザーに案内する
- スプレッドシート側のスクリプトは `scripts/keiba-sheet.gs`（変更したらユーザーに貼り直しと再デプロイを頼む）
