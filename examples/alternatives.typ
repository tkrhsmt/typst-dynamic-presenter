#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "@preview/cetz:0.5.3"
#import "../presenter.typ" as fx
#import fx: alternatives, alternatives-match, alternatives-fn, alternatives-cases, effect, item-by-item, animate, touying-diagram
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(font: "Hiragino Sans", lang: "ja")

#slide[
  #text(size: 24pt, weight: "bold")[状態の切り替え]

  #alternatives(animation: "fade", duration: 700, stretch: true)[
    #text(fill: rgb("126878"))[観測を始める]
  ][
    #text(fill: rgb("ab4826"))[結果を比較する]
  ]

  #alternatives(animation: "morph-words", start: 1)[
    #fx.words(("地球", "から", "月", "へ"))
  ][
    #fx.words(("月", "から", "地球", "へ"))
  ]

  #only(3)[最後の段階でも見出しと語順は保持されます。]
]

#slide[
  #text(size: 24pt, weight: "bold")[図形の移動と拡大]

  #touying-diagram(cetz, morph: true, {
    import cetz.draw: *
    rect((0, 0), (8, 2), stroke: gray)
    (alternatives(animation: "morph-objects",
      circle((1, 1), radius: .25, name: "sample", fill: rgb("126878")),
      circle((6, 1), radius: .65, name: "sample", fill: rgb("ab4826")),
    ),)
  })
]

#slide[
  #text(size: 24pt, weight: "bold")[段階を選ぶ]

  #alternatives-match(("1, 3": [観測], "2": [予測]), animation: "fade")

  #alternatives-cases(("1-2", "3"), i => ("試行中", "完了").at(i), animation: "fade")

  #alternatives-fn(start: 1, end: 3, i => [試行 #i], animation: "morph-objects")
]

#slide[
  #text(size: 24pt, weight: "bold")[箇条書きと強調]

  #item-by-item(animation: "fade")[
    - 観測する
    - 予測と比べる
    - 結果を記録する
  ]

  #effect(text.with(fill: rgb("ab4826")), "3-", animation: "fade")[結果]

  #animate(animation: "fade", effects: (effect: swap[記録済み], subslides: "3-"))[記録中]
]
