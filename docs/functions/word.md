---
title: fx.word
function: word
chapter: reference
family: helpers
description: 前後の画面で表記が違う語に同じキーを付け、ひと組として動かします。
---

## 書式

```text
fx.word(key, body)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `key` | 位置・必須。空でない文字列 | `"target"` のような内部名。表示したいテキストと別の値にできる。 |
| `body` | 位置・必須。コンテンツ | `[月]`、`[Moon]` など実際に見せる文字や組版済みの語。 |

## 戻り値と描画

本文を包むボックスのコンテンツを返します。HTML 用では `data-word` が付き、`"morph-words"` の境界で同じキーの語を対応付けます。同じキーが複数なら出現順に対応します。

## 実行例

```typst
{% include_relative examples/word.typ %}
```

[この原稿をダウンロード](examples/word.typ){: download="word.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present word.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/word.html" title="fx.word の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1枚目 | 左に「月」。 |
| 2枚目へ送る | 同じ moon キーを使い、右へ移動しながら「Moon」に切り替わる。 |

通常 PDF・handout ともに2ページ。キーの文字列 moon は紙面に出ません。
