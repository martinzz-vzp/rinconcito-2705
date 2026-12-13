/* =====================================================================
   PARA SOPHI · lógica
   ---------------------------------------------------------------------
   Índice
   0. Ajustes que puedes cambiar
   1. Utilidades
   2. Carga inicial
   3. Pétalos flotando
   4. Contador
   5. Navegación entre pantallas
   6. Portada: abrir el regalito
   7. Historia: tarjetas
   8. Recuerdos: galería y visor
   9. Cositas que amo de ti
  10. Carta
  11. Sorpresa final y partículas
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- 0. AJUSTES ---------- */
  // 📅 Fecha de inicio del contador (año, mes [0 = enero], día, hora)
  const FECHA_INICIO = new Date(2026, 8, 18, 0, 0, 0); // 18 de septiembre de 2026

  // Pantallas, en el orden de la navegación. El id de cada sección es "v-" + id.
  const VISTAS = [
    { id: 'inicio',    nombre: 'Inicio' },
    { id: 'historia',  nombre: 'Nuestra historia' },
    { id: 'recuerdos', nombre: 'Nuestros recuerdos' },
    { id: 'razones',   nombre: 'Cositas que amo de ti' },
    { id: 'carta',     nombre: 'Una cartita para mi Sophi' },
    { id: 'sorpresa',  nombre: 'Nuestra última sorpresa' },
  ];

  /* ---------- 1. UTILIDADES ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const azar = (a, b) => a + Math.random() * (b - a);
  const comportamiento = reducido ? 'auto' : 'smooth';

  let abierto = false;      // se vuelve true al abrir el regalito
  let actual = -1;          // pantalla visible
  let ocupado = false;      // hay una transición especial en curso

  /* ---------- 2. CARGA INICIAL ---------- */
  const carga = $('#carga');
  const alCargar = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((r) => window.addEventListener('load', r, { once: true }));
  const fuentes = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

  Promise.race([Promise.all([alCargar, fuentes]), espera(2800)]).then(async () => {
    await espera(reducido ? 0 : 500);
    mostrar(0);
    carga.classList.add('fuera');
  });

  /* ---------- 3. PÉTALOS FLOTANDO (pocos y muy tenues) ---------- */
  const petalos = $('#petalos');
  const COLORES = [['#d6c4f3', '#f4c3da'], ['#e8dcfa', '#b697e8'], ['#fdeaf3', '#d6c4f3']];
  function nuevoPetalo() {
    if (reducido || document.hidden || body.classList.contains('noche') || petalos.children.length > 6) return;
    const p = document.createElement('i');
    const [c1, c2] = COLORES[Math.floor(Math.random() * COLORES.length)];
    p.className = 'petalo';
    p.style.left = azar(2, 96) + '%';
    p.style.setProperty('--w', azar(9, 16).toFixed(0) + 'px');
    p.style.setProperty('--c1', c1);
    p.style.setProperty('--c2', c2);
    p.style.setProperty('--op', azar(.25, .45).toFixed(2));
    p.style.setProperty('--dx', azar(-50, 50).toFixed(0) + 'px');
    p.style.setProperty('--rot', azar(120, 320).toFixed(0) + 'deg');
    p.style.animationDuration = azar(14, 22).toFixed(1) + 's';
    petalos.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
  setInterval(nuevoPetalo, 2800);
  setTimeout(nuevoPetalo, 800);

  /* ---------- 4. CONTADOR ---------- */
  function actualizarContador() {
    const d = $('#cDias'), h = $('#cHoras'), m = $('#cMin');
    if (!d || !h || !m) return;
    const minutos = Math.max(0, Math.floor((Date.now() - FECHA_INICIO.getTime()) / 60000));
    d.textContent = Math.floor(minutos / 1440);
    h.textContent = Math.floor((minutos % 1440) / 60);
    m.textContent = minutos % 60;
  }
  actualizarContador();
  setInterval(actualizarContador, 30000);

  /* ---------- 5. NAVEGACIÓN ENTRE PANTALLAS ---------- */
  const barraTitulo = $('#barraTitulo');
  const nav = $('#nav');
  const enlaces = $$('.nav a[data-nav]');
  const progreso = $('#progreso');
  const cortina = $('#cortina');

  // Botones "Anterior / Siguiente" al final de cada pantalla
  $$('[data-pager]').forEach((pie) => {
    const i = VISTAS.findIndex((v) => 'v-' + v.id === pie.closest('.vista').id);
    const ant = VISTAS[i - 1];
    const sig = VISTAS[i + 1];
    const enlace = (v, etiqueta, clase) =>
      `<a class="${clase}" href="#${v.id}"><span>${etiqueta}</span><strong>${v.nombre}</strong></a>`;
    pie.innerHTML =
      (ant ? enlace(ant, 'Anterior', 'pager__ant') : '') +
      (sig ? enlace(sig, 'Siguiente', 'pager__sig') : enlace(VISTAS[0], 'Volver', 'pager__sig'));
  });

  const indiceDe = (id) => VISTAS.findIndex((v) => v.id === id);
  const indiceDesdeHash = () => Math.max(0, indiceDe((location.hash || '').replace('#', '')));
  const vistaDe = (i) => $('#v-' + VISTAS[i].id);

  function mostrar(i) {
    const nueva = vistaDe(i);
    if (!nueva || i === actual) return;
    const dir = i > actual ? 1 : -1;
    const iVieja = actual;
    const vieja = iVieja >= 0 ? vistaDe(iVieja) : null;

    if (vieja) {
      vieja.style.setProperty('--dir', dir);
      vieja.classList.remove('entrando');
      vieja.classList.add('saliendo');
      setTimeout(() => {
        if (actual !== iVieja) vieja.hidden = true;
        vieja.classList.remove('saliendo');
      }, reducido ? 0 : 300);
    }

    actual = i;
    nueva.style.setProperty('--dir', dir);
    nueva.hidden = false;
    nueva.classList.remove('saliendo', 'entrando');
    void nueva.offsetWidth;                       // reinicia la animación
    nueva.classList.add('entrando');
    setTimeout(() => nueva.classList.remove('entrando'), 2000);

    const id = VISTAS[i].id;
    body.dataset.vista = id;
    body.classList.toggle('noche', id === 'sorpresa');
    barraTitulo.textContent = nueva.dataset.titulo || '';
    enlaces.forEach((a) => (a.dataset.nav === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    nav.style.setProperty('--i', i);
    $('.nav__in', nav).style.setProperty('--i', i);
    progreso.style.setProperty('--p', i / (VISTAS.length - 1));
    window.scrollTo(0, 0);

    id === 'sorpresa' ? iniciarParticulas() : detenerParticulas(900);
    if (id === 'historia') setTimeout(actualizarTabs, 80);
  }

  async function cambiar(i) {
    if (ocupado) return;
    if (!abierto) i = 0;                          // hasta abrir el regalo solo se ve la portada
    if (i === actual) return;
    if (i === 5 && !reducido) {                   // transición especial hacia la sorpresa
      ocupado = true;
      cortina.classList.add('cortina--noche');
      cortina.classList.add('activa');
      await espera(850);
      mostrar(i);
      cortina.classList.remove('activa');
      cortina.classList.add('saliendo');
      await espera(950);
      cortina.classList.remove('saliendo', 'cortina--noche');
      ocupado = false;
      return;
    }
    mostrar(i);
  }

  function ir(id) {
    const i = indiceDe(id);
    if (i < 0) return;
    if (location.hash === '#' + id) cambiar(i);
    else location.hash = id;                      // dispara "hashchange"
  }

  window.addEventListener('hashchange', () => {
    if (!abierto && indiceDesdeHash() !== 0) {
      try { history.replaceState(null, '', '#inicio'); } catch (e) { /* no pasa nada */ }
      return;
    }
    if (!$('#visor').hidden) cerrarVisor();
    cambiar(indiceDesdeHash());
  });
  if (location.hash && location.hash !== '#inicio') {
    try { history.replaceState(null, '', '#inicio'); } catch (e) { /* no pasa nada */ }
  }

  // En computadora: flechas del teclado para avanzar o regresar
  document.addEventListener('keydown', (e) => {
    if (!abierto || e.defaultPrevented || !$('#visor').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('#carrusel, #tabs')) return;
    if (e.key === 'ArrowRight' && actual < VISTAS.length - 1) ir(VISTAS[actual + 1].id);
    if (e.key === 'ArrowLeft' && actual > 0) ir(VISTAS[actual - 1].id);
  });

  /* Aparición al desplazarse dentro de cada pantalla */
  const revelables = $$('.rev');
  if ('IntersectionObserver' in window && !reducido) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const hermanos = Array.from(e.target.parentElement.children).filter((x) => x.classList.contains('rev'));
        e.target.style.transitionDelay = Math.min(Math.max(hermanos.indexOf(e.target), 0) % 3, 2) * 0.09 + 's';
        e.target.classList.add('visto');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revelables.forEach((el) => obs.observe(el));
  } else {
    revelables.forEach((el) => el.classList.add('visto'));
  }

  /* ---------- 6. PORTADA: ABRIR EL REGALITO ---------- */
  const btnAbrir = $('#btnAbrir');
  let abriendo = false;

  function rafagaDePetalos(x, y) {
    if (reducido || !document.body.animate) return;
    for (let k = 0; k < 14; k++) {
      const p = document.createElement('i');
      p.className = 'rafaga';
      body.appendChild(p);
      const ang = (Math.PI * 2 * k) / 14 + azar(-.2, .2);
      const dist = azar(70, 150);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 30;
      const a = p.animate([
        { transform: `translate(${x}px, ${y}px) rotate(0deg) scale(.4)`, opacity: 0 },
        { transform: `translate(${x + dx * .5}px, ${y + dy * .5}px) rotate(${azar(60, 160)}deg) scale(1)`, opacity: 1, offset: .35 },
        { transform: `translate(${x + dx}px, ${y + dy + 40}px) rotate(${azar(180, 360)}deg) scale(.7)`, opacity: 0 },
      ], { duration: azar(800, 1100), easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = () => p.remove();
    }
  }

  btnAbrir.addEventListener('click', async () => {
    if (abriendo) return;
    if (abierto) { ir('historia'); return; }
    abriendo = true;
    ocupado = true;
    const r = btnAbrir.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    cortina.style.setProperty('--cx', x + 'px');
    cortina.style.setProperty('--cy', y + 'px');
    rafagaDePetalos(x, y);
    await espera(reducido ? 0 : 380);
    cortina.classList.add('activa');
    await espera(reducido ? 50 : 1150);
    abierto = true;
    body.classList.add('abierto');
    $('.boton__txt', btnAbrir).textContent = 'Seguir explorando';
    ocupado = false;
    location.hash = 'historia';
    cortina.classList.remove('activa');
    cortina.classList.add('saliendo');
    await espera(reducido ? 50 : 950);
    cortina.classList.remove('saliendo');
    cortina.style.removeProperty('--cx');
    cortina.style.removeProperty('--cy');
    abriendo = false;
  });

  /* ---------- 7. HISTORIA: TARJETAS ---------- */
  const carrusel = $('#carrusel');
  const momentos = Array.from(carrusel.children);
  const tabs = $$('#tabs button');
  const enRejilla = () => getComputedStyle(carrusel).display === 'grid';

  function indiceMomento() {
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
  function actualizarTabs() {
    if (enRejilla()) return;
    const i = indiceMomento();
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  }
  function irAMomento(i) {
    const m = momentos[Math.max(0, Math.min(momentos.length - 1, i))];
    carrusel.scrollTo({ left: m.offsetLeft - (carrusel.clientWidth - m.clientWidth) / 2, behavior: comportamiento });
  }
  let esperando = false;
  carrusel.addEventListener('scroll', () => {
    if (esperando) return;
    esperando = true;
    requestAnimationFrame(() => { actualizarTabs(); esperando = false; });
  }, { passive: true });
  $('#btnPrev').addEventListener('click', () => irAMomento(indiceMomento() - 1));
  $('#btnNext').addEventListener('click', () => irAMomento(indiceMomento() + 1));
  tabs.forEach((t, i) => t.addEventListener('click', () => irAMomento(i)));
  carrusel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); irAMomento(indiceMomento() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); irAMomento(indiceMomento() - 1); }
  });
  window.addEventListener('resize', actualizarTabs);
  actualizarTabs();

  /* ---------- 8. RECUERDOS: GALERÍA Y VISOR ---------- */
  const fotos = $$('.foto');
  const visor = $('#visor');
  const visorFig = $('#visorFig');
  const visorImg = $('#visorImg');
  const visorTxt = $('#visorTxt');
  const visorCuenta = $('#visorCuenta');
  let fotoActual = 0;
  let quienAbrio = null;

  // Si falta una foto, se muestra un marco decorativo
  fotos.forEach((fig) => {
    const img = $('img', fig);
    const marcar = () => fig.classList.add('foto--vacia');
    img.addEventListener('error', marcar);
    if (img.complete && img.naturalWidth === 0) marcar();
  });

  function datosFoto(i) {
    const fig = fotos[i];
    const img = $('img', fig);
    const pie = $('figcaption', fig);
    const n = $('.foto__n', fig);
    const texto = pie ? Array.from(pie.childNodes).filter((x) => x !== n).map((x) => x.textContent).join('').trim() : '';
    return { src: img.currentSrc || img.src, alt: img.alt, texto };
  }

  function pintarFoto(i, animar) {
    const poner = () => {
      const d = datosFoto(i);
      visorImg.src = d.src;
      visorImg.alt = d.alt;
      visorTxt.textContent = d.texto;
      visorCuenta.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(fotos.length).padStart(2, '0');
      visorFig.classList.remove('cambiando');
      // precarga vecinas
      [i - 1, i + 1].forEach((k) => { if (fotos[k]) new Image().src = datosFoto(k).src; });
    };
    if (animar && !reducido) { visorFig.classList.add('cambiando'); setTimeout(poner, 220); } else poner();
  }

  function abrirVisor(i, desde) {
    quienAbrio = desde || null;
    fotoActual = i;
    pintarFoto(i, false);
    visor.hidden = false;
    body.classList.add('visor-abierto');
    $('#visorX').focus();
  }
  function cerrarVisor() {
    visor.hidden = true;
    visorImg.removeAttribute('src');
    body.classList.remove('visor-abierto');
    if (quienAbrio) quienAbrio.focus({ preventScroll: true });
  }
  function moverVisor(d) {
    fotoActual = (fotoActual + d + fotos.length) % fotos.length;
    pintarFoto(fotoActual, true);
  }

  fotos.forEach((fig, i) => {
    $('.foto__marco', fig).addEventListener('click', (e) => {
      if (!fig.classList.contains('foto--vacia')) abrirVisor(i, e.currentTarget);
    });
  });
  $('#visorX').addEventListener('click', cerrarVisor);
  $('#visorPrev').addEventListener('click', () => moverVisor(-1));
  $('#visorNext').addEventListener('click', () => moverVisor(1));
  visor.addEventListener('click', (e) => { if (e.target === visor) cerrarVisor(); });
  document.addEventListener('keydown', (e) => {
    if (visor.hidden) return;
    if (e.key === 'Escape') cerrarVisor();
    if (e.key === 'ArrowRight') moverVisor(1);
    if (e.key === 'ArrowLeft') moverVisor(-1);
    if (e.key === 'Tab') {                         // mantiene el foco dentro del visor
      const f = $$('button', visor);
      const primero = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    }
  });
  // Deslizar con el dedo para cambiar de foto
  let x0 = null;
  visorFig.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  visorFig.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) moverVisor(dx < 0 ? 1 : -1);
  });
  visorFig.addEventListener('pointercancel', () => { x0 = null; });

  /* ---------- 9. COSITAS QUE AMO DE TI ---------- */
  const razones = $$('.razon');
  const puntos = $$('#puntosRazones i');
  const abiertas = new Set();
  razones.forEach((razon, i) => {
    const boton = $('.razon__cab', razon);
    boton.addEventListener('click', () => {
      const ahora = razon.classList.toggle('abierta');
      boton.setAttribute('aria-expanded', ahora ? 'true' : 'false');
      if (ahora) abiertas.add(i);
      puntos.forEach((p, k) => p.classList.toggle('on', abiertas.has(k)));
      $('#puntosRazones').setAttribute('aria-label', `Razones abiertas: ${abiertas.size} de ${razones.length}`);
    });
  });

  /* ---------- 10. CARTA ---------- */
  const sobre = $('#sobre');
  const btnSobre = $('#btnSobre');
  btnSobre.addEventListener('click', async () => {
    if (sobre.classList.contains('abriendo')) return;
    sobre.classList.add('abriendo');
    btnSobre.setAttribute('aria-expanded', 'true');
    await espera(reducido ? 0 : 1000);
    sobre.classList.add('abierto');
    await espera(reducido ? 0 : 500);
    $('#cartaPapel').scrollIntoView({ behavior: comportamiento, block: 'start' });
  });

  /* ---------- 11. SORPRESA FINAL Y PARTÍCULAS ---------- */
  const btnRegalo = $('#btnRegalo');
  const escena = $('.regalo-escena');
  const mensaje = $('#mensajeFinal');
  const lineas = $$('.linea', mensaje);
  const final = $('.final', mensaje);
  let abierto2 = false;

  // Mantiene a la vista la línea que acaba de aparecer
  function seguir(linea) {
    const r = linea.getBoundingClientRect();
    const limite = window.innerHeight - 150;
    if (r.bottom > limite) window.scrollBy({ top: r.bottom - limite + 24, behavior: comportamiento });
  }

  btnRegalo.addEventListener('click', async () => {
    if (abierto2) return;
    abierto2 = true;
    btnRegalo.classList.add('abierto');
    btnRegalo.setAttribute('aria-expanded', 'true');
    escena.classList.add('abierta');
    const r = btnRegalo.getBoundingClientRect();
    estallido(r.left + r.width / 2, r.top + r.height * .45);
    await espera(reducido ? 0 : 900);
    mensaje.classList.add('visible');
    await espera(reducido ? 0 : 700);
    for (const linea of lineas) {
      if (final && linea.parentElement === final && !final.classList.contains('on')) final.classList.add('on');
      linea.classList.add('on');
      seguir(linea);
      await espera(reducido ? 0 : 1700);
    }
  });

  /* Partículas (lienzo) */
  const lienzo = $('#particulas');
  const ctx = lienzo.getContext('2d');
  let W = 0, H = 0, particulas = [], raf = 0, corriendo = false, paro = 0;
  const PALETA = ['255,255,255', '226,208,255', '244,195,218', '246,227,174'];

  function ajustarLienzo() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function crearAmbiente() {
    const n = Math.max(24, Math.min(70, Math.round((W * H) / 15000)));
    particulas = particulas.filter((p) => p.vida !== undefined);
    for (let k = 0; k < n; k++) {
      particulas.push({
        x: azar(0, W), y: azar(0, H), r: azar(.6, 2.2), vx: azar(-.08, .08), vy: -azar(.08, .34),
        t: azar(0, 6.28), ts: azar(.012, .035), c: PALETA[Math.floor(Math.random() * PALETA.length)],
      });
    }
  }
  function estallido(x, y) {
    if (reducido) return;
    for (let k = 0; k < 70; k++) {
      const a = azar(0, Math.PI * 2), v = azar(1.2, 5.2);
      particulas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.4, g: .045, r: azar(1.2, 3.4),
        vida: 1, caida: azar(.006, .016), c: PALETA[Math.floor(Math.random() * PALETA.length)],
        forma: Math.random() < .35 ? 'estrella' : (Math.random() < .2 ? 'corazon' : 'punto'),
      });
    }
    if (!corriendo) iniciarParticulas();
  }
  function dibujarForma(p, a) {
    ctx.fillStyle = `rgba(${p.c},${a})`;
    if (p.forma === 'estrella') {
      const s = p.r * 2.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s); ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s); ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s); ctx.fill();
    } else if (p.forma === 'corazon') {
      const s = p.r * 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + s);
      ctx.bezierCurveTo(p.x - s * 1.6, p.y - s * .2, p.x - s * .9, p.y - s * 1.5, p.x, p.y - s * .5);
      ctx.bezierCurveTo(p.x + s * .9, p.y - s * 1.5, p.x + s * 1.6, p.y - s * .2, p.x, p.y + s);
      ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(${p.c},${a * .18})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();   // brillo suave
    }
  }
  function cuadro() {
    ctx.clearRect(0, 0, W, H);
    for (let k = particulas.length - 1; k >= 0; k--) {
      const p = particulas[k];
      if (p.vida !== undefined) {                       // partículas del estallido
        p.vx *= .985; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vida -= p.caida;
        if (p.vida <= 0) { particulas.splice(k, 1); continue; }
        dibujarForma(p, Math.max(0, p.vida));
      } else {                                          // partículas del ambiente
        p.t += p.ts; p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = azar(0, W); }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        dibujarForma(p, .25 + .5 * (.5 + .5 * Math.sin(p.t)));
      }
    }
    raf = requestAnimationFrame(cuadro);
  }
  function iniciarParticulas() {
    clearTimeout(paro);
    if (corriendo || reducido) return;
    ajustarLienzo();
    if (!particulas.some((p) => p.vida === undefined)) crearAmbiente();
    corriendo = true;
    raf = requestAnimationFrame(cuadro);
  }
  function detenerParticulas(retraso) {
    clearTimeout(paro);
    paro = setTimeout(() => {
      if (body.classList.contains('noche')) return;
      cancelAnimationFrame(raf); corriendo = false; ctx.clearRect(0, 0, W, H);
    }, retraso || 0);
  }
  window.addEventListener('resize', () => { if (corriendo) { ajustarLienzo(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); corriendo = false; }
    else if (body.classList.contains('noche')) iniciarParticulas();
  });
})();
