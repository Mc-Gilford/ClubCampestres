import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { booking, contact, experiences, official, rooms, roomURL, routes, wa } from "./data.mjs";
import { reservations, reservationsURL } from "./reservations.mjs";
import { roomBrowser } from "./room-browser.mjs";
import { publicEvents, adminEvents } from "./events-ui.mjs";
import { cinemaHero, photoJournal } from "./photography.mjs";

const name = "Club Campestre Teotihuacán";
const assets = "/assets/";
const iconPaths = {
  pin: '<path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Zm12 0v2m0 2v2m0 2v2"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  bed: '<path d="M3 18V8m18 10v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3h18M7 11V8h10v3"/>',
  plate: '<circle cx="13" cy="12" r="6"/><path d="M3 4v7m3-7v7H3m2 0v9m16-16v16"/>',
  leaf: '<path d="M20 4C7 4 3 8 5 15c1 5 10 5 13-1 2-4 2-7 2-10ZM4 20l9-9"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v5m8-5v5M4 11h16"/>',
};
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[key] + "</svg>";
const arrow = "";
const next = "";
const a = (label, url, style = "btn") => '<a class="' + style + '" href="' + esc(url) + '">' + esc(label) + (style === "text-link" ? next : (url.startsWith("https:") ? arrow : next)) + "</a>";
const navLinks = [["Restaurante", routes.restaurant], ["Hotel", routes.hotel], ["Experiencias", routes.experiences]];
const eventLinks = [["Espacios para eventos", routes.venues], ["Jardines para bodas", routes.weddings], ["Eventos sociales", routes.social], ["Eventos corporativos", routes.corporate], ["Agenda de celebraciones", routes.agenda]];
const isCurrent = (path, url) => path === url || (url === routes.hotel && path.startsWith(routes.hotel));
const navLink = (path, label, url) => '<a href="' + url + '"' + (path === url ? ' aria-current="page"' : isCurrent(path, url) ? ' class="current-section"' : '') + '>' + label + '</a>';
const img = (file, alt, css = "") => '<img class="' + css + '" src="' + assets + file + '-small.webp" alt="' + esc(alt) + '" loading="lazy" decoding="async">';
const logo = '<span class="brand-lockup"><img src="/assets/emblem-gold.png" alt="" width="43" height="43"><span class="brand-type"><span>CLUB CAMPESTRE</span><strong>Teotihuacán</strong></span></span>';
const sectionHead = (label, title, description = "") => '<div class="section-heading"><p class="eyebrow">' + label + '</p><h2>' + title + '</h2>' + (description ? '<p class="intro">' + description + '</p>' : '') + '</div>';

function header(path) {
  return '<a class="skip" href="#contenido">Saltar al contenido</a><header class="site-header"><div class="header-inner wrap">' +
    '<a class="brand" href="/" aria-label="Inicio del Club Campestre Teotihuacán">' + logo + '</a>' +
    '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="principal">' + icon("menu") + 'Menú</button>' +
    '<nav id="principal" class="nav" aria-label="Navegación principal">' +
    navLinks.map(([label, url]) => navLink(path, label, url)).join("") +
    '<details class="nav-events"' + (eventLinks.some(([, url]) => url === path) ? ' data-active="true"' : '') + '><summary>Eventos <span aria-hidden="true">⌄</span></summary><div class="nav-dropdown">' +
    eventLinks.map(([label, url]) => navLink(path, label, url)).join("") +
    '</div></details>' + navLink(path, "Instalaciones", routes.facilities) +
    '<a class="nav-mobile-link" href="' + routes.contact + '">Ubicación y contacto</a>' +
    '<a class="nav-mobile-link" href="' + routes.visit + '">Planifica tu visita</a></nav>' +
    '<a class="header-cta" href="/reservar/">' + icon("calendar") + 'Reservar</a></div></header>';
}
function footer() {
  const col = (title, links) => '<div><h2>' + title + '</h2>' + links.map(([label, url]) => '<a href="' + esc(url) + '">' + label + '</a>').join("") + '</div>';
  return '<footer class="site-footer"><div class="wrap footer-grid"><div class="footer-brand"><a href="/" aria-label="Inicio del Club Campestre Teotihuacán">' + logo + '</a><p>' + contact.address + '</p><a href="' + esc(contact.maps) + '">Cómo llegar ' + arrow + '</a></div>' +
    col("Explora el club", [...navLinks, ["Instalaciones", routes.facilities], ["Planifica tu visita", routes.visit], ["Reservaciones", "/reservar/"]]) +
    col("Celebra con nosotros", eventLinks) +
    col("Contacto", [["WhatsApp del club", contact.club], ["55 4766 8637", contact.phone], ["Ubicación y contacto", routes.contact], ["Instagram", contact.instagram], ["Facebook", contact.facebook]]) +
    '</div><div class="wrap footer-bottom"><span>Propuesta de rediseño</span><a href="/admin/">Administrar eventos</a><a href="' + routes.privacy + '">Aviso de privacidad</a><a href="' + official + '">Sitio oficial ' + arrow + '</a></div></footer>';
}
function page(path, title, description, body) {
  const target = path === "/404.html" ? join("dist", "404.html") : join("dist", path, "index.html");
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, '<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#17241d"><meta name="description" content="' + esc(description) + '"><title>' +
    esc(path === "/" ? name : title + " · " + name) + '</title><link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/brand.css"><link rel="stylesheet" href="/assets/experience.css?v=7"><link rel="stylesheet" href="/assets/cinema.css?v=7"><link rel="stylesheet" href="/assets/events.css?v=7"><link rel="preload" href="/assets/instrument.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/geist.woff2" as="font" type="font/woff2" crossorigin><script>try{if(!sessionStorage.getItem("cct-arrived6")&&!matchMedia("(prefers-reduced-motion:reduce)").matches){document.documentElement.dataset.loading="true";setTimeout(function(){delete document.documentElement.dataset.loading;document.querySelectorAll("main,.site-header,.site-footer").forEach(function(el){el.inert=false});document.documentElement.dataset.ready="true";document.dispatchEvent(new Event("cct:ready"))},5500)}}catch(e){}</script><script type="module" src="/assets/entrance.js?v=7"></script><script type="module" src="/assets/site.js?v=7"></script><script type="module" src="/assets/interactions.js?v=7"></script><script type="module" src="/assets/rooms.js?v=7"></script><script type="module" src="/assets/tilt.js?v=7"></script><script type="module" src="/assets/carousel.js?v=7"></script><script type="module" src="/assets/events.js?v=7"></script><script type="module" src="/assets/admin-events.js?v=7"></script></head><body' + (body.startsWith('<section class="hero cinema-hero') ? ' class="photographic-page"' : '') + '><div class="entrance" aria-label="Preparando tu visita"><div class="entrance-brand"><img src="/assets/emblem-gold.png" alt="" width="80" height="80"><p>CLUB CAMPESTRE</p><strong>Teotihuacán</strong><span class="entrance-line"></span><span class="entrance-note">Un momento para desconectar.</span></div><button type="button" data-skip-entrance>Entrar al sitio</button></div>' + header(path) + '<main id="contenido">' + body + '</main>' + footer() + '</body></html>\n');
}
function cover({ image, alt, label, heading, description, buttons = [], pos = "center" }) {
  const extras = {
    hotel: [["maria-terrace", "Terraza de Villa María"], ["hacienda", "Habitación Hacienda"], ["lupita-living", "Estancia de Villa Lupita"]],
    restaurant: [["restaurant-alt", "Mesas de Don José"], ["food", "Sabores de nuestra cocina"], ["workshop", "Taller gastronómico"]],
    "lake-b": [["lake-c", "El lago del club"], ["pool", "Alberca climatizada"], ["farm", "Granja del club"], ["paddel", "Instalaciones deportivas"]],
    balloon: [["picnic", "Picnic en los jardines"], ["dinner", "Cena junto al lago"], ["pool-party", "Disfruta la alberca"]],
    "event-alt": [["auditorium", "Auditorio"], ["wedding-garden", "Jardines para eventos"], ["garden-d", "Espacios al aire libre"]],
    "wedding-alt": [["wedding-lake", "Ceremonia junto al lago"], ["wedding-garden", "Recepción en los jardines"], ["wedding", "Montaje para celebrar"]],
    wedding: [["wedding-garden", "Celebraciones en el jardín"], ["event-alt", "Reuniones frente al lago"]],
  };
  const room = rooms.find(room => room.image === image);
  return cinemaHero({ shots:[[image, alt], ...(room ? room.photos : extras[image] || [])], label, heading, description, buttons, pos });
}
const grid = (cards, style = "") => '<div class="card-grid ' + style + '">' + cards.map(card).join("") + '</div>';
function card({ image, alt, name, description, url, label = "Conocer más", meta, id, category }) {
  return '<article class="card"' + (id ? ' id="' + id + '"' : '') + (category ? ' data-category="' + category + '"' : '') + '>' +
    (image ? '<a class="card-picture" tabindex="-1" aria-hidden="true" href="' + esc(url) + '">' + img(image, "") + '</a>' : "") +
    '<div class="card-body">' + (meta ? '<p class="card-meta">' + meta + '</p>' : "") + '<h3><a href="' + esc(url) + '">' + name + '</a></h3><p>' + description + '</p>' + a(label, url, "text-link") + '</div></article>';
}
const panel = (label, title, description, action, link) => '<section class="panel wrap"><div><p class="eyebrow">' + label + '</p><h2>' + title + '</h2><p>' + description + '</p></div>' + a(action, link, "btn btn-light") + '</section>';
const simple = (label, title, description) => '<section class="simple-header"><div class="wrap">' + sectionHead(label, title, description).replace("<h2>", "<h1>").replace("</h2>", "</h1>") + '</div></section>';
const factList = items => '<ul class="fact-list">' + items.map(item => "<li>" + item + "</li>").join("") + "</ul>";
const priceList = entries => '<dl class="price-list">' + entries.map(([key, value]) => "<div><dt>" + key + "</dt><dd>" + value + "</dd></div>").join("") + "</dl>";
const discovery = [
  { image: "food", name: "Restaurante Don José", description: "Cocina de humo, ingredientes del huerto y sabores de las antiguas haciendas mexicanas.", url: routes.restaurant, label: "Explorar restaurante", meta: "Gastronomía" },
  { image: "hotel-alt", name: "Hotel Oviedo", description: "Habitaciones y villas para quedarte cerca de los jardines y de la zona arqueológica.", url: routes.hotel, label: "Ver habitaciones", meta: "Hospedaje" },
  { image: "balloon", name: "Experiencias", description: "Vuelos en globo, picnics, cenas junto al lago y planes para grupos.", url: routes.experiences, label: "Ver experiencias", meta: "Al aire libre" },
];
const eventQuote = type => wa("Hola, me gustaría consultar disponibilidad y cotizar " + type + " en el Club Campestre Teotihuacán.");
const eventCards = [
  { image: "wedding-alt", name: "Bodas", description: "Jardines, capilla y una hacienda frente al lago.", url: routes.weddings, label: "Ver jardines para bodas" },
  { image: "wedding", name: "Eventos sociales", description: "Espacios para aniversarios, XV años, bautizos y graduaciones.", url: routes.social, label: "Ver eventos sociales" },
  { image: "event-alt", name: "Eventos corporativos", description: "Auditorio, salones y actividades de integración para tu equipo.", url: routes.corporate, label: "Ver eventos corporativos" },
];
const activityCards = [
  { image: "lake-a", name: "Lago y jardines", description: "Pasea a orillas del lago o consulta opciones para pesca, lanchas y picnics.", id: "lago" },
  { image: "pool", name: "Alberca climatizada y jacuzzis", description: "Consulta el horario de acceso general y el horario extendido para huéspedes.", id: "albercas" },
  { image: "paddel", name: "Canchas y gimnasio", description: "Fútbol, frontenis y gimnasio. Consulta con el club el acceso a pádel y a otras instalaciones deportivas.", id: "deportes" },
  { image: "farm", name: "Granja y juegos infantiles", description: "Espacios para que los niños jueguen y conozcan a los animales de la granja.", id: "familia" },
  { image: "field", name: "Estadio de fútbol", description: "Consulta opciones para torneos, ligas y actividades deportivas.", id: "estadio" },
  { image: "chapel", name: "Capilla y espacios para eventos", description: "Conoce los jardines, salones, auditorio y cortijo para distintos formatos de celebración.", id: "espacios" },
];
const hourRows = [["Domingo a jueves", "08:00–20:00"], ["Viernes y sábado", "08:00–22:00"], ["Alberca · acceso general", "10:30–18:30"], ["Alberca · huéspedes", "10:30–22:00"]];
const accessRows = [["Adultos", "$200 MXN"], ["INAPAM", "$180 MXN"], ["Niños de 5 a 11 años", "$170 MXN"], ["Menores de 5 años", "Gratis"]];
const parkingRows = [["Auto o moto", "$60 MXN"], ["Sprinter", "$100 MXN"], ["Autobús", "$150 MXN"]];

const reserve = full => reservations({ icon, rooms, esc, booking, contact }, full);
const homeHero = cinemaHero({
  home:true,
  shots:[["lake-c","El lago · una pausa al aire libre"],["hotel","Hotel Oviedo · quédate a descansar"],["restaurant","Don José · cocina de humo"],["maria-terrace","Villa María · una terraza para dos"],["balloon","Teotihuacán · experiencias para recordar"],["wedding-garden","Los jardines · momentos para celebrar"]],
  label:"SAN MARTÍN DE LAS PIRÁMIDES, MÉXICO",
  heading:'Teotihuacán,<br><em>a otro ritmo.</em>',
  description:"Un día de campo. Una mesa compartida. Una noche que se alarga.",
  buttons:[["Descubre el club", "#explora"],["Reserva tu estancia", "/reservar/"]],
});

function editorial() {
  return '<div class="editorial-grid">' + discovery.map(({image, name, description, url, meta}, index) => '<article class="editorial-tile' + (index === 0 ? " editorial-lead" : "") + '">' +
    '<a href="' + url + '">' + img(image, "") + '<div class="editorial-copy"><span class="eyebrow">' + meta + '</span><h3>' + name + '</h3><p>' + description + '</p>' +
    '<span class="editorial-arrow">' + icon("arrow") + '</span></div></a></article>').join("") + '</div>';
}

page("/", name, "Restaurante, hotel, experiencias y eventos en San Martín de las Pirámides.", homeHero + reserve(false) +
  '<section class="wrap section home-discover" id="explora">' + sectionHead("LA VIDA EN EL CLUB", "Hay días que merecen<br><em>quedarse un poco más.</em>", "Entre jardines, sabores mexicanos y habitaciones con calma. Encuentra tu manera de vivir Teotihuacán.") + editorial() + '</section>' +
  '<section class="wrap section home-rooms" id="tu-estancia">' + sectionHead("HOTEL OVIEDO", "Despierta en el campo.", "Cuatro formas de quedarte. Explora las habitaciones, recorre sus fotografías y elige tu estancia.") + roomBrowser(rooms, {id:"home-showcase"}) + '</section>' +
  '<section class="feature"><div class="feature-image">' + img("lake-b", "Sendero y jardines al borde del lago") + '</div><div class="feature-body"><p class="eyebrow">PASE DE DÍA</p><h2>Una tarde<br>junto al lago.</h2><p>Pasa el día en los jardines o en la alberca climatizada. Tu acceso incluye jacuzzis, asadores e instalaciones deportivas.</p>' +
  '<div class="visit-essentials"><a href="' + routes.visit + '#horarios">' + icon("clock") + 'Horarios</a><a href="' + routes.visit + '#precios">' + icon("ticket") + 'Tarifas de acceso</a><a href="' + routes.contact + '#ubicacion">' + icon("pin") + 'Cómo llegar</a></div>' + a("Planifica tu visita", routes.visit, "btn") + '</div></section>' +
  '<section class="wrap section">' + sectionHead("BODAS, CELEBRACIONES Y EMPRESAS", "Reúnete en el campo.") + grid(eventCards) + '</section>' +
  photoJournal() + publicEvents({home:true}));

page("/reservar/", "Reservaciones", "Reserva en Hotel Oviedo y Don José o cotiza la renta de espacios para tu evento.",
  simple("CLUB CAMPESTRE TEOTIHUACÁN", "Reserva tu plan.", "Hospedaje, mesa en Don José y renta de espacios.") + reserve(true) +
  '<section class="wrap section compact reservation-links">' + sectionHead("ANTES DE ELEGIR", "Conoce tus opciones.") + grid([
    { image:"hotel-alt", name:"Habitaciones y villas", description:"Explora las cuatro opciones de hospedaje en Hotel Oviedo.", url:routes.hotel, label:"Ver habitaciones" },
    { image:"food", name:"Restaurante Don José", description:"Conoce la carta, las degustaciones y el taller gastronómico.", url:routes.restaurant, label:"Ver el restaurante" },
    { image:"event-alt", name:"Jardines y salones", description:"Encuentra un lugar para bodas, celebraciones y eventos de empresa.", url:routes.venues, label:"Ver espacios" }
  ]) + '</section>');

page(routes.visit, "Planifica tu visita", "Horarios, tarifas, estacionamiento y lo que incluye el acceso al club.", simple("VISITA DE DÍA", "Planifica tu visita.", "Consulta horarios, tarifas y lo que puedes hacer con tu pase de día.") +
  '<section class="wrap section compact"><div class="data-grid"><article class="info-box" id="horarios"><span class="info-icon">' + icon("clock") + '</span><h2>Horarios</h2>' + priceList(hourRows) + '</article><article class="info-box" id="precios"><span class="info-icon">' + icon("ticket") + '</span><h2>Acceso por día</h2>' + priceList(accessRows) +
  '<details class="inline-details"><summary>Beneficio para exsocios</summary><p>Dos accesos de cortesía al presentar el documento correspondiente y 50 % de descuento para sus demás invitados, según la tarifa publicada.</p></details></article><article class="info-box"><span class="info-icon">' + icon("pin") + '</span><h2>Estacionamiento</h2>' + priceList(parkingRows) + '</article></div><p class="fine-print">Tarifas publicadas por el club. Confirma horarios y precios antes de tu visita.</p></section>' +
  '<section class="feature"><div class="feature-image">' + img("pool", "Alberca techada y climatizada del club") + '</div><div class="feature-body"><p class="eyebrow">TU PASE DE DÍA</p><h2>¿Qué incluye?</h2>' +
  factList(["Jardines frente al lago", "Alberca climatizada y jacuzzis", "Asadores", "Canchas de fútbol, frontenis y gimnasio"]) + a("Conoce las instalaciones", routes.facilities) + '</div></section>' +
  panel("UBICACIÓN", "Nos vemos en Teotihuacán.", contact.address, "Ver rutas y contacto", routes.contact));

page(routes.restaurant, "Restaurante Don José", "Carta, reservaciones, degustaciones y taller gastronómico del restaurante Don José.", cover({
  image: "restaurant", alt: "Salón principal del restaurante Don José", label: "RESTAURANTE Y MUSEO GASTRONÓMICO", heading: "Don José.", description: "Cocina de humo, ingredientes del huerto y técnicas mexicanas que pasan de generación en generación.",
  buttons: [["Ver carta", booking.menu], ["Reservar mesa", reservationsURL("mesa")]],
}) + '<section class="wrap section">' + sectionHead("COCINA MEXICANA", "Del huerto a la mesa.", "Conoce las distintas formas de disfrutar la cocina de Don José, desde una degustación hasta un recorrido por el huerto.") + grid([
  {image:"tasting", name:"Menús de degustación", description:"Una sucesión de platos inspirados en ingredientes de temporada y técnicas de fuego.", url:"https://donjose.mx/menu-de-degustacion", label:"Ver degustaciones"},
  {image:"workshop", name:"Taller gastronómico", description:"Recorre el huerto y la granja, aprende técnicas de cocina y termina con una degustación.", url:"https://donjose.mx/taller-experiencia", label:"Ver taller"},
  {image:"mural", name:"El mural de Don José", description:"Una obra que cuenta parte de la historia de la gastronomía de la región.", url:"https://donjose.mx/el-mural", label:"Conocer el mural"},
]) + '</section>' +
  '<section class="feature"><div class="feature-image">' + img("restaurant-alt", "Interior del Restaurante y Museo Gastronómico Don José") + '</div><div class="feature-body"><p class="eyebrow">MUSEO GASTRONÓMICO</p><h2>La cocina de humo.</h2><p>Conoce el metate, el nixtamal y las técnicas de fuego en el museo del restaurante. Su visita está incluida en la experiencia gastronómica completa.</p>' + a("Visitar el museo", "https://donjose.mx/museo-gastronomico") + '</div></section>' +
  '<section class="wrap section compact"><div class="info-box"><h2>Planea tu comida.</h2><p>Don José está dentro del club. Consulta directamente con el restaurante los horarios de servicio para la fecha de tu visita.</p><div class="actions">' + a("Reservar mesa", reservationsURL("mesa")) + a("WhatsApp", contact.restaurant, "btn btn-outline") + a("Cómo llegar", routes.contact + "#ubicacion", "btn btn-outline") + '</div></div></section>');

page(routes.hotel, "Hotel Oviedo", "Compara habitaciones, villas, tarifas y servicios del Hotel Oviedo.", cover({
  image: "hotel", alt: "Arcadas del Hotel Oviedo", label: "HOSPEDAJE EN TEOTIHUACÁN", heading: "Hotel Oviedo.", description: "Descansa dentro del club y despierta cerca de los jardines, el lago y la zona arqueológica.",
  buttons: [["Ver habitaciones", "#habitaciones"], ["Consultar disponibilidad", reservationsURL()]], pos: "center 59%",
}) + '<section class="wrap section" id="habitaciones">' + sectionHead("HABITACIONES Y VILLAS", "Elige tu estancia.", "Tarifas publicadas por noche en pesos mexicanos. El sistema del hotel muestra disponibilidad y el importe para tus fechas.") +
  roomBrowser(rooms, { id: "hotel" }) + '</section>' +
  '<section class="feature"><div class="feature-image">' + img("lake-a", "Lago dentro de las instalaciones del club") + '</div><div class="feature-body"><p class="eyebrow">DURANTE TU ESTANCIA</p><h2>El club a unos pasos.</h2><p>Disfruta los jardines, la alberca techada y las áreas recreativas del club. Consulta las condiciones de acceso a cada actividad y servicio.</p>' + a("Ver instalaciones", routes.facilities) + '</div></section>');

for (const room of rooms) {
  const price = room.weekend ? [["Entre semana", room.weekday + " MXN"], ["Fin de semana y festivos", room.weekend + " MXN"]] : [["Por noche", room.weekday + " MXN"]];
  page(roomURL(room), room.name, room.description, cover({
    image: room.image, alt: "Interior de " + room.name, label: "HOTEL OVIEDO", heading: room.name + ".", description: room.description,
    buttons: [["Consultar disponibilidad", reservationsURL("hotel", room.slug)], ["Ver todas las habitaciones", routes.hotel + "#habitaciones"]],
  }) + '<section class="wrap section compact"><div class="detail-grid"><article><p class="eyebrow">TU ESTANCIA</p><h2>Qué encontrarás.</h2>' + factList([room.occupancy, ...room.features, "Wi-Fi y acceso a alberca, gimnasio y jardines"]) + '</article><aside class="info-box"><h2>Tarifas publicadas</h2>' +
  priceList([...price, ["Persona extra / noche", "$300 MXN"], ["Mascota / noche", "$450 MXN"], ["Entrada", "15:00"], ["Salida", "12:00"]]) + '<p class="fine-print">Confirma la tarifa final y ocupación con el hotel.</p></aside></div></section>' +
  '<section class="wrap section compact">' + sectionHead("GALERÍA", "Recorre tu habitación.") + roomBrowser([room], { id: room.slug }) + '</section>');
}

page(routes.experiences, "Experiencias", "Compara paquetes de vuelo en globo, picnic, Pool Party, cenas y parrilladas.", cover({
  image: "balloon", alt: "Globos aerostáticos sobre el lago del club", label: "PLANES EN TEOTIHUACÁN", heading: "Experiencias.", description: "Vuela sobre la zona arqueológica, arma un picnic o reúne a tu grupo junto al lago.",
  buttons: [["Ver planes y precios", "#planes"], ["Preguntar disponibilidad", wa("Hola, me gustaría conocer disponibilidad para las experiencias del club.")]],
}) + '<section class="wrap section" id="planes">' + sectionHead("PAQUETES DEL CLUB", "Encuentra tu plan.", "Precios publicados en pesos mexicanos. Confirma vigencia y disponibilidad antes de reservar.") +
  '<div class="filters" aria-label="Filtrar por tipo de experiencia" hidden>' + ["Todos", "Al aire libre", "En pareja", "En grupo"].map((filter, i) => '<button type="button" data-filter="' + filter + '" aria-pressed="' + (i === 0) + '">' + filter + '</button>').join("") + '</div>' +
  '<div class="card-grid">' + experiences.map(({id, image, name, description, price, plans, category}) =>
    '<article class="card experience-card" id="' + id + '" data-category="' + category + '">' + img(image, "", "experience-image") + '<div class="card-body"><p class="card-meta">' + category + '</p><h3>' + name + '</h3><p>' + description + '</p><p class="experience-price">' + price + '</p>' +
    '<details class="inline-details"><summary>Ver paquetes</summary>' + plans.map(([title, cost, includes]) => '<div class="plan-detail"><strong>' + title + '</strong><span>' + cost + '</span><p>' + includes + '</p></div>').join("") + '</details>' +
    a("Consultar por WhatsApp", eventQuote(name.toLowerCase()), "text-link") + '</div></article>').join("") + '</div></section>');

page(routes.facilities, "Instalaciones", "Lago, jardines, alberca, canchas y espacios para grupos en Teotihuacán.", cover({
  image: "lake-b", alt: "Jardines y lago del Club Campestre Teotihuacán", label: "CONOCE EL CLUB", heading: "Instalaciones.", description: "Jardines, alberca climatizada, espacios deportivos y más formas de pasar el día en el club.",
  buttons: [["Ver instalaciones", "#instalaciones"], ["Horarios y acceso", routes.visit]],
}) + '<section class="wrap section" id="instalaciones">' + sectionHead("AL AIRE LIBRE Y BAJO TECHO", "Explora el club.") +
  grid(activityCards.map(item => ({...item, url: item.id === "espacios" ? routes.venues : item.id === "lago" ? routes.experiences : item.id === "albercas" ? routes.visit + "#horarios" : eventQuote("una visita a " + item.name.toLowerCase()), label: item.id === "espacios" ? "Ver espacios" : item.id === "lago" ? "Ver experiencias" : item.id === "albercas" ? "Consultar horarios" : "Pedir informes"}))) + '</section>' +
  panel("VISITA DE DÍA", "Organiza tu visita.", "Consulta qué incluye el acceso general y cuánto cuesta el estacionamiento.", "Horarios y tarifas", routes.visit));

page(routes.venues, "Espacios para eventos", "Jardines, auditorio, salones y espacios deportivos para eventos en Teotihuacán.", cover({
  image: "event-alt", alt: "Montaje frente al lago para un evento", label: "EVENTOS EN TEOTIHUACÁN", heading: "Espacios para reunirse.", description: "Encuentra un jardín, salón o espacio al aire libre según el tamaño y el formato de tu evento.",
  buttons: [["Explorar espacios", "#espacios"], ["Cotizar renta", reservationsURL("renta")]],
}) + '<section class="wrap section" id="espacios">' + sectionHead("ENCUENTRA TU SEDE", "Una sede para cada formato.") + grid([
  {image:"garden-d", name:"Jardines y áreas abiertas", description:"Eventos al aire libre, ferias, conciertos y actividades de integración.", url:routes.social, label:"Ver eventos sociales"},
  {image:"auditorium", name:"Auditorio y salones", description:"Espacios para congresos, reuniones, talleres y presentaciones. Consulta el aforo para tu montaje.", url:routes.corporate, label:"Ver eventos corporativos"},
  {image:"event-sport", name:"Estadio y canchas", description:"Sedes para torneos, actividades recreativas y programas deportivos.", url:routes.facilities + "#estadio", label:"Ver instalaciones"},
]) + '</section><section class="wrap section compact">' + sectionHead("TIPO DE EVENTO", "¿Qué quieres organizar?") + grid(eventCards) + '</section>');

const quoteSection = (type, title = "Cuéntanos qué tienes en mente.") => panel("COTIZACIONES", title, "Comparte tu fecha tentativa y cuántas personas asistirán para consultar opciones con el club.", "Solicitar cotización", reservationsURL("renta", "", type));
const gallery = (label, title, images) => '<section class="wrap section">' + sectionHead(label, title) + '<div class="photo-grid">' + images.map(([file, alt]) => '<button type="button" class="photo-button" data-image="' + file + '" data-caption="' + esc(alt) + '">' + img(file, alt) + '<span aria-hidden="true">+</span></button>').join("") + '</div></section>';

page(routes.weddings, "Jardines para bodas", "Jardines, Hacienda del Lago y capilla para bodas en Teotihuacán.", cover({
  image:"wedding-alt", alt:"Ceremonia al aire libre en los jardines del club", label:"BODAS EN TEOTIHUACÁN", heading:"Una boda junto al lago.", description:"Celebra entre jardines, al aire libre o en una hacienda frente al agua.",
  buttons:[["Cotizar mi boda", reservationsURL("renta", "hacienda", "Boda")], ["Ver galería", "#galeria"]], pos:"center 45%",
}) + '<section class="wrap section"><div class="detail-grid"><div>' + sectionHead("CEREMONIA Y RECEPCIÓN", "Celebra en el mismo lugar.") + '<p>El club reúne espacios al aire libre, una capilla católica y zonas de servicio para tu recepción. También puedes consultar opciones de hospedaje y gastronomía para tus invitados.</p></div><aside class="info-box"><h2>Espacios disponibles</h2>' + factList(["Hacienda del Lago con recepción y cocina", "Jardines con vista al lago", "Capilla católica para hasta 300 personas"]) + '<p class="fine-print">Confirma el aforo de la Hacienda del Lago para tu montaje.</p></aside></div></section>' +
  '<div id="galeria">' + gallery("FOTOS DEL CLUB","Imagina tu celebración.",[["wedding-lake","Ceremonia de boda junto al lago"],["wedding","Montaje de un evento al aire libre"],["wedding-garden","Recepción de boda en los jardines"]]) + '</div>' + quoteSection("Boda"));

page(routes.social, "Eventos sociales", "Espacios para bodas, aniversarios, XV años, bautizos y graduaciones.", cover({
  image:"wedding", alt:"Mesas montadas para una celebración en el jardín", label:"EVENTOS SOCIALES", heading:"Celebra al aire libre.", description:"Reúne a tu familia y amigos entre los jardines, la hacienda y el lago del club.",
  buttons:[["Cotizar mi evento", reservationsURL("renta", "", "Evento social")], ["Ver espacios", "#sedes"]],
}) + '<section class="wrap section"><div class="detail-grid"><div>' + sectionHead("CELEBRACIONES", "Elige el espacio para tu día.") + '<p>Encuentra opciones para bodas, aniversarios, XV años, bautizos, primeras comuniones y graduaciones.</p>' +
  '<div class="actions">' + a("Ver jardines para bodas", routes.weddings) + '</div></div><aside class="info-box" id="sedes"><h2>Sedes sociales</h2>' +
  priceList([["Jardines de los Patos y Pavorreales", "200 a 1,000 personas"], ["Ruedo o cortijo", "450 personas"], ["Restaurante Don José", "170 personas"], ["Hacienda del Lago", "Aforo a confirmar"]]) + '<p class="fine-print">Consulta aforo y montaje con el equipo de eventos.</p></aside></div></section>' +
  quoteSection("Evento social", "Organiza tu celebración."));

page(routes.corporate, "Eventos corporativos", "Auditorio, salones, jardines, restaurante y hospedaje para eventos de empresa.", cover({
  image:"event-alt", alt:"Evento corporativo en una terraza junto al lago", label:"EVENTOS CORPORATIVOS", heading:"Reúne a tu equipo.", description:"Organiza convenciones, capacitaciones o retiros con espacios para trabajar, comer y hospedarte en el mismo lugar.",
  buttons:[["Solicitar propuesta", reservationsURL("renta", "auditorio", "Evento corporativo")], ["Ver formatos", "#formatos"]],
}) + '<section class="wrap section" id="formatos">' + sectionHead("FORMATOS DE EVENTO", "Diseña el día de tu equipo.") + grid([
  {image:"auditorium", name:"Congresos y convenciones", description:"Auditorio para conferencias y Salón Pablo Diez con capacidad publicada de 1,000 personas. Confirma el aforo del auditorio según el montaje.", url:reservationsURL("renta", "auditorio", "Evento corporativo"), label:"Consultar disponibilidad"},
  {image:"garden-d", name:"Integración y retiros", description:"Jardines y áreas recreativas para dinámicas de equipo y programas de uno o varios días.", url:routes.facilities, label:"Explorar instalaciones"},
  {image:"restaurant-alt", name:"Comidas y hospedaje", description:"Complementa reuniones, lanzamientos o capacitaciones con servicio gastronómico y hospedaje dentro del club.", url:routes.hotel, label:"Conocer el hotel"},
]) + '</section>' + quoteSection("Evento corporativo", "Planea una visita corporativa."));

page(routes.agenda, "Agenda de celebraciones", "Descubre los eventos y encuentros anunciados por el club.", simple("AGENDA DEL CLUB", "Celebra el próximo encuentro.", "Gastronomía, actividades y ocasiones para reunirnos en Teotihuacán.") + publicEvents());
page("/admin/", "Administrar eventos", "Panel de administración de anuncios del Club Campestre Teotihuacán.", adminEvents());

const topics = ["Visita de día", "Restaurante", "Hospedaje", "Experiencia", "Boda", "Evento social", "Evento corporativo", "Otra consulta"];
page(routes.contact, "Ubicación y contacto", "Dirección, rutas y contactos del club, restaurante y hotel.", simple("CÓMO LLEGAR", "Ubicación y contacto.", "Encuentra la ruta al club y el canal correcto para tu consulta.") +
  '<section class="wrap section compact" id="ubicacion"><div class="detail-grid location-grid"><div class="info-box"><span class="info-icon">' + icon("pin") + '</span><h2>San Martín de las Pirámides.</h2><address>' + contact.address +
  '</address><div class="actions">' + a("Google Maps", contact.maps) + a("Waze", contact.waze, "btn btn-outline") + '</div></div><div class="location-image">' + img("lake-b", "Jardines y lago del Club Campestre Teotihuacán") + '</div></div></section>' +
  '<section class="wrap section compact">' + sectionHead("INFORMES Y RESERVACIONES", "Elige a quién contactar.") + grid([
  {name:"Club Campestre", description:"Acceso de día, experiencias, eventos y dudas generales. Teléfono: 55 4766 8637.", url:contact.club, label:"WhatsApp del club"},
  {name:"Restaurante Don José", description:"Reservaciones, carta, degustaciones y taller gastronómico.", url:contact.restaurant, label:"WhatsApp del restaurante"},
  {name:"Hotel Oviedo", description:"Habitaciones, villas y consultas sobre tu hospedaje.", url:contact.hotel, label:"WhatsApp del hotel"},
]) + '<aside class="official-note"><strong>Reservaciones y pagos</strong><p>El club pide usar sus canales oficiales para reservar, pagar o contratar eventos. Si tienes dudas sobre un contacto o método de pago, comunícate directamente con el club.</p></aside></section>' +
  '<section class="wrap section compact" id="consulta"><div class="detail-grid"><div>' + sectionHead("CONSULTAS Y COTIZACIONES", "Prepara tu consulta.", "Elige el tema y añade los datos que quieras compartir. Podrás revisar el mensaje en WhatsApp antes de enviarlo.") +
  '<p>También puedes <a href="' + contact.email + '">escribir por correo</a> o <a href="' + contact.phone + '">llamar al club</a>.</p></div><form id="contact-form" class="info-box"><label>Tema<select name="tema" required><option value="">Selecciona un tema</option>' +
  topics.map(topic => '<option>' + topic + '</option>').join("") + '</select></label><div class="form-row"><label>Fecha tentativa<input type="date" name="fecha"></label><label>Personas<input type="number" name="personas" min="1" max="100000" inputmode="numeric"></label></div>' +
  '<label>¿Qué necesitas saber?<textarea name="mensaje" rows="4" maxlength="700" placeholder="Escribe tu consulta"></textarea></label><p id="contact-preview" class="fine-print" aria-live="polite">Se abrirá el canal correspondiente a tu tema.</p><button class="btn" type="submit">Abrir en WhatsApp ' + arrow + '</button><noscript><p>También puedes abrir el <a href="' + contact.club + '">WhatsApp del club</a>.</p></noscript></form></div></section>');

page(routes.privacy, "Aviso de privacidad", "Acceso al aviso de privacidad publicado por el club.", simple("INFORMACIÓN LEGAL", "Aviso de privacidad.", "Consulta el documento vigente publicado por el Club Campestre Teotihuacán.") +
  '<section class="wrap section compact"><div class="info-box privacy-box"><h2>Aviso oficial del club</h2><p>El documento describe el tratamiento de datos, los derechos ARCO y los canales para contactar al responsable.</p>' + a("Leer aviso de privacidad", official + routes.privacy) + '</div></section>');

page(routes.card, "Contacto del club", "Tarjeta de contacto del Club Campestre Teotihuacán.", simple("TARJETA DE CONTACTO", "Club Campestre Teotihuacán.", "Comunícate con el club o consulta la tarjeta original de su área de marketing.") +
  '<section class="wrap section compact"><div class="info-box privacy-box"><h2>Información de contacto</h2><address>' + contact.address + '</address><div class="actions">' + a("Llamar al club", contact.phone) + a("Tarjeta original", official + routes.card, "btn btn-outline") + '</div></div></section>');

page("/404.html", "Página no encontrada", "La página que buscas cambió de ubicación.", simple("CLUB CAMPESTRE TEOTIHUACÁN", "Página no encontrada.", "Vuelve al inicio o consulta la ubicación y los horarios del club.") +
  '<div class="wrap actions error-actions">' + a("Volver al inicio", "/") + a("Planifica tu visita", routes.visit, "btn btn-outline") + '</div>');
