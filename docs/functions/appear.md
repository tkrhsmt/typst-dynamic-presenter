---
title: fx.appear
function: appear
chapter: reference
family: helpers
description: 指定した回数だけ送った後から本文を見せる、初期版原稿用の関数です。
---

## 書式

```text
fx.appear(step: 1, body)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `step` | 名前付き・1以上の整数、`1` | `step: 2` は送り操作2回の後、つまり段階3から最終段階まで。 |
| `body` | 位置・必須。コンテンツまたは CeTZ 描画配列 | 本文は `[測定値]`、式は `[$ T = 2 pi $]`。CeTZ では `circle((0, 0), radius: .3)` のような描画列を渡す。 |

## 戻り値と描画

`fx.uncover` と同様の段階指定コンテンツを返し、出現前も場所を確保します。`fx.appear(step: 2)[結果]` は `fx.uncover("3-")[結果]` と同じ表示です。

## 実行例

```typst
{% include_relative examples/appear.typ %}
```

[この原稿をダウンロード](examples/appear.typ){: download="appear.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present appear.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/appear.html" title="fx.appear の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測ノート」。後続2行分の場所を確保。 |
| 2 | 「測定開始」が現れる。 |
| 3 | 「測定開始」を残し「記録完了」が現れる。 |

通常 PDF は3ページ。handout は3行を収めた1ページです。
