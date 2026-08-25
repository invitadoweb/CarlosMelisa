// petalos.js (PARAMETRIZADO DESDE HTML)
(() => {

  let started = false;

  function getConfig() {
    const cfg = document.querySelector(".petalos-config");
    if (!cfg) return null;

    return {
      path: cfg.dataset.petalosPath,
      imgs: parseInt(cfg.dataset.petalosImgs || 5),
      count: parseInt(cfg.dataset.petalosCantidad || 20),
      durMin: parseFloat(cfg.dataset.petalosDuracionMin || 6),
      durMax: parseFloat(cfg.dataset.petalosDuracionMax || 12),
      sizeMin: parseFloat(cfg.dataset.petalosSizeMin || 5),
      sizeMax: parseFloat(cfg.dataset.petalosSizeMax || 9),
    };
  }

  function ensureLayer() {
    const hero = document.querySelector(".hero-card");
    if (!hero) return null;

    let layer = hero.querySelector(".petalos-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "petalos-layer";
      hero.appendChild(layer);
    }
    return layer;
  }

  function createPetal(cfg) {
    const img = document.createElement("img");
    img.className = "petalo";

    const n = Math.floor(gsap.utils.random(1, cfg.imgs + 1));
    img.src = `${cfg.path}${n}.png`;

    img.style.width = `${gsap.utils.random(cfg.sizeMin, cfg.sizeMax)}vw`;
    img.style.left = `${gsap.utils.random(-10, 110)}%`;

    return img;
  }

  function animatePetal(el, cfg) {
    const duration = gsap.utils.random(cfg.durMin, cfg.durMax);
    const delay = gsap.utils.random(0, 3);

    const drift = gsap.utils.random(-18, 18);
    const sway = gsap.utils.random(12, 26);

    const rotStart = gsap.utils.random(-180, 180);
    const rotEnd = rotStart + gsap.utils.random(500, 1100) * (Math.random() < 0.5 ? -1 : 1);

    gsap.set(el, {
      y: "-12vh",
      x: 0,
      rotate: rotStart,
      opacity: 0
    });

    const tl = gsap.timeline({
      delay,
      repeat: -1,
      repeatDelay: gsap.utils.random(0.2, 0.8)
    });

    tl.to(el, { opacity: gsap.utils.random(0.6, 0.95), duration: 0.6 }, 0);

    tl.to(el, {
      y: "112vh",
      x: drift,
      rotate: rotEnd,
      duration,
      ease: "none",
      onRepeat: () => {
        el.style.left = `${gsap.utils.random(-10, 110)}%`;
        const n = Math.floor(gsap.utils.random(1, cfg.imgs + 1));
        el.src = `${cfg.path}${n}.png`;
        gsap.set(el, {
          y: "-12vh",
          x: 0,
          rotate: gsap.utils.random(-180, 180),
          opacity: 0
        });
      }
    }, 0);

    gsap.to(el, {
      x: `+=${sway}`,
      duration: gsap.utils.random(1.2, 2),
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1
    });
  }

  function startPetals() {
    if (started) return;
    started = true;

    const cfg = getConfig();
    if (!cfg) return;

    const layer = ensureLayer();
    if (!layer) return;

    for (let i = 0; i < cfg.count; i++) {
      const p = createPetal(cfg);
      layer.appendChild(p);
      animatePetal(p, cfg);
    }
  }

  // 🔥 Se engancha al evento del sobre
  window.addEventListener("sobreSelloAbierto", startPetals);

})();
