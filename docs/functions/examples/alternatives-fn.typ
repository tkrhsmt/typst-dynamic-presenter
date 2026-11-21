#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  観測ノート

  #fx.alternatives-fn(start: 2, count: 2, animation: "fade",
    i => [試行 #i])
  #fx.only(4)[記録終了]
]
