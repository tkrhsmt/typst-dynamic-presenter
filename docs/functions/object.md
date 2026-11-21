---
title: fx.object
function: object
chapter: reference
family: helpers
description: 図形、数式、画像、またはひとまとまりの CeTZ 描画に変形用の名前を付けます。
---

## 書式

```text
fx.object(key, body)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `key` | 位置・必須。空でない文字列 | `"target"` のような内部名。表示したいテキストと別の値にできる。 |
| `body` | 位置・必須。コンテンツまたは CeTZ 描画配列 | 本文は `[測定値]`、式は `[$ T = 2 pi $]`。CeTZ では `circle((0, 0), radius: .3)` のような描画列を渡す。 |

## 戻り値と描画

通常の本文では `box(body)` に相当するコンテンツを返します。HTML 用では `data-object` にキーが付きます。CeTZ の配列を渡すと戻り値も描画配列になり、静的出力では元の描画を返します。別の物体には、そのページ内の他のキャンバスも含め、別々のキーを使います。動かす境界に `"morph-objects"` を指定します。

## 実行例

```typst
{% include_relative examples/object.typ %}
```

[この原稿をダウンロード](examples/object.typ){: download="object.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present object.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/object.html" title="fx.object の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1枚目 | 左に小さな T。 |
| 2枚目へ送る | 同じ period キーを持つ T が右へ動き、20 pt から45 ptに拡大。 |

通常 PDF・handout ともに2ページ。各ページではその位置と大きさで T を描きます。
