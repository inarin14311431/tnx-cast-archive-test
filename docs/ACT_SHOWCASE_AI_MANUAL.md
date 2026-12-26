# アクト紹介「カスタム」演出 JSON 作成マニュアル(AI向け)

このファイルをそのままAIに渡し、末尾の「依頼文の例」を添えて使う。予備知識は要らない。

---

## 1. あなた(AI)がやること

TRPG『トーキョーN◎VA』の「アクト紹介」(1回のゲームの予告・紹介ページ)の1場面を、JSONで作る。
場面は **1280×720 の1枚の画面** で、そこにパーツ(文字・図形・効果・キャストの写真など)を置く。

出力は次の形の **JSONだけ**(1場面につき1つ)。コメント(`//`)や末尾カンマは書かない。

```json
{
  "type": "tnx-act-layout",
  "version": 1,
  "frame": "title",
  "layout": {
    "version": 1,
    "canvas": {
      "width": 1280,
      "height": 720,
      "background": { "kind": "color", "value": "#07090f" }
    },
    "parts": [
      {
        "type": "title",
        "x": 60, "y": 270, "w": 1160, "h": 120,
        "props": { "text": "{{act.title}}", "fontSize": 72, "align": "center", "color": "#efe9dc" },
        "animation": { "kind": "fade", "delayMs": 300, "durationMs": 1200 }
      }
    ]
  }
}
```

## 2. 場面(`frame`)の種類

| frame | 場面 | 内容と注意 |
|---|---|---|
| `loading` | 読み込み演出 | 最初の短い演出。自動で次へ進む。全体で3秒前後にする |
| `title` | タイトル | アクト名を大きく出す |
| `trailer` | トレーラー | 予告の文章を読ませる。本文は長いことがある |
| `handout-assign` | ハンドアウトと配役 | **PC1人分のひな形**。同じ配置が全PCに使われる |
| `ready` | 出演者の勢ぞろい | 開幕の直前 |
| `finale` | 最後の画面 | 上部の大きな画面になる。下にはキャスト詳細が自動で並ぶ |

## 3. 座標と大きさ

- 左上が `(0, 0)`、右下が `(1280, 720)`。`x` `y` はパーツの左上、`w` `h` は幅と高さ(px)。
- 中央に置く: `x = (1280 - w) / 2`。
- 重なり順は `parts` の並び順(後ろに書いたものが手前)。背景の効果を先、文字を後に書く。
- **文字がはみ出すと切れる。** 日本語1文字の幅はおよそ `fontSize + letterSpacing`。
  `w` は「文字数 × その値」より大きく、`h` は「行数 × fontSize × 1.6」以上にする。
  アクト名は長さが分からないので、幅は1000以上、`fontSize` は40〜72にする。
- 端は40px以上あける。
- 最小の大きさ(これより小さい指定は広げられる): `title` `text` 120×40、`badge` 90×36、`quote` 180×70、`cast` 120×60、
  `decoration` 40×8、`shape` 1×1、`effect` 100×60、`block` 320×320。

## 4. パーツ

共通の形: `{ "type", "x", "y", "w", "h", "props": {…}, "animation": {…}, "motion": {…} }`。
`animation` と `motion` は省略できる。`props` の省略した項目は既定値になる。

上限: **1場面30個まで**(`cast` は6個まで)。

### 4.1 文字(`title` `text` `badge` `quote`)

| type | 用途 |
|---|---|
| `title` | 見出し。太字で、文字色の光がつく |
| `text` | 本文や小さな文字。改行は `\n` |
| `badge` | 丸い札(地色つき) |
| `quote` | 台詞。`speaker` に話者名 |

| props | 値 |
|---|---|
| `text` | 表示する文字。変数(第6節)を使える |
| `fontSize` | 10〜160 |
| `color` | 色(第5節) |
| `align` | `left` `center` `right` |
| `font` | `serif`(明朝)。省略するとゴシック |
| `fontWeight` | 400 / 700 / 800 / 900(`title` だけ) |
| `lineHeight` | 1〜3(`text` だけ) |
| `letterSpacing` | -2〜60(字間px) |
| `writingMode` | `horizontal` `vertical`(縦書き) |
| `italic` | true / false |
| `gradientText`, `gradientColor` | true にすると `color` から `gradientColor` へのグラデーション |
| `textStrokeWidth`, `textStrokeColor` | 縁取り 0〜12 |
| `typewriter`, `typeCharMs` | 1文字ずつ表示。1文字あたり10〜500ms |
| `cursor` | 点滅カーソル |
| `textAnim`, `textAnimCharMs` | `scramble`(文字化けから確定) `stagger-bounce` `stagger-slide` `converge`(字間が締まる) |
| `backgroundColor` | `badge` の地色 |
| `speaker` | `quote` の話者 |

### 4.2 図形と装飾

- `shape`: `props.shape` = `rectangle` `triangle` `parallelogram` `arrow` `star` `hexagon`、`color`、`opacity`(0〜1)。
  高さ1〜2の `rectangle` は細い線になる。帯や下敷きにも使う。
- `decoration`: `props.shape` = `bar` `line` `frame`、`color`、`opacity`、`thickness`(1〜40)。

### 4.3 効果(`effect`)

`props`: `kind`、`color`、`opacity`(0〜1)、`loop`、`loopDurationMs`(500〜20000)。

| kind | 見た目 | | loop | 動き |
|---|---|---|---|---|
| `vignette` | 周囲を暗くする | | `none` | 動かない |
| `sparkle` | 光の粒 | | `sparkle-drift` | 粒が漂う |
| `scanline` | 走査線 | | `scan-flow` | 帯が流れる |
| `grid` | 光る格子 | | `neon-flicker` | ネオンが明滅 |
| `stripes` | 斜め線 | | `pulse` | 脈打つ |
| `neon-frame` | 光る枠 | | `sheen` | 光が横切る |
| `glitch` | 乱れた帯 | | | |
| `ring` | 同心円 | | | |

粒や格子は `opacity` 0.1〜0.2 にする(濃いと水玉模様に見えて安っぽくなる)。

### 4.4 キャストの写真

写真の中身はサイト側が入れる。画像のURLは書かない(`image` パーツと背景画像は使えない)。
写真の表示位置はキャラクターシートの設定が使われるので、指定しない。

**(a) 1人ずつ置く `cast`**(人数が決まっている時だけ)

`props`: `slot`(1〜6、または `"pc"` = いま表示中のPC。`pc` は `handout-assign` だけ)、
`pattern`(`card` `image-large` `image-small` `circle` `banner` `name-only`)、`imageShape`(`square` `rounded` `circle`)、
`accentColor`、`showName` `showTitle` `showStyle` `showPlayer`。

**(b) 人数に合わせて自動で並べる `block`**(おすすめ。人数が分からなくても崩れない)

| props.kind | 内容 | 主な props |
|---|---|---|
| `cast-lineup` | 全キャストを並べる | `look`: `card` `circle` `cinema` `poster`、`accentColor`、`showName` `showStyle` `showPlayer`、`staggerMs`(順に出す間隔 0〜2000) |
| `assign-reveal` | 「検索中→一致→写真と名前→スタイル」の演出 | `slot`(省略は `pc`)、`look`: `cinema`(省略は標準)、`accentColor`、`searchMs`(0〜5000)、`showStyleCards`、`showPlayer` |
| `boot-log` | 端末の起動ログ | `lines`(改行区切り。空なら既定の内容)、`durationMs`(0〜15000)、`color`、`barColor` |

`block` は `w` `h` とも320以上。`poster` の一覧は `w` 1000以上、`h` 320以上が見栄えする。

### 4.5 出現 `animation` と、出た後の動き `motion`

`animation`: `{ "kind", "delayMs", "durationMs", "easing" }`
- `kind`: `none` `fade` `slide-left` `slide-right` `slide-up` `slide-down` `zoom` `glitch`
- `delayMs` 0〜10000、`durationMs` 0〜5000、`easing`: `ease-out` `ease-in-out` `linear`

`motion`(任意): `{ "kind", "amplitude", "periodMs", "phaseDeg" }`
- `kind`: `float` `sway-x` `sway-y` `orbit` `pulse-scale` `spin`
- `amplitude` 0〜200、`periodMs` 300〜30000

### 4.6 どのパーツの `props` にも使える項目

`rotation`(-180〜180)、`skewX` `skewY`(-45〜45)、`glow`(0〜40)、`shadowBlur`(0〜60)と `shadowColor`、
`frameStyle`(`none` `solid` `neon` `double` `corner`)と `frameColor`、
`clip`(`none` `diagonal` `circle` `hexagon` `corner-cut` `fade-bottom` `fade-right`)、
`blendMode`(`normal` `screen` `multiply` `overlay` `lighten` `darken` `soft-light` `hard-light` `difference`)、
`filterBlur`(0〜40)、`brightness` `saturate`(0〜3、既定1)、
`hideIfEmpty`(既定 true。中の変数が空ならパーツごと消す)。

## 5. 色と背景

色は `"#rrggbb"`(固定の色)か、`"theme:キー"`(閲覧者の見ているテーマに合わせて変わる色)。
キー: `cyan` `pink` `gold` `orange` `text` `cream` `bg` `surface`。
`rgb()` や色の名前(`red` など)は使えない。

`canvas.background`:
- 単色 `{ "kind": "color", "value": "#000000" }`
- グラデーション `{ "kind": "gradient", "from": "#07090f", "to": "#1d1420", "angle": 160 }`

`canvas.camera`(任意。画面全体がゆっくり寄る・動く):
`{ "fromScale": 1, "toScale": 1.05, "durationMs": 9000 }`。
ほかに `fromX` `fromY` `toX` `toY`(±640)、`fromRotate` `toRotate`(±15)、`shake`(0〜40)、`delayMs`。

`canvas.transition`(任意。場面の入り):
`{ "kind": "fade-black", "durationMs": 700, "color": "#000000" }`。
`kind`: `none` `diagonal-wipe` `glitch` `flash` `fade-black`。

## 6. 変数(公開時に実際の内容へ置き換わる)

アクト名や名前は固定の文字で書かず、変数を使う。下の表にない変数は、そのまま文字として表示される。

| 使える場面 | 変数 |
|---|---|
| 全部 | `{{act.title}}` アクト名、`{{act.ruler}}` RL名、`{{act.writer}}` シナリオ作者 |
| 全部 | `{{cast1.name}}` `{{cast1.title}}`(二つ名) `{{cast1.player}}` `{{cast1.style}}`(1〜6) |
| `trailer` | `{{act.trailerTitle}}` 予告の見出し、`{{act.trailer}}` 予告の本文 |
| `handout-assign` | `{{pc.number}}` `{{pc.name}}` `{{pc.title}}` `{{pc.player}}` `{{pc.style}}` `{{pc.role}}` |
| `handout-assign` | `{{pc.handoutTitle}}` `{{pc.handoutText}}`(本文) `{{pc.handout}}`(項目の行も含む全文) `{{pc.recommendStyle}}` `{{pc.connection}}` `{{pc.suit}}` `{{pc.ps}}` |

### `handout-assign` の2段目

パーツに `"phase": 2` を書くと、`ASSIGN // PCn` ボタンを押した後に出る(配役の公開)。
書かないパーツは最初から出る。2段目の `delayMs` はボタンを押した時点から数える。
1段目にハンドアウト本文、2段目に `assign-reveal` を置くのが基本。2段は同じ画面に重なって残るので、場所を分ける。

## 7. 格好よくするコツ

- 色は3色まで(地の色、文字の色、差し色1つ)。
- 文字の大きさの差をはっきりつける(題字60〜84、添え書き13〜18で字間8〜16)。
- 全部を同時に出さない。`delayMs` を 0 → 300 → 1100 → 1800 のようにずらす。全体で4秒以内。
- 余白を残す。パーツは5〜12個で足りる。
- 映画風: 上下に黒帯(`rectangle` を `y:0 h:82` と `y:638 h:82`)、`vignette`、明朝、金 `#c9a45c` と象牙色 `#efe9dc`。

## 8. 例

### 8.1 タイトル(映画風)

```json
{
  "type": "tnx-act-layout", "version": 1, "frame": "title",
  "layout": {
    "version": 1,
    "canvas": {
      "width": 1280, "height": 720,
      "background": { "kind": "gradient", "from": "#07090f", "to": "#1d1420", "angle": 160 },
      "camera": { "fromScale": 1, "toScale": 1.05, "durationMs": 9000 },
      "transition": { "kind": "fade-black", "durationMs": 700, "color": "#000000" }
    },
    "parts": [
      { "type": "effect", "x": 0, "y": 0, "w": 1280, "h": 720, "props": { "kind": "vignette", "color": "#000000", "opacity": 0.9 } },
      { "type": "text", "x": 240, "y": 230, "w": 800, "h": 40, "props": { "text": "TOKYO N◎VA THE AXLERATION", "fontSize": 14, "color": "#8d877a", "align": "center", "font": "serif", "letterSpacing": 10 }, "animation": { "delayMs": 200, "durationMs": 1200 } },
      { "type": "title", "x": 60, "y": 290, "w": 1160, "h": 110, "props": { "text": "{{act.title}}", "fontSize": 68, "color": "#efe9dc", "align": "center", "font": "serif", "letterSpacing": 8, "textAnim": "converge", "textAnimCharMs": 120 }, "animation": { "delayMs": 600, "durationMs": 1400 } },
      { "type": "shape", "x": 440, "y": 430, "w": 400, "h": 1, "props": { "shape": "rectangle", "color": "#c9a45c", "opacity": 1 }, "animation": { "delayMs": 1500, "durationMs": 900 } },
      { "type": "text", "x": 240, "y": 455, "w": 800, "h": 40, "props": { "text": "RULER　{{act.ruler}}", "fontSize": 18, "color": "#efe9dc", "align": "center", "font": "serif", "letterSpacing": 6 }, "animation": { "delayMs": 2000, "durationMs": 900 } },
      { "type": "shape", "x": 0, "y": 0, "w": 1280, "h": 82, "props": { "shape": "rectangle", "color": "#000000", "opacity": 1 }, "animation": { "kind": "none" } },
      { "type": "shape", "x": 0, "y": 638, "w": 1280, "h": 82, "props": { "shape": "rectangle", "color": "#000000", "opacity": 1 }, "animation": { "kind": "none" } }
    ]
  }
}
```

### 8.2 ハンドアウトと配役(2段)

```json
{
  "type": "tnx-act-layout", "version": 1, "frame": "handout-assign",
  "layout": {
    "version": 1,
    "canvas": { "width": 1280, "height": 720, "background": { "kind": "color", "value": "theme:bg" } },
    "parts": [
      { "type": "effect", "x": 0, "y": 0, "w": 1280, "h": 720, "props": { "kind": "grid", "color": "theme:cyan", "opacity": 0.12 } },
      { "type": "badge", "x": 60, "y": 60, "w": 320, "h": 52, "props": { "text": "HANDOUT // PC{{pc.number}}", "fontSize": 22, "color": "theme:bg", "backgroundColor": "theme:gold" } },
      { "type": "title", "x": 60, "y": 135, "w": 640, "h": 90, "props": { "text": "{{pc.handoutTitle}}", "fontSize": 40, "color": "theme:cyan" }, "animation": { "kind": "slide-right", "delayMs": 200 } },
      { "type": "text", "x": 60, "y": 245, "w": 640, "h": 410, "props": { "text": "{{pc.handoutText}}", "fontSize": 22, "lineHeight": 1.8, "color": "theme:text" }, "animation": { "delayMs": 500 } },
      { "type": "block", "x": 740, "y": 60, "w": 480, "h": 600, "props": { "kind": "assign-reveal", "accentColor": "theme:gold" }, "phase": 2 }
    ]
  }
}
```

### 8.3 最後の画面(全員のポスター)

```json
{
  "type": "tnx-act-layout", "version": 1, "frame": "finale",
  "layout": {
    "version": 1,
    "canvas": { "width": 1280, "height": 720, "background": { "kind": "gradient", "from": "#07090f", "to": "#1d1420", "angle": 160 } },
    "parts": [
      { "type": "title", "x": 60, "y": 60, "w": 1160, "h": 90, "props": { "text": "{{act.title}}", "fontSize": 56, "color": "#efe9dc", "align": "center", "font": "serif", "gradientText": true, "gradientColor": "#c9a45c" } },
      { "type": "block", "x": 90, "y": 180, "w": 1100, "h": 420, "props": { "kind": "cast-lineup", "look": "poster", "accentColor": "#c9a45c", "staggerMs": 300 }, "animation": { "kind": "slide-up", "delayMs": 800, "durationMs": 900 } },
      { "type": "text", "x": 140, "y": 630, "w": 1000, "h": 40, "props": { "text": "RULER　{{act.ruler}}", "fontSize": 18, "color": "#efe9dc", "align": "center", "font": "serif", "letterSpacing": 6 }, "animation": { "delayMs": 1800 } }
    ]
  }
}
```

## 9. 出力前の確認

間違った値は、エラーにならず **黙って既定値になる** ことがある。出力前に次を確かめる。

- [ ] JSONとして正しい(コメント・末尾カンマなし)
- [ ] `type` は `title` `text` `cast` `decoration` `badge` `quote` `shape` `effect` `block` のどれか(`image` は不可)
- [ ] 項目名と値は、このマニュアルにある綴りのまま(CSSの書き方や独自の項目は無視される)
- [ ] パーツは30個以内
- [ ] 画面(1280×720)からはみ出していない。文字が入る大きさがある
- [ ] その場面で使える変数だけを使っている

## 10. 読み込み方(人がやること)

1. アクト紹介生成画面の「演出の構成」で、その場面を「カスタム」にして「レイアウトを編集」を開く
2. 「JSON読み込み」で、AIの出力を保存した `.json` ファイルを選ぶ(1場面につき1ファイル。20万文字まで)
3. プレビューで確認し、反映する

## 依頼文の例

> 添付のマニュアルに従って、アクト紹介の `title` の場面のJSONを作ってください。
> 雰囲気: (例: 雨の夜のハードボイルド。青と白。静かに始まる)
> 出力はJSONだけにしてください。

直してほしい時は「題字をもっと大きく」「出るのを遅く」のように言う。
