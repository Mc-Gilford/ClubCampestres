// Tilt and moving highlight reference — https://codepen.io/markmiro/pen/wbqMPa
import { reducedMotion } from "./motion.js?v=7";
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const cards = new Set([...document.querySelectorAll(".editorial-tile, .tour-depth"), ...[...document.querySelectorAll(".card-picture")].map(el => el.closest(".card"))]);
for (const card of cards) {
  card.classList.add("tilt-interactive");
  const glow = document.createElement("span");
  glow.className = "tilt-light";
  glow.setAttribute("aria-hidden", "true");
  card.append(glow);
  let frame = 0;
  let point;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
    card.classList.remove("tilt-active");
  }
  card.addEventListener("pointermove", event => {
    if (reducedMotion.matches || !fine.matches) return;
    point = { x: event.clientX, y: event.clientY };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (point.x - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (point.y - rect.top) / rect.height));
      card.style.setProperty("--tilt-x", ((.5 - y) * 8) + "deg");
      card.style.setProperty("--tilt-y", ((x - .5) * 10) + "deg");
      card.style.setProperty("--glow-x", x * 100 + "%");
      card.style.setProperty("--glow-y", y * 100 + "%");
      card.classList.add("tilt-active");
    });
  });
  card.addEventListener("pointerleave", reset);
  card.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" || reducedMotion.matches) return;
    card.classList.add("tilt-active");
    card.style.setProperty("--glow-x", "50%");
    card.style.setProperty("--glow-y", "50%");
  }, { passive: true });
  card.addEventListener("pointerup", () => { if (!fine.matches) reset(); });
  card.addEventListener("pointercancel", reset);
  reducedMotion.addEventListener("change", reset);
}
