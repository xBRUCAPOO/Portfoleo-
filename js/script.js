/* =====================================================================
   js/script.js — JAVASCRIPT GLOBAL (se carga en TODAS las páginas)
   Temática: futurista roja / BO3 / Absolute Solver

   REGLA DEL PROYECTO
   - Aquí va lo que se usa en 2 o más páginas.
   - Lo propio de cada página va en js/<pagina>.js (index.js, redes.js...).
   - Las páginas se cargan con:  <script src="js/script.js" defer> y después
     <script src="js/<pagina>.js" defer>. Todo lo que este archivo comparte
     con los demás queda en el objeto global  XB  (ver el final del archivo).

   ÍNDICE
    0. Configuración y utilidades
    1. Preferencias: efectos (FX) y sonidos (SFX)
    2. Sonidos
    3. Fondo: lluvia de código y partículas
    4. Navbar: scroll, progreso, menú móvil y sección activa
    5. Animación de entrada y texto descifrado
    6. Brillo que sigue al mouse (.tile)
    7. Controles flotantes (SFX / FX / volver arriba)
    8. Terminal que se escribe sola: typeLines()
    9. Detalles: año automático y analítica
   10. Arranque y objeto XB
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {


/* =====================================================================
   0. CONFIGURACIÓN Y UTILIDADES
   CÓMO MODIFICAR: los valores de CONFIG se pueden cambiar sin tocar el resto.
   ===================================================================== */
const CONFIG = {
  /* Token de Cloudflare Web Analytics (cuenta visitas sin cookies).
     Déjalo vacío ('') para no usar analítica. Pasos en el README. */
  analyticsToken: '',

  particles: { desktop: 25, mobile: 12 },    // cantidad de partículas flotantes
  rain: { fontSize: 13, frameMs: 80 },       // lluvia de código: tamaño de letra y ms entre cuadros
};

/* Ruta a la carpeta assets/ calculada desde donde está ESTE archivo, así funciona
   igual desde cualquier página (incluida la 404, que puede cargarse desde /a/b/c). */
const ASSETS_URL = new URL('../assets/', document.currentScript.src);

const $  = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* localStorage/sessionStorage pueden fallar (modo privado, cookies bloqueadas):
   estas funciones nunca lanzan error. */
const makeStore = (storage) => ({
  get(key)        { try { return storage.getItem(key); } catch { return null; } },
  set(key, value) { try { storage.setItem(key, value); } catch { /* sin almacenamiento: se ignora */ } },
});
const store        = makeStore(window.localStorage);     // se conserva entre visitas
const sessionStore = makeStore(window.sessionStorage);   // se borra al cerrar la pestaña

/* Ejecuta una función cuando haya scroll, como máximo una vez por cuadro de pantalla.
   Navbar, barra de progreso y botón "volver arriba" comparten UN solo listener. */
const scrollTasks = [];
function onScroll(task) { scrollTasks.push(task); }
let scrollQueued = false;
window.addEventListener('scroll', () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => { scrollQueued = false; scrollTasks.forEach((task) => task()); });
}, { passive: true });


/* =====================================================================
   1. PREFERENCIAS: EFECTOS (FX) Y SONIDOS (SFX)
   QUÉ ES:        Dos interruptores recordados entre visitas.
   CÓMO FUNCIONA: - fxOn  → si es false, <html> recibe .reduce-effects (ver styles.css §17).
                  - sfxOn → si es false, playSound() no suena.
                  Si la persona nunca eligió, FX se decide según si su sistema pide
                  "reducir movimiento" (accesibilidad).
   ===================================================================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let fxOn  = store.get('xb-fx')  ? store.get('xb-fx')  === 'on' : !prefersReducedMotion;
let sfxOn = store.get('xb-sfx') !== 'off';

function applyFx() {
  document.documentElement.classList.toggle('reduce-effects', !fxOn);
  rain.refresh();
}
function setFx(on)  { fxOn = on;  store.set('xb-fx',  on ? 'on' : 'off'); applyFx(); }
function setSfx(on) { sfxOn = on; store.set('xb-sfx', on ? 'on' : 'off'); }


/* =====================================================================
   2. SONIDOS
   QUÉ ES:        Efectos de sonido (assets/sounds/*.wav).
   CÓMO FUNCIONA: - Hover: suena al pasar el mouse por enlaces, botones y tarjetas
                    (un solo listener para toda la página; no en celulares).
                  - Clic: suena al pulsar botones de acción.
                  - Los navegadores bloquean el audio hasta que la persona interactúa
                    una vez con la página; antes de eso play() falla en silencio.
   CÓMO MODIFICAR: - Cambiar un sonido: reemplaza el .wav (o edita tools/generate_sounds.py).
                  - Qué elementos suenan: HOVER_SELECTOR / CLICK_SELECTOR.
                  - Volumen: segundo parámetro de playSound (0 a 1).
   ===================================================================== */
const SOUND_FILES = {
  hover:   'sounds/hover.wav',
  click:   'sounds/click.wav',
  success: 'sounds/success.wav',
  error:   'sounds/error.wav',
};
const HOVER_SELECTOR = 'a, button, .flip-card, .tile';
const CLICK_SELECTOR = '.btn, .btn-small, .nav-cta, .chip, .dock-btn, .back-to-top';
const audioCache = {};

function playSound(name, volume = 0.5) {
  if (!sfxOn || !SOUND_FILES[name]) return;
  try {
    const audio = (audioCache[name] ||= new Audio(new URL(SOUND_FILES[name], ASSETS_URL)));
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => { /* aún sin interacción de la persona: se ignora */ });
  } catch { /* sin audio disponible */ }
}

function initSounds() {
  window.addEventListener('load', () => Object.keys(SOUND_FILES).forEach((name) => {
    audioCache[name] ||= new Audio(new URL(SOUND_FILES[name], ASSETS_URL));   // precarga (pesan ~24 KB en total)
  }));

  const canHover = window.matchMedia('(hover: hover)');
  let hovered = null;      // elemento actual (evita repetir el sonido al mover entre sus hijos)
  let lastHoverAt = 0;     // anti-spam: mínimo 90 ms entre sonidos

  document.addEventListener('mouseover', (event) => {
    if (!canHover.matches) return;
    const el = event.target.closest(HOVER_SELECTOR);
    if (!el || el === hovered) return;
    hovered = el;
    const now = performance.now();
    if (now - lastHoverAt < 90) return;
    lastHoverAt = now;
    playSound('hover', 0.6);
  });
  document.addEventListener('mouseout', (event) => {
    if (hovered && !hovered.contains(event.relatedTarget)) hovered = null;
  });

  document.addEventListener('click', (event) => {
    if (event.target.closest(CLICK_SELECTOR)) playSound('click', 0.5);
  });
}


/* =====================================================================
   3. FONDO: LLUVIA DE CÓDIGO Y PARTÍCULAS
   QUÉ ES:        Decoración detrás del contenido.
   CÓMO FUNCIONA: - Lluvia: un <canvas> donde caen palabras de código. Se pausa sola
                    si la pestaña está oculta o si los efectos están apagados (ahorra batería).
                  - Partículas: puntos rojos que flotan (su animación está en styles.css).
   CÓMO MODIFICAR: tokens del código → CODE_TOKENS; cantidad/velocidad → CONFIG arriba;
                  colores → buscar '#e60012' en drawRain().
   ===================================================================== */
const CODE_TOKENS = [
  'const', 'let', 'var', 'function', 'return', 'async', 'await',
  'import', 'export', 'default', 'class', 'new', 'this', 'if',
  'else', 'for', 'while', 'try', 'catch', 'null', 'true', 'false',
  '=>', '===', '!==', '&&', '||', '...', '?.', '??',
  'def', 'self', 'None', 'True', 'False', 'lambda', 'yield', 'pass',
  'len()', 'str()', 'int()', 'list()', 'dict()',
  '<div>', '</div>', '<span>', 'href=', 'class=', 'id=',
  ':root', 'var(--', 'flex', 'grid', 'rem', 'rgba(',
  '{', '}', '()', '->', '::', '[]', '/*', '*/',
  '0x', 'NaN', 'Infinity', '$_', '__init__',
  'git', 'push', 'pull', 'commit', 'merge',
  'npm', 'pip', 'node', 'python3', 'cd ..',
  '404', '200', '{}', 'fetch()', 'resolve', 'reject',
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INSERT',
];

const rain = (() => {
  const { fontSize, frameMs } = CONFIG.rain;
  const columnWidth = fontSize * 6;
  let canvas, ctx, drops = [], lastWidth = 0, lastFrame = 0, running = false;

  function resize() {
    /* En celulares el scroll cambia solo la ALTURA (barra del navegador):
       reiniciar el canvas ahí lo hacía parpadear. Solo se reinicia si cambia el ANCHO. */
    if (window.innerWidth === lastWidth) return;
    lastWidth = canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    drops = new Array(Math.floor(canvas.width / columnWidth)).fill(0);
  }

  function draw() {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';          // velo que deja el "rastro" de las letras
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px "Share Tech Mono"`;
    drops.forEach((y, i) => {
      const token = CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)];
      ctx.fillStyle = Math.random() > 0.97 ? '#ffffff' : '#e60012';
      ctx.fillText(token, i * columnWidth, y * fontSize);
      if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }

  function loop(time) {
    if (!running) return;
    if (time - lastFrame >= frameMs) { lastFrame = time; draw(); }
    requestAnimationFrame(loop);
  }

  /* Enciende o apaga según FX y visibilidad de la pestaña */
  function refresh() {
    if (!canvas) return;
    const shouldRun = fxOn && !document.hidden;
    if (shouldRun && !running) { running = true; requestAnimationFrame(loop); }
    if (!shouldRun) running = false;
  }

  function init() {
    canvas = document.createElement('canvas');
    canvas.id = 'matrix-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    ctx = canvas.getContext('2d');
    resize();

    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', refresh);
    refresh();
  }

  return { init, refresh };
})();

function initParticles() {
  const count = window.innerWidth < 768 ? CONFIG.particles.mobile : CONFIG.particles.desktop;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.setAttribute('aria-hidden', 'true');
    const size = Math.random() * 3 + 1;
    Object.assign(p.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${Math.random() * 100}vw`,
      top: `${Math.random() * 100}vh`,
      background: `rgba(230, 0, 18, ${Math.random() * 0.4 + 0.1})`,
      animationDuration: `${6 + Math.random() * 10}s`,
      animationDelay: `-${Math.random() * 10}s`,
    });
    fragment.append(p);
  }
  document.body.append(fragment);
}


/* =====================================================================
   4. NAVBAR
   QUÉ ES:        Comportamiento de la barra superior (el HTML es igual en las 5 páginas).
   CÓMO FUNCIONA: - Al bajar >50px agrega .is-scrolled (barra más compacta).
                  - Crea la barra de progreso de scroll (.scroll-progress).
                  - Menú hamburguesa: abre/cierra, cambia el icono, se cierra con Escape,
                    al tocar un enlace o al tocar fuera.
                  - Sección activa (solo si hay enlaces #ancla, como en index): marca en
                    BLANCO + línea roja el enlace de la sección que cruza el centro de la
                    pantalla (aria-current="location").
                  - En otras páginas el enlace activo va escrito en el HTML con aria-current="page".
   CÓMO MODIFICAR: umbral de .is-scrolled → SCROLLED_AT; qué parte de la pantalla
                  cuenta como "estoy aquí" → rootMargin del IntersectionObserver.
   ===================================================================== */
const SCROLLED_AT = 50;

function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  /* — Barra de progreso — */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  navbar.append(progress);

  onScroll(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle('is-scrolled', window.scrollY > SCROLLED_AT);
    progress.style.setProperty('--scroll', max > 0 ? Math.min(window.scrollY / max, 1).toFixed(4) : 0);
  });

  /* — Menú hamburguesa — */
  const toggle = $('#nav-toggle');
  const links  = $('#nav-links');
  if (toggle && links) {
    const icon = $('.material-symbols-outlined', toggle);
    const setMenu = (open) => {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      icon.textContent = open ? 'close' : 'menu';
    };
    toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
    links.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
    document.addEventListener('click', (event) => { if (!navbar.contains(event.target)) setMenu(false); });
  }

  /* — Sección activa (scroll-spy) — */
  const spyLinks = $$('.nav-link[href^="#"]');
  if (!spyLinks.length) return;
  const linkById = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));

  const setActive = (id) => linkById.forEach((a, key) => {
    if (key === id) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });

  /* rootMargin recorta el área observada a una línea en el centro de la pantalla:
     la sección que la cruza es la "actual". */
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  linkById.forEach((_, id) => { const section = document.getElementById(id); if (section) spy.observe(section); });
}


/* =====================================================================
   5. ANIMACIÓN DE ENTRADA Y TEXTO DESCIFRADO
   QUÉ ES:        Hace aparecer los elementos .mw2-reveal al entrar en pantalla y,
                  si tienen data-decipher, "descifra" su texto letra por letra.
   CÓMO FUNCIONA: - IntersectionObserver detecta cuando el elemento entra en pantalla.
                  - Agrega .mw2-active (CSS hace la animación, ver styles.css §7).
                  - Los elementos que entran juntos (ej. una fila de tarjetas) reciben
                    un retraso escalonado de 70 ms cada uno, salvo que tengan mw2-delay-N.
                  - Avisa con el evento 'reveal' (lo usan las barras de habilidades).
                  - decipherText(): cada letra pasa por símbolos al azar y se fija en
                    su valor final. El texto real queda en un <span class="sr-only">
                    para que los lectores de pantalla no lean los símbolos.
   CÓMO MODIFICAR: SCRAMBLE_CHARS (símbolos), CHAR_DELAY (ms entre letras),
                  SCRAMBLE_MS (cuánto "tiembla" cada letra), STAGGER_MS (escalonado).
   ===================================================================== */
const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#@|01%$&~';
const CHAR_DELAY  = 38;
const SCRAMBLE_MS = 380;
const TICK_MS     = 45;     // cada cuánto cambia el símbolo mientras "tiembla"
const STAGGER_MS  = 70;

function decipherText(el) {
  const text = el.textContent.trim();
  if (!text || !fxOn) return;

  const srText = document.createElement('span');
  srText.className = 'sr-only';
  srText.textContent = text;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');

  const chars = [...text].map((ch) => {
    const span = document.createElement('span');
    span.textContent = ch;
    if (ch !== ' ') span.style.opacity = '0';
    return { ch, span, done: false };
  });
  visual.append(...chars.map((c) => c.span));
  el.replaceChildren(srText, visual);

  const start = performance.now();
  let lastTick = 0;
  (function frame(now) {
    const elapsed = now - start;
    const tick = now - lastTick > TICK_MS;
    if (tick) lastTick = now;
    let pending = false;

    chars.forEach((c, i) => {
      if (c.ch === ' ' || c.done) return;
      const begin = i * CHAR_DELAY;
      if (elapsed < begin) { pending = true; return; }
      if (elapsed < begin + SCRAMBLE_MS) {
        pending = true;
        c.span.style.opacity = '1';
        c.span.classList.add('decipher-char');
        if (tick) c.span.textContent = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      } else {
        c.span.textContent = c.ch;
        c.span.classList.remove('decipher-char');
        c.done = true;
      }
    });
    if (pending) requestAnimationFrame(frame);
  })(start);
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      const hasManualDelay = /\bmw2-delay-\d\b/.test(el.className);
      if (!hasManualDelay) el.style.setProperty('--reveal-delay', `${Math.min(i, 8) * STAGGER_MS}ms`);

      el.classList.add('mw2-active');
      const delayMs = parseFloat(getComputedStyle(el).animationDelay) * 1000 || 0;

      if (el.hasAttribute('data-decipher')) setTimeout(() => decipherText(el), delayMs + 60);
      el.dispatchEvent(new CustomEvent('reveal', { bubbles: true, detail: { delayMs } }));
      observer.unobserve(el);
    });
  }, { threshold: 0.12 });

  const observeAll = () => $$('.mw2-reveal').forEach((el) => observer.observe(el));

  /* Si la página tiene pantalla de arranque (#boot-screen, solo index), las animaciones
     esperan a que termine para que se vean. js/index.js avisa con el evento 'intro:done'.
     El setTimeout es un seguro por si el aviso nunca llegara. */
  const hasIntro = $('#boot-screen') && !document.documentElement.classList.contains('no-boot');
  if (hasIntro) {
    document.addEventListener('intro:done', observeAll, { once: true });
    setTimeout(observeAll, 5000);
  } else {
    observeAll();
  }
}


/* =====================================================================
   6. BRILLO QUE SIGUE AL MOUSE
   QUÉ ES:        Un resplandor rojo suave dentro de las tarjetas (.tile) que sigue al cursor.
   CÓMO FUNCIONA: Un solo listener guarda la posición del mouse dentro de la tarjeta en
                  las variables CSS --mx y --my; el CSS (styles.css §11) dibuja el brillo.
                  Solo se activa en dispositivos con mouse.
   CÓMO MODIFICAR: tamaño/intensidad del brillo → .tile::after en styles.css.
   ===================================================================== */
function initSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let queued = false;
  document.addEventListener('pointermove', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const box = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${event.clientX - box.left}px`);
      tile.style.setProperty('--my', `${event.clientY - box.top}px`);
    });
  });
}


/* =====================================================================
   7. CONTROLES FLOTANTES
   QUÉ ES:        - [SFX ON/OFF]: silenciar sonidos.   - [FX ON/OFF]: apagar efectos.
                  - [↑]: volver arriba (aparece al bajar 600px).
   CÓMO FUNCIONA: Se crean desde aquí para no repetir el HTML en cada página.
                  Las preferencias se guardan (sección 1).
   CÓMO MODIFICAR: iconos → los nombres de Material Symbols (deben estar en el
                  &icon_names= del <link> de fuentes); distancia para mostrar ↑ → BACK_TO_TOP_AT.
   ===================================================================== */
const BACK_TO_TOP_AT = 600;

function initFloatingControls() {
  const makeToggle = (id, label, title, iconOn, iconOff, isOn, onChange) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = 'dock-btn';
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true"></span>
      <span class="dock-label">${label}</span><span class="dock-state"></span>`;
    const render = (on) => {
      btn.setAttribute('aria-pressed', on);
      $('.material-symbols-outlined', btn).textContent = on ? iconOn : iconOff;
      $('.dock-state', btn).textContent = on ? 'ON' : 'OFF';
    };
    render(isOn);
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('aria-pressed') !== 'true';
      onChange(next);
      render(next);
    });
    return btn;
  };

  const dock = document.createElement('div');
  dock.className = 'dock';
  dock.append(
    makeToggle('toggle-sfx', 'SFX', 'Activar o silenciar los sonidos', 'volume_up', 'volume_off', sfxOn, setSfx),
    makeToggle('toggle-fx', 'FX', 'Activar o reducir los efectos visuales', 'auto_awesome', 'auto_awesome', fxOn, setFx),
  );

  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'back-to-top';
  top.setAttribute('aria-label', 'Volver arriba');
  top.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">keyboard_arrow_up</span>';
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: fxOn ? 'smooth' : 'auto' }));
  onScroll(() => top.classList.toggle('is-visible', window.scrollY > BACK_TO_TOP_AT));

  document.body.append(dock, top);
}


/* =====================================================================
   8. TERMINAL QUE SE ESCRIBE SOLA: typeLines()
   QUÉ ES:        Escribe líneas de texto letra por letra, como una consola.
                  La usan la pantalla de arranque (index) y las páginas EN PROCESO y 404.
   CÓMO USARLA:   typeLines(elemento, [ 'línea 1', ['línea 2', 'ok'], ... ], opciones)
                  - Una línea puede ser texto, o [texto, clase] (clase 'ok' = verde, 'err' = rojo).
                  - opciones: { charDelay: ms por letra (18), lineDelay: ms entre líneas (280) }
                  - Devuelve una Promise que se cumple al terminar.
   CÓMO MODIFICAR: velocidad → opciones; colores → .terminal-log en styles.css.
   ===================================================================== */
function typeLines(container, lines, { charDelay = 18, lineDelay = 280 } = {}) {
  return new Promise((resolve) => {
    container.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor-blink';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = '_';
    container.append(cursor);

    const entries = lines.map((line) => (Array.isArray(line) ? line : [line, '']));
    let lineIndex = 0;
    let charIndex = 0;
    let span = null;

    const newLine = () => {
      span = document.createElement('span');
      span.className = entries[lineIndex][1];
      cursor.before(span, document.createTextNode('\n'));
    };

    (function step() {
      if (lineIndex >= entries.length) return resolve();
      if (!span) newLine();
      const text = entries[lineIndex][0];

      if (!fxOn) {                 // sin efectos: todo el texto de golpe
        span.textContent = text;
        span = null; lineIndex++;
        return step();
      }
      if (charIndex < text.length) {
        span.textContent = text.slice(0, ++charIndex);
        setTimeout(step, charDelay);
      } else {
        span = null; charIndex = 0; lineIndex++;
        setTimeout(step, lineDelay);
      }
    })();
  });
}


/* =====================================================================
   9. DETALLES: AÑO AUTOMÁTICO Y ANALÍTICA
   ===================================================================== */
function initDetails() {
  /* <span data-year>2026</span> → siempre el año actual */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* Cloudflare Web Analytics: solo se carga si pusiste el token en CONFIG */
  if (CONFIG.analyticsToken) {
    const beacon = document.createElement('script');
    beacon.defer = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.dataset.cfBeacon = JSON.stringify({ token: CONFIG.analyticsToken });
    document.head.append(beacon);
  }
}


/* =====================================================================
   10. ARRANQUE Y OBJETO XB
   Cada módulo se inicia por separado: si uno falla, el resto sigue funcionando.
   XB es lo que este archivo "presta" a js/<pagina>.js.
   ===================================================================== */
[applyFx, rain.init, initParticles, initNavbar, initReveal, initSpotlight, initFloatingControls, initSounds, initDetails]
  .forEach((init) => {
    try { init(); } catch (error) { console.error(`[script.js] falló ${init.name || 'un módulo'}:`, error); }
  });

window.XB = {
  $, $$, store, sessionStore,
  playSound, typeLines, decipherText,
  get fxOn() { return fxOn; },
};
})();
