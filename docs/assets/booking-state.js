const key = "cct-booking";
export function readBooking() {
  try { return JSON.parse(sessionStorage.getItem(key) || "{}"); } catch { return {}; }
}
export function rememberBooking(fields) {
  try { sessionStorage.setItem(key, JSON.stringify({ ...readBooking(), ...fields })); } catch { /* Forms also work with browser storage disabled. */ }
}
export function carryBooking(url) {
  const destination = new URL(url, location.origin);
  const saved = readBooking();
  for (const field of ["checkin", "checkout", "adults"]) if (saved[field]) destination.searchParams.set(field, saved[field]);
  return destination.href;
}
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (!link || link.hasAttribute("data-room-book")) return;
  const url = new URL(link.href, location.origin);
  if (url.origin === location.origin && url.pathname === "/ClubCampestres/reservar/") link.href = carryBooking(link.href);
});
