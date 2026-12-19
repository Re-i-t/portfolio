# Portfolio（パスワード付き）

GitHub Pages で公開する、パスワード付きのポートフォリオサイトです。

- トップページに作品（LP）がカードで並び、クリックすると **PC / Tablet / SP** を切り替えて実際のUIを確認できる
- サイト全体に **パスワード**、隠しページ（`/secret/`）には **別のパスワード**
- 作品は「フォルダを追加して push するだけ」で一覧に載る

---

## しくみ（ざっくり）

GitHub Pages は「ファイルをそのまま配るだけ」のサービスなので、サーバー側でパスワードをかけることができません。
そこで **HTML を丸ごと暗号化** して公開しています。

```
src/（あなたが編集する元ファイル）
  ↓ push すると GitHub Actions が自動で実行
scripts/build.mjs が全HTMLを AES-256 で暗号化
  ↓
dist/（暗号化済み）を GitHub Pages に公開
```

ブラウザでパスワードを入れると、その場で復号して表示します。ソースを覗いても暗号文しか見えません。
一度入力すると **14日間** は同じブラウザで再入力不要です（サイトを更新すると再入力になります）。

---

## 初回セットアップ（1回だけ）

### 1. リポジトリを作る

GitHub で新しいリポジトリを作り、この `portfolio-site` フォルダの中身をそのまま push します。

> **リポジトリは Private を推奨**します。Public だと `src/` の元ファイル（暗号化前）が誰でも見られてしまうためです。
> ※ Private リポジトリで GitHub Pages を使うには **GitHub Pro 以上**（有料）が必要です。
> 無料プランのまま Public にする場合は「作品の元HTMLがリポジトリ上で見える」ことを理解したうえで使ってください。

### 2. パスワードを登録する

リポジトリの **Settings → Secrets and variables → Actions → New repository secret** で2つ登録します。

| Name | 中身 |
|------|------|
| `SITE_PASSWORD` | サイト全体のパスワード |
| `SECRET_PASSWORD` | 隠しページのパスワード（上とは別のもの） |

パスワードはコードには一切書かれません。変えたいときはここを更新して再デプロイするだけです。

### 3. GitHub Pages を有効にする

**Settings → Pages → Build and deployment → Source** を **「GitHub Actions」** に変更します。

### 4. 公開

`main` ブランチに push すると自動でビルド＆公開されます（**Actions** タブで進捗が見られます）。
URL は `https://<ユーザー名>.github.io/<リポジトリ名>/` です。

---

## 作品の追加方法

1. `src/works/_template` フォルダをコピーして、名前を変える（例：`src/works/2026-cafe-lp`）
   - フォルダ名がURLになります。**半角英数字とハイフン**がおすすめ
2. `index.html` にLPのHTMLを入れる。画像・CSS・JSも同じフォルダに置いて、相対パスで読み込む
3. `meta.json` を書き換える

```json
{
  "title": "作品タイトル",
  "description": "一覧カードと詳細パネルに出る説明",
  "tags": ["LP", "EC"],
  "date": "2026-12",
  "client": "クライアント名",
  "role": "Design / Coding",
  "order": 0
}
```

4. commit して push → 数分で一覧に出ます

**ポイント**

- 並び順：`order` が大きいほど上 → 同じなら `date` が新しい順
- サムネイル：フォルダに `thumb.png`（または `.jpg` / `.webp`）を置くとそれを使用。なければLPそのものを縮小して表示
- `tags` は一覧上部の絞り込みボタンになります
- フォルダ名を `_` で始めると下書き扱いで公開されません
- サンプル作品（`sample-coffee-lp` / `sample-saas-lp` / `secret/works/sample-private`）は確認用なので、不要になったら削除してください

### 隠しページの構成

隠しページ（`/secret/`）にログインすると、まずメニューが出て、見るページを選びます。

| ページ | 場所 |
|---|---|
| 競馬予想 | `src/secret/keiba/`（データは `data/*.csv`。記録ルールは `src/secret/keiba/data/README.md`） |
| TOEIC 対策 | `src/secret/toeic/` |
| Private Works（作品一覧） | `src/secret/gallery.html` |

ページを増やすときは `src/secret/index.html` にカードを1枚足してください。

### 隠しページに作品を追加する

同じ要領で `src/secret/works/` の中にフォルダを追加します。

### トップページの文言を変える

`src/index.html` の「Your Name」や自己紹介文を書き換えてください。デザインは `src/assets/style.css` にまとまっています。

---

## 手元で確認する（任意）

Node.js 20 以上が入っていれば、push 前に手元で確認できます。

```bash
npm run preview
```

→ http://localhost:4630 を開く（ローカルでは仮パスワード `demo` / 隠しページ `secret-demo`）

本番と同じパスワードで試したいときは：

```bash
SITE_PASSWORD=xxxx SECRET_PASSWORD=yyyy npm run preview
```

---

## 知っておいてほしい制限

- **暗号化されるのは HTML だけ** です。画像・CSS・JS ファイルは、URLを知っていれば直接開けます（URLは推測しにくいですが、極秘画像は置かないのが安全）
- パスワードを知っている人が共有すれば、その人も見られます（ユーザーごとのアカウント管理はできません）
- 検索エンジンには載らないよう `noindex` と `robots.txt` を設定済みです
- パスワードは長め（12文字以上）がおすすめ。短いと総当たりで破られるリスクが上がります
