---
title: fx.animate-removed
function: animate-removed
chapter: reference
family: variants
description: 指定した段階で内容を挿入し、範囲外では領域ごと取り除きます。
---

## 書式

```text
fx.animate-removed(body, effects: (), alignment: top + left,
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

`animate` に全段階の `"remove"`（優先度0）を先に加えたコンテンツを返します。一致する表示規則がない段階は元の本文が占める幅・高さもなくなります。

## 実行例

```typst
{% include_relative examples/animate-removed.typ %}
```

[この原稿をダウンロード](examples/animate-removed.typ){: download="animate-removed.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present animate-removed.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/animate-removed.html" title="fx.animate-removed の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測結果」。間に注釈の幅はない。 |
| 2 | 「観測（仮）結果」。注釈の幅だけ後ろの文字が動く。 |
| 3 | 「観測（確定）結果」。交換した注釈の幅で組版。 |

通常 PDF は3ページ。handout は「観測（確定）結果」の1ページです。
