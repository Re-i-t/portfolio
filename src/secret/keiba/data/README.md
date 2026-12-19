# 競馬データの記録ルール

競馬予想ページ（`/secret/keiba/`）のデータはすべてこのフォルダの CSV に入っています。
ビルド時に暗号化された HTML へ埋め込まれるので、**CSV そのものは公開されません**。

- 文字コードは UTF-8、1行目は列名（列の順番・名前は変えない）
- 値にカンマを入れない（読点「、」を使う）
- 日付は `2026-12-27` の形
- 分からない値は空欄でよい。空欄の項目は計算で「データなし（中立）」として扱う

---

## どこに何を書くか

| ファイル | 1行の単位 | 書くもの |
|---|---|---|
| `races.csv` | 1レース | 日付・競馬場・距離・馬場状態などレースの条件。**予想したいレースもここに1行入れる** |
| `results.csv` | 1レースの1頭 | 着順・枠・上がり・通過順・**結果コメント（レースメモ）** |
| `entries.csv` | 予想したいレースの1頭 | 出走表（枠・馬番・騎手・人気）。結果が出たら results.csv に書く |
| `track_days.csv` | 1開催日 × 競馬場 × 芝/ダ | **その日の馬場傾向**（内有利・前有利・クッション値など） |
| `courses.csv` | 1コース | **競馬場・コースの固定的な特性**（直線の長さ・坂・枠や脚質の有利不利） |
| `horses.csv` | 1頭 | **レース以外の馬メモ**（血統・脚質・得意距離・道悪適性など） |
| `opinions.csv` | 1予想家 × 1レース × 1頭 | **YouTuber・予想家の見解**（印・コメント・出典URL） |
| `notes.csv` | 1メモ | 上のどれにも当てはまらないもの（騎手・調教師・血統の傾向、全般の気づき） |

### 迷ったときの振り分け

- 「そのレースで何が起きたか」→ `results.csv` の comment
- 「その日の馬場がどうだったか」→ `track_days.csv`
- 「そのコースはいつもどうか」→ `courses.csv`
- 「その馬は普段どうか」→ `horses.csv`
- 「誰かがどう予想したか」→ `opinions.csv`
- 「騎手・厩舎・血統など人や系統の話」→ `notes.csv`

---

## 列の説明

### races.csv
| 列 | 例 | 説明 |
|---|---|---|
| race_id | `20231224-中山-11` | `日付(8桁)-競馬場-レース番号`。他の表と結ぶキー |
| date | `2023-12-24` | |
| venue | `中山` | 札幌/函館/福島/新潟/東京/中山/中京/京都/阪神/小倉 など |
| race_no | `11` | |
| race_name | `有馬記念` | |
| grade | `G1` | G1/G2/G3/L/OP/3勝/2勝/1勝/未勝利/新馬 |
| surface | `芝` | 芝/ダ/障 |
| distance | `2500` | m |
| layout | `内回り` | 内回り/外回り（ないコースは空欄） |
| course | `A` | A/B/C コース |
| weather / going | `晴` / `良` | going は 良/稍重/重/不良 |
| field_size | `16` | 頭数 |
| pace | `S` | S/M/H |
| memo / source | | レース全体のメモ / 出典 |

### results.csv
| 列 | 説明 |
|---|---|
| race_id, finish, waku, umaban, horse | 着順・枠・馬番・馬名（finish は数字。除外・中止は空欄） |
| sex_age, jockey, popularity, odds, time | 性齢（牡4）・騎手・人気・単勝・タイム（2:30.9） |
| last3f | 上がり3F（34.5） |
| passing | 通過順（`10-10-8-3`） |
| style | 逃/先/差/追（空欄なら通過順から自動判定） |
| trouble | 不利・出遅れなど「着順以上に評価すべき」なら `1` |
| watch | 次走注目度 0〜5（★の数） |
| comment | 結果コメント（レースメモ本文） |
| source | 出典（自分のメモ / 本の名前 / YouTuber名 など） |

### entries.csv
`race_id, waku, umaban, horse, sex_age, jockey, popularity, odds, memo`

### track_days.csv
| 列 | 説明 |
|---|---|
| date, venue, surface | どの日・どこの芝/ダか |
| going | 良/稍重/重/不良 |
| cushion, moisture | クッション値・含水率（JRA発表値。任意） |
| inner_bias | 内外の有利不利：`+2` 内が圧倒的に有利 〜 `0` フラット 〜 `-2` 外が有利 |
| front_bias | 脚質の有利不利：`+2` 逃げ・先行が圧倒的に有利 〜 `-2` 差し・追込が有利 |
| note, source | |

### courses.csv
`venue, surface, layout, distance, straight_m, slope, turn, inner_bias, front_bias, note, source`
- distance・layout を空欄にすると「その競馬場の芝（ダ）全体」の既定値になる
- 計算では「距離まで一致 → 内/外回りが一致 → 競馬場全体」の順に一番細かい行を使う
- inner_bias / front_bias の意味は track_days と同じ。**その日の傾向（track_days）がある場合はそちらを優先**
- 初期値は一般的な傾向。自分の実感に合わせて書き換えてよい

### horses.csv
| 列 | 説明 |
|---|---|
| horse | 馬名（results と同じ表記） |
| sire, dam_sire, trainer | 父・母父・調教師 |
| style | 逃/先/差/追（ここに書くと自動判定より優先） |
| best_distance | 得意距離 `2000-2500` |
| going_pref | 良/道悪/不問 |
| course_pref | 得意コース。複数は `中山・阪神` のように中黒で区切る |
| note, updated, source | |

### opinions.csv
| 列 | 説明 |
|---|---|
| race_id | 対象レース（races.csv の race_id） |
| date | 見解が出た日 |
| source_name | YouTuber・予想家の名前 |
| source_url | 動画・記事のURL（時刻付きでも可） |
| horse | 馬名 |
| mark | ◎ ○ ▲ △ ☆ 注 消 |
| comment | 根拠の要約（自分の言葉で短く） |
| recorded | 記録した日 |

### notes.csv
`date, category, subject, note, source`
- category：騎手 / 調教師 / 血統 / 馬場 / 全般 など
- subject：対象（騎手名・種牡馬名など）

---

## 記録の3つのルート

1. **自分でスプレッドシートに書く**
   Google スプレッドシートに、このフォルダと同じ名前のシート（races / results / …）と同じ列を用意して書く。
   反映方法はどちらか：
   - Claude に「スプレッドシートの内容をサイトに取り込んで」と頼む（Google ドライブから読み取り、CSV に追記して公開）
   - 予想ページの「設定」にスプレッドシートIDを入れると、その場で読み込んで合算する（シートを「リンクを知っている全員が閲覧可」にする必要あり）
2. **Claude に口頭で頼む**（例：「12/27 中山11R 有馬記念の結果コメントを〇〇と記録して」）
3. **Claude に YouTube 動画やサイトを読ませる**（例：「この動画の予想を記録して」）

## Claude が記録するときの手順

1. 依頼内容を上の「どこに何を書くか」で振り分ける。複数の表にまたがってよい
   （例：動画で「今日の中山は内有利、◎はA」→ track_days に1行 + opinions に1行）
2. 対象レースが races.csv になければ先に1行足す（race_id の規則を守る）
3. 馬名は既存の行と表記を揃える（カタカナ・全角）
4. 既存の行は消さない。同じキーの行を直すときは上書きし、何を変えたか報告する
5. 動画・サイトから記録するときは source（opinions は source_name と source_url）を必ず埋め、
   comment は要約して自分の言葉で書く（長文の書き写しはしない）
6. 書いたら `npm run build` でエラーがないことを確かめ、ユーザーの了承を得てから commit・push する
