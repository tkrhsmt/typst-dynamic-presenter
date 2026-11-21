---
chapter: authoring
title: 段階表示と画面切り替え
description: ひとつのスライドに情報を足す場合と、次のスライドへ移る場合で、効果を指定する場所が変わります。
permalink: /authoring.html
---

## 到着した画面が段階 1
{: #steps}

Touying は1枚の論理スライドを複数の表示状態に分けます。到着したときが段階1、1回送ると段階2です。以下の例は、入門の原稿と同じように Touying、テーマ、`presenter.typ` を `fx` として読み込んでから使います。

```typst
#slide[
  観測の条件

  #fx.uncover("2-", animation: "fade")[温度を一定に保つ。]

  #fx.only(2)[温度計の目盛りを確認する。]

  #fx.only(3)[測定を始める。]
]
```

段階1では `uncover` が温度の説明を置く場所を確保します。段階2でその説明が現れ、同時に温度計の指示を表示します。段階3でも説明は同じ位置に残り、指示だけが「測定を始める。」に替わります。`only` は対象範囲を外れると内容の占めていた場所を詰めます。

| 表示範囲 | 意味 |
| --- | --- |
| `2` | 段階2だけ |
| `"2-"` | 段階2以降 |
| `"2-3"` | 段階2と3 |
| `(2, 4)` | 段階2と4。フェードを指定すると、それぞれの表示開始時に再生 |

表示範囲の解決には Touying の相対指定やウェイポイントも使えます。`animation: "fade"` を指定した要素は、前の段階から引き続き表示される間はそのままです。

## 続く段落をまとめて見せる
{: #pause}

```typst
#slide[
  問いを示す。

  #fx.pause()
  観測結果を示す。

  #fx.pause(animation: "fade", duration: 700)
  結論を加える。
]
```

`fx.pause()` は Touying の段階をひとつ進め、後ろの内容をその段階から表示します。効果付きの `pause` は前後のフレーム全体を切り替えます。個々の注釈だけをフェードインしたいときは、その注釈を `fx.uncover` または `fx.only` で囲んでください。

Touying の既存原稿で使う裸の `#pause` はマーカー値です。`#import "presenter.typ" as fx` として必要な箇所だけ `#fx.pause(...)` にすれば両方を使えます。`#import fx: pause` で同名の関数を取り込む場合は、引数がなくても `#pause()` と書きます。

## 隣り合うスライドで同じものを動かす
{: #morph}

次の2枚は同じ数式に `"period"` というキーを付けています。切り替え先の冒頭で `transition` を宣言すると、ブラウザはそのキーを手掛かりに数式の位置とサイズを補間します。

```typst
#slide[
  #align(left, fx.object("period", text(18pt)[$ T = 2 pi sqrt(ell/g) $]))
]
#slide[
  #fx.transition("morph-objects", duration: 800)
  #align(right, fx.object("period", text(30pt)[$ T = 2 pi sqrt(ell/g) $]))
]
```

`fx.object` は式のほか、図形、画像、文字にも使えます。同じ画面に別々に存在するものには別のキーを付け、次の画面の対応物にだけ同じキーを再利用します。形の違いはクロスフェードでつながります。

## 単語を移す・画面を押し出す
{: #words}

```typst
#slide[#fx.words(("地球", "から", "月", "へ"))]
#slide[
  #fx.transition("morph-words")
  #fx.words(("月", "から", "地球", "へ"))
]
#slide[
  #fx.transition("push", direction: "up")
  まとめ
]
```

`fx.words("we shape words")` は空白を保って分割します。日本語は上のように配列で境界を指定すると、見える空白を加えずに各語を対応付けられます。重複語は出現順に組になります。綴りが変わるときは、前後で `#fx.word("earth")[地球]` と `#fx.word("earth")[Earth]` のように同じキーを指定します。

`push` の `direction` は送り時に元の画面が出ていく方向です。戻るときは動きも逆向きです。スライド間の `transition` は切り替え先に1つだけ置きます。1枚の途中で図や単語を動かすには、その境界の `fx.pause(animation: "morph-objects")` または `fx.pause(animation: "morph-words")` を使います。
