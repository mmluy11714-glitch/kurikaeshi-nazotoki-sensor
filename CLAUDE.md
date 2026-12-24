# 依頼：謎解き「くりかえしの謎解き帖」 既存48種の謎の更新（別版づくり）
## 最初にすること
1. 下の「状態」を「作業中（開始時刻）」に書き換え、すぐにコミットして push する。push 先は up48。できなければ自分の作業用の枝でよい（PC側の Claude が、全部の枝を見て取り込む）。main には触らない。プルリクエストも作らない。
2. 準備：`cd t && npm install`。以後の命令は `work` の中で実行する。`t` と `work` の並びは変えない。
3. 読む物：`t/BRIEF.md`（手引き。`<repo>` はこのリポジトリの一番上）→ `t/LESSONS.md`（過去のテストの教訓）→ `t/UPGRADE.md`（更新の決まりと48種の一覧）。元の謎の一覧は `node ../t/listall.mjs`。

## すること
- UPGRADE.md の A〜D の担当すべて（48種）を1つずつ見て、端末の機能を足すと気づき方か解き方が変わる物は、別版を作る。飾りにしかならない物は作らず、理由を1行残す。
- 同じ話に元の謎と両方は出さない（kin 必須）。出すのは探偵（3段目）から上。使えない端末には出さない。
- 新しい謎は `src/cases/mech12.js` にまとめる（mech8〜11 には足さない）。id の末尾は `12`。CSS は `styles/main.css` のいちばん後ろに足す。`src/cases/index.js` には import を1行だけ足す。
- 絵は、手持ちの水彩の小物（`src/ui/ej.js` の NAMES にある絵文字は自動で絵になる）と `assets/art/puzzle/` を使う。タッチを揃えるため、新しい絵は作らず、要る物を報告に書く。
- 画面には説明文を置かない。図と単語で伝える。

## 検査（全部エラー0にする）
- `node tests/clash_check.mjs`、`node tests/new_check.mjs <id,id> 200`、`SENSE=1 node tests/case_check.mjs 6 <舞台,舞台>`（全15舞台を4つほどに分けて同時に）
- お試し：`node tools/build_trial.mjs "file://$(realpath ../t/node_modules/esbuild/lib/main.js)" <id,id>` → `node ../t/tryshot.mjs try.html ../t/shot_up`。写真を必ず目で見る。tryshot と sheet の executablePath は Windows の Chrome なので、`/opt/pw-browsers/chromium` に替え、args に `--no-sandbox` を足す

## 終わったら
- コミットして push する。`REPORT.md` に、id｜元の謎｜段｜使う機能｜どこが変わったか、作らなかった謎と理由、検査の結果、未確認の点を書く。「状態」は「完了」にする。
- 区切りごとに push する。上限に近づいたら、どこまで済んだかを「状態」に書いて push し、止まる。
- 公開リポジトリなので、個人情報は書かない。

## 状態
作業中（12-25 00時台 開始・クラウドの Claude）。4つの担当の別版29種を取り込み済み（07:34）。残り：全舞台の検査と REPORT.md
