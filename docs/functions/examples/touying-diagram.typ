#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#import "@preview/cetz:0.5.3"

#slide[
  #fx.touying-diagram(cetz, morph: true, length: 12mm, {
    import cetz.draw: *
    rect((0, 0), (5, 2))
    (fx.only(1, circle((1, 1), radius: .2, fill: blue, name: "point")),)
    (fx.pause(animation: "morph-objects", duration: 850),)
    (fx.only(2, circle((4, 1), radius: .5, fill: blue, name: "point")),)
  })
]
