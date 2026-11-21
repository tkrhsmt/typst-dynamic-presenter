---
title: fx.touying-diagram
function: touying-diagram
chapter: reference
family: helpers
description: Touying の段階指定を含む図を組版し、CeTZ の名前付き描画をブラウザで動かします。
---

## 書式

```text
fx.touying-diagram(package, body, morph: false, ..options)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `package` | 位置・必須。モジュール | `#import "@preview/cetz:0.5.3"` の後に `cetz` を渡す。その他の対応パッケージは Touying の連携処理を使う。 |
| `body` | 位置・描画配列または `none` | `{ import cetz.draw: *; circle((1, 1), radius: .3) }` のような描画列。`(fx.only(...),)` の末尾のコンマで段階指定を配列に入れる。 |
| `morph` | 名前付き・真偽値、`false` | `morph: true` で CeTZ のトップレベル描画の `name:` をオブジェクトキーにする。同じキーの位置・大きさを補間する境界も指定。 |
| `bindings` | 名前付き・辞書、省略時は自動選択 | `bindings: (reduce: m => m.canvas, cover: m => m.draw.hide.with(bounds: true))` のようにパッケージから関数を得る。明示すると Touying 標準の連携経路に渡す。この経路では `morph` による自動の名前付けは行わない。 |
| `label` | 名前付き・文字列、ラベル、または `none`、`none` | `label: "orbit"` は Touying が図の reducer に記録する識別名。図形単位の `name:` は描画コマンド側に書く。 |
| `..options` | 名前付き・描画先が受け取る引数 | `length: 9mm` などを CeTZ の `canvas` に渡す。他パッケージの場合の引数はその描画先に従う。 |

### CeTZ 0.5.3 のキャンバスに渡せる引数

| 引数 | 型・既定値 | 指定例と働き |
| --- | --- | --- |
| `length` | 長さ、`1cm` | `length: 12mm` なら座標の1単位が12 mm。 |
| `x`・`y`・`z` | 各軸とも数値またはベクトル、`1.0` | `x: 2` は x 方向の単位を2倍にする。各軸に基底ベクトルも指定できる。 |
| `baseline` | `none`、数値、長さまたは座標、`none` | `baseline: 0` は原点の高さを基準線にして行内に配置。省略時はブロック。 |
| `debug` | 真偽値、`false` | `debug: true` で描画要素の境界を表示。 |
| `background` | 色または `none`、`none` | `background: white` はキャンバスの背景を白くする。 |
| `stroke` | 線指定または `none`、`none` | `stroke: 1pt + blue` はキャンバスの外枠に適用。 |
| `padding` | 数値・長さ、配列、辺を指定する辞書、または `none`。既定は `none` | `padding: .2` は全辺に座標単位で余白を取る。`(0.2, 0.5)` は縦・横の順。 |

## 戻り値と描画

図を段階ごとに構成する Touying のコンテンツを返します。CeTZ は解決済みの描画配列からキャンバスを組版します。`morph: true` の動的出力では同名の円やグループが対応し、`group(name: "node", { ... })` なら子要素をまとめて動かせます。

## 実行例

```typst
{% include_relative examples/touying-diagram.typ %}
```

[この原稿をダウンロード](examples/touying-diagram.typ){: download="touying-diagram.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present touying-diagram.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/touying-diagram.html" title="fx.touying-diagram の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 枠の左に小さい青い円。 |
| 2 | 枠を保ったまま、同じ point の円が右に移動し拡大。 |

通常 PDF は2ページ。handout は右側の大きな円を描いた1ページです。
