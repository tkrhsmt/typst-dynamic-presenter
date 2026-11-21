#import "@preview/touying:0.8.0" as touying
#import touying: *
#import themes.simple: simple-theme, slide
#import "../presenter.typ" as fx
#let native = sys.inputs.at("native", default: "false") == "true"
#let p = if native { touying } else { fx }
#let motion = if native { (:) } else { (animation: "fade", duration: 371) }
#show: simple-theme.with(config-common(handout: sys.inputs.at("handout", default: "false") == "true"))

#slide[
  #pause
  #p.alternatives(repeat-last: false, stretch: true, position: center, ..motion)[First][Second]
  #p.alternatives-match(("2-3": [Earlier rule], "3-4": [Later rule]), ..motion)
]
#slide[
  #waypoint(<first>)
  #pause
  #waypoint(<second>)
  #p.alternatives(at: (<first>, <second>), ..motion)[First waypoint][Second waypoint]
  #only(3)[Done]
]
#slide[
  #p.item-by-item-fn(item-by-item-functions.current-bold, ..motion)[
    - One
    - Two
  ]
  #p.animate-hidden(effects: (effect: "show", subslides: "2-"), ..motion)[Shown]
  #p.animate-removed(effects: (
    (effect: swap[Replacement], subslides: 2, priority: 2),
    (effect: "show", subslides: "2-", priority: 1),
    (effect: (body, ..) => text(blue, body), subslides: "2-"),
  ), ..motion)[Original]
]
