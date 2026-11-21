---
chapter: diagrams
title: 候補の切り替えと CeTZ
description: 見出しや図の枠を固定したまま、一部分の文章、数式、描画だけを切り替えます。
permalink: /diagrams.html
---

## 同じ場所で文章や式を差し替える
{: #alternatives}

同じスライドの中で「仮説」から「結果」へ進むときは、`alternatives` に候補を並べます。以下の例では2行とも `start: 1` としているので、1回送ると文章がクロスフェードし、その下では語順が入れ替わります。

```typst
#slide[
  観測ノート

  #fx.alternatives(start: 1, stretch: true, animation: "fade")[
    観測を始める
  ][
    結果を比較する
  ]

  #fx.alternatives(start: 1, animation: "morph-words")[
    #fx.words(("地球", "から", "月", "へ"))
  ][
    #fx.words(("月", "から", "地球", "へ"))
  ]
]
```

`stretch: true` は候補の最大サイズを確保します。候補の長さが違っても、その下にある文章の位置を保ちたいときに使います。確保した領域内の配置は `position: center` などで指定できます。`repeat-last` の既定値は `true` で、最後の候補はその後の段階でも表示されます。候補が同じ間は効果を再生しません。

式の入った段落も候補にできます。`animation: "morph-objects"` で両候補の中に名前付きオブジェクトがなければ、候補全体がひと組として移動・拡縮します。同じ段階で複数の変形領域の順序まで替える場合は、各領域に `key: "測定式"` のような固有のキーを指定します。領域内の図を識別する `fx.object` のキーは、両候補の対応する図に指定します。

## 条件、書式、箇条書きを段階に対応させる
{: #rules}

段階と表示内容が一対一でない場合は `alternatives-match` を使います。複数の規則が同じ段階に一致する場合は、先に書いたものが選ばれます。次の例では段階3で「観測」に戻り、同時に「完了」が強調されます。

```typst
#slide[
  #fx.alternatives-match(("1, 3": [観測], "2": [予測]), animation: "fade")

  #fx.effect(text.with(fill: blue), "3-", animation: "fade")[完了]
]
```

手順を1項目ずつ見せるには `fx.item-by-item(animation: "fade")[...]` にリストを入れます。各項目の書式も変えるには `fx.item-by-item-fn` を使います。元の文章を別の文章に差し替える場合は、`fx.animate(animation: "fade", effects: (effect: swap[記録済み], subslides: "3-"))[記録中]` と書けます。

**同じ境界に付ける効果**を選んでください。`fx.pause(animation: "fade")` などの画面全体の切り替えがある境界では、プレーヤーはその効果を優先します。候補に付けた局所的な効果を使うときは、送り操作を候補自体または通常の `pause` に任せます。

## CeTZ の図で点を動かし、線を加える
{: #cetz}

次の例は `fx` とテーマをインポート済みの原稿に追加できます。名前付きの青い点を2つの状態で描き、最後に線をフェードインします。枠はすべての段階で同じ場所に残ります。

```typst
#import "@preview/cetz:0.5.3"

#slide[
  #fx.touying-diagram(cetz, morph: true, {
    import cetz.draw: *
    rect((0, 0), (5, 2))
    (fx.only(1, circle((1, 1), radius: .2, fill: blue, name: "point")),)
    (fx.pause(animation: "morph-objects"),)
    (fx.only("2-", circle((3, 1), radius: .45, fill: blue, name: "point")),)
    (fx.uncover("3-", animation: "fade", line((1, .3), (3, .3))),)
  })
]
```

- **描画配列**。`(fx.only(...),)` の末尾のコンマは、Touying の段階指定を CeTZ に渡す配列の1要素として扱うために必要です。
- **図形の対応**。`morph: true` でトップレベルの描画の `name:` を読み取ります。同じ段階の別のキャンバスも含め、図形名が重ならないようにします。
- **複数のパスをまとめる**。文字と図形がひと組なら `group(name: "node", { ... })` にまとめます。描画コマンド列を `fx.object("node", { ... })` で囲んで明示的に名前を付けることもできます。

単語、CeTZ の円、範囲指定、箇条書きを含む完成例は、リポジトリの `examples/alternatives.typ` にあります。ルートから `typst-present examples/alternatives.typ --root .` で開けます。
