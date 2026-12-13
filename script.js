/* =====================================================================
   PÁGINA PARA SOPHI · lógica (navegación por pantallas)
   ===================================================================== */

/* 📅 FECHA DE INICIO del contador (año, mes[1-12], día, hora).
   Cambia estos números si quieres otra fecha u hora. */
const FECHA_INICIO = new Date(2026, 8, 18, 0, 0, 0); // 18 de septiembre de 2026

/* ❤ Símbolos de los corazones flotantes */
const SIMBOLOS = ["❤", "♥", "✿"];

/* Pantallas, en el orden de la barra de abajo. El id de cada una es "v-" + nombre. */
const VISTAS = ["inicio", "historia", "recuerdos", "razones", "carta", "sorpresa"];

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  /* ---------- Corazones flotando (pocos y discretos) ---------- */
  const capa = $("corazones");

  function nuevoCorazon() {
    if (reducido || document.hidden) return;
    const c = document.createElement("span");
    c.className = "corazon";
    c.textContent = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
    c.style.left = Math.random() * 100 + "%";
    c.style.fontSize = 12 + Math.random() * 16 + "px";
    c.style.setProperty("--op", (0.2 + Math.random() * 0.25).toFixed(2));
    c.style.setProperty("--vaiven", (Math.random() * 60 - 30).toFixed(0) + "px");
    c.style.animationDuration = 9 + Math.random() * 8 + "s";
    capa.appendChild(c);
    c.addEventListener("animationend", () => c.remove());
  }
  setInterval(nuevoCorazon, 1800);
  for (let i = 0; i < 4; i++) setTimeout(nuevoCorazon, i * 500);

  /* ---------- Contador de tiempo juntos ---------- */
  function actualizarContador() {
    const d = $("cDias"), h = $("cHoras"), m = $("cMin");
    if (!d || !h || !m) return;
    let diff = Date.now() - FECHA_INICIO.getTime();
    if (diff < 0) diff = 0;
    const minutos = Math.floor(diff / 60000);
    d.textContent = Math.floor(minutos / 1440);
    h.textContent = Math.floor((minutos % 1440) / 60);
    m.textContent = minutos % 60;
  }
  actualizarContador();
  setInterval(actualizarContador, 30000);

  /* ---------- Navegación entre pantallas ---------- */
  const barraTitulo = $("barraTitulo");
  const enlacesNav = document.querySelectorAll(".nav a[data-nav]");
  let abierto = false;     // se vuelve true al presionar "Abrir mi regalito"
  let actual = null;       // pantalla visible ahora

  // Cada elemento .ap recibe un número para que aparezcan uno tras otro
  VISTAS.forEach((nombre) => {
    const vista = $("v-" + nombre);
    if (!vista) return;
    vista.querySelectorAll(".ap").forEach((el, i) => el.style.setProperty("--i", Math.min(i, 9)));
  });

  function nombreDesdeHash() {
    const n = (location.hash || "").replace("#", "");
    return VISTAS.includes(n) ? n : "inicio";
  }

  function mostrar(nombre) {
    if (!abierto) nombre = "inicio";           // hasta abrir el regalo solo se ve la portada
    const nueva = $("v-" + nombre);
    if (!nueva || nueva === actual) return;

    const vieja = actual;
    if (vieja) {
      vieja.classList.remove("entrando");
      vieja.classList.add("saliendo");
      setTimeout(() => { vieja.hidden = true; vieja.classList.remove("saliendo"); }, reducido ? 0 : 260);
    }

    actual = nueva;
    nueva.hidden = false;
    nueva.classList.remove("entrando");
    void nueva.offsetWidth;                    // reinicia la animación
    nueva.classList.add("entrando");
    setTimeout(() => nueva.classList.remove("entrando"), 1700);

    body.setAttribute("data-vista", nombre);
    barraTitulo.textContent = nueva.dataset.titulo || "";
    enlacesNav.forEach((a) => {
      if (a.dataset.nav === nombre) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (nombre === "historia") setTimeout(actualizarPuntos, 60);
  }

  function ir(nombre) {
    if (location.hash === "#" + nombre) mostrar(nombre);
    else location.hash = nombre;               // dispara "hashchange"
  }

  window.addEventListener("hashchange", () => {
    const nombre = nombreDesdeHash();
    if (!abierto && nombre !== "inicio") {
      try { history.replaceState(null, "", "#inicio"); } catch (e) { /* no pasa nada */ }
      return;
    }
    mostrar(nombre);
  });

  // Estado inicial: siempre empieza en la portada
  if (location.hash && location.hash !== "#inicio") {
    try { history.replaceState(null, "", "#inicio"); } catch (e) { /* no pasa nada */ }
  }
  mostrar("inicio");

  /* ---------- Abrir el regalito (portada) ---------- */
  const btnAbrir = $("btnAbrir");
  const cortina = $("cortina");
  let abriendo = false;

  btnAbrir.addEventListener("click", () => {
    if (abriendo) return;
    if (abierto) { ir("historia"); return; }   // si ya lo abriste, solo continúa

    abriendo = true;
    cortina.classList.add("activa");
    setTimeout(() => {
      abierto = true;
      body.classList.add("abierto");
      btnAbrir.textContent = "Seguir explorando";
      ir("historia");
      cortina.classList.remove("activa");
      cortina.classList.add("saliendo");
    }, reducido ? 50 : 1100);

    setTimeout(() => {
      cortina.classList.remove("saliendo");
      cortina.style.visibility = "hidden";
      abriendo = false;
    }, reducido ? 100 : 2100);
  });

  /* ---------- Historia: tarjetas deslizables ---------- */
  const carrusel = $("carrusel");
  const momentos = Array.from(carrusel.children);
  const puntos = $("puntos");
  momentos.forEach(() => puntos.appendChild(document.createElement("i")));

  function indiceActual() {
    const caja = carrusel.getBoundingClientRect();
    const centro = caja.left + caja.width / 2;
    let mejor = 0, dist = Infinity;
    momentos.forEach((m, i) => {
      const r = m.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - centro);
      if (d < dist) { dist = d; mejor = i; }
    });
    return mejor;
  }
  function actualizarPuntos() {
    const i = indiceActual();
    Array.from(puntos.children).forEach((p, k) => p.classList.toggle("activo", k === i));
  }
  function irAMomento(i) {
    const m = momentos[Math.max(0, Math.min(momentos.length - 1, i))];
    const izquierda = m.offsetLeft - (carrusel.clientWidth - m.clientWidth) / 2;
    carrusel.scrollTo({ left: izquierda, behavior: reducido ? "auto" : "smooth" });
  }
  let ticking = false;
  carrusel.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { actualizarPuntos(); ticking = false; });
  }, { passive: true });
  $("btnPrev").addEventListener("click", () => irAMomento(indiceActual() - 1));
  $("btnNext").addEventListener("click", () => irAMomento(indiceActual() + 1));
  carrusel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); irAMomento(indiceActual() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irAMomento(indiceActual() - 1); }
  });
  actualizarPuntos();

  /* ---------- Recuerdos: si falta una foto, marco decorativo ---------- */
  document.querySelectorAll(".foto img").forEach((img) => {
    const marcar = () => img.closest(".foto").classList.add("foto--vacia");
    img.addEventListener("error", marcar);
    if (img.complete && img.naturalWidth === 0) marcar();
  });

  /* ---------- Recuerdos: ver una foto en grande ---------- */
  const visor = $("visor");
  const visorImg = $("visorImg");
  const visorTxt = $("visorTxt");
  function abrirVisor(fig) {
    const img = fig.querySelector("img");
    const pie = fig.querySelector("figcaption");
    visorImg.src = img.currentSrc || img.src;
    visorImg.alt = img.alt;
    visorTxt.textContent = pie ? pie.textContent : "";
    visor.hidden = false;
    $("visorCerrar").focus();
  }
  function cerrarVisor() {
    visor.hidden = true;
    visorImg.removeAttribute("src");
  }
  document.querySelectorAll(".foto").forEach((fig) => {
    fig.addEventListener("click", () => { if (!fig.classList.contains("foto--vacia")) abrirVisor(fig); });
  });
  visor.addEventListener("click", (e) => { if (e.target !== visorImg) cerrarVisor(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !visor.hidden) cerrarVisor(); });
  // Al cambiar de pantalla, el visor se cierra
  window.addEventListener("hashchange", () => { if (!visor.hidden) cerrarVisor(); });

  /* ---------- Cositas que amo de ti: tarjetas que se abren ---------- */
  const razones = document.querySelectorAll(".razon");
  const cuenta = $("cuentaRazones");
  const descubiertas = new Set();
  razones.forEach((razon, i) => {
    const boton = razon.querySelector(".razon__cab");
    boton.addEventListener("click", () => {
      const abierta = razon.classList.toggle("abierta");
      boton.setAttribute("aria-expanded", abierta ? "true" : "false");
      if (abierta) descubiertas.add(i);
      cuenta.textContent = descubiertas.size === razones.length
        ? "¡Las descubriste todas! ❤️"
        : descubiertas.size + " de " + razones.length + " descubiertas";
    });
  });

  /* ---------- Carta: abrir el sobre ---------- */
  const sobre = $("sobre");
  const btnSobre = $("btnSobre");
  btnSobre.addEventListener("click", () => {
    sobre.classList.add("abierto");
    btnSobre.setAttribute("aria-expanded", "true");
    setTimeout(() => {
      $("cartaPapel").scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
    }, 350);
  });

  /* ---------- Sorpresa final: abrir el regalo ---------- */
  const btnRegalo = $("btnRegalo");
  const mensaje = $("mensajeFinal");
  btnRegalo.addEventListener("click", () => {
    if (btnRegalo.classList.contains("abierto")) return;
    btnRegalo.classList.add("abierto");
    btnRegalo.setAttribute("aria-expanded", "true");
    setTimeout(() => mensaje.classList.add("visible"), 450);
    lluviaDeCorazones();
    setTimeout(() => mensaje.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "center" }), 900);
  });

  /* Pequeña explosión de corazones al abrir el regalo */
  function lluviaDeCorazones() {
    if (reducido) return;
    for (let i = 0; i < 22; i++) {
      setTimeout(() => {
        const c = document.createElement("span");
        c.className = "corazon";
        c.textContent = SIMBOLOS[i % SIMBOLOS.length];
        c.style.left = 10 + Math.random() * 80 + "%";
        c.style.fontSize = 14 + Math.random() * 18 + "px";
        c.style.setProperty("--op", "0.6");
        c.style.setProperty("--vaiven", (Math.random() * 80 - 40).toFixed(0) + "px");
        c.style.animationDuration = 5 + Math.random() * 4 + "s";
        capa.appendChild(c);
        c.addEventListener("animationend", () => c.remove());
      }, i * 90);
    }
  }
});
