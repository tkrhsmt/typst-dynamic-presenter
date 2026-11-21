#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  観測値：#fx.animate-hidden(
    effects: (effect: "show", subslides: 2),
    animation: "fade",
  )[12] 秒

  #fx.only(3)[終了]
]
