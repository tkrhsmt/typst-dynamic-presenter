---
title: fx.fade
function: fade
chapter: reference
family: helpers
description: 指定した回数だけ送った後で本文をフェードインする、初期版原稿用の関数です。
---

## 書式

```text
fx.fade(step: 1, duration: 450, body)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `step` | 名前付き・1以上の整数、`1` | `step: 2` は送り操作2回の後、つまり段階3から最終段階まで。 |
| `duration` | 名前付き・0以上の整数、`450` | `duration: 700` は700 msのフェード。`0` は即時。 |
| `body` | 位置・必須。コンテンツまたは CeTZ 描画配列 | 本文は `[測定値]`、式は `[$ T = 2 pi $]`。CeTZ では `circle((0, 0), radius: .3)` のような描画列を渡す。 |

## 戻り値と描画

フェード付きの `uncover` コンテンツを返します。`fx.fade(step: 2, duration: 900)[結果]` は `fx.uncover("3-", animation: "fade", duration: 900)[結果]` に対応します。場所は初めから確保します。

## 実行例

```typst
{% include_relative examples/fade.typ %}
```

[この原稿をダウンロード](examples/fade.typ){: download="fade.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present fade.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/fade.html" title="fx.fade の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「測定結果」。答えの場所は空欄。 |
| 2 | まだ空欄。 |
| 3 | 「周期は2秒」が900 msで現れる。 |

通常 PDF は3ページで、答えは3ページ目に載ります。handout は答えが見える1ページです。
