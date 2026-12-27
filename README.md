# Club Campestre Teotihuacán

Sitio completo del club con hotel, habitaciones, restaurante, experiencias, espacios, reservas y una agenda administrable. Incluye fotografías y fuentes locales, código editable y versión web compilada en `dist/`.

## Abrir el proyecto completo

Necesitas **Node.js 22 o posterior**. No requiere instalar dependencias.

1. Descomprime el ZIP y abre una terminal en esta carpeta.
2. Copia `.env.example` a `.env`.
3. En `.env`, escribe tu usuario en `ADMIN_USER` y una contraseña propia de al menos 12 caracteres en `ADMIN_PASSWORD`.
4. Ejecuta:

```bash
npm start
```

Abre <http://localhost:4173/>. El administrador está en <http://localhost:4173/admin/>. La contraseña está en el servidor; `.env` queda excluido de Git. El ZIP no contiene una contraseña predeterminada.

Para regenerar las páginas y exportar la agenda estática:

```bash
npm run build
```

Para comprobar las funciones principales:

```bash
npm test
```

## Administrar eventos

En `/admin/`, inicia sesión y pulsa **Crear evento**. Completa título, descripción e imagen y selecciona un icono. La fecha es opcional. La vista previa muestra el anuncio antes de guardarlo. Se aceptan imágenes JPG, PNG y WebP de hasta 5 MB.

- **Publicado**: aparece en la portada y en la agenda.
- **Borrador**: queda guardado para publicarlo más adelante.
- **Editar**: permite cambiar texto, fecha, icono, visibilidad o imagen.
- **Eliminar**: quita el anuncio de la agenda y lo mueve a la papelera.
- **Recuperar**: abre el anuncio para restaurarlo como borrador o publicarlo de nuevo.

Los anuncios se guardan en `data/events.json` y sus imágenes en `data/uploads/`. El sitio consulta el servidor, por lo que los anuncios publicados son compartidos entre visitantes y sobreviven a reinicios. Las sesiones de administración terminan al reiniciar. Si dos personas editan el mismo anuncio, el servidor detecta la versión desactualizada para evitar sobrescribir cambios.

El proyecto inicia con la agenda vacía. No se incluyen anuncios inventados ni datos de las pruebas.

## Subir a tu repositorio Git

Puedes cargar el contenido de esta carpeta desde GitHub o usar la terminal:

```bash
git init
git add .
git commit -m "Sitio del club con agenda administrable"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Sustituye el usuario y el repositorio por los tuyos. No subas `.env` ni contraseñas. Se incluye `.gitignore`. Las imágenes y fuentes del sitio están dentro del proyecto.

## Publicar el sitio con el administrador funcionando

El administrador necesita ejecutar `server.mjs` en un alojamiento compatible con Node.js. Configura:

```text
ADMIN_USER=tu_usuario
ADMIN_PASSWORD=una_contraseña_propia_de_al_menos_12_caracteres
NODE_ENV=production
COOKIE_SECURE=1
PUBLIC_ORIGIN=https://tu-dominio.com
PORT=4173
DATA_DIR=/ruta/al/volumen/persistente
```

Comando de inicio: `npm start`. Configura HTTPS en el dominio y un volumen persistente para `DATA_DIR`; un alojamiento que borre su disco en cada despliegue perdería los anuncios si no usa ese volumen. Conserva una copia de seguridad de esa carpeta. Esta versión está preparada para una sola instancia del servidor. Si el alojamiento asigna `PORT`, usa ese valor.

**GitHub Pages sirve archivos estáticos y no ejecuta este administrador.** Para publicar solo la versión visual, puedes servir `dist/` en la raíz de un dominio o de un sitio de usuario de GitHub Pages. Después de modificar anuncios, `npm run build` exporta los publicados a `dist/assets/events-data.json` y copia sus imágenes. Debes volver a publicar esos archivos para actualizar una versión estática. Para crear y eliminar eventos directamente desde el sitio, publica el servidor Node completo.

Las rutas actuales parten de `/`. Si usas GitHub Pages con una URL del tipo `usuario.github.io/repositorio/`, configura un dominio propio en la raíz o adapta la base de las rutas antes de publicarlo.

## Movimiento corregido

- Mantener pulsada la fotografía pausa el carrusel; al soltar continúa desde el tiempo transcurrido.
- La pausa manual también conserva el progreso. Elegir otra foto comienza el tiempo de esa foto.
- Tocar la foto activa conserva la selección y no vuelve a cargarla.
- Las fotos mantienen su tamaño; las entradas inferiores ya no recortan ni agrandan las imágenes.
- Los cambios de fotos utilizan fundidos y esperan a que la nueva imagen esté preparada.
- Al salir de la pantalla, cambiar de pestaña o abrir una galería se conserva el progreso.
- Teclado, gestos horizontales y desplazamiento vertical siguen disponibles. Se respeta la preferencia de movimiento reducido.

## Reservas y contenido

Las consultas de hospedaje siguen dirigidas al motor oficial del hotel. El restaurante conserva sus enlaces y widget existentes. Las solicitudes de eventos preparan un mensaje para el canal del club. El proyecto no incorpora una pasarela de cobro ni emite confirmaciones de reserva propias.

Los textos, contactos y tarifas se editan en `data.mjs` y `build.mjs`. Las fotografías corresponden al material del sitio de referencia; las licencias de las fuentes están en `dist/assets/licenses/`.

## Archivos principales

- `build.mjs`: genera las páginas.
- `photography.mjs`: portadas y álbum fotográfico.
- `dist/assets/playback-clock.js`: pausa y progreso del carrusel.
- `events-ui.mjs`: sección de agenda y panel de administración.
- `dist/assets/events.js`: anuncios visibles para los visitantes.
- `dist/assets/admin-events.js`: editor con vista previa y acciones.
- `server.mjs`: sitio y API con acceso de administrador.
- `server/events-store.mjs`: validación y guardado en disco.
- `scripts/export-events.mjs`: exportación de los anuncios a la versión estática.
- `tests/`: pruebas del reloj de reproducción y del administrador.
