// Executed after the real player has mounted the compiled demo in Chromium.
(() => {
  let result;
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const key = key => document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  const boxes = selector => [...document.querySelectorAll(selector)].map(el => el.getBoundingClientRect());
  const seek = fraction => {
    for (const animation of document.querySelector("#stage").getAnimations({ subtree: true })) {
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

  function checkDemo() {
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
    check(fading.length === 2, "text and the CeTZ distance line must enter together");
    check(fading.some(n => n.querySelector("path[stroke-dasharray]")), "the dashed CeTZ path must fade");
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

  try {
    if (location.pathname === "/overlays") checkOverlays();
    else checkDemo();
    result = "passed";
  } catch (error) {
    result = error.stack;
  }
  fetch("/result", { method: "POST", body: result });
})();
