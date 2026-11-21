---
title: fx.animate-hidden
function: animate-hidden
chapter: reference
family: variants
description: 本文の領域を初めから確保し、規則に合う段階でその本文を表示します。
---

## 書式

```text
fx.animate-hidden(body, effects: (), alignment: top + left,
  animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `body` | 位置・必須。コンテンツ | `[測定中]` は規則を適用する元の本文。 |
| `effects` | 名前付き・辞書または辞書の配列、`()` | `effects: (effect: "show", subslides: 2)` のように1規則を指定。複数なら `((effect: ...), (effect: ...))`。個々のキーは下表のとおり。 |
| `alignment` | 名前付き・配置、`top + left` | `alignment: center` は伸縮する交換候補が確保した領域の中央に元の本文を配置。 |
{% include variant-arguments.md %}

### effects の各フィールド

{% include animate-rules.md %}

## 戻り値と描画

`animate` に全段階の `"cover"`（優先度0）を先に加えたコンテンツを返します。既定のテーマでは指定がない段階は空欄ですが、後ろの文字の位置は保たれます。明示した `"show"` や `swap` が優先されると内容が現れます。

## 実行例

```typst
{% include_relative examples/animate-hidden.typ %}
```

[この原稿をダウンロード](examples/animate-hidden.typ){: download="animate-hidden.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present animate-hidden.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/animate-hidden.html" title="fx.animate-hidden の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「12」の場所を空けて「観測値：　秒」。 |
| 2 | 空欄に「12」が現れる。 |
| 3 | 元の空欄に戻る。「秒」の位置は保たれ、「終了」が加わる。 |

通常 PDF は3ページ。handout の「12」は空欄です。
