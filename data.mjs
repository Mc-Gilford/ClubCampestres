export const official = "https://clubcampestreteotihuacan.com";
export const contact = {
  club: "https://wa.me/525547668637",
  hotel: "https://wa.me/+17868985144",
  restaurant: "https://wa.me/525562060972",
  phone: "tel:+525547668637",
  email: "mailto:reservaciones@clubcampestreteotihuacan.com",
  maps: "https://www.google.com.mx/maps/place/Club+Campestre+Teotihuac%C3%A1n/@19.691625,-98.80791,17z/data=!3m1!4b1!4m5!3m4!1s0x85d1c04e23e98e0b:0x87ca916012a60dd9!8m2!3d19.691625!4d-98.805716",
  waze: "https://www.waze.com/ul?ll=19.691827014774752%2C-98.80569454426465&navigate=yes&zoom=17",
  instagram: "https://www.instagram.com/clubcampestreteotihuacan22/",
  facebook: "https://www.facebook.com/clubcampestreteotihuacan22",
  address: "Carretera Tuxpan–Poza Rica, salida km 27, San Martín de las Pirámides, Estado de México, C.P. 55850",
};
export const booking = {
  hotel: "https://live.ipms247.com/booking/book-rooms-hoteloviedoteotihuacan-es-Spanish",
  restaurant: "https://donjose.mx/reservaciones",
  menu: "https://donjose.mx/nuestro-menu",
};
export const wa = message => contact.club + "?text=" + encodeURIComponent(message);
export const routes = {
  visit: "/planifica-tu-visita/",
  restaurant: "/nuestro-restaurante/",
  hotel: "/hotel-oviedo/",
  experiences: "/experiencias/",
  facilities: "/instalaciones/",
  venues: "/espacios-para-eventos/",
  weddings: "/jardines-para-bodas/",
  social: "/eventos-sociales/",
  corporate: "/eventos-corporativos/",
  agenda: "/agenda-de-celebraciones/",
  contact: "/ubicacion-y-contacto/",
  privacy: "/privacidad/",
  card: "/elementor-pagina-de-destino-6174/",
};

export const rooms = [
  {
    name: "Habitación Hacienda", short: "Hacienda", slug: "habitacion-hacienda", image: "hacienda", id: 16,
    weekday: "$1,500", weekend: "$1,800", occupancy: "Ocupación doble",
    description: "Una habitación con acabados de hacienda, escritorio y cafetera para una estancia cerca de los jardines.",
    features: ["Opciones con cama king, matrimonial o dos individuales", "Baño completo", "Escritorio, cafetera y clóset"],
    photos: [["hacienda-living", "Área de estar de la habitación Hacienda"], ["hacienda-bath", "Baño de la habitación Hacienda"]],
  },
  {
    name: "Habitación Campestre", short: "Campestre", slug: "habitacion-campestre", image: "campestre", id: 17,
    weekday: "$1,300", weekend: "$1,500", occupancy: "Ocupación doble",
    description: "Una opción para dos personas con lo necesario para descansar después de un día recorriendo Teotihuacán.",
    features: ["Opciones con cama matrimonial o dos individuales", "Baño completo", "Amenidades de baño"],
    photos: [["campestre-twin", "Habitación Campestre con camas individuales"], ["campestre-bath", "Baño de la habitación Campestre"]],
  },
  {
    name: "Villa María", short: "Villa María", slug: "habitacion-villa-maria", image: "maria", id: 18,
    weekday: "$5,000", occupancy: "Ocupación doble",
    description: "Loft con terraza, columpio y vista al lago, pensado para una escapada en pareja.",
    features: ["Recámara con cama king", "Sala con sillón convertible", "Cocineta equipada", "Terraza con vista al lago"],
    photos: [["maria-terrace", "Terraza de Villa María"], ["maria-kitchen", "Cocineta de Villa María"]],
  },
  {
    name: "Villa Lupita", short: "Villa Lupita", slug: "habitacion-lupita", image: "lupita", id: 19,
    weekday: "$5,500", occupancy: "Ocupación cuádruple",
    description: "Villa de dos recámaras con cocina, estancia y terraza con vista hacia las pirámides.",
    features: ["Recámara principal con cama king", "Segunda recámara con dos camas individuales", "Cocina equipada y sala de TV", "Terraza con vista a las pirámides"],
    photos: [["lupita-living", "Estancia de Villa Lupita"], ["lupita-kitchen", "Cocina de Villa Lupita"]],
  },
];
export const roomURL = room => routes.hotel + room.slug + "/";
export const roomBooking = room => "https://live.ipms247.com/booking/roomwisedata.php?hid=hoteloviedoteotihuacan&roomtypeunkid=57695000000000000" + room.id + "&selectedLang=-es-Spanish";

export const experiences = [
  { id: "globo", category: "Al aire libre", name: "Vuelo en globo", image: "balloon", price: "Desde $2,500 MXN", description: "Sobrevuela la zona arqueológica y desayuna en Don José.",
    plans: [["Individual", "$2,500", "Traslado desde el club, vuelo y desayuno. El hospedaje se cotiza aparte."], ["Para dos", "$6,800", "Vuelo para dos, traslados, desayuno y una noche en habitación Hacienda."]] },
  { id: "picnic", category: "Al aire libre", name: "Picnic", image: "picnic", price: "Desde $1,800 MXN / 2 personas", description: "Una tarde en los jardines con canasta, montaje y acceso a instalaciones.",
    plans: [["Paquete 1", "$1,800", "Sándwiches, fruta, postre, vino, agua fresca y 30 min de bicicletas."], ["Paquete 2", "$1,880", "Croissants, brochetas, fruta, postre, vino, bebidas, bicicletas y lancha."], ["Paquete 3", "$2,380", "Baguettes, quesos, fruta, postres, vino, bebidas, bicicletas, lancha y paseo a caballo."]] },
  { id: "pool-party", category: "En grupo", name: "Pool Party", image: "pool-party", price: "$800 MXN / adulto", description: "Reúne a tu grupo para una celebración de hasta cinco horas junto a la alberca.",
    plans: [["Grupo de 10 personas o más", "$800 adulto · $450 niños de 3 a 10 años", "Incluye acceso, montaje, alimentos, bebidas y bocina. La modalidad privada se ofrece a partir de las 19:00. Estacionamiento de auto: $60."]] },
  { id: "plan-romantico", category: "En pareja", name: "Plan romántico", image: "dinner", price: "Cena desde $2,700 MXN", description: "Cena junto al lago y opciones para extender el plan con hospedaje.",
    plans: [["Cena de tres tiempos", "$2,700", "Cena junto al lago, vino y bocina. El hospedaje se cotiza aparte."], ["Escapada romántica", "$5,000", "Habitación Hacienda, detalle romántico, cena, vino, bicicleta y acceso a alberca y jacuzzi."], ["Escapada VIP", "$6,000", "Incluye hospedaje, cena, vino, tabla de quesos y paseos a caballo y en bicicleta."], ["Decoración de habitación", "$1,500", "Pétalos, vino, tabla de quesos, frutas y semillas."]] },
  { id: "parrillada", category: "En grupo", name: "Parrillada en el kiosco", image: "kiosk", price: "$7,500 MXN", description: "Kiosco con asador para reunirte frente al lago.",
    plans: [["Renta por cinco horas", "$7,500", "Incluye 10 accesos a instalaciones, asador y montaje de cinco mesas con diez sillas cada una. Puedes llevar alimentos y bebidas o consultar paquetes."]] },
];
