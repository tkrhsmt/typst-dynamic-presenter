#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  測定状態：
  #fx.effect(text.with(fill: blue), 2, animation: "fade")[観測結果]

  #fx.only(3)[記録済み]
]
