---
title: fx.alternatives-cases
function: alternatives-cases
chapter: reference
family: variants
description: 指定範囲が何番目のケースかを関数に渡して本文を作ります。
---

## 書式

```text
fx.alternatives-cases(cases, fn, position: bottom + left,
  stretch: false, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `cases` | 位置・必須。段階の指定を並べた配列 | `("1, 3", "2")` は0番のケースを段階1と3、1番を段階2に割り当てる。重複は先に一致した方が優先。ウェイポイントは `alternatives(at: ...)` を使う。 |
| `fn` | 位置・必須。関数 `int => content` | `i => ("観測", "予測").at(i)`。渡されるのは0始まりのケース番号。 |
| `position` | 名前付き・配置、`bottom + left` | `position: center` は確保した領域の中央に候補を置く。`stretch: true` のときに有効。 |
| `stretch` | 名前付き・真偽値、`false` | `true` は全候補を測定し、最大幅・最大高さを確保。`false` は選んだ候補の自然な寸法を使う。 |
{% include variant-arguments.md %}

## 戻り値と描画

ケースごとの関数出力を表示する Touying コンテンツを返します。一致しない段階は空です。同じ範囲の間は同じ候補が表示されます。

## 実行例

```typst
{% include_relative examples/alternatives-cases.typ %}
```

[この原稿をダウンロード](examples/alternatives-cases.typ){: download="alternatives-cases.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present alternatives-cases.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/alternatives-cases.html" title="fx.alternatives-cases の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | ケース0なので「観測」。 |
| 2 | ケース1なので「予測」。 |
| 3 | 再びケース0の「観測」。 |

通常 PDF は3ページ。handout は「観測」の1ページです。
