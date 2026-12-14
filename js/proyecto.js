/* =====================================================================
   js/proyecto.js — SOLO para las páginas de cada proyecto (carpeta proyecto/)
   Requiere js/script.js cargado antes (usa el objeto global XB).

   ÍNDICE
    1. Carrusel de capturas
    2. Visor de imágenes (lightbox)
    3. Selector de mapas
    4. Barras de lenguajes
    5. Arranque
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
                  - Aquí se copian sus datos a la barra, se filtra por data-modo y se copia
                    el código de isla. Las pestañas y el botón están ocultos sin JavaScript.
   CÓMO MODIFICAR: los mapas se editan solo en el HTML.
   ===================================================================== */
function initMapMenu(root) {
  const items   = $$('.map-grid > li', root);
  const tabs    = $$('.map-tabs button', root);
  const copy    = $('.map-go', root);
  const preview = $('.map-preview img', root);
  const code    = $('.map-bar-code span', root);

  const select = (item) => {
    const radio = $('input', item);
    const name  = $('.map-name', item).textContent;
    radio.checked = true;
    preview.src = $('img', item).getAttribute('src');
    preview.alt = `Mapa ${name}`;
    $('.map-bar-name', root).textContent = name;
    $('.map-bar-mode', root).textContent = $('.map-mode', item).textContent;
    code.textContent = radio.dataset.codigo;
    copy.textContent = 'COPIAR CÓDIGO';
  };

  items.forEach((item) => $('input', item).addEventListener('change', () => select(item)));

  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const mode = tab.dataset.filtro;
    tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
    items.forEach((item) => { item.hidden = mode !== 'todos' && item.dataset.modo !== mode; });
    /* si el mapa elegido quedó oculto, se elige el primero que se ve */
    const visible = items.filter((item) => !item.hidden);
    if (visible.length && !visible.some((item) => $('input', item).checked)) select(visible[0]);
  }));

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = '¡COPIADO!';
    } catch (error) {
      console.warn('[proyecto.js] no se pudo copiar el código:', error.name);
      copy.textContent = 'NO SE PUDO COPIAR';
    }
  });

  $('.map-tabs', root).hidden = false;
  copy.hidden = false;
  const checked = items.find((item) => $('input', item).checked);   // el navegador puede recordar la elección
  if (checked) select(checked);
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
   5. ARRANQUE
   Cada módulo se inicia por separado: si uno falla, el resto sigue funcionando.
   ===================================================================== */
const run = (init, ...args) => {
  try { init(...args); } catch (error) { console.error(`[proyecto.js] falló ${init.name}:`, error); }
};

$$('.carousel').forEach((carousel) => run(initCarousel, carousel));
$$('.map-menu').forEach((menu) => run(initMapMenu, menu));
run(initLightbox);
run(initLangBars);
})();
