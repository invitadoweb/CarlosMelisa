// itinerario-intelligence-new.js

document.addEventListener("DOMContentLoaded", () => {
  const itinerario = document.querySelector(".itinerario");
  const contenedor = document.querySelector(".itinerario > div");

  // Validaciones
  if (!itinerario || !contenedor || typeof eventos === "undefined" || !Array.isArray(eventos)) {
    console.warn("No se encontró el contenedor '.itinerario > div' o el arreglo 'eventos'.");
    return;
  }

  // Base de iconos (configurable desde HTML)
  const iconBase = (itinerario.getAttribute("data-icon-base") || "../../../Iconos/Itinerario/").trim();

  // Icono del centro (configurable desde HTML)
  const iconoCentro = (itinerario.getAttribute("data-icono-centro") || "corazon").trim();

  contenedor.classList.add("itinerario-timeline");

  let html = "";

  eventos.forEach((evento, index) => {
    const iconoALaIzquierda = index % 2 === 0; // alterna icono / texto

    html += `
      <div class="fila-evento">
        <!-- Columna izquierda -->
        <div class="col col-izquierda show-p-x">
          ${iconoALaIzquierda ? iconoHTML(evento) : textoHTML(evento)}
        </div>

        <!-- Columna centro (línea + icono configurable) -->
        <div class="col col-centro">
          <div class="nodo-timeline">
            <div class="nodo-circulo show-n-y">
            
              <img class="icono-itinerario" src="${iconoCentro}.png" alt="">
            </div>
          </div>
        </div>

        <!-- Columna derecha -->
        <div class="col col-derecha show-n-x">
          ${iconoALaIzquierda ? textoHTML(evento) : iconoHTML(evento)}
        </div>
      </div>
    `;
  });

  contenedor.innerHTML = html;

  // Aplica máscara a iconos de eventos y al icono central
  aplicarMascara("icono-itinerario", iconBase);
  aplicarMascara("icono-centro", iconBase);
});

function iconoHTML(evento) {
  return `
    <div class="icono-evento">
   
        <img class="icono-itinerario" src="${evento.icono}.png" alt="">
 
    </div>
  `;
}

function textoHTML(evento) {
  return `
    <div class="texto-evento">
      <h4 class="nombre">${evento.nombre}</h4>
      <p class="hora">${evento.hora}</p>
    </div>
  `;
}

// Aplica mask-image a cualquier clase (usa data-icono="nombre")
function aplicarMascara(clase, iconBase) {
  const elementos = document.querySelectorAll(`.${clase}`);
  elementos.forEach((elemento) => {
    const nombreIcono = elemento.getAttribute("data-icono");
    if (!nombreIcono) return;

    const rutaIcono = `${iconBase}${nombreIcono}.png`;

    elemento.style.maskImage = `url('flor_guinda3.png')`;
    elemento.style.webkitMaskImage = `url('flor_guinda3.png')`;

    elemento.style.maskRepeat = "no-repeat";
    elemento.style.webkitMaskRepeat = "no-repeat";

    elemento.style.maskPosition = "center";
    elemento.style.webkitMaskPosition = "center";

    elemento.style.maskSize = "contain";
    elemento.style.webkitMaskSize = "contain";

    // Importante: NO forzamos color aquí.
    // El color lo controlas 100% por CSS con variables.
  });
}
