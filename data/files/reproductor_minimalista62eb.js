// reproductor_minimalista.js

document.addEventListener("DOMContentLoaded", () => {
  const bocinaWrapper = document.querySelector(".bocina-wrapper");
  const button = document.getElementById("toggleButton");
  const music = document.getElementById("music");
  const soundIcon = document.getElementById("soundIcon");

  if (!bocinaWrapper || !button || !music || !soundIcon) return;

  // Misma lógica que sobreSello.js (default true)
  const SOBRE_ACTIVO = document.body.dataset.sobre !== "false";

  // Utilidad: iconos
  function setBocinaIcon(nombre) {
    soundIcon.src = `./${nombre}.png`;
  }
  
  // Estado inicial (siempre oculto)
  bocinaWrapper.classList.remove("reproductor-visible");

  // Si el sobre está desactivado => NO funciona el reproductor
  if (!SOBRE_ACTIVO) {
    try {
      music.pause();
      music.currentTime = 0;
      music.muted = true;
      music.removeAttribute("autoplay");
    } catch (_) {}
    setBocinaIcon("mute");
    return;
  }

  // Config
  music.loop = true;
  music.volume = 0.7;

  let isPlaying = false;
  let sobreAbiertoVisual = false;   // llegó evento sobreSelloAbierto
  let uiProgramada = false;

  setBocinaIcon("mute");

  async function playMusic() {
    try {
      music.muted = false;
      await music.play();
      isPlaying = true;
      setBocinaIcon("play");
    } catch (_) {
      isPlaying = false;
      setBocinaIcon("mute");
    }
  }

  function pauseMusic() {
    try { music.pause(); } catch (_) {}
    isPlaying = false;
    setBocinaIcon("mute");
  }

  function toggleMusic() {
    if (isPlaying) pauseMusic();
    else playMusic();
  }

  button.addEventListener("click", () => {
    soundIcon.classList.remove("boom");
    toggleMusic();
  });

  // ✅ iPhone/Safari: arrancar audio EN EL MISMO TAP del sobre
  // (este evento lo disparas dentro del click del sobre)
  window.addEventListener("sobreSelloInteraccion", () => {
    playMusic();
  }, { once: true });

  // Cuando el sobre ya se abrió (visual/timeline)
  window.addEventListener("sobreSelloAbierto", () => {
    sobreAbiertoVisual = true;

    // Reintento (por si iOS bloqueó en algún caso raro)
    if (!isPlaying) playMusic();

    // Mostrar bocina: sobre abierto + primer scroll + 2s
    if (uiProgramada) return;
    uiProgramada = true;

    const onFirstScroll = () => {
      setTimeout(() => {
        if (sobreAbiertoVisual) {
          bocinaWrapper.classList.add("reproductor-visible");
        }
      }, 1000); // ✅ 1 segundo
    };

    window.addEventListener("scroll", onFirstScroll, { once: true, passive: true });
    window.addEventListener("touchmove", onFirstScroll, { once: true, passive: true });
  });

  // Pausa si te cambias de pestaña
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (isPlaying) pauseMusic();
    }
  });
});
