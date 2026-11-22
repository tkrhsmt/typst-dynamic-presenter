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
  const sizeButton = document.getElementById("toggle-sizes");
  const sizes = document.getElementById("tool-sizes");
  const position = document.getElementById("position");
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const fullscreen = document.getElementById("fullscreen");
  const overview = document.getElementById("overview");
  const slideGrid = document.getElementById("slide-grid");
  const slideNumber = document.getElementById("slide-number");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = -1;
  let active;
  let playback;
  let idleTimer;
  let pointer = null;
  const imageUrls = new Map();
  const prepared = new Map();
  let warmupPending = false;

  function imageUrl(id) {
    if (imageUrls.has(id)) return imageUrls.get(id);
    const template = document.getElementById(`tdp-image-${id}`);
    const encoded = template.content.textContent;
    let bytes;
    if (Uint8Array.fromBase64) {
      bytes = Uint8Array.fromBase64(encoded);
    } else {
      const binary = atob(encoded);
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    }
    // All appearances, including the lens, share this URL for the deck's lifetime.
    const url = URL.createObjectURL(new Blob([bytes], { type: template.dataset.type }));
    imageUrls.set(id, url);
    template.remove();
    return url;
  }

  function createFrame(page) {
    const frame = document.createElement("div");
    frame.className = "frame";
    const svg = new DOMParser().parseFromString(page.svg, "image/svg+xml").documentElement;
    frame.append(document.adoptNode(svg));
    for (const node of svg.querySelectorAll("image[data-tdp-image]")) {
      node.setAttribute("href", imageUrl(Number(node.dataset.tdpImage)));
    }
    return frame;
  }

  function mount(target) {
    const frame = prepared.get(target)?.frame ?? createFrame(pages[target]);
    prepared.delete(target);
    slides.append(frame);
    const box = frame.firstElementChild.viewBox.baseVal;
    stage.style.setProperty("--aspect", box.width / box.height);
    return frame;
  }

  // Prepare at most one neighboring frame per idle task. Re-read the position
  // when the task runs, since the presenter may already have jumped elsewhere.
  function warmNeighbors() {
    for (const target of prepared.keys()) {
      if (Math.abs(target - index) !== 1) prepared.delete(target);
    }
    if (warmupPending) return;
    function prepareNext() {
      const target = [index + 1, index - 1].find(i => pages[i] && !prepared.has(i));
      if (target === undefined) {
        warmupPending = false;
        return;
      }
      const page = pages[target];
      const frame = createFrame(page);
      const images = (page.images ?? []).map(id => {
        const img = new Image();
        img.src = imageUrl(id);
        img.decode?.().catch(() => {});
        return img;
      });
      prepared.set(target, { frame, images });
      schedule();
    }
    function schedule() {
      if (window.requestIdleCallback) window.requestIdleCallback(prepareNext, { timeout: 500 });
      else setTimeout(prepareNext, 32);
    }
    warmupPending = true;
    schedule();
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

  function currentSlide() {
    const following = starts.findIndex(start => start > index + 1);
    return (following < 0 ? starts.length : following) - 1;
  }

  function stepCount(slide) {
    return (starts[slide + 1] ?? pages.length + 1) - starts[slide];
  }

  function updatePosition() {
    const slide = currentSlide();
    const count = stepCount(slide);
    const step = index + 2 - starts[slide];
    position.textContent = `${slide + 1} / ${starts.length}`;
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
    if (target < 0 || target >= pages.length) return;
    if (target === index) {
      if (!animate) settle();
      return;
    }
    settle();
    const previous = index;
    const oldFrame = active;
    index = target;
    active = mount(index);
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
    warmNeighbors();
  }

  function goToSlide(slide) {
    if (slide >= 0 && slide < starts.length) go(starts[slide] - 1, false);
  }

  function openOverview(digit) {
    if (!slideGrid.childElementCount) {
      const template = document.getElementById("slide-preview");
      const cards = document.createDocumentFragment();
      starts.forEach((first, slide) => {
        const card = template.content.firstElementChild.cloneNode(true);
        card.value = slide;
        // Each image has its own SVG document, including its glyph and clip IDs.
        const page = pages[first - 1];
        card.querySelector("img").src = page.preview ??
          URL.createObjectURL(new Blob([page.svg], { type: "image/svg+xml" }));
        card.querySelector(".slide-label").textContent = `スライド ${slide + 1}`;
        const count = stepCount(slide);
        if (count > 1) card.querySelector("small").textContent = `${count}段階`;
        cards.append(card);
      });
      slideGrid.append(cards);
      slideNumber.max = starts.length;
    }
    slideGrid.querySelector("[aria-current]")?.removeAttribute("aria-current");
    const current = slideGrid.children[currentSlide()];
    current.setAttribute("aria-current", "page");
    clearPointer();
    slideNumber.value = digit ?? "";
    overview.showModal();
    (digit === undefined ? current : slideNumber).focus();
  }

  function chooseSlide(slide) {
    overview.close();
    goToSlide(slide);
    stage.focus({ preventScroll: true });
  }

  document.getElementById("show-overview").addEventListener("click", () => openOverview());
  document.getElementById("close-overview").addEventListener("click", () => overview.close());
  slideGrid.addEventListener("click", e => {
    const card = e.target.closest(".slide-choice");
    if (card) chooseSlide(Number(card.value));
  });
  document.getElementById("jump-form").addEventListener("submit", e => {
    e.preventDefault();
    chooseSlide(slideNumber.valueAsNumber - 1);
  });

  function overviewKey(e) {
    if (e.key === "Escape") {
      overview.close();
    } else if (e.target === slideNumber) {
      return;
    } else if (/^[0-9]$/.test(e.key)) {
      slideNumber.value = e.key;
      slideNumber.focus();
    } else {
      const card = e.target.closest?.(".slide-choice");
      if (!card) return;
      const columns = getComputedStyle(slideGrid).gridTemplateColumns.split(" ").length;
      const slide = Number(card.value);
      let target;
      switch (e.key) {
        case "ArrowLeft": target = slide - 1; break;
        case "ArrowRight": target = slide + 1; break;
        case "ArrowUp": target = slide - columns; break;
        case "ArrowDown": target = slide + columns; break;
        case "Home": target = 0; break;
        case "End": target = starts.length - 1; break;
        default: return;
      }
      slideGrid.children[target]?.focus();
    }
    e.preventDefault();
  }

  function showControls(show) {
    clearTimeout(idleTimer);
    controls.classList.toggle("visible", show || !sizes.hidden);
    if (show && sizes.hidden) {
      idleTimer = setTimeout(() => controls.classList.remove("visible"), 1800);
    }
  }

  function setSizesOpen(open) {
    sizes.hidden = !open;
    sizeButton.setAttribute("aria-expanded", String(open));
    showControls(true);
  }

  sizeButton.addEventListener("click", () => setSizesOpen(sizes.hidden));
  for (const input of sizes.querySelectorAll("input")) {
    const output = sizes.querySelector(`output[for="${input.id}"]`);
    const isFactor = input.id === "zoom-factor";
    function applySize() {
      const value = input.valueAsNumber;
      stage.style.setProperty(`--${input.id}`, isFactor ? value : value / 100);
      output.value = `${value}${isFactor ? "倍" : "%"}`;
      input.setAttribute("aria-valuetext", output.value);
    }
    input.addEventListener("input", applySize);
    applySize();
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
    if (!sizes.hidden && !sizes.contains(e.target) && !sizeButton.contains(e.target)) {
      setSizesOpen(false);
      return;
    }
    if (overview.open || e.target.closest("nav, dialog, a")) return;
    if (e.clientY > innerHeight - 72) showControls(true);
    else go(index + 1);
  });
  document.addEventListener("keydown", e => {
    if (!sizes.hidden) {
      if (e.key === "Escape") {
        setSizesOpen(false);
        sizeButton.focus();
        e.preventDefault();
      } else if (sizes.contains(e.target) &&
                 (e.key.startsWith("Arrow") || ["Home", "End", "PageUp", "PageDown"].includes(e.key))) {
        // Only pointing-device interactions resize tools, even after a drag leaves the slider focused.
        e.preventDefault();
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (overview.open) {
      overviewKey(e);
      return;
    }
    if (/^[0-9]$/.test(e.key)) {
      openOverview(e.key);
      e.preventDefault();
      return;
    }
    if ((e.key === " " || e.key === "Enter") && e.target.closest?.("button")) return;
    switch (e.key) {
      case "ArrowLeft": case "ArrowRight": {
        const direction = e.key === "ArrowRight" ? 1 : -1;
        if (e.shiftKey) goToSlide(currentSlide() + direction);
        else go(index + direction);
        break;
      }
      case "ArrowDown": case "PageDown": case " ": case "Enter":
        go(index + 1); break;
      case "ArrowUp": case "PageUp": case "Backspace":
        go(index - 1); break;
      case "Home": go(0, false); break;
      case "End": go(pages.length - 1, false); break;
      case "g": case "G": if (!e.repeat) openOverview(); break;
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
