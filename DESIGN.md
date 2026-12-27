# Dirección visual y comportamiento

La versión conserva las fotografías reales, Instrument Serif y Geist y la paleta verde/cobre del club. La referencia visual inicial fue Bela Vista Hotel & Spa: https://www.hotelbelavista.net/.

Las fotografías mantienen sus dimensiones desde la primera presentación. El carrusel usa fundidos a tamaño fijo y un reloj que conserva el progreso al pausar, mantener pulsado, cambiar de pestaña o salir de pantalla. El toque sobre la fotografía activa no la vuelve a cargar. Las entradas al desplazarse se aplican a los textos.

La agenda comparte los anuncios publicados entre portada y página de celebraciones. El administrador y la API se ejecutan con Node.js y guardan los anuncios e imágenes en un directorio persistente. Consulta README.md para configurar credenciales, publicar y subir a Git.

Validación: pruebas automáticas del reloj y de la API de eventos, incluidos subida de imagen, publicación, edición, control de versiones, papelera, restauración y persistencia tras reiniciar. También se revisó visualmente la pausa del carrusel y la composición móvil. Los archivos y credenciales temporales de revisión se excluyen del ZIP.
