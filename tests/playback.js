// Executed after the real player has mounted the compiled demo in Chromium.
(async () => {
  let result;
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const key = (key, options = {}) => document.activeElement.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }));
  const boxes = selector => [...document.querySelectorAll(selector)].map(el => el.getBoundingClientRect());
  const seek = fraction => {
    const stage = document.querySelector("#stage");
    const lens = document.querySelector("#lens-view").shadowRoot;
    for (const animation of [...stage.getAnimations({ subtree: true }), ...lens.getAnimations()]) {
      animation.pause();
      animation.currentTime = animation.effect.getTiming().duration * fraction;
    }
  };
  function aligned(selector) {
    const [a, b] = boxes(selector);
    for (const prop of ["x", "y", "width", "height"]) {
      check(Math.abs(a[prop] - b[prop]) < 1, selector + " diverged on " + prop);
    }
    return b;
  }

  function checkPointerTools() {
    const stage = document.querySelector("#stage");
    const slides = document.querySelector("#slides");
    const lens = document.querySelector("#lens");
    const magnified = document.querySelector("#lens-view");
    const laser = document.querySelector("#laser");
    const laserButton = document.querySelector("#toggle-laser");
    const spotlight = document.querySelector("#spotlight");
    const zoom = document.querySelector("#zoom");
    const rect = stage.getBoundingClientRect();
    const close = (a, b) => Math.abs(a - b) < 1;
    function point(x, y, laserVisible = true) {
      const clientX = Math.round(rect.left + x * rect.width);
      const clientY = Math.round(rect.top + y * rect.height);
      stage.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY, pointerType: "mouse", bubbles: true }));
      if (laserVisible) {
        const dot = laser.getBoundingClientRect();
        check(getComputedStyle(laser).visibility === "visible" && dot.width > 0 &&
              close(dot.left + dot.width / 2, clientX) && close(dot.top + dot.height / 2, clientY), "laser lost the cursor");
      } else {
        check(laser.getClientRects().length === 0, "hidden laser reappeared on pointer movement");
      }
      return { x: clientX - rect.left, y: clientY - rect.top };
    }
    point(.23, .67);
    check(laserButton.getAttribute("aria-pressed") === "true", "laser should start enabled");
    key("P");
    key("p", { repeat: true });
    check(laser.getClientRects().length === 0 && laserButton.getAttribute("aria-pressed") === "false",
          "P must hide the laser immediately and ignore held keys");
    key("S");
    key("s", { repeat: true });
    check(spotlight.getAttribute("aria-pressed") === "true" &&
          getComputedStyle(stage, "::after").backgroundImage.includes("radial-gradient"), "spotlight missing");
    const focusBefore = stage.style.getPropertyValue("--focus-x");
    point(.65, .4, false);
    check(stage.style.getPropertyValue("--focus-x") !== focusBefore, "spotlight must track while the laser is hidden");
    key("z");
    check(zoom.getAttribute("aria-pressed") === "true" && spotlight.getAttribute("aria-pressed") === "false",
          "zoom must replace the spotlight");
    for (const [x, y] of [[.23, .67], [.86, .13], [.01, .99]]) {
      const focus = point(x, y, false);
      const original = slides.getBoundingClientRect();
      check(close(original.left, rect.left) && close(original.top, rect.top) &&
            close(original.width, rect.width) && close(original.height, rect.height), "slide outside lens moved");
      const view = magnified.getBoundingClientRect();
      check(close(view.width, 2 * rect.width) && close(view.left, rect.left - focus.x) &&
            close(view.height, 2 * rect.height) && close(view.top, rect.top - focus.y), "2x lens lost the cursor");
      const clip = /^circle\(([\d.]+)px at ([\d.]+)% ([\d.]+)%\)$/.exec(getComputedStyle(lens).clipPath);
      check(clip && Number(clip[1]) > 0 && close(rect.width * clip[2] / 100, focus.x) &&
            close(rect.height * clip[3] / 100, focus.y), "circular clip lost the cursor");
    }
    key("ArrowRight");
    seek(.5);
    aligned('[data-object="moon"]');
    check(stage.dataset.tool === "zoom", "navigation reset the projection tool");
    const moon = '[data-object="moon"]';
    const sourceMoon = slides.querySelector(moon).getBoundingClientRect();
    const lensMoon = magnified.shadowRoot.querySelector(moon).getBoundingClientRect();
    const view = magnified.getBoundingClientRect();
    check(close(lensMoon.x, view.x + (sourceMoon.x - rect.x) * 2) &&
          close(lensMoon.y, view.y + (sourceMoon.y - rect.y) * 2) &&
          close(lensMoon.width, sourceMoon.width * 2), "morph must track the same object inside the lens");
    stage.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
    check(lens.getClientRects().length === 0, "lens must hide when the pointer leaves");
    point(.5, .5, false);
    check(lens.getClientRects().length === 1, "lens must reappear on pointer re-entry");
    laserButton.click();
    const dot = laser.getBoundingClientRect();
    check(laserButton.getAttribute("aria-pressed") === "true" && getComputedStyle(laser).visibility === "visible" &&
          close(dot.left + dot.width / 2, rect.left + rect.width / 2) && stage.dataset.tool === "zoom",
          "the toolbar must restore the laser at the current cursor without leaving zoom");
    check(document.querySelector("#position").textContent.startsWith("2 / 4"), "laser toggle advanced the slide");
    key("Home");
    zoom.click();
    check(lens.getClientRects().length === 0, "toolbar must dismiss the lens");
    spotlight.click();
    key("Escape");
    check(stage.dataset.tool === "pointer" && document.querySelector("#position").textContent === "1 / 4",
          "tool buttons must not advance the slide");
    stage.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
    check(getComputedStyle(laser).visibility === "hidden", "laser must hide outside the stage");
  }

  async function checkSlideNavigation() {
    const overview = document.getElementById("overview");
    const grid = document.getElementById("slide-grid");
    const input = document.getElementById("slide-number");
    const position = () => document.getElementById("position").textContent;
    key("ArrowRight", { shiftKey: true });
    key("ArrowRight");
    const original = position();
    key("g");
    const current = grid.querySelector('[aria-current="page"]');
    check(overview.open && grid.children.length === 4 && current === grid.children[1] &&
          document.activeElement === current, "overview must group overlays and focus the active slide");
    check(current.textContent.includes("3段階"), "overview must show the number of steps");
    await current.querySelector("img").decode();
    grid.style.maxHeight = "80px";
    check(grid.scrollHeight > grid.clientHeight &&
          current.querySelector(".slide-caption").getBoundingClientRect().bottom <= current.getBoundingClientRect().bottom,
          "a short viewport must scroll without clipping the slide labels");
    grid.style.removeProperty("max-height");
    key("ArrowRight");
    check(document.activeElement === grid.children[2] && position() === original, "browsing thumbnails advanced playback");
    key("Escape");
    check(!overview.open && position() === original && original.includes("2/3"), "cancel must preserve the current step");

    document.getElementById("show-overview").click();
    current.querySelector("img").click();
    check(!overview.open && position().includes("段階 1/3"), "choosing a thumbnail must land on its first step");
    key("Enter");
    check(position() === original, "Enter must resume step-by-step playback after a jump");
    key("ArrowRight", { shiftKey: true });
    check(position() === "3 / 4", "Shift+Right must skip remaining steps");
    key("ArrowLeft", { shiftKey: true });
    check(position().includes("段階 1/3"), "Shift+Left must land on the previous slide's first step");

    key("4");
    check(overview.open && document.activeElement === input && input.value === "4", "digit shortcut lost the first digit");
    for (const invalid of ["", "0", "5", "1.5"]) {
      input.value = invalid;
      input.form.requestSubmit();
      check(overview.open && position().startsWith("2 / 4"), "invalid slide number navigated");
    }
    input.value = "4";
    input.form.querySelector("button").click();
    check(!overview.open && position() === "4 / 4" && document.getElementById("next").disabled,
          "number entry must jump directly to the destination");
    key("ArrowRight", { shiftKey: true });
    key("Home");
    key("ArrowLeft", { shiftKey: true });
    check(position() === "1 / 4" && document.getElementById("prev").disabled, "jumps must respect deck boundaries");
  }

  function checkToolSizes() {
    const panel = document.getElementById("tool-sizes");
    const toggle = document.getElementById("toggle-sizes");
    const stage = document.getElementById("stage");
    const diameter = () => document.getElementById("laser").getBoundingClientRect().width;
    const lensClip = () => getComputedStyle(document.getElementById("lens")).clipPath;
    const spot = () => getComputedStyle(stage, "::after").backgroundImage;
    function adjust(id, value) {
      const slider = document.getElementById(id);
      slider.value = value;
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      slider.click();
      check(!panel.hidden, "adjusting the size closed the panel");
    }
    document.getElementById("spotlight").click();
    const originalSpot = spot(), originalLens = lensClip(), originalDot = diameter();
    toggle.click();
    adjust("laser-scale", 150);
    check(Math.abs(diameter() - originalDot * 1.5) < 0.1 && spot() === originalSpot, "pointer size must be independent");
    adjust("spotlight-scale", 50);
    const smallSpot = spot();
    check(smallSpot !== originalSpot && lensClip() === originalLens, "spotlight size changed the lens");
    adjust("lens-scale", 200);
    adjust("zoom-factor", 3);
    check(spot() === smallSpot && lensClip() !== originalLens, "lens size changed the spotlight");
    document.getElementById("zoom-factor").focus();
    check(!key("ArrowRight"), "a focused slider accepted a sizing key");
    stage.click();
    check(panel.hidden && document.getElementById("position").textContent === "1 / 4", "dismissing sizes advanced the page");
    document.getElementById("zoom").click();
    key("ArrowRight");
    const rect = stage.getBoundingClientRect();
    stage.dispatchEvent(new PointerEvent("pointermove", {
      pointerType: "mouse", clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2, bubbles: true,
    }));
    const view = document.getElementById("lens-view");
    check(Math.abs(view.getBoundingClientRect().width - 3 * rect.width) < 1, "slide navigation lost the 3x magnification");
    check(Math.abs(diameter() - originalDot * 1.5) < 0.1, "slide navigation lost the pointer size");
  }

  async function checkDemo() {
    await checkSlideNavigation();
    checkPointerTools();
    const moon = '[data-object="moon"]';
    const origin = boxes(moon)[0];
    key("ArrowRight");
    seek(0);
    check(Math.abs(aligned(moon).x - origin.x) < 1, "morph must start at the old location");
    seek(0.5);
    check(aligned(moon).x < origin.x - 50, "matched objects must move together");
    key("ArrowRight");
    check(document.querySelector("#position").textContent.includes("2/3"), "appear step was skipped");
    key("ArrowRight");
    seek(0.5);
    const fading = [...document.querySelectorAll(".frame:last-child [data-fade]")];
    check(fading.length > 0, "the demo explanation must fade");
    for (const node of fading) {
      const alpha = Number(getComputedStyle(node).opacity);
      check(alpha > 0 && alpha < 1, "target must be partially visible during fade");
    }
    check(getComputedStyle(document.querySelector('.frame:last-child [data-object="moon"]')).opacity === "1",
          "the neighboring CeTZ object must stay opaque");
    key("ArrowRight");
    seek(0.5);
    const [out, incoming] = boxes(".frame");
    check(out.x < 0 && incoming.x > 0 && Math.abs(out.right - incoming.left) < 1, "push must move both pages");
    key("ArrowRight");
    seek(0.5);
    aligned('[data-word="地球"]');
    key("ArrowLeft");
    key("ArrowLeft");
    seek(0.5);
    const [backOut, backIn] = boxes(".frame");
    check(backOut.x > 0 && backIn.x < 0, "backward push must reverse direction");
    key("Home");
    check(boxes(".frame").length === 1 && boxes(moon).length === 1, "jump must clean up interrupted transitions");
    checkToolSizes();
  }

  function checkOverlays() {
    const active = () => document.querySelector(".frame:last-child");
    const opacity = n => Number(getComputedStyle(n).opacity);
    key("ArrowRight");
    seek(.5);
    check(opacity(active()) > 0 && opacity(active()) < 1, "pause must blend adjacent native states");
    for (const duration of [111, 222]) {
      const alpha = opacity(active().querySelector(`[data-fade="${duration}"]`));
      check(alpha > 0 && alpha < 1, "uncover and only must fade on entry");
    }
    key("ArrowRight");
    check(!active().querySelector('[data-fade="111"]'), "uncover must stay visible without replaying");
    key("ArrowRight");
    seek(.5);
    check(opacity(active().querySelector('[data-fade="222"]')) < 1, "only must fade on re-entry");

    key("ArrowRight");
    key("ArrowRight");
    key("ArrowRight");
    seek(.5);
    const line = active().querySelector('[data-fade="777"]');
    check(line?.querySelector("path[stroke]") && opacity(line) > 0 && opacity(line) < 1, "the CeTZ line must fade");
    check(opacity(active().querySelector('[data-object="node"]')) === 1, "neighboring CeTZ object must stay opaque");

    key("End");
    const moving = '[data-object="moving"]';
    const end = boxes(moving)[0];
    key("ArrowLeft");
    seek(.5);
    check(aligned(moving).x < end.x, "a backward pause must morph the CeTZ shape");
    key("ArrowRight");
    seek(0);
    const start = aligned(moving);
    seek(.5);
    const mid = aligned(moving);
    check(start.x < mid.x && mid.x < end.x && start.width < mid.width && mid.width < end.width,
          "a forward pause must interpolate the named CeTZ shape's position and size");
  }

  function checkAlternatives() {
    const frames = () => [...document.querySelectorAll("#slides > .frame")];
    const earth = '[data-word="地球"]';
    const showStep = () => key("ArrowRight");
    const start = boxes(earth)[0].x;
    showStep();
    seek(.5);
    const [outgoing, incoming] = frames();
    check(aligned(earth).x > start, "the word must move inside its alternative");
    for (const frame of [outgoing, incoming]) {
      const fade = frame.querySelector("[data-variant]");
      const alpha = Number(getComputedStyle(fade).opacity);
      check(alpha > 0 && alpha < 1 && getComputedStyle(fade).visibility === "visible",
            "both branches must participate in the local crossfade");
      check(getComputedStyle(frame).opacity === "1", "unrelated content must not fade");
    }
    check(getComputedStyle(outgoing.firstElementChild).visibility === "hidden",
          "the outgoing slide background must not obscure the destination");
    showStep();
    check(frames().length === 1, "holding the last alternative must not replay its animation");
    showStep();
    const sample = '[data-object="sample"]';
    const origin = boxes(sample)[0];
    showStep();
    seek(.5);
    const middle = aligned(sample);
    check(middle.x > origin.x && middle.width > origin.width, "CeTZ alternative must move and grow");
    key("ArrowLeft");
    seek(0);
    const end = aligned(sample);
    seek(.5);
    check(aligned(sample).x < end.x, "CeTZ alternative must also morph in reverse");
    key("Home");
    check(frames().length === 1 && getComputedStyle(frames()[0].firstElementChild).visibility === "visible",
          "interrupting a local transition must restore the destination");
  }

  async function checkImagePages() {
    const frameImage = () => document.querySelector("#slides .frame:last-child image");
    // The second page should prepare during the title slide without changing the stage.
    for (let i = 0; i < 150 && document.getElementById("tdp-image-0"); i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    check(!document.getElementById("tdp-image-0") && !frameImage(), "the upcoming photo was not prepared");
    key("ArrowRight");
    const url = frameImage().getAttribute("href");
    check(url.startsWith("blob:"), "the projected frame must use a shared image resource");
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    check(photo.naturalWidth === 4 && photo.naturalHeight === 4, "original photo dimensions changed");
    key("z");
    const mirror = document.querySelector("#lens-view").shadowRoot.querySelector("image");
    check(mirror.getAttribute("href") === url, "the lens lost the photo");
    key("End");
    key("ArrowLeft");
    check(frameImage().getAttribute("href") === url && document.getElementById("position").textContent.includes("2/2"),
          "a jump or reverse step lost the shared photo");
    key("g");
    const preview = document.querySelectorAll(".slide-choice img")[1];
    await preview.decode();
    const canvas = document.createElement("canvas");
    canvas.width = preview.naturalWidth;
    canvas.height = preview.naturalHeight;
    const context = canvas.getContext("2d");
    context.drawImage(preview, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    check(pixels.some((value, i) => i % 4 === 0 && value === 45 && pixels[i + 1] === 136 && pixels[i + 2] === 90),
          "the thumbnail must contain the actual photo");
  }

  try {
    if (location.pathname === "/images") await checkImagePages();
    else if (location.pathname === "/overlays") checkOverlays();
    else if (location.pathname === "/alternatives") checkAlternatives();
    else await checkDemo();
    result = "passed";
  } catch (error) {
    result = error.stack;
  }
  fetch("/result", { method: "POST", body: result });
})();
