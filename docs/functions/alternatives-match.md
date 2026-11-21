---
title: fx.alternatives-match
function: alternatives-match
chapter: reference
family: variants
description: 段階の範囲と候補を対応付け、最初に一致する候補を表示します。
---

## 書式

```text
fx.alternatives-match(subslides-contents, position: bottom + left,
  stretch: false, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `subslides-contents` | 位置・必須。範囲と本文の辞書または組の配列 | `("1-2": [測定], "3": [終了])` または `((1, [測定]), (2, [終了]))`。範囲が重なると先に書いた方を使う。ラベル指定は `alternatives(at: ...)` を使う。 |
| `position` | 名前付き・配置、`bottom + left` | `position: center` は確保した領域の中央に候補を置く。`stretch: true` のときに有効。 |
| `stretch` | 名前付き・真偽値、`false` | `true` は全候補を測定し、最大幅・最大高さを確保。`false` は選んだ候補の自然な寸法を使う。 |
{% include variant-arguments.md %}

## 戻り値と描画

現在の段階に対応する候補を組版するコンテンツを返します。一致する範囲がなければその段階は空です。範囲が切り替わるときだけ指定した局所効果を再生します。

## 実行例

```typst
{% include_relative examples/alternatives-match.typ %}
```

[この原稿をダウンロード](examples/alternatives-match.typ){: download="alternatives-match.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present alternatives-match.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/alternatives-match.html" title="fx.alternatives-match の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 最初の範囲に一致し「測定」。 |
| 2 | 両方の範囲に一致するが、先に書いた「測定」が続く。 |
| 3 | 2番目の範囲だけに一致し「比較」に替わる。 |
| 4 | どちらにも一致せず候補は消える。別に指定した「終了」が現れる。 |

通常 PDF は4ページ。handout の該当箇所には候補が残らず、「終了」が見えます。
