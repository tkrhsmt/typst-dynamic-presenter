#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "presenter.typ" as fx

#set document(title: "月をめぐる視点")
#let paper = rgb("f5f2e9")
#let ink = rgb("142e37")
#let blue = rgb("1a6581")
#let copper = rgb("a13f26")
#let mint = rgb("a4dcca")
#let night = rgb("102c36")
#show: simple-theme.with(
  header: none, header-right: none, footer: none, footer-right: none, subslide-preamble: none,
  config-page(width: 720pt, height: 405pt, margin: 0pt, fill: paper),
)
#set text(font: "Hiragino Sans", lang: "ja", fill: ink)

#let at(x, y, body) = place(top + left, dx: x * 1pt, dy: y * 1pt, body)
#let small(body, color: ink) = text(11pt, fill: color, body)
#let heading(body, color: ink) = text(42pt, weight: "bold", fill: color, body)
#let header(caption, dark: false) = {
  let fg = if dark { mint } else { blue }
  at(32, 22, small([月をめぐる視点], color: if dark { paper } else { ink }))
  at(524, 22, box(width: 164pt, align(right, small(caption, color: fg))))
  at(32, 46, line(length: 656pt, stroke: 0.65pt + fg))
}

// All the orbit marks are Typst vectors. The two named objects below can
// change position and scale independently of the orbit behind them.
#let orbit(w, h) = fx.object("orbit", ellipse(width: w, height: h, stroke: 1pt + blue))
#let earth(d) = fx.object("earth", box(width: d, height: d, clip: true, radius: 50%)[
  #place(center + horizon, circle(radius: d / 2, fill: blue))
  #place(center + horizon, ellipse(width: d * 0.48, height: d, stroke: 0.65pt + mint))
  #place(center + horizon, ellipse(width: d, height: d * 0.34, stroke: 0.65pt + mint))
])
#let moon(d) = fx.object("moon", box(width: d, height: d)[
  #place(top + left, circle(radius: d / 2, fill: copper))
  #place(top + left, dx: d * 0.21, dy: d * 0.28, circle(radius: d * 0.12, fill: rgb("cd7955")))
  #place(top + left, dx: d * 0.55, dy: d * 0.58, circle(radius: d * 0.08, fill: rgb("cd7955")))
])
#let legend() = {
  at(32, 363, small([#text(blue)[●] 地球   #h(7pt) #text(copper)[●] 月]))
  at(476, 363, box(width: 212pt, align(right, small([軌道と大きさは模式図], color: blue))))
}

#slide[
  #header[軌道の模式図]
  #at(32, 92, heading[月の公転])
  #at(34, 166, text(15pt)[地球のまわりを回る月を、\
    少し離れて眺めてみよう。])
  #at(321, 116, orbit(348pt, 162pt))
  #at(631, 179, earth(36pt))
  #at(600, 127, moon(17pt))
  #legend()
]

#slide[
  #fx.transition("morph-objects", duration: 900)
  #header[変形 · オブジェクト]
  #at(32, 82, heading[楕円の軌道])
  #at(34, 163, fx.appear(step: 1)[#text(16pt)[地球は楕円の焦点の一つにある。]])
  #at(34, 200, fx.fade(step: 2, duration: 650)[#text(15pt)[月と地球の距離は、公転とともに変わる。]])
  #at(347, 129, orbit(308pt, 153pt))
  #at(621, 192, earth(27pt))
  #at(336, 194, moon(23pt))
  #legend()
]

#let viewpoint(first, second, caption, body) = {
  set text(fill: paper)
  header(caption, dark: true)
  at(33, 87, small([観察の視点], color: mint))
  at(29, 152, text(52pt, weight: "bold", fx.words((first, "から", second, "を", "見る"))))
  at(33, 253, text(17pt, fill: mint, body))
}
#let dark-page = config-page(fill: night)
#slide(config: dark-page)[
  #fx.transition("push", direction: "left", duration: 650)
  #viewpoint("地球", "月", [プッシュ], [地上に立つ人にとって、月は空を移動する天体だ。])
]
#slide(config: dark-page)[
  #fx.transition("morph-words", duration: 950)
  #viewpoint("月", "地球", [変形 · 単語], [月面に立てば、視線の先には地球がある。])
]
