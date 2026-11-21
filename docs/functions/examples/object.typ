#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[#align(left, fx.object("period", text(20pt)[$T$]))]
#slide[
  #fx.transition("morph-objects", duration: 850)
  #align(right, fx.object("period", text(45pt)[$T$]))
]
