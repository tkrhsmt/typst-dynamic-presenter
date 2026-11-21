---
title: fx.transition
function: transition
chapter: reference
family: helpers
description: 次のスライドへ入る境界に、図形の変形、単語の変形、またはプッシュを設定します。
---

## 書式

```text
fx.transition(effect, direction: "left", duration: 650)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `effect` | 位置・必須。文字列 | `"push"` は両画面をまとめて移動。`"morph-objects"` は同じオブジェクトキー、`"morph-words"` は同じ単語キーの位置と大きさを補間。 |
| `direction` | 名前付き・文字列、`"left"` | `"left"`・`"right"`・`"up"`・`"down"`。プッシュ時に元の画面が出ていく方向。逆送りでは反転する。 |
| `duration` | 名前付き・0以上の整数、`650` | `duration: 900` は900 ms。`0` は即時。 |

## 戻り値と描画

HTML 用の組版では切り替え先の第1段階に不可視の境界マーカーを返します。通常の PDF 用では `none` です。スライドの中に1つ置きます。変形では移動に合わせて新旧の絵柄も切り替わります。

## 実行例

```typst
{% include_relative examples/transition.typ %}
```

[この原稿をダウンロード](examples/transition.typ){: download="transition.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present transition.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/transition.html" title="fx.transition の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1枚目 | 「観測前」。 |
| 2枚目へ送る | 前の画面が上へ出て、下から「観測後」が入る。 |
| 1枚目に戻る | 逆方向に動いて「観測前」に戻る。 |

通常 PDF・handout ともに2ページで、各ページには到着後の文字が載ります。
