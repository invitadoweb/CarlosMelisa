// hojaGsap.js
document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  // Usa .hoja-anim si existe; si no, anima todas las .hoja-papel
  const hojas = gsap.utils.toArray(".hoja-anim, .hoja-papel");

  hojas.forEach((hoja, index) => {
    // Evita duplicados si coincide con ambas clases
    if (hoja.__hojaGsapInit) return;
    hoja.__hojaGsapInit = true;

    // Trigger: por defecto la hoja misma (puedes cambiar a hoja.parentElement si prefieres)
    const triggerEl = hoja;

    // ---- Configurable desde HTML con data-attrs (opcionales) ----
    // data-side="auto|left|right"
    const side = (hoja.dataset.side || "auto").toLowerCase();
    const entraDesdeDerecha =
      side === "right" ? true : side === "left" ? false : (index % 2 !== 0);

    // Intensidad (valores por defecto pensados para “rápido y accesible”)
    const x = parseFloat(hoja.dataset.x ?? (entraDesdeDerecha ? 18 : -18)); // % del ancho
    const y = parseFloat(hoja.dataset.y ?? 10); // % del alto
    const rot = parseFloat(hoja.dataset.rot ?? (entraDesdeDerecha ? 10 : -10)); // grados

    // Ventana del scroll (corta = rápido)
    const start = hoja.dataset.start || "top 78%";
    const end = hoja.dataset.end || "top 55%";

    // scrub bajo para que se “acomode” rápido
    const scrub = hoja.dataset.scrub !== undefined ? parseFloat(hoja.dataset.scrub) : 0.8;

    // Si quieres que aparezca desde “más afuera”, sube estos:
    const fromConfig = {
      xPercent: x,
      yPercent: y,
      rotation: rot,
      transformOrigin: entraDesdeDerecha ? "bottom right" : "bottom left",
      opacity: 1
    };

    gsap.fromTo(
      hoja,
      fromConfig,
      {
        xPercent: 0,
        yPercent: 0,
        rotation: 0,
        opacity: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          end,
          scrub
        }
      }
    );
  });
});
