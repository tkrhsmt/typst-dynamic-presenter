#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "@preview/cetz:0.5.3"
#import "../presenter.typ" as fx
#import fx: only, uncover, touying-diagram
#show: simple-theme.with(config-common(handout: sys.inputs.at("handout", default: "false") == "true"))

#let spot(color) = box(width: 5pt, height: 5pt, fill: rgb(color))
#slide[
  #uncover("2-3", animation: "fade", duration: 111)[#spot("123456")]
  #only((2, 4), animation: "fade", duration: 222)[#spot("345678")]
  #fx.pause(animation: "fade", duration: 333)
  #spot("56789a")
  #pause
  #only(auto, animation: "fade", duration: 444)[#spot("789abc")]
]

#slide[
  #touying-diagram(cetz, morph: true, {
    import cetz.draw: *
    rect((0, 0), (4, 2), name: "background")
    (fx.pause(animation: "fade", duration: 555),)
    (uncover("2-", animation: "fade", duration: 666,
      group(name: "node", {
        circle((1, 1), radius: .4, fill: rgb("112244"))
        content((1, 1), [A])
      })),)
    (only(3, animation: "fade", duration: 777, line("node.east", (4, 2))),)
    fx.object("pair", {
      circle((2, 1), radius: .2)
      rect((3, 1), (3.4, 1.4))
    })
  })
]

#slide[
  #touying-diagram(cetz, morph: true, {
    import cetz.draw: *
    rect((0, 0), (4, 2))
    (only(1, circle((1, 1), radius: .25, name: "moving")),)
    (fx.pause(animation: "morph-objects"),)
    (only(2, circle((3, 1), radius: .5, name: "moving")),)
  })
]
