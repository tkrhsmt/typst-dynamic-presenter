---
title: fx.animate
function: animate
chapter: reference
family: variants
description: 表示、非表示、本文の交換、書式変更を段階ごとの規則で組み合わせます。
---

## 書式

```text
fx.animate(body, effects: (), alignment: top + left,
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

規則に従って組版するコンテンツを返します。既定状態は本文を表示（優先度0）。交換に `stretch: true` があれば各状態で必要な幅と高さを確保します。規則が空なら元の本文が出ます。

## 実行例

```typst
{% include_relative examples/animate.typ %}
```

[この原稿をダウンロード](examples/animate.typ){: download="animate.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present animate.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/animate.html" title="fx.animate の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 既定色の「仮の値」。 |
| 2 | 青色の「仮の値」。 |
| 3 | 交換と書式が同時に有効になり、青色の「確定」が現れる。 |

通常 PDF は3ページ。handout は青色の「確定」の1ページです。
