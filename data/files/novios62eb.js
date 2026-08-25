document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  /* =========================================
     ICONOS DINÁMICOS POR data-icono (sin CSS)
     ========================================= */

  // Ajusta esta ruta UNA vez (carpeta donde viven tus PNG)
  const ICON_BASE_PATH = "https://amatista.invitame.top/Iconos/";

  function resolveIconPath(valor) {
    if (!valor) return null;

    const tieneRuta = valor.includes("https://amatista.invitame.top/");
    const tieneExtension = /\.[a-z0-9]+$/i.test(valor);

    if (tieneRuta) return valor;                  // ya viene con ruta completa
    if (tieneExtension) return ICON_BASE_PATH + valor; // viene "anillo1.png"
    return ICON_BASE_PATH + valor + ".png";       // viene "anillo1"
  }

  function aplicarMaskIcono(el) {
    const icono = el.dataset.icono; // data-icono="..."
    const path = resolveIconPath(icono);
    if (!path) return;

    /*const url = `url("%24%7bpath%7d.html")`;
    el.style.maskImage = url;
    el.style.webkitMaskImage = url;*/
  }

  // Inicial
  document.querySelectorAll(".icono-inv-novios").forEach(aplicarMaskIcono);

  // Si cambias data-icono por JS después, se actualiza solo
  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" && m.attributeName === "data-icono") {
        aplicarMaskIcono(m.target);
      }
    }
  });

  document.querySelectorAll(".icono-inv-novios").forEach((el) => {
    obs.observe(el, { attributes: true });
  });

  /* =========================================
     TUS ANIMACIONES (igual que las tenías)
     ========================================= */

  // Título
  gsap.from(".titulo-boda", {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".titulo-boda",
      start: "top 80%",
      toggleActions: "play reverse play reverse"
    },
  });

  // Nombres
  gsap.from(".nombres-boda", {
    opacity: 0,
    y: 30,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".nombres-boda",
      start: "top 80%",
      toggleActions: "play reverse play reverse"
    },
  });

  // Anillos que se cruzan
  const tlAnillos = gsap.timeline({
    scrollTrigger: {
      trigger: ".anillos-wrapper",
      start: "top 85%",
      toggleActions: "play reverse play reverse"
    },
  });

  tlAnillos
    .fromTo(
      ".anillo-izq",
      { xPercent: -250, rotation: -30, opacity: 0 },
      { xPercent: -1, rotation: 0, opacity: 1, duration: 3.2, ease: "power3.out" }
    )
    .fromTo(
      ".anillo-der",
      { xPercent: 250, rotation: 30, opacity: 0 },
      { xPercent: 1, rotation: 0, opacity: 1, duration: 2.6, ease: "power3.out" },
      "<0.1"
    );

  // Frase (simple, como el título)
  gsap.from(".frase-invitacion", {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".frase-wrapper",
      start: "top 85%",
      toggleActions: "play reverse play reverse"
    },
  });

  // Ornamento
  gsap.from(".ornamento", {
    opacity: 0,
    scale: 0.6,
    duration: 2.9,
    ease: "back.out(1.7)",
    scrollTrigger: {
      trigger: ".frase-wrapper",
      start: "top 80%",
      toggleActions: "play reverse play reverse"
    },
  });
});
