# 舞台の絵（画像ファイルの置き場所と作り方）

ゲームは絵を次の順で探す。**置いた画像 → 手描きの SVG（src/ui/scene.js） → 絵文字**。画像は置くだけでよく、設定の書き換えは要らない。

## 置き場所とファイル名

`assets/art/<舞台id>/<ファイル名>.png`（舞台id：park・ship・mansion・study・atelier）。拡張子は png → webp → svg の順に探す。

| ファイル名 | 何の絵か | 画角・大きさ（目安） | 背景 |
|---|---|---|---|
| `map.png` | 地図（見取り図）の後ろに薄く敷く絵 | 横長 16:9、1600×900 | 不透明 |
| `bg.png` | 部屋・人のいる場所の背景（舞台の基本の背景） | 横長 5:3、1600×960。下3分の1が床 | 不透明 |
| `bg_<背景の種類>.png` | その場所だけ背景が違うとき（下の表の「背景」が舞台の基本と違う場所） | bg と同じ | 不透明 |
| `area_<絵の名前>.png` | 地図のマス・場所の見出し・移動のカードに出る、その場所の絵 | 正方形 1024×1024、下を地面にそろえる | **透明**（切り抜き） |
| `furniture_<絵の名前>.png` | 部屋の中の家具（押して調べる物） | 正方形 1024×1024 | **透明** |
| `npc_<絵の名前>.png` | 人のいる場所の人物（任意） | 正方形 1024×1024、全身 | **透明** |

- 画像が読めればその上に重ね、読めなければ SVG のまま（その回はもう探さない）。SVG も無い名前は絵文字になる。
- 地図のマスは 36px、部屋の家具は 52px ほどの小ささで出る。細かい描き込みより、形がはっきりした絵がよい。
- 夜にすると、画像の上から暗い色を重ねる（夜用の別の絵は要らない）。
- 画像を探さないようにするには `data/stages.json` の舞台の `art.images` を `false` に。拡張子を1つに決めるなら `art.ext` に `"png"` などと書く（ほかの拡張子を探さなくなる）。

## 生成のプロンプト（共通）

> やわらかい水彩風の絵本のイラスト、落ち着いた色、輪郭はやや太め、文字・ロゴ・人の顔の細部は入れない。

- 背景：上のひな形に「〔舞台の背景の説明〕、人物なし、横長、正面から見た室内（屋外）、中央は少しあけておく」を足す。
- 場所・家具：上のひな形に「〔物の説明〕だけを1つ、正面やや上から、透明な背景（切り抜き）、影は足もとに薄く」を足す。

## ほしぞらランドの夜（`park`）

- `map.png`：夜の遊園地の屋外（空・遠くの観覧車とコースター・旗・柵・石だたみ）を上から見下ろした、やわらかい見取り図風の絵。
- `bg.png`：夜の遊園地の屋外（空・遠くの観覧車とコースター・旗・柵・石だたみ）。

| ファイル名 | 場所 | 背景 | 生成のときの説明 |
|---|---|---|---|
| `area_gate.png` | 入場門の広場 | park | 入場門の広場（閉じた入場門。ベンチに案内係が座っている。）を象徴する物 |
| `area_carousel.png` | 回転木馬の広場 | park | 回転木馬の広場（止まった木馬が、同じ方を向いて並んでいる。）を象徴する物 |
| `area_coaster.png` | 星くずコースター | park | 星くずコースター（レールの上に、点と線の模様が描かれている。）を象徴する物 |
| `area_wheel.png` | 大観覧車 | park | 大観覧車（ゴンドラに番号が振ってある。）を象徴する物 |
| `area_mirror.png` | 鏡の迷い館 | park | 鏡の迷い館（鏡に映った文字は、左右が逆さまだ。）を象徴する物 |
| `area_boat.png` | 水しぶきボート | park | 水しぶきボート（水路の看板に、矢印がいくつも描かれている。）を象徴する物 |
| `area_ghosthouse.png` | おばけの洋館 | park | おばけの洋館（暗い廊下に、額縁がずらりと並ぶ。）を象徴する物 |
| `area_tent.png` | ショーステージ | park | ショーステージ（幕の下りた舞台。客席に紙が落ちている。）を象徴する物 |
| `area_stall.png` | おかしの屋台 | park | おかしの屋台（ポップコーンの甘いにおいが残っている。）を象徴する物 |
| `area_train.png` | 森の汽車の駅 | park | 森の汽車の駅（時刻表の文字が、ところどころ消えている。）を象徴する物 |
| `area_clocktower.png` | 時計塔の広場 | park | 時計塔の広場（時計の針は、閉園の時刻で止まっている。）を象徴する物 |

人物：`npc_person.png`（入口の案内係・ほかの場所の人）。

家具：`furniture_drawer.png`（引き出しのある小さなたんす）、`furniture_portrait.png`（金の額縁の肖像画）、`furniture_bookshelf.png`（本がぎっしりの本棚）、`furniture_clock.png`（振り子の柱時計）、`furniture_plant.png`（鉢植えの観葉植物）、`furniture_mirror.png`（金の枠の鏡）、`furniture_teddy.png`（くまのぬいぐるみ）、`furniture_poster.png`（星の絵のポスター）、`furniture_lamp.png`（古いオイルランプ）、`furniture_window.png`（カーテンのある窓）、`furniture_safe.png`（南京錠のかかった木の小箱）、`furniture_safeopen.png`（ふたが開いて空っぽの木の小箱）、`furniture_lockdoor.png`（鍵のかかった扉）。

## しろがね丸の航海日誌（`ship`）

- `map.png`：客船の船室（木の壁・丸窓・真ちゅうの飾り・赤いじゅうたん）を上から見下ろした、やわらかい見取り図風の絵。
- `bg.png`：客船の船室（木の壁・丸窓・真ちゅうの飾り・赤いじゅうたん）。
- `bg_sea.png`：客船の甲板（空と海・手すり・板張りの床）。

| ファイル名 | 場所 | 背景 | 生成のときの説明 |
|---|---|---|---|
| `area_anchor.png` | 乗船口 | sea | 乗船口（タラップは上がったまま。案内板が立っている。）を象徴する物 |
| `area_lifebuoy.png` | 甲板 | sea | 甲板（霧の向こうに、灯台の光がかすかに見える。）を象徴する物 |
| `area_gears.png` | 機関室 | cabin | 機関室（大きな歯車が、途中で止まっている。）を象徴する物 |
| `area_dining.png` | 食堂 | cabin | 食堂（テーブルに、皿が並べかけのまま。）を象徴する物 |
| `area_bookshelf.png` | 図書室 | cabin | 図書室（本棚の背表紙に、番号が書かれている。）を象徴する物 |
| `area_chandelier.png` | 舞踏ホール | cabin | 舞踏ホール（床に、ステップの足跡が描かれている。）を象徴する物 |
| `area_medkit.png` | 医務室 | cabin | 医務室（薬棚に、色の違うびんが並ぶ。）を象徴する物 |
| `area_crates.png` | 倉庫 | cabin | 倉庫（箱が積み上がり、通路は迷路のようだ。）を象徴する物 |
| `area_telescope.png` | 展望台 | sea | 展望台（望遠鏡が、空の一点を向いている。）を象徴する物 |
| `area_doors.png` | 客室通路 | cabin | 客室通路（部屋番号の札が、いくつか外れている。）を象徴する物 |
| `area_helm.png` | 船長室 | cabin | 船長室（机の上に、方位磁石と地図。）を象徴する物 |

人物：`npc_steward.png`・`npc_person.png`（入口の客室係・ほかの場所の人）。

家具：`furniture_drawer.png`（引き出しのある小さなたんす）、`furniture_portrait.png`（金の額縁の肖像画）、`furniture_bookshelf.png`（本がぎっしりの本棚）、`furniture_clock.png`（振り子の柱時計）、`furniture_plant.png`（鉢植えの観葉植物）、`furniture_mirror.png`（金の枠の鏡）、`furniture_teddy.png`（くまのぬいぐるみ）、`furniture_poster.png`（星の絵のポスター）、`furniture_lamp.png`（古いオイルランプ）、`furniture_window.png`（カーテンのある窓）、`furniture_safe.png`（南京錠のかかった木の小箱）、`furniture_safeopen.png`（ふたが開いて空っぽの木の小箱）、`furniture_lockdoor.png`（鍵のかかった扉）。

## ねじまき館のからくり（`mansion`）

- `map.png`：洋館の広間（模様の壁紙・アーチ窓・腰板・寄せ木の床）を上から見下ろした、やわらかい見取り図風の絵。
- `bg.png`：洋館の広間（模様の壁紙・アーチ窓・腰板・寄せ木の床）。
- `bg_attic.png`：屋根裏のアトリエ（傾いた梁・天窓から差す光・板張りの壁と床）。

| ファイル名 | 場所 | 背景 | 生成のときの説明 |
|---|---|---|---|
| `area_door.png` | 玄関ホール | hall | 玄関ホール（高い天井。床にからくり人形が一体。）を象徴する物 |
| `area_desk.png` | 書斎 | hall | 書斎（机の上に、書きかけの設計図。）を象徴する物 |
| `area_plant.png` | 温室 | hall | 温室（鉢植えの札に、名前が書かれている。）を象徴する物 |
| `area_clock.png` | からくり時計の間 | hall | からくり時計の間（文字盤の数字が、ひらがなに置き換えられている。）を象徴する物 |
| `area_candle.png` | 屋根裏 | attic | 屋根裏（古いトランクが、いくつも積まれている。）を象徴する物 |
| `area_tools.png` | 地下工房 | hall | 地下工房（作業台に、歯車とばねが散らばる。）を象徴する物 |
| `area_stove.png` | 台所 | hall | 台所（なべの中で、文字が煮込まれている。）を象徴する物 |
| `area_piano.png` | 音楽室 | hall | 音楽室（ピアノの鍵盤に、点と線の楽譜。）を象徴する物 |
| `area_portrait.png` | 肖像画の廊下 | hall | 肖像画の廊下（肖像画の額に、番号の札がついている。）を象徴する物 |
| `area_telescope.png` | 天文台 | hall | 天文台（天井の窓から、星図が見える。）を象徴する物 |
| `area_doll.png` | からくり人形の工房 | hall | からくり人形の工房（人形たちが、同じ方を指さしている。）を象徴する物 |

人物：`npc_doll.png`・`npc_person.png`（入口のからくり人形・ほかの場所の人）。

家具：`furniture_drawer.png`（引き出しのある小さなたんす）、`furniture_portrait.png`（金の額縁の肖像画）、`furniture_bookshelf.png`（本がぎっしりの本棚）、`furniture_clock.png`（振り子の柱時計）、`furniture_plant.png`（鉢植えの観葉植物）、`furniture_mirror.png`（金の枠の鏡）、`furniture_teddy.png`（くまのぬいぐるみ）、`furniture_poster.png`（星の絵のポスター）、`furniture_lamp.png`（古いオイルランプ）、`furniture_window.png`（カーテンのある窓）、`furniture_safe.png`（南京錠のかかった木の小箱）、`furniture_safeopen.png`（ふたが開いて空っぽの木の小箱）、`furniture_lockdoor.png`（鍵のかかった扉）。

## 祖父の書斎（`study`）

- `map.png`：祖父の書斎（左右の作りつけの本棚・カーテンの窓・木の床・じゅうたん）を上から見下ろした、やわらかい見取り図風の絵。
- `bg.png`：祖父の書斎（左右の作りつけの本棚・カーテンの窓・木の床・じゅうたん）。

| ファイル名 | 場所 | 背景 | 生成のときの説明 |
|---|---|---|---|
| `area_door.png` | 書斎の入口 | study | 書斎の入口（閉じた扉の内側。足もとで猫が丸くなっている。）を象徴する物 |
| `area_bookshelf.png` | 大きな本棚 | study | 大きな本棚（背表紙の題名が、ところどころ色あせている。）を象徴する物 |
| `area_desk.png` | 書き物机 | study | 書き物机（インクのしみがついた、古い机。）を象徴する物 |
| `area_globe.png` | 地球儀 | study | 地球儀（くるりと回すと、きしんだ音がする。）を象徴する物 |
| `area_fireplace.png` | 暖炉 | study | 暖炉（火は消えているが、まだ少しあたたかい。）を象徴する物 |
| `area_sofa.png` | 窓辺の長いす | study | 窓辺の長いす（クッションが三つ並んでいる。）を象徴する物 |
| `area_vanity.png` | 小部屋の鏡台 | study | 小部屋の鏡台（続きの小部屋。鏡が少しくもっている。）を象徴する物 |
| `area_wardrobe.png` | 小部屋の衣装だんす | study | 小部屋の衣装だんす（樟脳のにおいがする。）を象徴する物 |
| `area_clock.png` | 柱時計の前 | study | 柱時計の前（振り子が、ゆっくりと揺れている。）を象徴する物 |
| `area_window.png` | 天井の天窓 | study | 天井の天窓（星が一つ、四角く切り取られて見える。）を象徴する物 |
| `area_rug.png` | 床の敷物 | study | 床の敷物（模様の一か所だけ、色がちがう。）を象徴する物 |

人物：`npc_cat.png`・`npc_person.png`（入口の猫のミケ・ほかの場所の人）。

家具：`furniture_p_top.png`（上の段（場所の中の一部分））、`furniture_drawer.png`（引き出し（場所の中の一部分））、`furniture_p_back.png`（裏側（場所の中の一部分））、`furniture_p_gap.png`（すき間（場所の中の一部分））、`furniture_p_lid.png`（ふた（場所の中の一部分））、`furniture_p_under.png`（下の暗がり（場所の中の一部分））、`furniture_p_deep.png`（奥（場所の中の一部分））、`furniture_p_side.png`（横の飾り（場所の中の一部分））、`furniture_safe.png`（南京錠の小箱）、`furniture_safeopen.png`（開いた小箱）、`furniture_lockdoor.png`（鍵のかかった扉）。

## 屋根裏のアトリエ（`atelier`）

- `map.png`：屋根裏のアトリエ（傾いた梁・天窓から差す光・板張りの壁と床）を上から見下ろした、やわらかい見取り図風の絵。
- `bg.png`：屋根裏のアトリエ（傾いた梁・天窓から差す光・板張りの壁と床）。

| ファイル名 | 場所 | 背景 | 生成のときの説明 |
|---|---|---|---|
| `area_ladder.png` | はしごの降り口 | attic | はしごの降り口（屋根裏へのはしご。降り口のふたは、下から閉められてしまった。）を象徴する物 |
| `area_easel.png` | 画架とキャンバス | attic | 画架とキャンバス（描きかけの絵。空だけが塗られている。）を象徴する物 |
| `area_paints.png` | 絵の具の棚 | attic | 絵の具の棚（使いかけのチューブが、色の順に並んでいる。）を象徴する物 |
| `area_window.png` | 天窓の下 | attic | 天窓の下（光がまっすぐ床に落ちている。）を象徴する物 |
| `area_trunk.png` | 古いトランク | attic | 古いトランク（旅のステッカーがたくさん貼ってある。）を象徴する物 |
| `area_workbench.png` | 作業台 | attic | 作業台（彫刻刀と、木くず。）を象徴する物 |
| `area_barrel.png` | 物置のたる | attic | 物置のたる（となりの物置。たるが三つ並んでいる。）を象徴する物 |
| `area_hatstand.png` | 物置の帽子かけ | attic | 物置の帽子かけ（帽子が一つだけかかっている。）を象徴する物 |
| `area_bust.png` | 石こう像 | attic | 石こう像（目を閉じた像。台座に番号がある。）を象徴する物 |
| `area_weathervane.png` | 風見鶏の小窓 | attic | 風見鶏の小窓（小窓から、屋根の上の風見鶏が見える。）を象徴する物 |
| `area_cobweb.png` | すみの暗がり | attic | すみの暗がり（くもの巣が張っている。）を象徴する物 |

人物：`npc_splat.png`・`npc_person.png`（入口の絵の具のしみ・ほかの場所の人）。

家具：`furniture_p_top.png`（上のほう（場所の中の一部分））、`furniture_drawer.png`（小引き出し（場所の中の一部分））、`furniture_p_back.png`（裏側（場所の中の一部分））、`furniture_p_gap.png`（すき間（場所の中の一部分））、`furniture_p_lid.png`（ふた（場所の中の一部分））、`furniture_p_under.png`（下の暗がり（場所の中の一部分））、`furniture_p_cloth.png`（かけてある布（場所の中の一部分））、`furniture_p_tag.png`（横の札（場所の中の一部分））、`furniture_safe.png`（南京錠の小箱）、`furniture_safeopen.png`（開いた小箱）、`furniture_lockdoor.png`（鍵のかかった扉）。

## 家具の名前（探索の広い舞台で共通）

- `furniture_drawer.png`：引き出しのある小さなたんす
- `furniture_portrait.png`：金の額縁の肖像画
- `furniture_bookshelf.png`：本がぎっしりの本棚
- `furniture_clock.png`：振り子の柱時計
- `furniture_plant.png`：鉢植えの観葉植物
- `furniture_mirror.png`：金の枠の鏡
- `furniture_teddy.png`：くまのぬいぐるみ
- `furniture_poster.png`：星の絵のポスター
- `furniture_lamp.png`：古いオイルランプ
- `furniture_window.png`：カーテンのある窓
- `furniture_safe.png`：南京錠のかかった木の小箱
- `furniture_safeopen.png`：ふたが開いて空っぽの木の小箱
- `furniture_lockdoor.png`：南京錠のかかった木の扉
