#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx

#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  *振り子の周期*

  振れ幅が小さいとき、周期は何で決まるでしょうか。

  #fx.uncover("2-", animation: "fade")[
    $ T = 2 pi sqrt(ell / g) $
  ]

  #fx.only(3)[同じ場所なら、長さを4倍にすると周期は2倍になります。]
]

#slide[
  #fx.transition("push", direction: "left")
  *測ってみよう*

  長さの異なる振り子を用意し、10往復にかかる時間を比べます。
]
