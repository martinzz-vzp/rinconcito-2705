/* Mejoras del rediseño (se carga después de script.js) */
document.addEventListener("DOMContentLoaded", () => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Botón para pasar a la siguiente pantalla (usa el nombre de cada sección)
  VISTAS.slice(1).forEach((nombre, i, lista) => {
    const sig = lista[i + 1] || "inicio";
    const a = document.createElement("a");
    a.className = "seguir ap";
    a.href = "#" + sig;
    a.innerHTML = "<span></span><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 5l7 7-7 7' fill='none' stroke='currentColor' stroke-width='2'/></svg>";
    a.firstChild.textContent = document.getElementById("v-" + sig).dataset.titulo;
    document.getElementById("v-" + nombre).appendChild(a);
  });

  // Revelado progresivo de carta y mensaje final
  document.querySelectorAll(".carta__texto, .regalo__tarjeta").forEach((c) =>
    c.querySelectorAll("p").forEach((p, i) => p.style.setProperty("--p", i)));

  // Fotos y tarjetas aparecen al llegar a ellas
  if (!quieto && "IntersectionObserver" in window) {
    const ojo = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove("por-ver"); ojo.unobserve(e.target); }
    }), { threshold: 0.1 });
    document.querySelectorAll(".foto, .razon").forEach((el) => { el.classList.add("por-ver"); ojo.observe(el); });
  }

  // Galería: anterior / siguiente, flechas, deslizar y teclado
  const visor = document.getElementById("visor");
  const fotos = [...document.querySelectorAll(".foto")];
  const nav = document.createElement("div");
  nav.className = "visor__nav";
  nav.innerHTML = "<button type='button' aria-label='Foto anterior'>‹</button><span></span><button type='button' aria-label='Foto siguiente'>›</button>";
  visor.appendChild(nav);
  const [antes, cuenta, despues] = nav.children;
  let i = 0;

  const pintar = () => {
    const img = fotos[i].querySelector("img");
    document.getElementById("visorImg").src = img.src;
    document.getElementById("visorImg").alt = img.alt;
    document.getElementById("visorTxt").textContent = fotos[i].querySelector("figcaption")?.textContent || "";
    cuenta.textContent = (i + 1) + " / " + fotos.length;
  };
  const mover = (paso) => {
    do { i = (i + paso + fotos.length) % fotos.length; } while (fotos[i].classList.contains("foto--vacia"));
    pintar();
  };
  fotos.forEach((f, k) => {
    f.tabIndex = 0;
    f.setAttribute("role", "button");
    f.addEventListener("click", () => { i = k; cuenta.textContent = (k + 1) + " / " + fotos.length; });
    f.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f.click(); }
    });
  });
  nav.addEventListener("click", (e) => e.stopPropagation());
  antes.addEventListener("click", () => mover(-1));
  despues.addEventListener("click", () => mover(1));
  document.addEventListener("keydown", (e) => {
    if (visor.hidden) return;
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
  });
  let x = null;
  visor.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => {
    const d = e.changedTouches[0].clientX - x;
    if (Math.abs(d) > 50) mover(d < 0 ? 1 : -1);
  });

  // Mientras el visor está abierto no se mueve el fondo; al cerrar, regresa a la foto
  new MutationObserver(() => {
    document.body.style.overflow = visor.hidden ? "" : "hidden";
    if (visor.hidden) fotos[i].focus({ preventScroll: true });
  }).observe(visor, { attributes: true, attributeFilter: ["hidden"] });
});
