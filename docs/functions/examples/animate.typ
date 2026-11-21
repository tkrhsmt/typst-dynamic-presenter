#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  #fx.animate(animation: "fade", alignment: center, effects: (
    (effect: (body, ..) => text(blue, body), subslides: "2-"),
    (effect: swap(stretch: true)[確定], subslides: 3, priority: 2),
  ))[仮の値]
]
