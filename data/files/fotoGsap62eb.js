// fotoGsap.js

document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  const bloques = gsap.utils.toArray(".foto-con-degradado");

  bloques.forEach((bloque, index) => {
    const img = bloque.querySelector(".foto-full");
    if (!img) return;

    // Alternamos automáticamente:
    // pares = izquierda, impares = derecha
    const entraDesdeDerecha = index % 2 !== 0;

    let fromConfig;

    if (entraDesdeDerecha) {
      fromConfig = {
        xPercent: 50,
        yPercent: 25,
        rotation: 25,
        transformOrigin: "bottom right",
        opacity: 1
      };
    } else {
      fromConfig = {
        xPercent: -50,
        yPercent: 25,
        rotation: -25,
        transformOrigin: "bottom left",
        opacity: 1
      };
    }

gsap.fromTo(
  img,
  fromConfig,
  {
    xPercent: 0,
    yPercent: 0,
    rotation: 0,
    opacity: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: bloque,
      start: "top 60%",
      end: "top 20%",
      scrub: 2,   // 👈 controla la velocidad y permite volver atrás
    }
  }
);


  });
});
