# このリポジトリでの作業メモ（Claude 向け）

- `src/` を編集 → `node scripts/build.mjs` で `dist/` に暗号化ビルド。`dist/` はコミットしない
- 隠しページ `/secret/` はログイン後のメニュー（`src/secret/index.html`）。
  中身は 競馬予想 `secret/keiba/` ・ TOEIC `secret/toeic/` ・ 作品一覧 `secret/gallery.html`
  ページを増やしたらメニューにカードを1枚足す

## 競馬予想ページへの記録を頼まれたら

「〇〇のレースの記録を▲▲と書いて」「この動画（サイト）の予想を記録して」「スプレッドシートを取り込んで」などの依頼は、
**`src/secret/keiba/data/README.md` の「どこに何を書くか」と「Claude が記録するときの手順」に従って** `src/secret/keiba/data/*.csv` に追記する。

- CSV はビルド時に暗号化 HTML に埋め込まれ、CSV 自体は公開されない（`scripts/build.mjs` の `shouldPublish`）
- 記録後は `node scripts/build.mjs` でエラーがないか確かめ、commit・push はユーザーの了承を得てから
