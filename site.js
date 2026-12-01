// The dice roll when pressed, and the short films play while they are on screen.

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

dice.forEach((die) => {
  die.addEventListener("click", () => roll(die));
  die.addEventListener("animationend", () => die.classList.remove("rolling"));
});

document.getElementById("roll")?.addEventListener("click", () => {
  dice.forEach((die, index) => setTimeout(() => roll(die), calm ? 0 : index * 90));
});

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
