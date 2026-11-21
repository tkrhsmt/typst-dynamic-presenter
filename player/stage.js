(() => {
  "use strict";

  const { pages, starts } = JSON.parse(document.getElementById("deck").textContent);
  const stage = document.getElementById("stage");
  const slides = document.getElementById("slides");
  // Isolate the second view's SVG IDs so its glyphs, gradients and clip paths
  // resolve against the same page inside the lens.
  const lens = document.getElementById("lens-view").attachShadow({ mode: "open" });
  const laser = document.getElementById("laser");
  const laserButton = document.getElementById("toggle-laser");
  const spotlight = document.getElementById("spotlight");
  const zoom = document.getElementById("zoom");
  const controls = document.getElementById("controls");
  const position = document.getElementById("position");
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const fullscreen = document.getElementById("fullscreen");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = -1;
  let active;
  let playback;
  let idleTimer;
  let pointer = null;

  function mount(page) {
    const frame = document.createElement("div");
    frame.className = "frame";
    const svg = new DOMParser().parseFromString(page.svg, "image/svg+xml").documentElement;
    frame.append(document.importNode(svg, true));
    slides.append(frame);
    const box = frame.firstElementChild.viewBox.baseVal;
    stage.style.setProperty("--aspect", box.width / box.height);
    return frame;
  }

  // Committing a navigation is synchronous. A second key press can immediately
  // advance from its destination, even halfway through a long transition.
  function settle() {
    if (!playback) return;
    playback.outgoing?.remove();
    for (const animation of playback.animations) animation.cancel();
    for (const animation of playback.lensAnimations) animation.cancel();
    lens.querySelector('.frame[aria-hidden="true"]')?.remove();
    playback = null;
  }

  // Look up the same element in the cloned page by its path from #slides.
  function lensCopy(node) {
    if (node === slides) return lens;
    const parent = node.parentElement;
    return lensCopy(parent).children[Array.prototype.indexOf.call(parent.children, node)];
  }

  function refreshLens() {
    if (playback) {
      for (const animation of playback.lensAnimations) animation.cancel();
      playback.lensAnimations.length = 0;
    }
    lens.replaceChildren();
    if (stage.dataset.tool !== "zoom") return;
    for (const frame of slides.children) {
      const copy = frame.cloneNode(true);
      copy.setAttribute("part", "frame");
      copy.firstElementChild.setAttribute("part", "page");
      lens.append(copy);
    }
    // Use the same timeline even when Z is pressed halfway through a transition.
    for (const source of playback?.animations ?? []) {
      const effect = source.effect;
      const mirror = lensCopy(effect.target).animate(effect.getKeyframes(), effect.getTiming());
      if (source.startTime !== null) mirror.startTime = source.startTime;
      playback.lensAnimations.push(mirror);
    }
  }

  function tween(node, from, to, duration) {
    if (!duration || reducedMotion.matches) return;
    playback.animations.push(node.animate([from, to], {
      duration, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "both",
    }));
  }

  function push(oldFrame, newFrame, transition, forward) {
    const directions = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const [x, y] = directions[transition.direction];
    const offset = sign => `translate(${100 * x * sign}%, ${100 * y * sign}%)`;
    const sign = forward ? 1 : -1;
    tween(oldFrame, { transform: offset(0) }, { transform: offset(sign) }, transition.duration);
    tween(newFrame, { transform: offset(-sign) }, { transform: offset(0) }, transition.duration);
  }

  function keyedElements(frame, kind) {
    const groups = new Map();
    const selector = `[data-${kind}]`;
    for (const node of frame.querySelectorAll(selector)) {
      // An explicitly grouped object moves its descendants as one unit.
      if (node.parentElement.closest(selector)) continue;
      const key = JSON.stringify([node.dataset[kind], node.dataset.objectLayer]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(node);
    }
    return groups;
  }

  function geometry(node) {
    return {
      bounds: node.getBBox(), screen: DOMMatrix.fromMatrix(node.getScreenCTM()),
      parentInverse: DOMMatrix.fromMatrix(node.parentElement.getScreenCTM()).inverse(),
    };
  }

  // Map this element's local bounding box into the other element's box, then
  // convert that position from screen space back into this SVG parent's units.
  function transformTo(own, other) {
    const a = own.bounds;
    const b = other.bounds;
    const matrix = own.parentInverse.multiply(other.screen)
      .translate(b.x, b.y)
      .scale(a.width && b.width ? b.width / a.width : 1,
             a.height && b.height ? b.height / a.height : 1)
      .translate(-a.x, -a.y);
    return { transform: matrix.toString() };
  }

  function morph(oldFrame, newFrame, transition, wholeObject = false) {
    const kind = transition.effect === "morph-words" ? "word" : "object";
    const before = keyedElements(oldFrame, kind);
    const after = keyedElements(newFrame, kind);
    // Measure all pairs before animations change their coordinate systems.
    const pairs = [];
    if (wholeObject && kind === "object" && before.size === 0 && after.size === 0) {
      pairs.push({ from: oldFrame, to: newFrame, a: geometry(oldFrame), b: geometry(newFrame) });
    }
    for (const [key, oldNodes] of before) {
      const newNodes = after.get(key) || [];
      for (let i = 0; i < Math.min(oldNodes.length, newNodes.length); i++) {
        const from = oldNodes[i], to = newNodes[i];
        pairs.push({ from, to, a: geometry(from), b: geometry(to) });
      }
    }
    for (const { from, to, a, b } of pairs) {
      tween(from, transformTo(a, a), transformTo(a, b), transition.duration);
      tween(to, transformTo(b, a), transformTo(b, b), transition.duration);
    }
  }

  // Keep the outgoing artwork only for regions changing at this overlay
  // boundary. The destination already contains the rest of the slide.
  function animateVariants(outgoing, incoming, forward) {
    const partners = new Map();
    function visit(frame, leaving) {
      const neighbor = leaving === forward ? "after" : "before";
      for (const node of frame.querySelectorAll("[data-variant]")) {
        const mark = JSON.parse(node.dataset.variant);
        const other = mark[neighbor];
        if (mark.branch === other || !mark.duration) continue;
        if (leaving) node.style.visibility = "visible";
        tween(node, { opacity: leaving ? 1 : 0 }, { opacity: leaving ? 0 : 1 }, mark.duration);
        if (mark.effect === "fade" || other === null) continue;
        const branches = leaving ? [mark.branch, other] : [other, mark.branch];
        const key = JSON.stringify([mark.key, mark.effect, mark.duration, mark.layer, ...branches]);
        if (leaving) {
          if (!partners.has(key)) partners.set(key, []);
          partners.get(key).push(node);
        } else {
          const from = partners.get(key)?.shift();
          if (from) morph(from, node, mark, true);
        }
      }
    }
    if (!outgoing.querySelector("[data-variant]") && !incoming.querySelector("[data-variant]")) return;
    outgoing.style.background = "transparent";
    outgoing.style.zIndex = "1";
    outgoing.style.pointerEvents = "none";
    outgoing.firstElementChild.style.visibility = "hidden";
    visit(outgoing, true);
    visit(incoming, false);
  }

  function updatePosition() {
    const following = starts.findIndex(start => start > index + 1);
    const slide = following < 0 ? starts.length : following;
    const first = starts[slide - 1];
    const count = (starts[slide] ?? pages.length + 1) - first;
    const step = index + 2 - first;
    position.textContent = `${slide} / ${starts.length}`;
    if (count > 1) {
      const detail = document.createElement("small");
      detail.textContent = `段階 ${step}/${count}`;
      position.append(detail);
    }
    stage.setAttribute("aria-label", `スライド ${position.textContent}`);
    prev.disabled = index === 0;
    next.disabled = index === pages.length - 1;
  }

  function go(target, animate = true) {
    if (target === index || target < 0 || target >= pages.length) return;
    settle();
    const previous = index;
    const oldFrame = active;
    index = target;
    active = mount(pages[index]);
    oldFrame?.setAttribute("aria-hidden", "true");
    const job = playback = { outgoing: oldFrame, animations: [], lensAnimations: [] };
    const adjacent = animate && oldFrame && Math.abs(index - previous) === 1;
    if (adjacent && !reducedMotion.matches) {
      const forward = index > previous;
      // A boundary is owned by the slide on its later side in both directions.
      const trans = pages[Math.max(previous, index)].transition;
      if (trans?.effect === "push") push(oldFrame, active, trans, forward);
      else if (trans) {
        if (trans.effect !== "fade") morph(oldFrame, active, trans);
        tween(active, { opacity: 0 }, { opacity: 1 }, trans.duration);
      } else if (!starts.includes(Math.max(previous, index) + 1)) {
        animateVariants(oldFrame, active, forward);
      }
    }
    if (previous === -1 || (adjacent && index > previous)) {
      for (const node of active.querySelectorAll("[data-fade]")) {
        tween(node, { opacity: 0 }, { opacity: 1 }, Number(node.dataset.fade));
      }
    }
    updatePosition();
    if (job.animations.length === 0) {
      settle();
    } else {
      Promise.all(job.animations.map(a => a.finished)).then(() => {
        if (playback === job) settle();
      }, () => {}); // Navigation cancels animations belonging to the previous job.
    }
    refreshLens();
  }

  function showControls(show) {
    controls.classList.toggle("visible", show);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      controls.classList.remove("visible");
    }, 1800);
  }

  function setTool(tool) {
    stage.dataset.tool = tool;
    refreshLens();
    spotlight.setAttribute("aria-pressed", String(tool === "spotlight"));
    zoom.setAttribute("aria-pressed", String(tool === "zoom"));
  }

  function toggleTool(tool) {
    setTool(stage.dataset.tool === tool ? "pointer" : tool);
  }

  function toggleLaser() {
    laser.hidden = !laser.hidden;
    laserButton.setAttribute("aria-pressed", String(!laser.hidden));
  }

  function updatePointer() {
    if (!pointer) return;
    // Measure the unscaled slide viewport so the zoom never feeds back into
    // the pointer coordinates. Percentages also preserve focus between slides.
    const rect = stage.getBoundingClientRect();
    const x = (pointer.x - rect.left) / rect.width;
    const y = (pointer.y - rect.top) / rect.height;
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    stage.classList.toggle("pointing", inside);
    if (inside) {
      stage.style.setProperty("--focus-x", `${x * 100}%`);
      stage.style.setProperty("--focus-y", `${y * 100}%`);
    }
  }

  function clearPointer() {
    pointer = null;
    stage.classList.remove("pointing");
  }

  function trackPointer(e) {
    if (e.pointerType === "touch") {
      clearPointer();
      return;
    }
    pointer = { x: e.clientX, y: e.clientY };
    updatePointer();
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showControls(true);
    }
  }
  fullscreen.disabled = !document.fullscreenEnabled;
  fullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    fullscreen.setAttribute("aria-pressed", String(!!document.fullscreenElement));
    updatePointer();
  });
  laserButton.addEventListener("click", toggleLaser);
  spotlight.addEventListener("click", () => toggleTool("spotlight"));
  zoom.addEventListener("click", () => toggleTool("zoom"));
  stage.addEventListener("pointerenter", trackPointer);
  stage.addEventListener("pointermove", trackPointer);
  stage.addEventListener("pointerleave", clearPointer);
  stage.addEventListener("pointercancel", clearPointer);
  window.addEventListener("blur", clearPointer);
  window.addEventListener("resize", updatePointer);
  new ResizeObserver(updatePointer).observe(stage);
  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  document.addEventListener("pointermove", e => showControls(e.clientY > innerHeight - 72));
  document.addEventListener("click", e => {
    if (e.target.closest("nav, a")) return;
    if (e.clientY > innerHeight - 72) showControls(true);
    else go(index + 1);
  });
  document.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.key === " " || e.key === "Enter") && e.target.closest?.("button")) return;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": case " ": case "Enter":
        go(index + 1); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace":
        go(index - 1); break;
      case "Home": go(0, false); break;
      case "End": go(pages.length - 1, false); break;
      case "f": case "F": if (document.fullscreenEnabled) toggleFullscreen(); break;
      case "p": case "P": if (!e.repeat) toggleLaser(); break;
      case "s": case "S": if (!e.repeat) toggleTool("spotlight"); break;
      case "z": case "Z": if (!e.repeat) toggleTool("zoom"); break;
      case "Escape":
        if (stage.dataset.tool === "pointer") return;
        setTool("pointer"); break;
      default: return;
    }
    e.preventDefault();
  });
  go(0, false);
})();
