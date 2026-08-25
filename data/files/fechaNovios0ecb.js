document.addEventListener("DOMContentLoaded", () => {
  const dia = document.getElementById("dia-mes");
  const mes = document.getElementById("mes-evento");
  const anio = document.getElementById("anio-evento");
  const fechaNovios = document.getElementById("fecha-novios");

  if (!dia || !mes || !anio || !fechaNovios) return;

  // Día (siempre 2 dígitos)
  const diaNum = dia.textContent.trim().padStart(2, "0");

  // Mapa de meses
  const meses = {
    ENERO: "01",
    FEBRERO: "02",
    MARZO: "03",
    ABRIL: "04",
    MAYO: "05",
    JUNIO: "06",
    JULIO: "07",
    AGOSTO: "08",
    SEPTIEMBRE: "09",
    OCTUBRE: "10",
    NOVIEMBRE: "11",
    DICIEMBRE: "12"
  };

  const mesTexto = mes.textContent.trim().toUpperCase();
  const mesNum = meses[mesTexto] || "00";

  // Año en formato corto (2026 → 26)
  const anioCorto = anio.textContent.trim().slice(-2);

  // Resultado final
  fechaNovios.textContent = `${diaNum}.${mesNum}.${anioCorto}`;
});
