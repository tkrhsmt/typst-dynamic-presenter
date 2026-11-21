---
title: fx.item-by-item-fn
function: item-by-item-fn
chapter: reference
family: variants
description: リストを1項目ずつ表示し、現在の項目と以前の項目の書式を個別に指定します。
---

## 書式

```text
fx.item-by-item-fn(fn, cont, start: auto, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `fn` | 位置・必須。関数、プリセット名の文字列、または `none` | `(time, it) => if time == 0 { strong(it) } else { it }`。`time` は現在が0、既出は負、これからは正。`it` は項目の内容で、戻り値が書式付き項目。`none` は通常表示。 |
| `cont` | 位置・必須。コンテンツ | `[- 温度 ...]` などの箇条書き、番号付きリスト、用語リスト。記述順に1項目ずつ対象になる。 |
| `start` | 名前付き・`auto`、整数、数値文字列、ラベルまたは単一点を示すウェイポイント辞書。既定は `auto` | `start: 2`、`start: "2"`、`start: get-first(<結果>)`。`auto` は現在の pause 位置。範囲や `from-wp`・`until-wp` は開始点に使えない。 |
{% include variant-arguments.md %}

## 戻り値と描画

書式を付けた項目列を段階に応じて組版するコンテンツを返します。使用できる文字列プリセットは `"current-bold"`、`"current-highlight"`、`"past-faded"`、`"past-progressive-faded"`。同名の `item-by-item-functions` の関数なら、例えば `item-by-item-functions.current-bold.with(weight: "heavy")` のように調整できます。

## 実行例

```typst
{% include_relative examples/item-by-item-fn.typ %}
```

[この原稿をダウンロード](examples/item-by-item-fn.typ){: download="item-by-item-fn.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present item-by-item-fn.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/item-by-item-fn.html" title="fx.item-by-item-fn の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測」が太字。 |
| 2 | 「観測」は通常の太さになり、新しい「比較」が太字。 |
| 3 | 3項目がそろい、新しい「記録」が太字。 |

通常 PDF は3ページ。handout は全項目がそろい、「記録」が太字の1ページです。
