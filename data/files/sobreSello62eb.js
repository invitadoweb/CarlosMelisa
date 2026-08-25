// sobreSello.js

// =======================
// CONFIGURACIÓN DESDE HTML
// =======================
const SOBRE_ACTIVO =
  document.body.dataset.sobre !== "false"; // default = true


// =======================
// REFERENCIAS SOBRE
// =======================
const sobreSello = document.getElementById("sobre-sello");
let sobreAbierto = false;

// =======================
// MODO DISEÑO (SIN SOBRE)
// =======================
if (!SOBRE_ACTIVO) {
  if (sobreSello) sobreSello.remove();

  // Simula que el sobre ya se abrió
  window.dispatchEvent(new Event("sobreSelloAbierto"));

  console.log("🧩 MODO DISEÑO: Sobre desactivado");
}


// Escucha el click en todo el sobre
if (sobreSello && SOBRE_ACTIVO) {
  sobreSello.addEventListener("click", () => {
    if (sobreAbierto) return;
    sobreAbierto = true;

    // ✅ iPhone: evento INMEDIATO (dentro del gesto del usuario)
    window.dispatchEvent(new Event("sobreSelloInteraccion"));

    gsap.to(window, {
      duration: 2.2,
      scrollTo: 0,
      ease: "power4.out"
    });

    animarSobreSello();
  });
}

function animarSobreSello() {
  const tl = gsap.timeline({
    defaults: { ease: "power3.inOut" },
    onComplete: () => {
      const nodo = document.getElementById("sobre-sello");
      if (nodo) nodo.remove();
    }
  });

  tl.to(".sobre-sello-overlay", {
    duration: 2.2,
    opacity: 0
  }, 0);

  tl.to(".sobre-sello-tapa", {
    duration: 2.2,
    yPercent: -120,
    opacity: 0
  }, 0);

  tl.to(".sobre-sello-triangulo-bottom", {
    duration: 2.2,
    yPercent: 120,
    opacity: 0
  }, 0);

  /* TEXTO DEL PASE: baja junto con la solapa inferior */
  tl.to(".sobre-sello-pase", {
    duration: 2.2,
    yPercent: 120,
    opacity: 0,
    ease: "power3.inOut"
  }, 0);

  tl.to(".sobre-sello-fondo", {
    duration: 2.0,
    yPercent: 120,
    opacity: 0
  }, 1.2);

  tl.call(() => {
    window.dispatchEvent(new Event("sobreSelloAbierto"));
  }, null, 2.4);

  tl.to("#sobre-sello", {
    duration: 0.4,
    opacity: 0
  }, "-=0.2");
}


// =======================
// HINT "TOCA PARA ABRIR"
// =======================
const hint = document.querySelector(".sello-hint");
const sobreContenedor = document.getElementById("sobre-sello");
let hintTimer = null;

function mostrarHint() {
  if (!hint) return;
  hint.classList.add("visible");
}

function ocultarHint() {
  if (!hint) return;
  hint.classList.remove("visible");
  clearTimeout(hintTimer);
}

// Arranca el contador al entrar
if (SOBRE_ACTIVO) {
  hintTimer = setTimeout(mostrarHint, 5000);
}

// Cualquier interacción cancela el hint
if (sobreContenedor && SOBRE_ACTIVO) {
  ["click", "touchstart", "mousemove", "scroll"].forEach(evt => {
    sobreContenedor.addEventListener(evt, ocultarHint, { once: true });
  });
}

// =======================
// HERO: ANIMACIONES AL ABRIR EL SOBRE
// =======================

window.addEventListener("sobreSelloAbierto", () => {
  const fechaEvento       = document.querySelector(".fecha-evento");
  const diaEl             = document.querySelector(".dia");
  const mesEl             = document.querySelector(".mes");
  const centroEl          = document.querySelector(".centro");
  const initialsEl        = document.querySelector(".hero-initials");
  const countdownContainer = document.querySelector(".hero-countdown");
  const timeBlocks        = gsap.utils.toArray(".hero-countdown .time-block");

  if (
    !fechaEvento ||
    !diaEl || !mesEl || !centroEl || !initialsEl ||
    !countdownContainer ||
    timeBlocks.length < 4
  ) {
    return;
  }

  // Orden HTML: 0 = DÍAS, 1 = HRS, 2 = MIN, 3 = SEG
  const diasBlock  = timeBlocks[0];
  const horasBlock = timeBlocks[1];
  const minBlock   = timeBlocks[2];
  const segBlock   = timeBlocks[3];

  // Estados iniciales
  gsap.set(fechaEvento, { opacity: 0 });
  gsap.set(diaEl,   { opacity: 0, x: -60 });
  gsap.set(mesEl,   { opacity: 0, x: 60 });
  gsap.set(centroEl,{ opacity: 0, scale: 0.4 });
  gsap.set(initialsEl, {
    opacity: 0,
    scale: 0.4,
    y: 20
  });

  // 🔹 Contenedor de la cuenta en 0 al inicio
  gsap.set(countdownContainer, { opacity: 0 });

  // Bloques individuales escondidos también
  gsap.set(timeBlocks, {
    opacity: 0,
    scale: 0.6
  });

  const tlHero = gsap.timeline({
    defaults: { ease: "power3.out" }
  });

  // 0️⃣ Fondo de fecha (PNG)
  tlHero.to(fechaEvento, {
    opacity: 1,
    duration: 2.6
  }, ">");

  // 1️⃣ Día y mes
  tlHero.to(diaEl, {
    opacity: 1,
    x: 0,
    duration: 1.6
  }, 0.8);

  tlHero.to(mesEl, {
    opacity: 1,
    x: 0,
    duration: 1.6
  }, 0.8);

  // 2️⃣ Centro
  tlHero.to(centroEl, {
    opacity: 1,
    scale: 1,
    duration: 1.1
  }, ">-0.9");

  // 3️⃣ Cuenta regresiva en ola: SEG → MIN → HRS → DÍAS
  tlHero.addLabel("countdown", "-=0.45");

  // 🔹 Aquí encendemos el contenedor
  tlHero.to(countdownContainer, {
    opacity: 1,
    duration: 0.3
  }, "countdown");

  // Y luego los bloques en el orden de ola
  tlHero.to(
    [segBlock, minBlock, horasBlock, diasBlock],
    {
      opacity: 1,
      scale: 1,
      duration: 0.8,
      stagger: 0.12
    },
    "countdown"
  );

  // 4️⃣ Iniciales al final
  tlHero.to(initialsEl, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 2.1
  }, "-=0.5");
});

