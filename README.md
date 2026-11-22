# Typst Dynamic Presenter

Touying で書いたスライドを、プロジェクタ用の HTML に変換します。数式・図・文字は Typst が組版した SVG のまま投影されます。画面切り替えと段階表示はスライドの `.typ` に記述します。

**[日本語ドキュメント（GitHub Pages）](https://tkrhsmt.github.io/typst-dynamic-presenter/)** — ダウンロードできる入門原稿、CLI・関数のリファレンス、投影中の操作、変換の仕組みを掲載しています。

## インストールして変換する

原稿を変換する PC に Python 3.9 以上、Typst CLI 0.15 以上、pipx を用意します。配布された wheel ファイルがあるディレクトリで、一度だけインストールします。

```sh
pipx install ./typst_dynamic_presenter-0.5.0-py3-none-any.whl
```

以前の版を pipx で導入済みの場合は、上のコマンドに `--force` を付けて更新します。

ソースからインストールする場合は、リポジトリのルートで `pipx install .` を実行します。既存の Python 仮想環境では `python -m pip install .` でも使えます。インストール後、どのディレクトリからでも原稿のパスを指定できます。pipx でインストールしたコマンドが見つからない場合は `pipx ensurepath` を実行し、ターミナルを開き直してください。

```sh
typst-present ~/slides/talk.typ
typst-present ~/slides/talk.typ --build-only -o talk.html
```

1行目は原稿の隣に `talk.html` を作ってブラウザで開きます。2行目は現在のディレクトリに HTML を書き出します。Typst のプロジェクトルートは既定で原稿のあるディレクトリです。親ディレクトリで管理している共通の図やフォント定義を読み込む場合は、例えば `typst-present ~/slides/src/talk.typ --root ~/slides` と指定できます。

## デモを再生する

このリポジトリのデモは次のコマンドで開けます。ソースから直接試す場合は、従来どおり `python3 present.py demo.typ` も使えます。

```sh
typst-present demo.typ
```

ブラウザで `demo.html` が開きます。**G** で4枚のスライド一覧を開けます。**F** で全画面にし、**→** を5回押すと、オブジェクトの変形 → 表示 → フェード → プッシュ → 単語の変形を順に確認できます。**←** で各段階を戻れます。

生成した HTML は単体で別の PC にコピーして開けます。オフラインで投影でき、投影先へのフォントや Typst のインストールも不要です。原稿を変更したら同じコマンドで再生成します。デモの初回コンパイル時には Typst が Touying 0.8.0 と CeTZ 0.5.3 を取得します。デモの日本語フォントは `demo.typ` の `set text` で変更できます。

```sh
# ブラウザを起動せず、出力先を指定してビルド
typst-present demo.typ --build-only -o build/talk.html

# 同じ原稿から、HTML の各段階に対応する6ページの静的 PDF を作成
typst compile demo.typ
```

## 自分のスライドで使う

投影用の効果を使う原稿には、同梱の `presenter.typ` を次のコマンドで配置します。ディレクトリを省略すると現在のディレクトリが対象です。すでに同じファイルがあるプロジェクトは、そのまま変換できます。原稿を他の人に渡すときは、このファイルも一緒に渡してください。

```sh
typst-present --init ~/slides
```

Touying とテーマを読み込んだ後、拡張する関数を同名でインポートします。

```typst
#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#import fx: pause, uncover, only
#show: simple-theme.with(aspect-ratio: "16-9")

#slide[
  最初から見える説明。

  #uncover("2-", animation: "fade", duration: 600)[2段階目から見える説明。]

  #only(2)[2段階目だけの注釈。]

  #pause()
  最初のクリックで表示。

  #pause(animation: "fade")
  次のクリックでフェード。
]
```

**既存の原稿で裸の `#pause` を使い続ける場合**は、上のインポートを `#import fx: uncover, only` にします。従来の箇所はそのままで、効果を付けたい箇所に `#fx.pause(animation: "fade")` と書けます。Touying 本体の `pause` はマーカー値、拡張版の `pause` は引数を取る関数なので、拡張版を直接インポートしたときは引数なしでも `#pause()` と書きます。

### 段階表示と PDF

段階番号は Touying と共通で、スライドに到着した時点が **1**、最初の送り操作の後が **2** です。

| 原稿での指定 | 動作 |
| --- | --- |
| `#pause()` | 以降の内容を次の段階で表示します。 |
| `#pause(animation: "fade")` | 次の段階への切り替えをクロスフェードします。 |
| `#uncover("2-", animation: "fade")[内容]` | 初めから場所を確保し、段階2で対象をフェードインします。段階3以降も表示が続きます。 |
| `#only((2, 4), animation: "fade")[内容]` | 段階2と4でそれぞれフェードインします。それ以外の段階では対象の場所を詰めます。 |

`only` と `uncover` は Touying の可視範囲、相対指定、ウェイポイントをそのまま使います。`animation` の既定値は `"appear"` です。`"fade"` は表示開始時に働き、同じ要素が表示され続ける間は再生を繰り返しません。`duration` の単位はミリ秒で、フェードの既定は 450 ms です。

通常の `typst compile` は各段階を独立した PDF ページとして出力します。配布用にまとめる場合はテーマに `config-common(handout: true)` を渡します。Touying の既定では各スライドの最終段階が採用され、途中だけの `only` の注釈は配布版から外れます。

原稿内で `config-common(handout: sys.inputs.at("handout", default: "false") == "true")` と設定すると、`typst compile --input handout=true talk.typ handout.pdf` で配布版に切り替えられます。

### alternatives の候補を変形・フェードする

Touying とテーマを読み込んだ後、使いたい関数を `presenter.typ` から同名でインポートします。次の例では、1回の送り操作で上段の文がクロスフェードし、下段の「地球」と「月」が場所を入れ替えます。

```typst
#import "presenter.typ" as fx
#import fx: alternatives

#slide[
  #alternatives(animation: "fade", duration: 700)[観測を始める][結果を比較する]

  #alternatives(start: 1, animation: "morph-words")[
    #fx.words(("地球", "から", "月", "へ"))
  ][
    #fx.words(("月", "から", "地球", "へ"))
  ]
]
```

| 関数 | 効果が働くタイミング |
| --- | --- |
| `alternatives`、`alternatives-match`、`alternatives-fn`、`alternatives-cases` | 選択中の候補が替わるとき。最後の候補を表示し続ける間は再生しません。 |
| `effect`、`animate`、`animate-hidden`、`animate-removed` | 指定した書式や表示状態、`swap` の内容が切り替わるとき。 |
| `item-by-item`、`item-by-item-fn` | 項目が増減する段階で、リストの状態を切り替えるとき。 |

これらの関数には `animation: "appear"`（既定）、`"fade"`、`"morph-objects"`、`"morph-words"` を指定できます。変形は既定で 650 ms、フェードは 450 ms です。`"morph-objects"` は両方の候補にある同名の `fx.object` や CeTZ の図形を対応づけます。どちらの候補にも名前がない場合は、各候補全体を1つのオブジェクトとして位置と大きさを変えます。単語の対応には `fx.words` または `fx.word` を使います。

効果は対象の部分にかかり、前の段階に戻ると逆向きに再生します。同じ段階で複数の変形領域の並び順も替える場合は、それぞれの関数に `key: "図A"` のような個別の名前を指定します。同じ境界に `#pause(animation: ...)` で画面全体の切り替えを指定した場合は、その切り替えを優先します。`start`、`repeat-last`、`at`、`stretch` と PDF・handout の段階選択は Touying が処理します。

リポジトリのルートで `typst-present examples/alternatives.typ --root .` を実行すると、単語の入れ替え、CeTZ の円の移動・拡大、条件分岐、箇条書きの例を順に試せます。既存の原稿で使うには、原稿が読み込む `presenter.typ` も更新してください。wheel から新版を取り出すには `typst-present --init 新しいディレクトリ` を使えます。

### 画面切り替え

| 効果 | スライド間の指定 | 対象 |
| --- | --- | --- |
| 変形（オブジェクト） | `#fx.transition("morph-objects")` | 両方のスライドにある同じ名前の図形・数式・画像の位置とサイズを補間します。 |
| 変形（単語） | `#fx.transition("morph-words")` | 両方のスライドの `#fx.words(...)` に含まれる同じ単語を動かします。 |
| プッシュ | `#fx.transition("push", direction: "left")` | 2枚をまとめて指定方向へ動かします。方向は `left`・`right`・`up`・`down` です。 |

スライド間の効果は切り替え先に1つ置きます。同じスライドの段階間にも、例えば `#pause(animation: "morph-objects", duration: 800)` と書けます。変形とプッシュの既定は 650 ms です。OS の「視差効果を減らす」が有効な場合は、同じ順序で即座に切り替えます。

通常の Typst 要素には `#fx.object("名前")[内容]` で対応する名前を付けます。図柄の違いと対応のない要素はクロスフェードします。英語の単語は `#fx.words("we shape words")` の空白で、日本語は `#fx.words(("地球", "から", "月"))` の配列で区切ります。重複する語は出現順に対応します。表記の異なる語を対応させるには `#fx.word("同じキー")[表示する語]` を使います。

### CeTZ キャンバスの一部分を動かす

同名の `touying-diagram` をインポートし、`morph: true` を指定すると、CeTZ の `name:` が変形の対応に使われます。以下は上のサンプル原稿に追加できるスライドです。最初のクリックで青い点が移動・拡大し、次のクリックで線だけがフェードインします。枠は固定されたままです。

```typst
#import "@preview/cetz:0.5.3"
#import fx: touying-diagram

#slide[
  #touying-diagram(cetz, morph: true, {
    import cetz.draw: *
    rect((0, 0), (5, 2))
    (only(1, circle((1, 1), radius: .2, fill: blue, name: "point")),)
    (pause(animation: "morph-objects"),)
    (only("2-", circle((3, 1), radius: .45, fill: blue, name: "point")),)
    (uncover("3-", animation: "fade", line((1, .3), (3, .3))),)
  })
]
```

Touying の描画コマンドは CeTZ の配列に `(only(...),)` のように入れます。複数のパスや文字を一緒に動かすときは、トップレベルの `group(name: "名前", {...})` にまとめます。名前は他のキャンバスも含めて同じページ内で一意にします。特定の描画だけに明示的にキーを付ける場合は、CeTZ のコマンド列を `fx.object("キー", {...})` で囲めます。

### 投影中の操作

| 操作 | キー・入力 |
| --- | --- |
| 次の段階・スライド | →、↓、Space、Enter、Page Down、画面クリック |
| 前の段階・スライド | ←、↑、Backspace、Page Up |
| スライド一覧 | G、または操作バーのページ表示をクリック。サムネイルをクリックするか、矢印キーで選んで Enter。Esc で閉じる |
| スライド番号で移動 | 発表中に番号を入力して Enter。選んだスライドの最初の段階から再開 |
| 前・次のスライドの先頭へ | Shift＋←・Shift＋→ |
| 最初・最後の状態 | Home・End |
| レーザーポインタ | P で赤い点の表示・非表示を切り替え。初期設定は表示 |
| スポットライト | S でカーソルの周囲だけを明るく表示。もう一度 S で解除 |
| 円形ルーペ | Z でポインタの周りにルーペを表示（初期倍率は2倍）。マウスで移動し、もう一度 Z または Esc で解除 |
| ポインタ・スポットライト・ルーペの大きさ | 画面下端の操作バーで「サイズ」を開き、各スライダーをドラッグ。ルーペは直径と拡大倍率を個別に調整可能 |
| 全画面の切り替え | F（Esc で解除） |
| 操作ボタンを表示 | 画面下端にポインタを移動、または下端をタップ |

レーザーポインタ、スポットライト、円形ルーペは画面下端のボタンでも切り替えられます。赤い点を隠してもスポットライトとルーペはマウスに追従します。既存の HTML にこれらの操作を反映するには、更新した `typst-present` で原稿を再変換してください。

## 参考

投影画面を Typst 原稿から生成する構成は [typdeck](https://github.com/3w36zj6/typdeck) を参考にしています。段階表示と図の組み合わせについては [Touying の CeTZ 連携例](https://touying-typ.github.io/docs/integration/cetz) も参照できます。

## テスト

`python3 -m unittest discover -s tests` でコンパイルと静的出力を検証できます。`CHROMIUM` 環境変数に Chrome・Chromium・Brave の実行ファイルを指定すると、変形途中の座標、フェードの不透明度、プッシュの向き、連続操作もブラウザで検証します。

インストールした CLI を対象にする場合は `TYPST_PRESENT_CLI=typst-present python3 -m unittest discover -s tests` を使います。

## CLI を配布する

リポジトリのルートで `python3 -m pip wheel --no-deps . -w dist` を実行すると、`dist/` に Python wheel ができます。この1ファイルに CLI、プレーヤーの HTML・CSS・JavaScript、原稿用の `presenter.typ` が入っています。完成したスライドの投影だけが目的なら、生成した HTML を渡すだけで再生できます。
