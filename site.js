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

// Each of the four short films plays only while it can be seen.
const films = [...document.querySelectorAll(".step video")];
if (calm || !("IntersectionObserver" in window)) {
  films.forEach((film) => { film.controls = true; });
} else {
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.play().catch(() => { entry.target.controls = true; });
      else entry.target.pause();
    }
  }, { threshold: 0.5 });
  films.forEach((film) => watcher.observe(film));
}
