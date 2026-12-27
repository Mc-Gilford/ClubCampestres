import { roomBrowser } from "./room-browser.mjs";
const hotelEngine = "https://letsbook.me/booking/hoteloviedoteotihuacan";
const openTableEmbed = "https://www.opentable.com.mx/widget/reservation/mural?restaurantIds=1459096&type=standard&colorThemeId=1&isDarkMode=false&isIframe=true&domain=commx&lang=es-MX&isNewTab=true&otSource=Restaurant%20website";
import { reservationsURL } from "./reservation-links.mjs";
export { reservationsURL };

const venues = [
  ["hacienda", "Hacienda del Lago"],
  ["patos", "Jardín de los Patos"],
  ["pavorreales", "Jardín de los Pavorreales"],
  ["auditorio", "Auditorio"],
  ["pablo-diez", "Salón Pablo Diez"],
  ["cortijo", "Ruedo / cortijo"],
  ["por-definir", "Ayúdame a elegir"],
];
const eventTypes = ["Boda", "Evento social", "Evento corporativo", "Otro evento"];
const dateField = (label, name) => '<label><span>' + label + '</span><input type="date" name="' + name + '" required></label>';
const personField = (label, name, initial, max) => '<label><span>' + label + '</span><input type="number" name="' + name + '" min="1" max="' + max + '" value="' + initial + '" inputmode="numeric" required></label>';
const tabs = (i, selected) => [
  ["hotel", "bed", "Hospedaje"],
  ["mesa", "plate", "Restaurante"],
  ["renta", "calendar", "Renta de espacios"],
].map(([type, symbol, label], n) => '<button type="button" class="reserve-tab" role="tab" aria-selected="' + (n === 0) +
  '" id="tab-' + selected + '-' + type + '" aria-controls="reserve-' + selected + '-' + type + '" data-reservation-tab="' + type + '"' + (n ? ' tabindex="-1"' : '') + '>' + i(symbol) + label + '</button>').join("");

export function reservations({ icon, rooms, esc, booking, contact }, full = false) {
  const id = full ? "full" : "home";
  const roomOptions = rooms.map(room => '<option value="57695000000000000' + room.id + '" data-room-slug="' + room.slug + '">' + room.name + '</option>').join("");
  const label = full ? "Consulta disponibilidad, reserva mesa o solicita una cotización para tu evento." : "";
  return '<section id="reservacion" class="reserve-shell wrap' + (full ? " reserve-full" : " reserve-home") + '" aria-label="Reservaciones del club" data-reservation-shell="' + id + '">' +
    (label ? '<p class="reserve-lead">' + label + '</p>' : '') +
    '<div class="reserve-tablist" role="tablist" aria-label="Tipo de reservación">' + tabs(icon, id) + '</div>' +
    '<section class="reserve-pane" role="tabpanel" id="reserve-' + id + '-hotel" aria-labelledby="tab-' + id + '-hotel">' +
    '<form class="stay-form" data-stay-form action="' + hotelEngine + '" method="get">' +
    dateField("Llegada", "checkin") + dateField("Salida", "checkout") + personField("Adultos", "adults", 2, 50) +
    '<label><span>Habitación o villa</span><select name="roomtype"><option value="">Todas las opciones</option>' + roomOptions + '</select></label>' +
    '<button class="btn reserve-submit" type="submit">Ver disponibilidad ' + icon("arrow") + '</button>' +
    '</form>' + (full ? '<p class="reserve-hint">El motor oficial de Hotel Oviedo muestra las tarifas para tus fechas y confirma tu reserva. Puedes incluir menores en el siguiente paso.</p>' : '') + roomBrowser(rooms, { id: 'booking-' + id, compact: true, linked: true }) + '</section>' +
    '<section class="reserve-pane" role="tabpanel" id="reserve-' + id + '-mesa" aria-labelledby="tab-' + id + '-mesa" hidden>' +
    (full ? '<div class="dining-reservation"><div><p class="eyebrow">DON JOSÉ</p><h2>Una mesa para ti.</h2><p>Elige la fecha, la hora y el número de personas en OpenTable.</p><div class="actions"><a class="text-link" href="' + booking.restaurant + '">Reservaciones de Don José ' + icon("external") + '</a><a class="text-link" href="' + contact.restaurant + '">WhatsApp del restaurante ' + icon("external") + '</a></div></div><iframe title="Reservar mesa en Don José mediante OpenTable" data-booking-frame="' + esc(openTableEmbed) + '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' :
      '<div class="reserve-inline"><div><h2>Restaurante Don José</h2><p>Elige fecha, hora y número de comensales para tu mesa.</p></div><a class="btn reserve-submit" href="' + esc(reservationsURL("mesa")) + '">Reservar mesa ' + icon("arrow") + '</a></div>') +
    '</section><section class="reserve-pane" role="tabpanel" id="reserve-' + id + '-renta" aria-labelledby="tab-' + id + '-renta" hidden>' +
    '<form class="rental-form" data-rental-form data-channel="' + esc(contact.club) + '" action="' + esc(contact.club) + '" method="get">' +
    '<label><span>Espacio</span><select name="espacio" required><option value="">Elige un espacio</option>' +
    venues.map(([value, name]) => '<option value="' + value + '">' + name + '</option>').join("") + '</select></label>' +
    dateField("Fecha del evento", "fecha") + personField("Invitados", "invitados", 50, 35000) +
    (full ? '<label><span>Tipo de evento</span><select name="evento" required><option value="">Elige el tipo</option>' + eventTypes.map(type => '<option>' + type + '</option>').join("") + '</select></label>' : '') +
    '<button class="btn reserve-submit" type="submit">' + (full ? "Preparar solicitud" : "Consultar renta") + ' ' + icon("arrow") + '</button><noscript><p><a href="' + contact.club + '">Solicitar cotización por WhatsApp</a></p></noscript></form>' +
    (full ? '<p class="reserve-hint">El equipo del club confirma el aforo, la disponibilidad y el precio de la renta.</p>' : '') +
    '<div class="rental-review" data-rental-review hidden tabindex="-1"><div><h2>Tu solicitud de renta</h2><p data-rental-summary></p><p class="reserve-hint">Revisa los datos antes de continuar al WhatsApp oficial del club.</p></div>' +
    '<div class="actions"><button type="button" class="btn btn-outline" data-edit-rental>Editar datos</button><a class="btn reserve-submit" data-send-rental href="' + contact.club + '">Abrir en WhatsApp ' + icon("external") + '</a></div></div>' +
    '</section><noscript><div class="reserve-fallback"><a href="' + booking.restaurant + '">Reservar mesa</a><a href="' + contact.club + '">Cotizar un espacio</a></div></noscript></section>';
}
