---
title: fx.item-by-item
function: item-by-item
chapter: reference
family: variants
description: リストの項目を1段階につき1つずつ表示します。
---

## 書式

```text
fx.item-by-item(cont, start: auto, animation: "appear", duration: auto, key: none)
```

## 引数

| 引数 | 渡し方・型・既定値 | 指定例と働き |
| --- | --- | --- |
| `cont` | 位置・必須。コンテンツ | `[- 温度 ...]` などの箇条書き、番号付きリスト、用語リスト。記述順に1項目ずつ対象になる。 |
| `start` | 名前付き・`auto`、整数、数値文字列、ラベルまたは単一点を示すウェイポイント辞書。既定は `auto` | `start: 2`、`start: "2"`、`start: get-first(<結果>)`。`auto` は現在の pause 位置。範囲や `from-wp`・`until-wp` は開始点に使えない。 |
{% include variant-arguments.md %}

## 戻り値と描画

リストと段階指定を含むコンテンツを返します。これから表示する項目はテーマの cover で隠し、すでに出した項目は残します。HTML の局所フェードは項目数が変わったリストの状態同士をつなぎます。

## 実行例

```typst
{% include_relative examples/item-by-item.typ %}
```

[この原稿をダウンロード](examples/item-by-item.typ){: download="item-by-item.typ" }。同じフォルダーで `typst-present --init` を実行し、`typst-present item-by-item.typ` で投影できます。

## この原稿の出力

{% include deck.html src="examples/item-by-item.html" title="fx.item-by-item の実行結果" %}

| 投影する状態 | 見える内容 |
| --- | --- |
| 1 | 見出しだけ。 |
| 2 | 1項目目「温度計」。 |
| 3 | 「温度計」に2項目目「時計」が加わる。 |

通常 PDF は3ページ。handout には両方の項目が載ります。
