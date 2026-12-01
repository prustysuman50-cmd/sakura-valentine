/* =========  EDIT THESE  ========= */
const QUESTION = "Will you be my Valentine?";
const YES_TEXT = "Yayy! Knew you would say yes!";

const NO_MESSAGES = [
  "Are you sure?",
  "Really sure??",
  "Are you positive?",
  "Pookie please...",
  "Just think about it!",
  "If you say no, I will be really sad...",
  "I will be very sad...",
  "I will be very very very sad...",
  "Ok fine, I will stop asking...",
  "Just kidding, say yes please! ❤️"
];

// Optional: use your own GIFs instead of the drawn bunny.
// Put the files in the "gifs" folder, then fill in all three, e.g. "gifs/idle.gif"
const GIFS = { idle: "", sad: "", happy: "" };

const YES_GROWTH = 0.2;    // how much Yes grows on each No
const YES_MAX = 2;         // biggest size, so it always fits the screen
/* ================================ */

const $ = (id) => document.getElementById(id);
const title = $("title"), yes = $("yes"), no = $("no"), noLabel = $("noLabel");
const choices = $("choices"), again = $("again"), plushie = $("plushie"), gif = $("gif");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let noCount = 0;

/* ---------- Plushie mood ---------- */
const MOOD_LABELS = {
  idle: "A bunny plushie waiting for your answer",
  sad: "The bunny plushie is crying",
  happy: "The bunny plushie is jumping with joy"
};
const useGifs = Object.values(GIFS).every(Boolean);

function showDrawnBunny() { gif.hidden = true; plushie.style.display = ""; }
gif.addEventListener("error", showDrawnBunny);   // missing file: fall back to the bunny

function setMood(mood) {
  document.body.dataset.mood = mood;
  plushie.setAttribute("aria-label", MOOD_LABELS[mood]);
  if (useGifs) {
    gif.src = GIFS[mood];
    gif.alt = MOOD_LABELS[mood];
    gif.hidden = false;
    plushie.style.display = "none";
  }
}

/* ---------- Yes / No ---------- */
no.addEventListener("click", () => {
  const message = NO_MESSAGES[noCount % NO_MESSAGES.length];
  noCount++;
  noLabel.textContent = message;
  noLabel.classList.toggle("long", message.length > 12);
  yes.style.setProperty("--size", Math.min(1 + noCount * YES_GROWTH, YES_MAX));
  setMood("sad");
});

yes.addEventListener("click", () => {
  setMood("happy");
  title.textContent = YES_TEXT;
  choices.hidden = true;
  again.hidden = false;
  again.focus({ preventScroll: true });
  burst();
});

again.addEventListener("click", () => {
  noCount = 0;
  title.textContent = QUESTION;
  noLabel.textContent = "No";
  noLabel.classList.remove("long");
  yes.style.removeProperty("--size");
  choices.hidden = false;
  again.hidden = true;
  setMood("idle");
});

/* ---------- Cards follow the cursor ---------- */
document.querySelectorAll(".card").forEach((card) => {
  const tag = card.querySelector(".tag");
  const reset = () => {
    card.classList.remove("moving");
    ["--x", "--y", "--rx", "--ry", "--rz"].forEach((p) => tag.style.removeProperty(p));
  };
  card.addEventListener("pointermove", (e) => {
    if (calm) return;
    const box = card.getBoundingClientRect();
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const dx = clamp(((e.clientX - box.left) / box.width) * 2 - 1);   // -1 left, +1 right
    const dy = clamp(((e.clientY - box.top) / box.height) * 2 - 1);   // -1 top,  +1 bottom
    card.classList.add("moving");
    tag.style.setProperty("--x", `${dx * 16}px`);
    tag.style.setProperty("--y", `${dy * 12}px`);
    tag.style.setProperty("--rx", `${-dy * 20}deg`);
    tag.style.setProperty("--ry", `${dx * 24}deg`);
    tag.style.setProperty("--rz", `${dx * 6}deg`);
  });
  ["pointerleave", "pointerup", "pointercancel"].forEach((type) =>
    card.addEventListener(type, (e) => {
      if (type !== "pointerup" || e.pointerType !== "mouse") reset();
    })
  );
});

/* ---------- Make the plushie feel alive ---------- */
function closeEyes(then) {
  plushie.classList.add("blinking");
  setTimeout(() => { plushie.classList.remove("blinking"); if (then) then(); }, 130);
}
function blinkLoop() {
  setTimeout(() => {
    // now and then it blinks twice
    closeEyes(Math.random() < 0.25 ? () => setTimeout(closeEyes, 120) : null);
    blinkLoop();
  }, 1200 + Math.random() * 2600);
}
if (!calm) blinkLoop();

// eyes follow the cursor or finger
function lookAt(e) {
  if (calm) return;
  const box = plushie.getBoundingClientRect();
  const dx = e.clientX - (box.left + box.width / 2);
  const dy = e.clientY - (box.top + box.height / 2);
  const far = Math.max(Math.hypot(dx, dy), 150);
  plushie.style.setProperty("--look-x", `${(dx / far) * 7}px`);
  plushie.style.setProperty("--look-y", `${(dy / far) * 5}px`);
}
window.addEventListener("pointermove", lookAt);
window.addEventListener("pointerdown", lookAt);

/* ---------- Cherry blossom trees ---------- */
function drawTree(svg, seed) {
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const colors = ["#ff9dbd", "#ffb7cf", "#ffd0df", "#f783aa"];
  const clusters = [[40, 130, 110], [150, 90, 90], [215, 175, 70], [95, 225, 85], [10, 265, 80], [250, 105, 45]];
  let blossoms = "";
  clusters.forEach(([cx, cy, r]) => {
    blossoms += `<circle cx="${cx}" cy="${cy}" r="${r * 0.7}" fill="#ffb7cf"/>`;
    for (let i = 0; i < r * 0.8; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r;
      blossoms += `<circle cx="${cx + Math.cos(a) * d}" cy="${cy + Math.sin(a) * d}" r="${7 + rand() * 12}" fill="${colors[Math.floor(rand() * colors.length)]}"/>`;
    }
  });
  svg.innerHTML = `
    <g fill="none" stroke="#7a4a52" stroke-linecap="round">
      <path d="M35 610 C70 500 40 420 80 330" stroke-width="40"/>
      <path d="M68 390 Q130 310 215 180 M80 335 Q40 250 45 140 M110 320 Q130 220 155 100 M150 270 Q200 240 235 190" stroke-width="15"/>
    </g>
    <g class="crown">${blossoms}</g>`;
}
document.querySelectorAll(".tree").forEach((tree, i) => drawTree(tree, 11 + i * 96));

/* ---------- Falling petals and leaves ---------- */
const canvas = $("petals"), ctx = canvas.getContext("2d");
let W, H, wind = 0, lastX = null;
const items = [];

function resize() {
  const ratio = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * ratio; canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener("resize", resize);
resize();

// moving the mouse makes a small breeze
window.addEventListener("pointermove", (e) => {
  if (lastX !== null) wind = Math.max(-3, Math.min(3, wind + (e.clientX - lastX) * 0.008));
  lastX = e.clientX;
});

function makeItem(type) {
  return {
    type,                                   // "petal", "leaf" or "heart"
    x: Math.random() * W, y: Math.random() * -H,
    size: 6 + Math.random() * 8,
    vx: 0.2 + Math.random() * 0.6, vy: 0.6 + Math.random() * 1.1,
    angle: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.05,
    flip: Math.random() * 6.3,
    color: type === "leaf"
      ? ["#7fbf6a", "#a8d46f", "#f2a65a"][Math.floor(Math.random() * 3)]
      : ["#ff9dbd", "#ffc2d6", "#f783aa"][Math.floor(Math.random() * 3)],
    once: false
  };
}

const total = calm ? 0 : Math.min(70, Math.round(W / 16) + 22);
for (let i = 0; i < total; i++) {
  const item = makeItem(i % 4 === 0 ? "leaf" : "petal");
  item.y = Math.random() * H;
  items.push(item);
}

function burst() {
  if (calm) return;
  for (let i = 0; i < 90; i++) {
    const item = makeItem(i % 2 ? "heart" : "petal");
    const a = Math.random() * Math.PI * 2, speed = 3 + Math.random() * 8;
    Object.assign(item, {
      x: W / 2, y: H * 0.45, once: true,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 4,
      size: 7 + Math.random() * 10
    });
    items.push(item);
  }
}

function draw(p) {
  const s = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.scale(0.45 + Math.abs(Math.cos(p.flip)) * 0.55, 1);   // flutter
  ctx.fillStyle = p.color;
  ctx.beginPath();
  if (p.type === "leaf") {
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, 0, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, 0, 0, -s);
  } else if (p.type === "heart") {
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.5, 0, -s * 0.8, -s * 1.1, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.5, 0, 0, s);
  } else {
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s, s * 0.3, -s * 0.8, -s, -s * 0.2, -s * 0.8);
    ctx.lineTo(0, -s * 0.5);
    ctx.lineTo(s * 0.2, -s * 0.8);
    ctx.bezierCurveTo(s * 0.8, -s, s, s * 0.3, 0, s);
  }
  ctx.fill();
  if (p.type === "leaf") {
    ctx.strokeStyle = "rgba(255,255,255,.6)";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7); ctx.lineTo(0, s * 0.7); ctx.stroke();
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 16.7, 3);   // same speed on every screen
  last = now;
  ctx.clearRect(0, 0, W, H);
  wind *= Math.pow(0.97, dt);
  for (let i = items.length - 1; i >= 0; i--) {
    const p = items[i];
    p.flip += 0.04 * dt;
    p.angle += p.spin * dt;
    if (p.once) { p.vy += 0.16 * dt; p.vx *= Math.pow(0.985, dt); p.x += p.vx * dt; }
    else p.x += (p.vx + wind + Math.sin(p.flip) * 0.7) * dt;
    p.y += p.vy * dt;
    if (p.once && p.y > H + 30) { items.splice(i, 1); continue; }
    if (!p.once && p.y > H + 30) { p.y = -30; p.x = Math.random() * W; }
    if (!p.once && p.x > W + 30) p.x = -30;
    if (!p.once && p.x < -30) p.x = W + 30;
    draw(p);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

title.textContent = QUESTION;
setMood("idle");
