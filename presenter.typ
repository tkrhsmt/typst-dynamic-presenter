// Helpers for Touying slides. The CLI selects the animated build via sys.inputs.
#import "@preview/touying:0.8.0" as _touying

#let _playing = sys.inputs.at("dynamic-presenter", default: "") == "1"
#let _tag(data, frame) = [#frame#label("tdp:" + json.encode(data, pretty: false))]
#let _duration(ms) = assert(type(ms) == int and ms >= 0, message: "duration must be a non-negative integer (milliseconds)")

#let _boundary(effect, direction, duration) = {
  assert(direction in ("left", "right", "up", "down"))
  _duration(duration)
  (kind: "transition", effect: effect, direction: direction, duration: duration)
}

/// Transition into this slide. Touying overlays keep their own entrance effects.
#let transition(effect, direction: "left", duration: 650) = {
  assert(effect in ("morph-objects", "morph-words", "push"))
  let data = _boundary(effect, direction, duration)
  if _playing {
    _touying.only(1, place(top + left, _tag(data, box(width: 0pt, height: 0pt))))
  }
}

// CeTZ emits paths and placed content in paint order. Zero-size delimiters
// survive SVG export while leaving the real paths, anchors and bounds intact.
#let _bracket(cetz, mark, drawables) = {
  let ds = if type(drawables) == array { drawables } else { (drawables,) }
  if ds.len() == 0 { return () }
  let layer(d) = d.at("z-index", default: 0)
  let layers = ds.map(layer).dedup()
  let delimiter(data, z) = {
    let d = cetz.drawable.content((0, 0, 0), 0, 0, (), _tag(data, box(width: 0pt, height: 0pt)))
    d.tags = (cetz.drawable.TAG.no-bounds,)
    d.insert("z-index", z)
    d
  }
  for z in layers {
    let pieces = ds.filter(d => layer(d) == z)
    if pieces.all(d => cetz.drawable.TAG.hidden in d.tags) { pieces } else {
      let data = if mark.kind == "variant" or (mark.kind == "object" and layers.len() > 1) {
        mark + (layer: z)
      } else { mark }
      (delimiter((kind: "begin", mark: data), z), ..pieces, delimiter((kind: "end"), z))
    }
  }
}

/// Match one box (text, equation, drawing or image) by name across slides.
#let object(key, body) = {
  assert(type(key) == str and key != "")
  if type(body) == array {
    if not _playing { return body }
    import "@preview/cetz:0.5.3" as cetz
    return (ctx => {
      let result = cetz.process.many(ctx, body, compute-bounds: false)
      (ctx: result.ctx, drawables: _bracket(cetz, (kind: "object", key: key), result.drawables))
    },)
  }
  let frame = box(body)
  if _playing { _tag((kind: "object", key: key), frame) } else { frame }
}

/// Use a key to match words whose spelling changes between slides.
#let word(key, body) = {
  assert(type(key) == str and key != "")
  let frame = box(body)
  if _playing { _tag((kind: "word", key: key), frame) } else { frame }
}

/// Strings preserve whitespace between words. An array supplies exact word
/// boundaries for scripts such as Japanese and does not add visible spaces.
#let words(phrase) = {
  if type(phrase) == array {
    for (i, token) in phrase.enumerate() {
      if i > 0 { text("\u{200b}") }
      word(token, token)
    }
  } else {
    assert(type(phrase) == str)
    for m in phrase.matches(regex("[[:space:]]+|[^[:space:]]+")) {
      if m.text.trim() == "" { text(m.text) } else { word(m.text, m.text) }
    }
  }
}

#let _decorate-drawing(command, make-mark) = ctx => {
  let element = command(ctx)
  let mark = make-mark(element)
  if mark != none and "drawables" in element {
    import "@preview/cetz:0.5.3" as cetz
    element.drawables = _bracket(cetz, mark, element.drawables)
  }
  element
}

#let _fade(body, duration) = {
  let mark = (kind: "fade", duration: duration)
  if type(body) == array {
    body.map(command => _decorate-drawing(command, _ => mark))
  } else { _tag(mark, body) }
}

#let _validate(animation, duration) = {
  assert(animation in ("appear", "fade"), message: "animation must be appear or fade")
  _duration(duration)
}

// Use Touying's own resolved selector for both the current and preceding
// subslide, including ranges, relative "h" selectors and named waypoints.
#let _at-entry(render, duration, self: none, spec, body, resolved-subslides: none, ..opts) = {
  let visible(on) = _touying.utils.only(self: self + (subslide: on), spec, true, resolved-subslides: resolved-subslides) == true
  if visible(self.subslide) and (self.subslide == 1 or not visible(self.subslide - 1)) {
    body = _fade(body, duration)
  }
  render(self: self, spec, body, resolved-subslides: resolved-subslides, ..opts)
}

// Preserve the native marker's selector resolution, repetition count and any
// implicit waypoint declarations. Decorate only its rendering callback.
#let _wrap-render(native, wrapper) = {
  let decorate(node) = {
    if node.func() == metadata and node.value.kind == "touying-fn-wrapper" {
      let args = node.value
      args.fn = wrapper(args.fn)
      [#metadata(args)#node.label]
    } else { node }
  }
  if native.has("children") { native.children.map(decorate).sum(default: []) } else { decorate(native) }
}

#let _entrance(native, animation, duration) = {
  _validate(animation, duration)
  if not _playing or animation == "appear" { return native }
  _wrap-render(native, render => _at-entry.with(render, duration))
}

// Use the same frame on every subslide and in print, so entrance tagging does
// not reflow the content on the following step. CeTZ supplies drawing arrays.
#let _frame(body, animation) = {
  if animation != "fade" or type(body) == array { return body }
  if type(body) == content and body.func() in (block, box) and not body.has("label") { return body }
  box(body)
}

#let uncover(visible-subslides, body, cover-fn: auto, animation: "appear", duration: 450) = _entrance(
  _touying.uncover(visible-subslides, _frame(body, animation), cover-fn: cover-fn), animation, duration,
)
#let only(visible-subslides, body, animation: "appear", duration: 450) = _entrance(
  _touying.only(visible-subslides, _frame(body, animation)), animation, duration,
)

// Probe the same native selector with branch numbers in place of the bodies.
// This retains first-match precedence, resolved starts, and waypoint ranges,
// without evaluating an author's content-producing function an extra time.
#let _branch-probe(render, args) = {
  let u = _touying.utils
  let pos = args.pos()
  if render == u.effect {
    let spec = pos.at(1)
    let resolved = args.named().at("resolved-subslides", default: none)
    return self => if u.only(self: self, spec, true, resolved-subslides: resolved) == true { 1 } else { 0 }
  }
  if render in (u.item-by-item, u.item-by-item-fn) {
    let count = u.tree.count-items(pos.last())
    return self => {
      let start = u._get-item-by-item-start(self, args.named().start)
      calc.clamp(self.subslide - start + 1, 0, count)
    }
  }
  if render == u.animate {
    // Let Touying apply its own priority and placement rules to small tokens.
    let effects = args.named().effects.enumerate().map(((i, rule)) => {
      let kind = rule.effect
      let token = if type(kind) == function { (body, ..) => body + "/" + str(i) }
      else if type(kind) == dictionary { _touying.swap("swap" + str(i)) }
      else if kind == "cover" { _touying.swap("covered") }
      else { kind }
      rule + (effect: token)
    })
    return self => render(self: self, "shown", ..args.named(), effects: effects)
  }
  let tokens = if render == u.alternatives {
    range(pos.len())
  } else if render == u.alternatives-match {
    let cases = pos.first()
    let pairs = if type(cases) == dictionary { cases.pairs() } else { cases }
    (pairs.enumerate().map(((i, pair)) => (pair.first(), i)),)
  } else if render == u.alternatives-fn { (i => i,) }
  else { (pos.first(), i => i) } // alternatives-cases
  self => render(self: self, ..tokens, ..args.named(), stretch: false)
}

#let _name-drawing(el) = {
  let key = el.at("name", default: none)
  if key != none { (kind: "object", key: key) }
}

// First lay out a neutral metadata element. Once Typst knows its location,
// paint a zero-size delimiter in the same flow. An inline box between blocks
// would create a paragraph; a placed marker inside prose would break one.
#let _variant-edge(data) = {
  show metadata: it => context {
    let site = it.location()
    if query(site).len() > 0 {
      let marker = _tag(it.value, box(width: 0pt, height: 0pt))
      if query(selector(site).within(par)).len() > 0 { marker } else { place(marker) }
    }
  }
  metadata(data)
}

#let _variant-body(body, mark) = {
  if type(body) == array {
    import "@preview/cetz:0.5.3" as cetz
    return (ctx => {
      let commands = if mark.effect == "morph-objects" {
        body.map(cmd => _decorate-drawing(cmd, _name-drawing))
      } else { body }
      let result = cetz.process.many(ctx, commands, compute-bounds: false)
      (ctx: result.ctx, drawables: _bracket(cetz, mark, result.drawables))
    },)
  }
  // Group the painted SVG items after layout, leaving the selected content in
  // its original paragraph or block with the full width of its own container.
  _variant-edge((kind: "begin", mark: mark))
  body
  _variant-edge((kind: "end"))
}

#let _render-variant(render, effect, ms, key, self: none, ..args) = {
  let body = render(self: self, ..args)
  if type(body) == function { return body }
  let select = _branch-probe(render, args)
  let branch(on) = select(self + (subslide: on))
  let current = branch(self.subslide)
  if current == none { return body }
  let before = if self.subslide > 1 { branch(self.subslide - 1) }
  let after = branch(self.subslide + 1)
  _variant-body(body, (kind: "variant", effect: effect, duration: ms, key: key,
    branch: current, before: before, after: after))
}

#let _variants(native, animation: "appear", duration: auto, key: none, ..args) = {
  assert(animation in ("appear", "fade", "morph-objects", "morph-words"))
  let ms = if duration != auto { duration } else if animation == "fade" { 450 } else { 650 }
  _duration(ms)
  assert(key == none or type(key) == str)
  let marker = native(..args)
  if not _playing or animation == "appear" { return marker }
  _wrap-render(marker, render => _render-variant.with(render, animation, ms, key))
}

#let alternatives = _variants.with(_touying.alternatives)
#let alternatives-match = _variants.with(_touying.alternatives-match)
#let alternatives-fn = _variants.with(_touying.alternatives-fn)
#let alternatives-cases = _variants.with(_touying.alternatives-cases)
#let effect = _variants.with(_touying.effect)
#let item-by-item = _variants.with(_touying.item-by-item)
#let item-by-item-fn = _variants.with(_touying.item-by-item-fn)
#let animate = _variants.with(_touying.animate)
#let animate-hidden = _variants.with(_touying.animate-hidden)
#let animate-removed = _variants.with(_touying.animate-removed)

/// Keep the pause cursor native. auto selects exactly the newly reached step.
#let pause(animation: "appear", duration: auto, direction: "left") = {
  assert(animation in ("appear", "fade", "morph-objects", "morph-words", "push"))
  let ms = if duration == auto { if animation == "fade" { 450 } else { 650 } } else { duration }
  let data = _boundary(animation, direction, ms)
  _touying.pause
  if _playing and animation != "appear" {
    _touying.only(auto, [#metadata(data)<tdp-pause-transition>])
  }
}

// Touying resolves overlay commands before handing the array to CeTZ.
// Emit pause metadata beside the canvas; name real CeTZ drawings at this point
// so ordinary circle/line/group commands remain directly usable.
#let _canvas(cetz, morph, body, ..options) = {
  let commands = ()
  for cmd in body {
    if type(cmd) == content and cmd.func() == metadata and cmd.at("label", default: none) == <tdp-pause-transition> {
      cmd
    } else if morph {
      commands.push(_decorate-drawing(cmd, _name-drawing))
    } else { commands.push(cmd) }
  }
  cetz.canvas(..options, commands)
}

#let touying-diagram(package, morph: false, ..args) = {
  if not _playing or "bindings" in args.named() or dictionary(package).at("name", default: none) != "cetz" {
    return _touying.touying-diagram(package, ..args)
  }
  // A parameterized pause contains two native marks. CeTZ joins drawing
  // commands into arrays, so expose the marks as separate array entries.
  let expand(item) = {
    if type(item) == content and item.has("children") { item.children }
    else { (item,) }
  }
  let body = args.pos().first()
  let body = if body == none { () } else { body.map(expand).sum(default: ()) }
  _touying.touying-reducer(reduce: _canvas.with(package, morph),
    cover: package.draw.hide.with(bounds: true), ..args.named(), body)
}

// Compatibility for decks written with the first presenter version.
#let _step-range(step) = {
  assert(type(step) == int and step >= 1, message: "step must be a positive integer")
  str(step + 1) + "-"
}
#let appear(step: 1, body) = uncover(_step-range(step), body)
#let fade(step: 1, duration: 450, body) = uncover(_step-range(step), body, animation: "fade", duration: duration)
