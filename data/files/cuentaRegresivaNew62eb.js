// cuentaRegresivaNew.js

document.addEventListener("DOMContentLoaded", () => {
  // Elementos de fecha
  const diaSemanaEl   = document.getElementById("dia-semana");
  const diaMesEl      = document.getElementById("dia-mes");
  const mesEventoEl   = document.getElementById("mes-evento");
  const anioEventoEl  = document.getElementById("anio-evento");
  const horaEventoEl  = document.getElementById("hora-evento");

  // Elementos del countdown
  const diasEl     = document.getElementById("countdown-dias");
  const horasEl    = document.getElementById("countdown-horas");
  const minutosEl  = document.getElementById("countdown-minutos");
  const segundosEl = document.getElementById("countdown-segundos");

  if (
    !diaSemanaEl || !diaMesEl || !mesEventoEl || !anioEventoEl ||
    !diasEl || !horasEl || !minutosEl || !segundosEl
  ) {
    return;
  }

  // Meses
  const meses = {
    "ENERO": 0,
    "FEBRERO": 1,
    "MARZO": 2,
    "ABRIL": 3,
    "MAYO": 4,
    "JUNIO": 5,
    "JULIO": 6,
    "AGOSTO": 7,
    "SEPTIEMBRE": 8,
    "SETIEMBRE": 8,
    "OCTUBRE": 9,
    "NOVIEMBRE": 10,
    "DICIEMBRE": 11
  };

  // Días
  const diasSemana = [
    "DOMINGO",
    "LUNES",
    "MARTES",
    "MIÉRCOLES",
    "JUEVES",
    "VIERNES",
    "SÁBADO"
  ];

  // Leer valores
  const diaNum   = parseInt(diaMesEl.textContent.trim(), 10);
  const anioNum  = parseInt(anioEventoEl.textContent.trim(), 10);
  const mesTexto = mesEventoEl.textContent.trim().toUpperCase();

  let mesIndex = meses[mesTexto];
  if (mesIndex === undefined) {
    console.warn("Mes no reconocido en #mes-evento:", mesTexto);
    return;
  }

  // ----------- HORA (24h y AM/PM) -----------
  let hora = 0;
  let minuto = 0;

  if (horaEventoEl && horaEventoEl.textContent.trim() !== "") {
    let horaStr = horaEventoEl.textContent
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    // Formato AM/PM (1:30PM, 01:30AM, etc.)
    const ampmMatch = horaStr.match(/^(\d{1,2}):(\d{2})(AM|PM)$/);

    if (ampmMatch) {
      let h = parseInt(ampmMatch[1], 10);
      let m = parseInt(ampmMatch[2], 10);
      const ampm = ampmMatch[3];

      if (ampm === "PM" && h !== 12) h += 12;
      if (ampm === "AM" && h === 12) h = 0;

      hora = h;
      minuto = m;
    }

    // Formato 24 horas (13:00, 08:45, etc.)
    else {
      const match24 = horaStr.match(/^(\d{1,2}):(\d{2})$/);
      if (match24) {
        let h = parseInt(match24[1], 10);
        let m = parseInt(match24[2], 10);

        if (!isNaN(h)) hora = h;
        if (!isNaN(m)) minuto = m;
      }
    }
  }

  // Crear fecha del evento
  const fechaObjetivo = new Date(anioNum, mesIndex, diaNum, hora, minuto, 0, 0);

  // Día de la semana automático
  const indiceDiaSemana = fechaObjetivo.getDay();
  diaSemanaEl.textContent = diasSemana[indiceDiaSemana];

  // =====================================================
  //   FUNCIÓN DE ANIMACIÓN TIPO RODILLO
  // =====================================================
  function animateNumber(el, newValue) {
    const newStr = String(newValue);
    const current = el.dataset.current ?? (el.textContent.trim() || "0");

    // Si no cambió, no animamos
    if (current === newStr) {
      el.textContent = newStr;
      el.dataset.current = newStr;
      return;
    }

    el.dataset.current = newStr;
    el.classList.add("animating");

    // Creamos dos capas: la vieja y la nueva
    el.innerHTML = `
      <span class="digit digit-old">${current}</span>
      <span class="digit digit-new">${newStr}</span>
    `;

    const handleAnimationEnd = () => {
      el.classList.remove("animating");
      el.textContent = newStr;  // dejamos sólo el número nuevo
      el.removeEventListener("animationend", handleAnimationEnd);
    };

    el.addEventListener("animationend", handleAnimationEnd);
  }

  // ----------- COUNTDOWN -----------:contentReference[oaicite:1]{index=1}
  const actualizarCuenta = () => {
    const ahora = new Date();
    const diffMs = fechaObjetivo - ahora;

    if (diffMs <= 0) {
      // Cuando ya llegó el día, dejamos todo en 0 sin animar
      diasEl.textContent     = "0";
      horasEl.textContent    = "0";
      minutosEl.textContent  = "0";
      segundosEl.textContent = "0";
      clearInterval(intervalId);
      return;
    }

    const totalSegundos = Math.floor(diffMs / 1000);

    const dias     = Math.floor(totalSegundos / (60 * 60 * 24));
    const horas    = Math.floor((totalSegundos % (60 * 60 * 24)) / (60 * 60));
    const minutos  = Math.floor((totalSegundos % (60 * 60)) / 60);
    const segundos = totalSegundos % 60;

    // Damos formato
    const horasStr    = horas.toString().padStart(2, "0");
    const minutosStr  = minutos.toString().padStart(2, "0");
    const segundosStr = segundos.toString().padStart(2, "0");

    // Aplicamos animación tipo rodillo
    animateNumber(diasEl, dias);
    animateNumber(horasEl, horasStr);
    animateNumber(minutosEl, minutosStr);
    animateNumber(segundosEl, segundosStr);
  };

  actualizarCuenta();
  const intervalId = setInterval(actualizarCuenta, 1000);
});
