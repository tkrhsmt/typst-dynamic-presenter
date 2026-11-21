// These are the six printed states of demo.typ, in the player's navigation order.
const frames = [
  ["スライド 1 / 4 · 月の公転", "地球と月を楕円軌道の模式図に配置した最初のスライド。"],
  ["スライド 2 / 4 · 段階 1 / 3", "楕円の軌道。前の図から月の位置と大きさが変わる。"],
  ["スライド 2 / 4 · 段階 2 / 3", "同じ軌道の図に、地球が楕円の焦点の一つにあるという説明が加わる。"],
  ["スライド 2 / 4 · 段階 3 / 3", "月と地球の距離は公転とともに変わるという説明が加わる。"],
  ["スライド 3 / 4 · 地球から月を見る", "暗い背景に「地球から月を見る」と表示される。"],
  ["スライド 4 / 4 · 月から地球を見る", "地球と月が文中で位置を入れ替え「月から地球を見る」と表示される。"],
];
const picture = document.getElementById("demo-image");
const caption = document.getElementById("demo-caption");
const prev = document.getElementById("demo-prev");
const next = document.getElementById("demo-next");
let current = 0;

function showFrame(index) {
  current = index;
  picture.src = `assets/frame-${index + 1}.webp`;
  picture.alt = frames[index][1];
  caption.textContent = frames[index][0];
  prev.disabled = index === 0;
  next.disabled = index === frames.length - 1;
}

prev.addEventListener("click", () => showFrame(current - 1));
next.addEventListener("click", () => showFrame(current + 1));
document.getElementById("demo-controls").hidden = false;
