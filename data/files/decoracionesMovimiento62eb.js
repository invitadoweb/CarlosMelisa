// decoracionesMovimiento.js
document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    console.warn("[decoracionesMovimiento] Falta GSAP o ScrollTrigger.");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const getVarNum = (el, name, fallback = 0) => {
    const v = getComputedStyle(el).getPropertyValue(name).trim();
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const readAnimTag = (el) => {
    // reloj-p-px / reloj-n-nx
    const cls = [...el.classList].join(" ");
    const m = cls.match(/\breloj-(p|n)-(p|n)x\b/);
    if (!m) return null;
    return { clockwise: m[1] === "p", fromRight: m[2] === "p" };
  };

  // ==========================
  // FLIP desde HTML (más confiable)
  // data-flipx: "1" | "-1" | "true"  (true => -1)
  // data-flipy: "1" | "-1" | "true"
  // ==========================
  const parseFlip = (v) => {
    if (v == null) return null;
    const s = String(v).trim().toLowerCase();
    if (s === "true") return -1;
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : null;
  };

  const items = gsap.utils.toArray(".decoracion");
  if (!items.length) return;

  items.forEach((el) => {
    const anchor = el.closest(".decoracion-anchor");

    // 👇 busca primero dentro del anchor, y si no, en todo el documento
    const customTrigger = el.dataset.trigger
      ? (anchor?.querySelector(el.dataset.trigger) || document.querySelector(el.dataset.trigger))
      : null;

    const triggerEl = customTrigger || anchor || el;


    // Aplica flip por data-attrs (si existen) ANTES de leer vars
    const fx = parseFlip(el.dataset.flipx);
    const fy = parseFlip(el.dataset.flipy);
    if (fx !== null) el.style.setProperty("--decor-flipx", String(fx));
    if (fy !== null) el.style.setProperty("--decor-flipy", String(fy));

    const finalRot = getVarNum(el, "--decor-rot", 0);

    // Flip efectivo (ya con overrides)
    const flipX = getVarNum(el, "--decor-flipx", 1) || 1;
    const flipY = getVarNum(el, "--decor-flipy", 1) || 1;
    const handedness = (flipX * flipY) < 0 ? -1 : 1;

    const duration = parseFloat(el.dataset.dur || "1.8");
    const delay = parseFloat(el.dataset.delay || "0");
    const start = el.dataset.start || "top 92%";
    const once = (el.dataset.once || "false") === "true";

    // ==========================
    // CADENA INFINITA (YOYO)
    // - cadena-infinita-px : derecha -> izquierda
    // - cadena-infinita-nx : izquierda -> derecha
    // ==========================
    const isCadenaPX = el.classList.contains("cadena-infinita-px");
    const isCadenaNX = el.classList.contains("cadena-infinita-nx");

    if (isCadenaPX || isCadenaNX) {
      const getVarStr = (node, name, fallback = "") => {
        const v = getComputedStyle(node).getPropertyValue(name).trim();
        return v || fallback;
      };

      const src1 = getVarStr(el, "--decor-src", "");

      console.log(src1);

      const src2 = getVarStr(el, "--cadena-src2", "");

      const w1 = getVarNum(el, "--cadena-w1", getVarNum(el, "--decor-w", 18));
      const w2 = getVarNum(el, "--cadena-w2", w1);

      const gapVw = getVarNum(el, "--cadena-gap", -2);
      const stepYvw = getVarNum(el, "--cadena-stepy", 0);

      const speedVw = parseFloat(el.dataset.speed || "18"); // vw / seg
      const extraVw = parseFloat(el.dataset.extraVw || "180"); // margen lateral

      // Limpieza
      el.innerHTML = "";
      const track = document.createElement("div");
      track.className = "cadena-track";
      el.appendChild(track);

      const vwToPx = (vw) => (vw * window.innerWidth) / 100;

      // Crear ítem
      const makeItem = (i, leftVw) => {
        const it = document.createElement("div");
        it.className = "cadena-item";

        const useSecond = !!src2 && (i % 2 === 1);
        const useSrc = useSecond ? src2 : src1;
        const useWvw = useSecond ? w2 : w1;

        it.style.setProperty("--item-src", useSrc);
        it.style.setProperty("--item-w", `${useWvw}vw`);

        const y = stepYvw ? ((i % 2) * stepYvw) : 0;
        it.style.left = `${leftVw}vw`;
        it.style.top = `${y}vw`;
        it.style.zIndex = 10 + i;

        track.appendChild(it);
        return useWvw;
      };

      // Generación completa (izq → der)
      let x = -extraVw;
      let i = 0;
      const end = 100 + extraVw;

      while (x < end) {
        const w = makeItem(i, x);
        x += w + gapVw;
        i++;
        if (i > 600) break; // seguridad
      }

      const travelVw = extraVw; // solo se mueve el “excedente”
      const travelPx = vwToPx(travelVw);

      // Dirección
      // PX = derecha -> izquierda
      // NX = izquierda -> derecha
      const dir = isCadenaPX ? -1 : 1;

      // Reset por seguridad
      gsap.killTweensOf(track);
      gsap.set(track, { x: 0 });

      // ✅ Si speedVw <= 0 => NO animar (cadena estática)
      if (speedVw <= 0) {
        gsap.killTweensOf(track);
        gsap.set(track, { x: 0 });
        track._cadenaTween = null;
        return;
      }

      const speedPxPerSec = vwToPx(speedVw);
      const dur = Math.abs(travelPx / Math.max(1, speedPxPerSec));

      gsap.killTweensOf(track);
      track._cadenaTween = gsap.to(track, {
        x: dir * travelPx,
        duration: dur,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });

      // Recalcular en resize
      if (!window._cadenaResizeBound) {
        window._cadenaResizeBound = true;
        window.addEventListener("resize", () => {
          document.querySelectorAll(".cadena-track").forEach((t) => {
            if (t._cadenaTween) {
              t._cadenaTween.invalidate().restart();
            }
          });
        });
      }

      return; // ⛔ evita que entren otras animaciones
    }

    // ==========================
    // VUELO (SCRUB DIAGONAL)
    // - vuelo-px: izq/abajo -> der/arriba
    // - vuelo-nx: der/abajo -> izq/arriba
    //
    // Config HTML:
    //   data-x0, data-x1 (vw) defaults: px(-35->110) | nx(110->-35)
    //   data-y0, data-y1 (vw) defaults: (110->-35)
    //
    // Velocidad:
    //   data-dist="1800"  (más grande = más lento)
    //   ó data-end="+=1800"
    //
    // Scrub:
    //   data-scrub="0.6" (más reactivo)
    //   data-scrub="2"   (más suave)
    // ==========================
    const isVueloPX = el.classList.contains("vuelo-px");
    const isVueloNX = el.classList.contains("vuelo-nx");

    if (isVueloPX || isVueloNX) {
      const scrubRaw = (el.dataset.scrub ?? "1").trim();
      const scrub = scrubRaw === "true" ? true : (parseFloat(scrubRaw) || 1);

      // velocidad por distancia (recomendado)
      const dist = parseFloat(el.dataset.dist);
      const end = Number.isFinite(dist)
        ? `+=${dist}`
        : (el.dataset.end || "bottom top");

      const defaultX0 = isVueloPX ? -35 : 110;
      const defaultX1 = isVueloPX ? 110 : -35;
      const defaultY0 = 110;
      const defaultY1 = -35;

      const x0 = parseFloat(el.dataset.x0 ?? String(defaultX0));
      const x1 = parseFloat(el.dataset.x1 ?? String(defaultX1));
      const y0 = parseFloat(el.dataset.y0 ?? String(defaultY0));
      const y1 = parseFloat(el.dataset.y1 ?? String(defaultY1));

      if (reduceMotion) {
        gsap.set(el, {
          "--decor-tx": `${x1}vw`,
          "--decor-ty": `${y1}vw`,
        });
        return;
      }

      // Estado inicial
      gsap.set(el, {
        "--decor-tx": `${x0}vw`,
        "--decor-ty": `${y0}vw`,
      });

      // Animación con scrub (progreso ligado al scroll)
      gsap.to(el, {
        "--decor-tx": `${x1}vw`,
        "--decor-ty": `${y1}vw`,
        ease: "none",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          end,
          scrub,
        },
      });

      return; // ⛔ evita que caiga a atras/entrada/reloj
    }

    /* =========================================================
      ✅ ATRAS-APARECER-GIRAR-PERPETUO
      - Entrada: scale + opacity (max 0.2) + giro
      - Al terminar: giro infinito en el mismo sentido
      - Config:
        data-rot0 / data-rot1  (entrada)
        data-spin-dur          (segundos por vuelta, default 10)
        data-spin-dir          ("1" horario / "-1" antihorario, default según rot0->rot1)
      ========================================================= */

    const isAtrasAparecerGirarPerpetuo = el.classList.contains("atras-aparecer-girar-perpetuo");
    if (isAtrasAparecerGirarPerpetuo) {
      const startScale = parseFloat(el.dataset.s0 || "0.6");
      const endScale = parseFloat(el.dataset.s1 || "1");
      const opaMax = parseFloat(el.dataset.opaMax || "0.2");
      const dur = parseFloat(el.dataset.dur || "1.8");

      const rot0 = parseFloat(el.dataset.rot0 || "-18");
      const rot1 = parseFloat(el.dataset.rot1 || "0");

      const spinDur = parseFloat(el.dataset.spinDur || "10"); // segundos por vuelta
      const inferredDir = (rot1 - rot0) >= 0 ? 1 : -1;
      const spinDir = parseFloat(el.dataset.spinDir || String(inferredDir)); // 1 o -1

      if (reduceMotion) {
        gsap.set(el, {
          opacity: opaMax,
          "--decor-tx": "0vw",
          "--decor-s": `${endScale}`,
          "--decor-rot": `${rot1}deg`,
        });
        return;
      }

      gsap.set(el, {
        opacity: 0,
        "--decor-tx": "0vw",
        "--decor-s": `${startScale}`,
        "--decor-rot": `${rot0}deg`,
      });

      gsap.to(el, {
        opacity: opaMax,
        "--decor-s": `${endScale}`,
        "--decor-rot": `${rot1}deg`,
        duration: dur,
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
        onComplete: () => {
          gsap.to(el, {
            "--decor-rot": `${rot1 + 360 * spinDir}deg`,
            duration: spinDur,
            ease: "none",
            repeat: -1,
          });
        },
      });

      return;
    }

    /* =========================================================
      ✅ ATRAS-APARECER-GIRAR
      ========================================================= */

    const isAtrasAparecerGirar = el.classList.contains("atras-aparecer-girar");
    if (isAtrasAparecerGirar) {
      const startScale = parseFloat(el.dataset.s0 || "0.6");
      const endScale = parseFloat(el.dataset.s1 || "1");
      const opaMax = parseFloat(el.dataset.opaMax || "0.2");
      const dur = parseFloat(el.dataset.dur || "1.8");

      const rot0 = parseFloat(el.dataset.rot0 || "-18");
      const rot1 = parseFloat(el.dataset.rot1 || "0");

      if (reduceMotion) {
        gsap.set(el, { opacity: 0, "--decor-tx": "0vw", "--decor-s": `${endScale}` });
        gsap.set(el, { "--decor-rot": `${rot1}deg` });

        gsap.to(el, {
          opacity: opaMax,
          duration: 0.35,
          delay,
          ease: "power1.out",
          scrollTrigger: {
            trigger: triggerEl,
            start,
            toggleActions: once ? "play none none none" : "play none none reverse",
          },
        });
        return;
      }

      gsap.set(el, {
        opacity: 0,
        "--decor-tx": "0vw",
        "--decor-s": `${startScale}`,
        "--decor-rot": `${rot0}deg`,
      });

      gsap.to(el, {
        opacity: opaMax,
        "--decor-s": `${endScale}`,
        "--decor-rot": `${rot1}deg`,
        duration: dur,
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
      });

      return;
    }

    /* =========================================================
      ✅ ATRAS-APARECER (por detrás)
      ========================================================= */

    const isAtrasAparecer = el.classList.contains("atras-aparecer");
    if (isAtrasAparecer) {
      const startScale = parseFloat(el.dataset.s0 || "0.6");
      const endScale = parseFloat(el.dataset.s1 || "1");
      const opaMax = parseFloat(el.dataset.opaMax || "0.2");
      const dur = parseFloat(el.dataset.dur || "1.8");

      if (reduceMotion) {
        gsap.set(el, { opacity: 0, "--decor-tx": "0vw", "--decor-s": `${endScale}` });
        gsap.to(el, {
          opacity: opaMax,
          duration: 0.35,
          delay,
          ease: "power1.out",
          scrollTrigger: {
            trigger: triggerEl,
            start,
            toggleActions: once ? "play none none none" : "play none none reverse",
          },
        });
        return;
      }

      gsap.set(el, {
        opacity: 0,
        "--decor-tx": "0vw",
        "--decor-s": `${startScale}`,
      });

      gsap.to(el, {
        opacity: opaMax,
        "--decor-s": `${endScale}`,
        duration: dur,
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
      });

      return;
    }

    /* =========================================================
      ✅ ENTRADA (sin giro): entrada-p / entrada-n
      ========================================================= */

    const isEntradaP = el.classList.contains("entrada-p");
    const isEntradaN = el.classList.contains("entrada-n");

    if (isEntradaP || isEntradaN) {
      const fromX = isEntradaP ? -12 : 12; // vw
      const startScale = parseFloat(el.dataset.s0 || "0.8");

      if (reduceMotion) {
        gsap.set(el, { opacity: 0, "--decor-tx": "0vw", "--decor-s": "1" });
        gsap.to(el, {
          opacity: 1,
          duration: 0.4,
          delay,
          ease: "power1.out",
          scrollTrigger: {
            trigger: triggerEl,
            start,
            toggleActions: once ? "play none none none" : "play none none reverse",
          },
        });
        return;
      }

      gsap.set(el, {
        opacity: 0,
        "--decor-tx": `${fromX}vw`,
        "--decor-s": `${startScale}`,
      });

      gsap.to(el, {
        opacity: 1,
        "--decor-tx": "0vw",
        "--decor-s": "1",
        duration: parseFloat(el.dataset.dur || "1.6"),
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
      });

      return;
    }

    /* =========================================================
      ✅ RELOJ (con giro): reloj-p-px / reloj-n-nx
      ========================================================= */

    const tag = readAnimTag(el);
    const wantsClockwise = tag ? tag.clockwise : !el.classList.contains("reloj-n");
    const startX = tag
      ? (tag.fromRight ? 12 : -12)
      : ([...el.classList].some((c) => c.startsWith("decoracion-derecha")) ? 12 : -12);

    const rotAdd = parseFloat(el.dataset.rotAdd || "90");
    const dir = (wantsClockwise ? 1 : -1) * handedness;
    const startRot = finalRot + (dir * rotAdd);

    if (reduceMotion) {
      gsap.set(el, { opacity: 0 });
      gsap.to(el, {
        opacity: 1,
        duration: 0.4,
        delay,
        ease: "power1.out",
        scrollTrigger: {
          trigger: triggerEl,
          start,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
      });
      return;
    }

    gsap.set(el, {
      opacity: 0,
      "--decor-rot": `${startRot}deg`,
      "--decor-tx": `${startX}vw`,
      "--decor-s": "1",
    });

    gsap.to(el, {
      opacity: 1,
      "--decor-rot": `${finalRot}deg`,
      "--decor-tx": "0vw",
      "--decor-s": "1",
      duration,
      delay,
      ease: "power2.out",
      scrollTrigger: {
        trigger: triggerEl,
        start,
        toggleActions: once ? "play none none none" : "play none none reverse",
      },
    });
  });
});
