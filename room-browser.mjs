import { reservationsURL } from "./reservation-links.mjs";

const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

export function roomBrowser(rooms, { id, compact = false, linked = false } = {}) {
  const tabs = rooms.length > 1 ? '<div class="room-tabs" role="tablist" aria-label="Elige una habitación">' +
    rooms.map((room, index) => '<button class="room-tab" type="button" role="tab" id="' + id + '-tab-' + room.id +
      '" aria-controls="' + id + '-room-' + room.id + '" aria-selected="' + (index === 0) + '" tabindex="' + (index ? -1 : 0) +
      '" data-room-choice="' + room.slug + '"><img src="/assets/' + room.image + '-small.webp" alt="" loading="lazy"><span>' + room.short + '</span></button>').join("") + '</div>' : "";
  const panels = rooms.map((room, index) => {
    const photos = [[room.image, "Interior de " + room.name], ...room.photos];
    return '<article class="room-panel" id="' + id + '-room-' + room.id + '" data-room-panel="' + room.slug +
      '" data-room-value="57695000000000000' + room.id + '"' + (rooms.length > 1 ? ' role="tabpanel" aria-labelledby="' + id + '-tab-' + room.id + '"' : ' aria-label="' + room.name + '"') +
      (index ? ' hidden inert aria-hidden="true"' : '') + '><div class="room-visual"><div class="room-photo-stack motion-stack" data-photo-stack>' +
      photos.map(([file, caption], photoIndex) => '<figure class="room-photo" data-room-photo="' + photoIndex + '"' + (photoIndex ? ' hidden inert aria-hidden="true"' : '') +
        '><img src="/assets/' + file + '.webp" alt="' + escape(caption) + '" decoding="async" loading="lazy" width="1200" height="800"><figcaption>' + caption + '</figcaption></figure>').join("") +
      '</div><div class="room-photo-controls"><button type="button" class="photo-step" data-photo-step="-1" aria-label="Foto anterior"><span aria-hidden="true">‹</span></button>' +
      '<p class="room-photo-count" aria-live="off"><span data-photo-count>1</span> de ' + photos.length + ' fotos</p>' +
      '<button type="button" class="room-autoplay cinema-pause" data-room-pause aria-label="Pausar fotografías de la habitación"><span class="pause-mark" aria-hidden="true"></span></button><button type="button" class="photo-step" data-photo-step="1" aria-label="Foto siguiente"><span aria-hidden="true">›</span></button></div>' +
      '<div class="room-thumbnails" role="group" aria-label="Fotografías de ' + room.name + '">' +
      photos.map(([file, caption], photoIndex) => '<button type="button" data-photo-choice="' + photoIndex + '" aria-label="' + escape(caption) + '" aria-pressed="' + (photoIndex === 0) +
        '"><img src="/assets/' + file + '-small.webp" alt="" loading="lazy"></button>').join("") + '</div></div>' +
      '<div class="room-information"><p class="eyebrow">HOTEL OVIEDO</p><h3>' + room.name + '</h3><p class="room-occupancy">' + room.occupancy + '</p><p class="room-description">' + room.description +
      '</p><ul class="room-amenities">' + room.features.map(feature => '<li>' + feature + '</li>').join("") + '</ul><div class="room-rate"><span>' +
      (room.weekend ? 'Entre semana desde' : 'Tarifa publicada') + '</span><strong>' + room.weekday + ' <small>MXN / noche</small></strong>' +
      (room.weekend ? '<span>Fin de semana y festivos · ' + room.weekend + ' MXN</span>' : '') +
      '</div><div class="room-actions"><a class="btn" data-room-book href="' + escape(reservationsURL("hotel", room.slug)) + '">' + (linked ? 'Elegir fechas' : 'Reservar esta habitación') +
      '</a><a class="room-detail-link" href="/hotel-oviedo/' + room.slug + '/">Ver todos los detalles</a></div><p class="room-note">La disponibilidad y el importe final se confirman en el motor del hotel.</p></div></article>';
  }).join("");
  return '<div class="room-browser' + (compact ? ' room-browser-compact' : '') + '" data-room-browser="' + id + '"' +
    (linked ? ' data-linked-reservation hidden' : '') + '>' + tabs + '<div class="room-panel-stack motion-stack" data-room-stack>' + panels +
    '</div><p class="room-status sr-only" role="status" data-room-status></p></div>';
}
