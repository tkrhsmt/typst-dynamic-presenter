#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx
#show: simple-theme.with(
  aspect-ratio: "16-9",
  config-common(handout: sys.inputs.at("handout", default: "false") == "true"),
)
#set text(lang: "ja")

#slide[
  観測日誌

  #fx.alternatives(start: 2, stretch: true, position: center,
    animation: "fade", duration: 700, key: "status")[準備中][記録済み]

  #fx.only(4)[次の試行へ]
]
