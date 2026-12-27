import { readBooking, rememberBooking } from "./booking-state.js?v=7";
import { createSwitcher, reveal, arrowTabs, createIndicator, prepareImage, imageReveal } from "./motion.js?v=7";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

const hero = document.querySelector("[data-ambient]");
if (hero) {
  let scrollFrame = 0;
  const updateAmbient = () => {
    scrollFrame = 0;
    const movement = motion.matches ? 0 : Math.min(52, Math.max(0, scrollY * .12));
    hero.style.setProperty("--ambient", movement + "px");
  };
  addEventListener("scroll", () => {
    if (scrollFrame || motion.matches || scrollY > hero.offsetHeight + 90) return;
    scrollFrame = requestAnimationFrame(updateAmbient);
  }, { passive: true });
  motion.addEventListener("change", updateAmbient);
}

// Photographs keep their final size. Only copy receives a short entrance.
if ("IntersectionObserver" in window && !motion.matches) {
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const text=entry.target.matches('.card')?entry.target.querySelector('.card-body'):entry.target;
      reveal(text,380);observer.unobserve(entry.target);
    }
  },{threshold:.15});
  for(const el of document.querySelectorAll('.feature-body,.card-grid .card,.section-heading,.info-box'))if(el.getBoundingClientRect().top>innerHeight)observer.observe(el);
}

const reserve = document.querySelector("[data-reservation-shell]");
if (reserve) {
  const params = new URLSearchParams(location.search);
  const tabs = [...reserve.querySelectorAll("[data-reservation-tab]")];
  const panels = [...reserve.querySelectorAll(".reserve-pane")];
  const paneStack = document.createElement("div");
  paneStack.className = "reserve-pane-stack motion-stack";
  panels[0].before(paneStack);
  paneStack.append(...panels);
  const reserveIndicator = createIndicator(reserve.querySelector(".reserve-tablist"), tabs);
  const paneSwitch = createSwitcher(paneStack, panels, { exclusive: true });
  const officialTable = reserve.querySelector("[data-booking-frame]");
  const stay = reserve.querySelector("[data-stay-form]");
  const rental = reserve.querySelector("[data-rental-form]");
  const { checkin, checkout, adults, roomtype } = stay.elements;
  const { espacio, fecha, invitados, evento } = rental.elements;
  const dayFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit",
  });
  const parts = Object.fromEntries(dayFormatter.formatToParts(Date.now()).map(part => [part.type, part.value]));
  const today = parts.year + "-" + parts.month + "-" + parts.day;
  const dayAfter = date => new Date(Date.parse(date + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
  const review = reserve.querySelector("[data-rental-review]");
  const send = reserve.querySelector("[data-send-rental]");

  function switchTab(key, animate) {
    for (const tab of tabs) {
      const active = tab.dataset.reservationTab === key;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    reserveIndicator.move(tabs.find(tab => tab.dataset.reservationTab === key), animate);
    paneSwitch.select(panels.find(panel => panel.id.endsWith("-" + key)), animate);
    if (reserve.classList.contains("reserve-full") && animate) {
      const currentURL = new URL(location.href);
      currentURL.searchParams.set("tipo", key);
      history.replaceState(null, "", currentURL);
    }
    if (key === "mesa" && officialTable && !officialTable.getAttribute("src")) {
      officialTable.src = officialTable.dataset.bookingFrame;
    }
  }

  for (const tab of tabs) tab.addEventListener("click", () => switchTab(tab.dataset.reservationTab, true));
  arrowTabs(tabs, tab => switchTab(tab.dataset.reservationTab, true));
  const startTab = tabs.find(tab => tab.dataset.reservationTab === params.get("tipo")) ?? tabs[0];
  switchTab(startTab.dataset.reservationTab, false);

  const saved = readBooking();
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const chosenDate = params.get("checkin") || saved.checkin;
  const chosenCheckout = params.get("checkout") || saved.checkout;
  checkin.min = today;
  checkin.value = datePattern.test(chosenDate || "") && chosenDate >= today ? chosenDate : today;
  if (datePattern.test(chosenCheckout || "")) checkout.value = chosenCheckout;
  const guests = Number(params.get("adults") || saved.adults || 2);
  adults.value = String(Math.min(50, Math.max(1, Number.isFinite(guests) ? Math.floor(guests) : 2)));
  fecha.min = today;
  function updateCheckout() {
    checkout.min = dayAfter(checkin.value || today);
    if (!checkout.value || checkout.value < checkout.min) checkout.value = checkout.min;
  }
  checkin.addEventListener("change", updateCheckout);
  updateCheckout();
  function saveStay() {
    rememberBooking({ checkin: checkin.value, checkout: checkout.value, adults: adults.value, habitacion: roomtype.selectedOptions[0]?.dataset.roomSlug || "" });
  }
  stay.addEventListener("change", saveStay);
  stay.addEventListener("input", saveStay);
  stay.addEventListener("bookingchange", saveStay);
  if (!params.has("habitacion") && saved.habitacion) params.set("habitacion", saved.habitacion);

  if (roomtype) {
    const room = [...roomtype.options].find(option => option.dataset.roomSlug === params.get("habitacion"));
    if (room) roomtype.value = room.value;
  }
  saveStay();
  if ([...espacio.options].some(option => option.value === params.get("espacio"))) espacio.value = params.get("espacio");
  if (evento && [...evento.options].some(option => option.value === params.get("evento"))) evento.value = params.get("evento");
  if (params.get("fecha")) fecha.value = params.get("fecha");
  if (params.get("invitados")) invitados.value = params.get("invitados");

  stay.addEventListener("submit", event => {
    event.preventDefault();
    const destination = new URL(stay.action);
    destination.searchParams.set("checkin", checkin.value);
    destination.searchParams.set("checkout", checkout.value);
    destination.searchParams.set("adults", adults.value);
    if (roomtype?.value) destination.searchParams.set("roomtype", roomtype.value);
    saveStay();
    location.assign(destination.href);
  });

  rental.addEventListener("submit", event => {
    event.preventDefault();
    if (!evento) {
      const nextPage = new URL("/ClubCampestres/reservar/", location.origin);
      nextPage.search = new URLSearchParams({ tipo: "renta", espacio: espacio.value, fecha: fecha.value, invitados: invitados.value });
      nextPage.hash = "reservacion";
      location.assign(nextPage.href);
      return;
    }

    const venue = espacio.selectedOptions[0].textContent;
    const date = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "UTC" }).format(new Date(fecha.value + "T12:00:00Z"));
    const people = new Intl.NumberFormat("es-MX").format(Number(invitados.value));
    const title = evento.value;
    const destination = new URL(rental.dataset.channel);
    const message = [
      "Hola, quisiera cotizar la renta de un espacio en Club Campestre Teotihuacán.",
      "Evento: " + title,
      "Espacio: " + venue,
      "Fecha tentativa: " + date,
      "Invitados: " + people,
      "¿Pueden confirmarme disponibilidad y precio?"
    ].join("\n");
    destination.searchParams.set("text", message);
    send.href = destination.href;
    review.querySelector("[data-rental-summary]").textContent = title + " · " + venue + " · " + date + " · " + people + " invitados";
    rental.hidden = true;
    review.hidden = false;
    reveal(review);
    review.focus();
  });

  reserve.querySelector("[data-edit-rental]").addEventListener("click", () => {
    review.hidden = true;
    rental.hidden = false;
    espacio.focus();
  });
}
