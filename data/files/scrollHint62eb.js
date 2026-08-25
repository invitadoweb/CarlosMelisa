// scrollHint.js

document.addEventListener("DOMContentLoaded", () => {
  const scrollHint = document.getElementById("scroll-hint");
  if (!scrollHint) return;

  let hintTimer = null;

  // 🧩 función que inicia el hint (la usamos en ambos casos)
  function iniciarHint() {
    // por si se llama dos veces, limpiamos antes
    clearTimeout(hintTimer);

    hintTimer = setTimeout(() => {
      scrollHint.classList.add("visible");
    }, 15000); // ⬅️ aquí luego cambias a 5000
  }

  // 👆 Cuando el usuario ya desliza / toca, lo ocultamos
  function ocultarHintScroll() {
    scrollHint.classList.remove("visible");
    clearTimeout(hintTimer);

    window.removeEventListener("scroll", ocultarHintScroll);
    window.removeEventListener("touchstart", ocultarHintScroll);
    window.removeEventListener("touchmove", ocultarHintScroll);
  }

// 🔥 cualquier interacción = ocultar
["scroll", "wheel", "touchstart", "touchmove", "pointerdown"]
  .forEach(evt => {
    document.addEventListener(evt, ocultarHintScroll, { passive: true });
  });

  // 🔎 ¿Hay sobre?
  const sobre = document.getElementById("sobre-sello");

  if (sobre) {
    // Si hay sobre, esperamos a que termine de abrirse
    window.addEventListener("sobreSelloAbierto", () => {
      iniciarHint();
    }, { once: true });
  } else {
    // Si no hay sobre, actuamos como antes: desde que carga
    iniciarHint();
  }
});
