---
title: fx.alternatives-fn
function: alternatives-fn
chapter: reference
family: variants
description: 段階番号を引数として関数を呼び、段階ごとの本文を生成します。
---

## 書式

```text
fx.alternatives-fn(fn, start: 1, end: none, count: none,
  position: bottom + left, stretch: false, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `fn` | 位置・必須。関数 `int => content` | `i => [試行 #i]`。引数は実際の段階番号。`start: 2` なら最初に使う値は2。 |
| `start` | 名前付き・整数、`1` | `start: 2` なら段階1は空で、段階2から候補を選ぶ。 |
| `end` | 名前付き・整数または `none`、`none` | 終端を含まない。`start: 2, end: 4` が生成するのは2と3。両方指定した場合は `end` を使う。 |
| `count` | 名前付き・整数または `none`、`none` | `count: 2` は開始番号から2個。`end` と `count` は少なくとも一方を指定する。 |
| `position` | 名前付き・配置、`bottom + left` | `position: center` は確保した領域の中央に候補を置く。`stretch: true` のときに有効。 |
| `stretch` | 名前付き・真偽値、`false` | `true` は全候補を測定し、最大幅・最大高さを確保。`false` は選んだ候補の自然な寸法を使う。 |
{% include variant-arguments.md %}

## 戻り値と描画

段階番号をキーとする候補を持ったコンテンツを返します。Touying 0.8.0 は終端番号をスライドの必要段階数にも使うため、生成範囲の直後にこの関数が空になる段階があります。その段階に見せたい内容も原稿で指定できます。

## 実行例

```typst
{% include_relative examples/alternatives-fn.typ %}
```

[この原稿をダウンロード](examples/alternatives-fn.typ){: download="alternatives-fn.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present alternatives-fn.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/alternatives-fn.html" title="fx.alternatives-fn の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測ノート」。候補はまだない。 |
| 2 | 「試行 2」。 |
| 3 | 「試行 3」。 |
| 4 | 生成範囲を過ぎ、「記録終了」が見える。 |

通常 PDF は4ページ。handout には最終状態の「観測ノート」「記録終了」が載ります。
