# Publicar ClubCampestres en GitHub Pages

Esta versión está adaptada al repositorio `Mc-Gilford/ClubCampestres`. Sus enlaces, imágenes, formularios y galerías usan la base `/ClubCampestres/`.

1. Descomprime este ZIP.
2. Abre tu repositorio `ClubCampestres` en GitHub y entra en **Code**.
3. Selecciona **Add file → Upload files** y arrastra la carpeta `docs` completa. Debe quedar `docs/index.html` dentro del repositorio. Confirma con **Commit changes**.
4. En **Settings → Pages**, elige **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/docs`. Pulsa **Save**.
6. Deja **Custom domain** vacío. Si aparece un dominio incorrecto guardado, quítalo con **Remove**.
7. Espera a que termine la publicación en **Actions**. El enlace será `https://mc-gilford.github.io/ClubCampestres/`.

No subas el ZIP comprimido: sube su carpeta `docs`. No coloques `docs` dentro de otra carpeta como `club-campestre-teotihuacan/docs`; debe estar directamente en la raíz del repositorio.

## Eventos

GitHub Pages sirve la web estática y la agenda exportada. El administrador de creación y eliminación de eventos necesita el servidor Node.js incluido en el ZIP completo anterior. Esta versión no tiene un servidor ejecutándose en GitHub Pages ni simula el guardado de anuncios.

Conserva el ZIP completo anterior para editar las fuentes y ejecutar el administrador. Este ZIP es una exportación para publicar la parte visual en GitHub Pages.
