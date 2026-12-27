export const reservationsURL = (type = "hotel", selection = "", event = "") => {
  const query = new URLSearchParams({ tipo: type });
  if (selection) query.set(type === "hotel" ? "habitacion" : "espacio", selection);
  if (event) query.set("evento", event);
  return "/reservar/?" + query + "#reservacion";
};
