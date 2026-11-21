---
title: fx.effect
function: effect
chapter: reference
family: variants
description: 指定した段階だけ、元の本文に書式関数を適用します。
---

## 書式

```text
fx.effect(fn, visible-subslides, cont, is-method: false,
  animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `fn` | 位置・必須。関数 | `text.with(fill: blue)` または `body => strong(body)`。通常は本文を受け取り、表示用の本文を返す。 |
| `visible-subslides` | 位置・必須。整数、文字列、配列、ラベル、ウェイポイント辞書、`auto` | `2` は段階2のみ、`"2-"` は2以降、`(2, 4)` は2と4。`"h"`・`auto` は記述位置の段階。`<結果>` や `from-wp(<結果>)` でウェイポイントを参照。 |
| `cont` | 位置・必須。コンテンツ | `[観測結果]` は書式変更の対象。範囲外では元の本文を表示。 |
| `is-method` | 名前付き・真偽値、`false` | 通常の書式関数は `false`。`true` は Touying のメソッド用モードで、レンダー時には `fn` 自体を返す。関数値には局所アニメーションの囲みを付けない。 |
{% include variant-arguments.md %}

## 戻り値と描画

段階に応じて `fn(cont)` または `cont` を選ぶコンテンツを返します（通常モード）。`animation` は書式が切り替わる境界だけに作用します。

## 実行例

```typst
{% include_relative examples/effect.typ %}
```

[この原稿をダウンロード](examples/effect.typ){: download="effect.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present effect.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/effect.html" title="fx.effect の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 既定色の「観測結果」。 |
| 2 | 青色の「観測結果」へクロスフェード。 |
| 3 | 既定色に戻り「記録済み」が加わる。 |

通常 PDF は3ページで、青色は2ページ目だけ。handout は既定色の最終状態です。
