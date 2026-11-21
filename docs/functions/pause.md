---
title: fx.pause
function: pause
chapter: reference
family: helpers
description: 同じスライドに次の段階を作り、その境界の切り替え方を指定します。
---

## 書式

```text
fx.pause(animation: "appear", duration: auto, direction: "left")
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `animation` | 名前付き・文字列、`"appear"` | `"appear"` は即時、`"fade"` は画面全体をフェード。`"push"` は両画面を移動。`"morph-objects"`・`"morph-words"` は一致するキーを動かす。 |
| `duration` | 名前付き・`auto` または0以上の整数、`auto` | `duration: 800` は800 ms。`auto` ならフェード450 ms、変形・プッシュ650 ms。 |
| `direction` | 名前付き・文字列、`"left"` | `"left"`・`"right"`・`"up"`・`"down"`。プッシュ時に元の画面が出ていく方向。逆送りでは反転する。 |

## 戻り値と描画

Touying の pause マーカーを含むコンテンツを返します。効果付きの HTML 用出力には次の段階への切り替え情報も加わります。呼び出しに本文は渡さず、次に見せる内容を後ろに書きます。既存の Touying の `#pause` と、関数である `#fx.pause()` は書式が異なります。

## 実行例

```typst
{% include_relative examples/pause.typ %}
```

[この原稿をダウンロード](examples/pause.typ){: download="pause.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present pause.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/pause.html" title="fx.pause の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 「測定条件」を表示。 |
| 2 | 画面全体が800 msで次の状態へ移り、「測定結果」が加わる。 |

通常 PDF は2ページ。handout は両方の文を載せた1ページです。
