#import "@preview/touying:0.8.0": *
#import themes.simple: simple-theme, slide
#import "../presenter.typ": alternatives
#show: simple-theme.with(config-page(width: 500pt, height: 280pt, margin: 30pt))

#slide[
  Before

  #alternatives(animation: "fade")[
    $ E = m c^2 $
  ][
    #context [$ integral_0^1 x^2 dif x = 1/3 $]
  ]

  After
]

#slide[
  #set math.equation(numbering: "(1)")
  #grid(columns: (1fr, 2fr), gutter: 12pt, [Left column], [
    #alternatives(animation: "morph-objects")[
      A numbered equation
      $ a &= b + c \ &= d $ <relation>
      See @relation.
    ][
      #show math.equation: set align(right)
      $ x = 2 $
    ]
  ])
]

#slide[
  Inline #alternatives(animation: "fade")[$x$][$y^2$] inside a sentence.

  #alternatives(start: 1, stretch: true, position: center, animation: "fade")[
    $ a = b $
  ][
    $ x + y + z = 0 $
  ]
]
