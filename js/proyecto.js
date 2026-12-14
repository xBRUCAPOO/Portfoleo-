/* =====================================================================
   js/proyecto.js — SOLO para las páginas de cada proyecto (carpeta proyecto/)
   Requiere js/script.js cargado antes (usa el objeto global XB).

   ÍNDICE
    1. Carrusel de capturas
    2. Visor de imágenes (lightbox)
    3. Selector de mapas
    4. Barras de lenguajes
    5. Reproductores de video
    6. Arranque
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {

const { $, $$ } = XB;
const scrollBehavior = () => (XB.fxOn ? 'smooth' : 'auto');


/* =====================================================================
   1. CARRUSEL DE CAPTURAS
   QUÉ ES:        La galería de arriba. Se mueve con: flechas, miniaturas, deslizar con el
                  dedo / trackpad, o las teclas ← → cuando el carrusel tiene el foco.
   CÓMO FUNCIONA: - El HTML ya es un carrusel que funciona solo (scroll horizontal con "snap",
                    ver css/proyecto.css §3). Este código solo lo conecta con las flechas,
                    el contador "1 / 4" y las miniaturas.
                  - El índice actual se calcula con la posición del scroll.
   VIDEOS:        Una diapositiva puede ser un <video controls> en vez de una foto (se pausa
                  al cambiar de diapositiva). No se amplía con el visor.
   CÓMO MODIFICAR: para quitar una captura, borra su <li> y su miniatura en el HTML.
   ===================================================================== */
function initCarousel(root) {
  const track  = $('.carousel-track', root);
  const slides = $$('.carousel-slide', root);
  const thumbs = $$('.carousel-thumbs button', root);
  const count  = $('.carousel-count', root);
  const arrows = $$('.carousel-btn', root);
  if (!track || !slides.length) return;

  /* Con una sola imagen no hacen falta flechas, contador ni miniaturas */
  if (slides.length < 2) {
    arrows.forEach((el) => el.remove());
    count?.remove();
    $('.carousel-thumbs', root)?.remove();
    return;
  }

  let index = 0;

  const render = (i) => {
    index = i;
    if (count) count.textContent = `${i + 1} / ${slides.length}`;
    thumbs.forEach((thumb, n) => thumb.setAttribute('aria-current', String(n === i)));
    /* si te vas de una diapositiva con video, el video se pausa */
    slides.forEach((slide, n) => { if (n !== i) $$('video', slide).forEach((video) => video.pause()); });
    /* centra la miniatura activa dentro de su fila (sin mover toda la página) */
    const thumb = thumbs[i];
    const box = thumb?.closest('.carousel-thumbs');
    if (box) {
      const b = box.getBoundingClientRect();
      const t = thumb.getBoundingClientRect();
      box.scrollTo({ left: box.scrollLeft + (t.left - b.left) - (b.width - t.width) / 2, behavior: scrollBehavior() });
    }
  };

  const go = (i) => {
    const target = (i + slides.length) % slides.length;     // da la vuelta: después de la última, la primera
    track.scrollTo({ left: target * track.clientWidth, behavior: scrollBehavior() });
  };

  let queued = false;
  track.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index && i >= 0 && i < slides.length) render(i);
    });
  }, { passive: true });

  $('.carousel-prev', root)?.addEventListener('click', () => go(index - 1));
  $('.carousel-next', root)?.addEventListener('click', () => go(index + 1));
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => go(i)));

  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft')  { event.preventDefault(); go(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); }
  });

  /* Al cambiar el ancho de la ventana, vuelve a alinear la imagen actual */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' }), 120);
  });

  render(0);
}


/* =====================================================================
   2. VISOR DE IMÁGENES (LIGHTBOX)
   QUÉ ES:        Al pulsar cualquier imagen con [data-zoom] se abre grande, sobre fondo
                  oscuro, con flechas para recorrer TODAS las imágenes de la página.
   CÓMO FUNCIONA: Usa la etiqueta nativa <dialog>: el navegador se encarga del fondo, de
                  atrapar el foco y de cerrar con Esc. Se cierra también con la X o
                  tocando fuera de la imagen; ← → cambian de imagen.
   CÓMO MODIFICAR: para que una imagen NO se amplíe, quítale el botón .zoom / data-zoom.
   ===================================================================== */
function initLightbox() {
  const triggers = $$('[data-zoom]');
  if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;

  const items = triggers.map((button) => $('img', button));

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Visor de imágenes');
  dialog.innerHTML = `
    <img class="lightbox-img" alt="">
    <div class="lightbox-bar">
      <span class="lightbox-caption"></span>
      <span class="lightbox-count"></span>
      <button class="lightbox-btn lightbox-close" type="button" aria-label="Cerrar visor">
        <span class="material-symbols-outlined" aria-hidden="true">close</span>
      </button>
    </div>
    <button class="lightbox-btn lightbox-prev" type="button" aria-label="Imagen anterior">
      <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
    </button>
    <button class="lightbox-btn lightbox-next" type="button" aria-label="Imagen siguiente">
      <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
    </button>`;
  document.body.append(dialog);

  const image   = $('.lightbox-img', dialog);
  const caption = $('.lightbox-caption', dialog);
  const counter = $('.lightbox-count', dialog);
  let index = 0;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const source = items[index];
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    caption.textContent = source.alt;
    counter.textContent = `${index + 1} / ${items.length}`;
  };

  triggers.forEach((button, i) => button.addEventListener('click', () => { show(i); dialog.showModal(); }));
  $('.lightbox-close', dialog).addEventListener('click', () => dialog.close());
  $('.lightbox-prev', dialog).addEventListener('click', () => show(index - 1));
  $('.lightbox-next', dialog).addEventListener('click', () => show(index + 1));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });   // clic en el fondo
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft')  show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  /* Con una sola imagen en la página no hacen falta las flechas */
  if (items.length < 2) $$('.lightbox-prev, .lightbox-next', dialog).forEach((el) => el.remove());
}


/* =====================================================================
   3. SELECTOR DE MAPAS (proyecto/fortnite.html)
   QUÉ ES:        Grilla de mapas con pestañas por modo y una barra con el mapa elegido.
   CÓMO FUNCIONA: - Cada tarjeta es un radio: elegirla (clic o flechas) funciona sin JavaScript.
                  - Aquí se copian sus datos a la barra, se filtra por data-modo y el botón VER
                    apunta a la página del mapa (data-pagina, en proyecto/mapas/). Sin JavaScript las pestañas se
                    ocultan y VER lleva al primer mapa.
                  - PÁGINAS: cada página tiene 2 filas (4 columnas; 2 en el teléfono). Si hay más
                    mapas, las siguientes quedan al costado: flechas, deslizar o Shift + rueda.
   CÓMO MODIFICAR: los mapas se editan solo en el HTML.
   ===================================================================== */
function initMapMenu(root) {
  const items   = $$('.map-grid > li', root);
  const tabs    = $$('.map-tabs button', root);
  const view    = $('.map-go', root);
  const preview = $('.map-preview img', root);
  const grid    = $('.map-grid', root);
  const pager   = $('.map-pages', root);
  const prev    = $('.map-pages-prev', root);
  const next    = $('.map-pages-next', root);
  const count   = $('.map-pages-num', root);
  const phone   = window.matchMedia('(max-width: 768px)');
  let pages = 1;

  /* ancho de una página = lo que se ve (sin el padding) + el hueco hasta la siguiente */
  const pageWidth = () => {
    const style = getComputedStyle(grid);
    return grid.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + parseFloat(style.columnGap);
  };
  const currentPage = () => Math.round(grid.scrollLeft / pageWidth());
  const paintPager = () => {
    const page = Math.min(currentPage(), pages - 1);
    count.textContent = `${page + 1} / ${pages}`;
    prev.disabled = page <= 0;
    next.disabled = page >= pages - 1;
  };
  const goPage = (page, behavior = scrollBehavior()) => grid.scrollTo({ left: page * pageWidth(), behavior });

  /* reparte los mapas visibles en páginas, conservando el orden de lectura (izquierda a derecha) */
  const layout = () => {
    const cols = phone.matches ? 2 : 4;
    const perPage = cols * 2;
    const shown = items.filter((item) => !item.hidden);
    shown.forEach((item, i) => {
      const page = Math.floor(i / perPage);
      item.style.gridRow = Math.floor((i % perPage) / cols) + 1;
      item.style.gridColumn = page * cols + (i % cols) + 1;
      item.classList.toggle('is-page-start', i % perPage === 0);
    });
    pages = Math.max(1, Math.ceil(shown.length / perPage));
    grid.style.setProperty('--cols', cols);
    grid.style.setProperty('--cols-total', pages * cols);
    grid.classList.add('is-paged');
    pager.hidden = pages < 2;
    paintPager();
  };
  const pageOf = (item) => Math.floor((parseInt(item.style.gridColumn, 10) - 1) / (phone.matches ? 2 : 4));

  const select = (item) => {
    const radio = $('input', item);
    const name  = $('.map-name', item).textContent;
    radio.checked = true;
    preview.src = $('img', item).getAttribute('src');
    preview.alt = `Mapa ${name}`;
    $('.map-bar-name', root).textContent = name;
    $('.map-bar-mode', root).textContent = $('.map-mode', item).textContent;
    view.href = radio.dataset.pagina;
    view.setAttribute('aria-label', `Ver el mapa ${name}`);
  };

  items.forEach((item) => $('input', item).addEventListener('change', () => select(item)));

  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const mode = tab.dataset.filtro;
    tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
    items.forEach((item) => { item.hidden = mode !== 'todos' && item.dataset.modo !== mode; });
    /* si el mapa elegido quedó oculto, se elige el primero que se ve */
    const visible = items.filter((item) => !item.hidden);
    if (visible.length && !visible.some((item) => $('input', item).checked)) select(visible[0]);
    layout();
    goPage(0, 'auto');
  }));

  $('.map-tabs', root).hidden = false;
  const checked = items.find((item) => $('input', item).checked);   // el navegador puede recordar la elección
  if (checked) select(checked);

  prev.addEventListener('click', () => goPage(currentPage() - 1));
  next.addEventListener('click', () => goPage(currentPage() + 1));
  grid.addEventListener('scroll', () => requestAnimationFrame(paintPager), { passive: true });
  const relayout = () => { layout(); const item = items.find((li) => $('input', li).checked); if (item) goPage(pageOf(item), 'auto'); };
  phone.addEventListener('change', relayout);
  window.addEventListener('resize', paintPager);
  relayout();

  /* mientras la barra (VER) está en pantalla se esconden los botones flotantes, que la tapaban */
  new IntersectionObserver(([entry]) => document.body.classList.toggle('map-bar-visible', entry.isIntersecting))
    .observe($('.map-bar', root));
}


/* =====================================================================
   4. BARRAS DE LENGUAJES
   QUÉ ES:        Las barras de "Lenguajes utilizados" crecen de 0 a su valor cuando la
                  sección aparece en pantalla.
   CÓMO FUNCIONA: script.js avisa con el evento 'reveal' (igual que las habilidades del
                  index). Aquí solo se agrega .is-in; el movimiento lo hace el CSS
                  (css/proyecto.css §6) y se apaga solo si FX está desactivado.
   ===================================================================== */
function initLangBars() {
  document.addEventListener('reveal', (event) => {
    if (event.target.matches('.lang-card')) event.target.classList.add('is-in');
  });
}


/* =====================================================================
   5. REPRODUCTORES DE VIDEO
   QUÉ ES:        Controles propios, con el color y el nombre del proyecto, en lugar
                  de los del navegador. Con sonido: botón de silenciar y barra de volumen.
   CÓMO FUNCIONA: - <video controls> (carrusel): barra completa con play, tiempo, avance,
                    sonido y pantalla completa, más un botón grande en el centro.
                  - Videos en bucle sin "controls" (clips de teléfono): solo pausa y avance.
                  - Sin JavaScript quedan los controles normales del navegador.
                  - Colores y formas: css/proyecto.css §12.
   CÓMO MODIFICAR: si un video no tiene sonido, ponle data-sin-audio para quitar ese botón.
   ===================================================================== */
const ICONS = {
  play:  '<path d="M8 5v14l11-7z"/>',
  pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
  sound: '<path d="M4 9v6h4l5 5V4L8 9zM16 8.5v7a4.5 4.5 0 0 0 0-7z"/>',
  mute:  '<path d="M4 9v6h4l5 5V4L8 9zM15 9.4l1.4-1.4 2.1 2.1L20.6 8 22 9.4 19.9 11.5 22 13.6 20.6 15l-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1z"/>',
  full:  '<path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function initPlayer(video) {
  const full  = video.controls;
  const sound = full && !video.hasAttribute('data-sin-audio');
  const title = $('.proj-title')?.textContent.trim() ?? '';
  /* iPhone y iPad no dejan cambiar el volumen desde una web: allí no se muestra la barra */
  const probe = document.createElement('video');
  probe.volume = 0.5;
  const slider = sound && probe.volume === 0.5;

  const player = document.createElement('div');
  player.className = `player ${full ? 'is-full' : 'is-mini'}`;
  video.before(player);
  player.append(video);
  video.controls = false;

  player.insertAdjacentHTML('beforeend', `
    ${full ? `<span class="player-brand" aria-hidden="true"></span>
    <button class="player-big" type="button" tabindex="-1" aria-hidden="true">${icon('play')}</button>` : ''}
    <div class="player-bar">
      <button class="player-btn player-toggle" type="button"></button>
      ${full ? '<span class="player-time">0:00 / 0:00</span>' : ''}
      <input class="player-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Avance del video">
      ${sound ? '<button class="player-btn player-mute" type="button"></button>' : ''}
      ${slider ? '<input class="player-volume" type="range" min="0" max="100" step="1" aria-label="Volumen">' : ''}
      ${full ? `<button class="player-btn player-fs" type="button" aria-label="Pantalla completa">${icon('full')}</button>` : ''}
    </div>`);
  if (full) $('.player-brand', player).textContent = title;

  const toggle = $('.player-toggle', player);
  const seek   = $('.player-seek', player);
  const time   = $('.player-time', player);
  const mute   = $('.player-mute', player);
  const volume = $('.player-volume', player);

  const playPause = () => {
    if (!video.paused) { video.pause(); return; }
    video.play().catch((error) => console.warn('[proyecto.js] video sin reproducir:', error.name));
  };
  const paintState = () => {
    const playing = !video.paused;
    player.classList.toggle('is-playing', playing);
    toggle.innerHTML = icon(playing ? 'pause' : 'play');
    toggle.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
  };
  const paintTime = () => {
    const part = video.duration ? video.currentTime / video.duration : 0;
    seek.value = Math.round(part * 1000);
    seek.style.setProperty('--played', `${part * 100}%`);
    seek.setAttribute('aria-valuetext', `${clock(video.currentTime)} de ${clock(video.duration)}`);
    if (time) time.textContent = `${clock(video.currentTime)} / ${clock(video.duration)}`;
  };
  const paintSound = () => {
    if (!mute) return;
    const level = video.muted ? 0 : Math.round(video.volume * 100);
    mute.innerHTML = icon(level ? 'sound' : 'mute');
    mute.setAttribute('aria-label', level ? 'Silenciar' : 'Activar sonido');
    if (!volume) return;
    volume.value = level;
    volume.style.setProperty('--played', `${level}%`);
    volume.setAttribute('aria-valuetext', `${level} %`);
  };

  toggle.addEventListener('click', playPause);
  video.addEventListener('click', playPause);
  $('.player-big', player)?.addEventListener('click', playPause);
  ['play', 'pause', 'ended'].forEach((type) => video.addEventListener(type, paintState));
  ['timeupdate', 'loadedmetadata', 'durationchange'].forEach((type) => video.addEventListener(type, paintTime));
  seek.addEventListener('input', () => {
    if (!video.duration) return;
    video.currentTime = (seek.value / 1000) * video.duration;
    paintTime();
  });
  mute?.addEventListener('click', () => {
    const silent = video.muted || video.volume === 0;
    if (silent && video.volume === 0) video.volume = 0.5;
    video.muted = !silent;
  });
  volume?.addEventListener('input', () => {
    video.volume = volume.value / 100;
    video.muted = video.volume === 0;
  });
  video.addEventListener('volumechange', paintSound);
  $('.player-fs', player)?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (player.requestFullscreen) player.requestFullscreen();
    else video.webkitEnterFullscreen?.();          // iPhone: solo permite el video, no el contenedor
  });
  /* dentro del carrusel, las flechas ← → mueven el video y no cambian de diapositiva */
  player.addEventListener('keydown', (event) => { if (event.key.startsWith('Arrow')) event.stopPropagation(); });

  paintState();
  paintTime();
  paintSound();
}


/* =====================================================================
   6. ARRANQUE
   Cada módulo se inicia por separado: si uno falla, el resto sigue funcionando.
   ===================================================================== */
const run = (init, ...args) => {
  try { init(...args); } catch (error) { console.error(`[proyecto.js] falló ${init.name}:`, error); }
};

$$('.carousel').forEach((carousel) => run(initCarousel, carousel));
$$('.map-menu').forEach((menu) => run(initMapMenu, menu));
$$('.proj-section video, .proj-block-media video').forEach((video) => run(initPlayer, video));
run(initLightbox);
run(initLangBars);
})();
