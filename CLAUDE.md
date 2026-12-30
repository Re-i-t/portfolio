# このリポジトリでの作業メモ（Claude 向け）

- `src/` を編集 → `node scripts/build.mjs` で `dist/` に暗号化ビルド。`dist/` はコミットしない
- 隠しページ `/secret/` はログイン後のメニュー（`src/secret/index.html`）。
  中身は 競馬予想 `secret/keiba/` ・ TOEIC `secret/toeic/` ・ 作品一覧 `secret/gallery.html`
  ページを増やしたらメニューにカードを1枚足す

## トップページ（間取り図）

- `src/index.html` = 間取り図と、部屋の中身の文章（`home-content` の JSON）。文章の差し替えはこの JSON だけでよい
- `src/assets/rooms.js` = 部屋の SVG イラスト、`home.js` = 動き、`home.css` = 見た目（`style.css` は隠しページとビューア用で、トップでは使わない）
- Studio のツール（モニター＝クリエイティブ制作ツール、本棚＝用語集）は `src/tools/` にある。画面の骨組みと配色は `assets/builder.css`、保存・ZIP は `assets/tool-kit.js` を共有する
  - `builder/` = 入口とサイト制作。部品は `builder-parts.js` と `builder-more.js`（`PARTS` に足すと一覧・設定欄・書き出しに反映。配色セットと動きは `builder-more.js`）、編集画面は `builder.js`
  - `banner/` = バナー制作。サイズ・ひな形・部品は `banner-data.js`、編集画面は `banner.js`（表示と書き出しは同じ `paint()`）
  - テイスト（色・書体・質感・動きのセット）は `tastes.js` に1つずつ `add()` で足すと両ツールに出る。サイト用は CSS、バナー用は `cv` の指定で、`cv` を描く処理は `banner-taste.js`
  - `glossary/` = 用語集とプロンプト作成。用語と作業の型は `glossary-data.js`（1行1語）、画面は `glossary.js`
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
