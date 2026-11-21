---
title: fx.words
function: words
chapter: reference
family: helpers
description: 文字列または語の配列から、語ごとに変形できるテキストを作ります。
---

## 書式

```text
fx.words(phrase)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `phrase` | 位置・必須。文字列または空でない文字列を要素とする配列 | `"we see the moon"` は空白を保って語を切り分ける。`("地球", "から", "月")` は配列の境界で区切り、目に見える空白を加えない。 |

## 戻り値と描画

各語の文字列をそのままキーにした `word` の列を返します。文字列の空白は通常のテキストとして挿入し、配列の語間にはゼロ幅スペースを入れます。空文字列または空配列には描く語がありません。繰り返す語は出現順に対応し、別の綴りを対応付けるには `word` を使います。

## 実行例

```typst
{% include_relative examples/words.typ %}
```

[この原稿をダウンロード](examples/words.typ){: download="words.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present words.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/words.html" title="fx.words の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1枚目 | 「地球から月へ」。 |
| 2枚目へ送る | 「月」「地球」が位置を入れ替え、「月から地球へ」となる。 |

通常 PDF・handout ともに2ページ。各ページにはその語順の文を組版します。
