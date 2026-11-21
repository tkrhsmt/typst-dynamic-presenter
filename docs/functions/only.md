---
title: fx.only
function: only
chapter: reference
family: helpers
description: 指定した段階だけ本文を組版します。範囲外では本文が占める場所も詰まります。
---

## 書式

```text
fx.only(visible-subslides, body, animation: "appear", duration: 450)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `visible-subslides` | 位置・必須。整数、文字列、配列、ラベル、ウェイポイント辞書、`auto` | `2` は段階2のみ、`"2-"` は2以降、`(2, 4)` は2と4。`"h"`・`auto` は記述位置の段階。`<結果>` や `from-wp(<結果>)` でウェイポイントを参照。 |
| `body` | 位置・必須。コンテンツまたは CeTZ 描画配列 | 本文は `[測定値]`、式は `[$ T = 2 pi $]`。CeTZ では `circle((0, 0), radius: .3)` のような描画列を渡す。 |
| `animation` | 名前付き・文字列、`"appear"` | `"appear"` は即時表示、`"fade"` は表示範囲に入るときだけフェードイン。 |
| `duration` | 名前付き・0以上の整数、`450` | `duration: 700` は700 msのフェード。`0` は即時。 |

## 戻り値と描画

Touying が段階ごとに評価するコンテンツを返します。表示時は本文、範囲外は空です。HTML のフェードは前進して表示が始まるときに働き、範囲を外れるとその場で消えます。

## 実行例

```typst
{% include_relative examples/only.typ %}
```

[この原稿をダウンロード](examples/only.typ){: download="only.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present only.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/only.html" title="fx.only の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「観測」「終了」。注釈の幅が詰まる。 |
| 2 | 間に「（再測定）」が600 msで現れ、「終了」が右へ移る。 |
| 3 | 注釈が消え、末尾に「。」が付く。 |

通常 PDF は3ページ。handout は注釈を含まない最終状態の1ページです。
