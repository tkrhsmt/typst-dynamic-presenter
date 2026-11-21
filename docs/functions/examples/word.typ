#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[#align(left, fx.word("moon")[月])]
#slide[
  #fx.transition("morph-words", duration: 800)
  #align(right, fx.word("moon")[Moon])
]
