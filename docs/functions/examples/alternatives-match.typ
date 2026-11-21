#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  実験の進行

  #fx.alternatives-match((
    "1-2": [測定],
    "2-3": [比較],
  ), animation: "fade")

  #fx.only(4)[終了]
]
