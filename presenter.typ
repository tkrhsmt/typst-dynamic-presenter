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
      let data = if mark.kind == "object" and layers.len() > 1 { mark + (layer: z) } else { mark }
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
#let _entrance(native, animation, duration) = {
  _validate(animation, duration)
  if not _playing or animation == "appear" { return native }
  let decorate(node) = {
    if node.func() == metadata and node.value.kind == "touying-fn-wrapper" {
      let args = node.value
      args.fn = _at-entry.with(args.fn, duration)
      [#metadata(args)#node.label]
    } else { node }
  }
  if native.has("children") { native.children.map(decorate).sum(default: []) } else { decorate(native) }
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
      commands.push(_decorate-drawing(cmd, el => {
        let key = el.at("name", default: none)
        if key != none { (kind: "object", key: key) }
      }))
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
