---
title: fx.uncover
function: uncover
chapter: reference
family: helpers
description: 段階に応じて本文を見せます。既定では隠している間も本文の場所を確保します。
---

## 書式

```text
fx.uncover(visible-subslides, body, cover-fn: auto, animation: "appear", duration: 450)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `visible-subslides` | 位置・必須。整数、文字列、配列、ラベル、ウェイポイント辞書、`auto` | `2` は段階2のみ、`"2-"` は2以降、`(2, 4)` は2と4。`"h"`・`auto` は記述位置の段階。`<結果>` や `from-wp(<結果>)` でウェイポイントを参照。 |
| `body` | 位置・必須。コンテンツまたは CeTZ 描画配列 | 本文は `[測定値]`、式は `[$ T = 2 pi $]`。CeTZ では `circle((0, 0), radius: .3)` のような描画列を渡す。 |
| `cover-fn` | 名前付き・関数または `auto`、`auto` | `cover-fn: hide` は非表示にして寸法を維持。`body => text(gray, body)` は範囲外を灰色に描く。`auto` はテーマまたは図の cover 処理。 |
| `animation` | 名前付き・文字列、`"appear"` | `"appear"` は即時表示、`"fade"` は表示範囲に入るときだけフェードイン。 |
| `duration` | 名前付き・0以上の整数、`450` | `duration: 700` は700 msのフェード。`0` は即時。 |

## 戻り値と描画

段階の指定を持つコンテンツを返します。範囲内では本文、範囲外では `cover-fn(body)` の結果を組版します。同じ表示範囲内を進む間はフェードを繰り返しません。

## 実行例

```typst
{% include_relative examples/uncover.typ %}
```

[この原稿をダウンロード](examples/uncover.typ){: download="uncover.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present uncover.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/uncover.html" title="fx.uncover の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「12」の幅を空けて「測定値：　秒」。 |
| 2 | 「12」がフェードイン。「秒」の位置は同じ。 |
| 3 | 「12」は表示を保ち、下に「記録完了」が現れる。 |

通常 PDF は3ページ。handout は「12」と「記録完了」が見える1ページです。
