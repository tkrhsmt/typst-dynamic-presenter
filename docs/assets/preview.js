// Drive the embedded player's own controls so clicks, shortcuts and transitions
// share its single navigation state. The links also work without this toolbar.
for (const preview of document.querySelectorAll(".preview")) {
  const frame = preview.querySelector(".deck");
  const buttons = preview.querySelector(".deck-buttons");
  const prev = buttons.querySelector("[data-prev]");
  const next = buttons.querySelector("[data-next]");
  const caption = preview.querySelector(".deck-position");
  let observer;

  function connect() {
    observer?.disconnect();
    buttons.hidden = true;
    const doc = frame.contentDocument;
    const position = doc?.getElementById("position");
    const back = doc?.getElementById("prev");
    const forward = doc?.getElementById("next");
    if (!position || !position.textContent || !back || !forward) return;

    function sync() {
      caption.textContent = Array.from(position.childNodes, node => node.textContent).join(" · ");
      prev.disabled = back.disabled;
      next.disabled = forward.disabled;
    }

    prev.onclick = () => back.click();
    next.onclick = () => forward.click();
    observer = new MutationObserver(sync);
    observer.observe(position, { childList: true, subtree: true, characterData: true });
    sync();
    buttons.hidden = false;
  }

  frame.addEventListener("load", connect);
  connect();
}
