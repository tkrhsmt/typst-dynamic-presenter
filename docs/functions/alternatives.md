---
title: fx.alternatives
function: alternatives
chapter: reference
family: variants
description: 文章、式、図などの候補を順番に入れ替えます。切り替わる範囲を候補の中に限定できます。
---

## 書式

```text
fx.alternatives(..bodies, start: auto, repeat-last: true, at: none,
  position: bottom + left, stretch: false, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `..bodies` | 位置・可変長。1個以上の本文。CeTZ 内では描画配列 | `[観測][予測]` と続けると第1候補、第2候補。関数形式で `([観測], [予測])` のように位置引数に並べてもよい。 |
| `start` | 名前付き・整数または `auto`、`auto` | `start: 2` は段階2から1候補ずつ。`auto` は記述位置の pause の進行に合わせる。 |
| `repeat-last` | 名前付き・真偽値、`true` | 順番指定で `true` は最後の候補を後続段階にも残す。`false` は最後の指定段階を過ぎると空になる。 |
| `at` | 名前付き・配列または `none`、`none` | `at: (<仮説>, <結果>)` は宣言済みのウェイポイント等の範囲を候補ごとに割り当てる。個数を本文数とそろえる。指定時はこの割り当てを使用し、最後がラベルで `repeat-last: true` なら以降にも残す。 |
| `position` | 名前付き・配置、`bottom + left` | `position: center` は確保した領域の中央に候補を置く。`stretch: true` のときに有効。 |
| `stretch` | 名前付き・真偽値、`false` | `true` は全候補を測定し、最大幅・最大高さを確保。`false` は選んだ候補の自然な寸法を使う。 |
{% include variant-arguments.md %}

## 戻り値と描画

選択規則を持つ Touying コンテンツを返します。有効な候補を1つ描き、同じ候補が続く間は動きを繰り返しません。前の候補へ戻ると局所効果も逆向きに再生します。

## 実行例

```typst
{% include_relative examples/alternatives.typ %}
```

[この原稿をダウンロード](examples/alternatives.typ){: download="alternatives.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present alternatives.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/alternatives.html" title="fx.alternatives の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測日誌」のみ。 |
| 2 | 「準備中」が現れる。 |
| 3 | 同じ領域で「準備中」から「記録済み」へ700 msで切り替わる。 |
| 4 | 「記録済み」を保ち、「次の試行へ」が加わる。 |

通常 PDF は4ページ。handout は「記録済み」「次の試行へ」が見える1ページです。
