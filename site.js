// The dice roll when pressed (and by themselves until then), and the short films play
// while they are on screen.

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const dice = [...document.querySelectorAll(".die")];
const kinds = ["Who", "Where", "What happens", "A feeling", "A thing"];

function roll(die) {
  const faces = die.dataset.faces.split(" ");
  const others = faces.filter((face) => face !== die.textContent);
  const next = others[Math.floor(Math.random() * others.length)];
  const show = () => {
    die.textContent = next;
    die.setAttribute("aria-label", `${kinds[dice.indexOf(die)]}: ${next}. Roll this die.`);
  };
  if (calm) return show();
  die.classList.remove("rolling");
  void die.offsetWidth; // start the hop again if it was already hopping
  die.classList.add("rolling");
  // The face changes while the die is edge-on, halfway through its turn.
  setTimeout(show, 210);
}

const rollAll = () => dice.forEach((die, index) => setTimeout(() => roll(die), calm ? 0 : index * 90));

// Until somebody rolls them, the dice roll themselves every five seconds, to show that
// they can. They wait while the page is in the background or the dice are out of sight,
// and with Reduce Motion on they never start.
let showing = calm || !dice.length ? 0 : setInterval(() => {
  if (document.hidden) return;
  const row = dice[0].getBoundingClientRect();
  if (row.bottom < 0 || row.top > window.innerHeight) return;
  rollAll();
}, 5000);
const taken = () => { clearInterval(showing); showing = 0; };

dice.forEach((die) => {
  die.addEventListener("click", () => { taken(); roll(die); });
  die.addEventListener("animationend", () => die.classList.remove("rolling"));
});

document.getElementById("roll")?.addEventListener("click", () => { taken(); rollAll(); });

// Every film starts by itself when it scrolls into view and stops when it leaves.
//
// - Nothing is downloaded until a film is about to be seen (the page says preload="none").
// - It plays muted, which is what lets a browser start it without being asked.
// - Whoever is watching has the last word: once they pause or play a film themselves,
//   it stops starting and stopping by itself and does what they chose while it is in view.
// - With Reduce Motion on, nothing starts by itself; the films wait to be played.
function selfStarting(film) {
  let visible = false;
  let chosen = null;      // true or false once the viewer has played or paused it
  let ours = false;       // the next play or pause event is one this code caused

  const wanted = () => visible && (chosen ?? !calm);
  const sync = () => {
    if (wanted()) {
      if (!film.paused) return;
      film.muted = true;
      ours = true;
      film.play().catch(() => {
        // The browser refused to start it: leave it for the viewer to play.
        ours = false;
        film.controls = true;
      });
    } else if (!film.paused) {
      ours = true;
      film.pause();
    }
  };

  film.addEventListener("play", () => { if (ours) ours = false; else chosen = true; });
  film.addEventListener("pause", () => {
    if (ours) ours = false;
    // A film that reaches its end pauses by itself; that is not the viewer's choice.
    else if (!film.ended) chosen = false;
  });

  // Nothing starts by itself under Reduce Motion, so every film shows its controls.
  if (calm) film.controls = true;

  // The short films have no controls of their own, so a tap or a key plays and pauses them.
  if (!film.controls) {
    film.tabIndex = 0;
    film.setAttribute("role", "button");
    const toggle = () => {
      chosen = film.paused;
      visible = true;
      sync();
    };
    film.addEventListener("click", toggle);
    film.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") { event.preventDefault(); toggle(); }
    });
  }

  if (!("IntersectionObserver" in window)) {
    film.controls = true;
    return;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.5 }).observe(film);
}

document.querySelectorAll("video").forEach(selfStarting);

// Writing sits on the lines of the page.
//
// The page is ruled every 34 pixels, and every block of text has a line height that is a
// whole number of rules, so once a block's first line sits on a rule all its lines do.
// Two passes put them there:
// 1. Things that are not text (films, pictures, dice, buttons) are padded underneath to
//    a whole number of rules, so whatever follows starts on the grid.
// 2. Each block of text is then moved, by a few pixels at most, until its first baseline
//    rests just above a rule. The move is measured, not assumed, so it holds for
//    whatever typeface the device ends up using.
const RULE = 34;
const REST = 3; // how far above the rule a baseline sits, like ink on a line
const blocks = ".masthead, .dice, .actions, .top, .step video, .worlds, .facts img, .facts .drawn, .screens, p:has(> .chunky)";
const writing = ".tagline, .soon, h1:not(.masthead), h2, h3, p:not(:has(> .chunky)), .words li, .words .back, footer nav";
const pen = document.createElement("canvas").getContext("2d");

function firstLetter(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.data.search(/\S/);
    if (at >= 0 && node.parentElement.closest(".drawn, .world, .chunky") === null) return [node, at];
  }
  return null;
}

function baseline(element) {
  const found = firstLetter(element);
  if (!found) return null;
  const [node, at] = found;
  const range = document.createRange();
  range.setStart(node, at);
  range.setEnd(node, at + 1);
  const box = range.getClientRects()[0];
  if (!box) return null;
  const style = getComputedStyle(node.parentElement);
  pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const descent = pen.measureText("x").fontBoundingBoxDescent;
  if (!Number.isFinite(descent)) return null;
  // The box around a letter runs from the top of the typeface to the bottom of its descenders.
  return box.bottom - descent + window.scrollY;
}

// Where whatever follows a block begins: the top of the next thing in the flow, or the
// block's own lower edge when nothing follows it.
function after(block) {
  const next = block.nextElementSibling;
  const edge = block.getBoundingClientRect().bottom + window.scrollY;
  return next ? Math.max(edge, next.getBoundingClientRect().top + window.scrollY) : edge;
}

function rule() {
  // Put the writing back where the layout has it before measuring anything: a moved
  // line would be mistaken for the place the next block starts.
  const lines = [...document.querySelectorAll(writing)];
  lines.forEach((line) => { line.style.translate = ""; });
  for (const block of document.querySelectorAll(blocks)) {
    block.style.marginBottom = "";
    // A column that spreads its own contents (the first screen on a phone) decides its
    // own spacing; padding its parts would only make it taller than the screen.
    const around = getComputedStyle(block.parentElement);
    if (around.display === "flex" && around.flexDirection === "column") continue;
    const end = after(block);
    const short = (RULE - (end % RULE)) % RULE;
    if (short < 0.5 || short > RULE - 0.5) continue;
    const edge = block.getBoundingClientRect().bottom + window.scrollY;
    const own = parseFloat(getComputedStyle(block).marginBottom) || 0;
    block.style.marginBottom = `${own + short}px`;
    // Margins that touch swallow one another. If the space did not grow, ask for the
    // whole gap that is wanted instead.
    if (Math.abs(after(block) - (end + short)) > 0.5) block.style.marginBottom = `${end - edge + short}px`;
  }
  // Read every position first, then move: one pass of layout instead of one per block.
  const moves = lines.map((line) => {
    const at = baseline(line);
    if (at === null) return 0;
    let move = (RULE - REST - 1 - (at % RULE)) % RULE; // the rule itself is the last pixel of each 34
    if (move > RULE / 2) move -= RULE;
    if (move < -RULE / 2) move += RULE;
    return move;
  });
  lines.forEach((line, index) => { if (Math.abs(moves[index]) > 0.25) line.style.translate = `0 ${moves[index].toFixed(2)}px`; });
}

let ruling = 0;
const ruleSoon = () => { cancelAnimationFrame(ruling); ruling = requestAnimationFrame(rule); };
rule();
window.addEventListener("load", ruleSoon);
window.addEventListener("resize", ruleSoon);
document.fonts?.ready.then(ruleSoon);
