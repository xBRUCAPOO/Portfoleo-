/* =====================================================================
   js/participantes.js — REGISTRO GLOBAL DE PARTICIPANTES
   QUÉ ES:        Cada persona se define UNA sola vez aquí (nombre, usuario, enlace, avatar y color).
                  Las páginas de proyecto solo dicen quiénes participan; si cambias un dato aquí,
                  cambia en todos los proyectos donde aparece.
   CÓMO SE USA:   En la página del proyecto, en lugar de escribir las tarjetas:
                    <ul class="team-grid" data-team="bruca|Diseño y desarrollo; jhola|Diseño y desarrollo"></ul>
                  Formato: "id|rol" separados por punto y coma. El ROL va en la página porque cambia
                  según el proyecto; si lo omites ("bruca") se usa el rol por defecto del registro.
   CÓMO AGREGAR:  Añade una entrada a PARTICIPANTES con un id nuevo y úsalo en data-team.
   CAMPOS:        name     nombre que se muestra
                  handle   usuario o texto bajo el nombre
                  url      (opcional) enlace del perfil; sin url la tarjeta no es un enlace
                  letter   (opcional) letras del avatar, tal cual (p. ej. 'xB', 'J', 'AM'); mientras más letras,
                           más pequeñas se dibujan. Sin letter se usa la inicial del nombre en mayúscula
                  shadow   (opcional) color de la sombra desplazada de las letras; sin shadow usa el color del perfil
                  corner   (opcional) color de las 4 esquinas del avatar; sin corner usa el color del perfil oscurecido
                  color    (opcional) color del perfil (letra y marco del avatar); sin color usa el de la web (rojo)
                  pending  (opcional) true = tarjeta punteada «por confirmar»; ya no la usa nadie
                  role     rol por defecto
   COLORES EN USO: rojo = Bruca (color de la web) · violeta = J_HØLA · el resto, uno por amigo:
                  azul, verde, naranja, cian y amarillo. Evita repetir colores entre perfiles.
   NOTA:          Los amigos llevan datos de ejemplo; cuando tengan nombre real, cambia name/handle/letter.
   ===================================================================== */
const PARTICIPANTES = {
  bruca: {
    name: 'Bruca',
    handle: '@xBRUCAPOO',
    url: 'https://github.com/xBRUCAPOO',
    letter: 'xB',
    shadow: '#ff1a1a',                      // sombra del icono (rojo brillante); el borde del avatar usa el color de la web
    corner: '#e60000',                      // esquinas del icono
    role: 'Diseño y desarrollo',
  },
  jhola: {
    name: 'J_HØLA',
    handle: '@JOriginal123',
    letter: 'J',
    color: '#9d1cff',                       // violeta intenso
    corner: '#6e0ac8',                      // esquinas del icono (violeta oscuro)
    role: 'Diseño y desarrollo',
  },

  /* Amigos (datos de ejemplo): un color distinto para cada uno. Cambia name, handle y letter por los reales */
  pique: {
    name: 'Pique',
    handle: '@Liogamercrack',
    letter: 'LG',
     color: '#33c933',                        // sombra del icono (rojo brillante); el borde del avatar usa el color de la web
    corner: '#33c933',                      // esquinas del icono
    role: 'Diseño y desarrollo',
  },
  'amigo-verde': {
    name: 'Valeria',
    handle: '@valeria',
    letter: 'V',
    color: '#22c55e',                       // verde
    role: 'Amigo/a que participa',
  },
  'amigo-naranja': {
    name: 'Mateo',
    handle: '@mateo',
    letter: 'M',
    color: '#ff8a00',                       // naranja
    role: 'Amigo/a que participa',
  },
  'amigo-cian': {
    name: 'Sofía',
    handle: '@sofia',
    letter: 'S',
    color: '#00d0ff',                       // cian
    role: 'Amigo/a que participa',
  },
  'amigo-amarillo': {
    name: 'Tomás',
    handle: '@tomas',
    letter: 'T',
    color: '#ffd000',                       // amarillo
    role: 'Amigo/a que participa',
  },
};

/* LETRAS DEL AVATAR (SVG en código). Réplica del estilo de los iconos originales (assets/icons/icon-512.png):
   fondo oscuro + 4 esquinas de «visor» + letras de trazo único con extremos redondeados y esquinas achaflanadas,
   con una sombra de color desplazada abajo-derecha. Las letras están dibujadas aquí (no es una fuente) y la «B»,
   la «x» y la «J» son exactamente las de los iconos originales.
   Cada letra se define en una celda de 208 px de alto: w = ancho, d = trazos (polilíneas «x,y x,y…» o rutas SVG «M…»).
   Letras que falten: añádelas aquí. Las minúsculas que no existan se dibujan en mayúscula. */
const GLYPHS = {
  A: { w: 128, d: ['0,208 0,32 32,0 96,0 128,32 128,208', '0,112 128,112'] },
  B: { w: 128, d: ['0,208 0,0 84,0 116,32 116,72 84,104 0,104', '84,104 128,140 128,176 96,208 0,208'] },
  C: { w: 128, d: ['128,32 96,0 32,0 0,32 0,176 32,208 96,208 128,176'] },
  D: { w: 128, d: ['0,208 0,0 96,0 128,32 128,176 96,208 0,208'] },
  E: { w: 128, d: ['128,0 0,0 0,208 128,208', '0,104 96,104'] },
  F: { w: 128, d: ['128,0 0,0 0,208', '0,104 96,104'] },
  G: { w: 128, d: ['128,32 96,0 32,0 0,32 0,176 32,208 96,208 128,176 128,112 64,112'] },
  H: { w: 128, d: ['0,0 0,208', '128,0 128,208', '0,104 128,104'] },
  I: { w: 0,   d: ['0,0 0,208'] },
  J: { w: 128, d: ['M128 0V144A64 64 0 0 1 0 144'] },
  K: { w: 128, d: ['0,0 0,208', '128,0 0,128 128,208'] },
  L: { w: 128, d: ['0,0 0,208 128,208'] },
  M: { w: 128, d: ['0,208 0,0 64,64 128,0 128,208'] },
  N: { w: 128, d: ['0,208 0,0 128,208 128,0'] },
  O: { w: 128, d: ['32,0 96,0 128,32 128,176 96,208 32,208 0,176 0,32 32,0'] },
  P: { w: 128, d: ['0,208 0,0 96,0 128,32 128,76 96,108 0,108'] },
  Q: { w: 128, d: ['32,0 96,0 128,32 128,176 96,208 32,208 0,176 0,32 32,0', '80,152 128,208'] },
  R: { w: 128, d: ['0,208 0,0 96,0 128,32 128,76 96,108 0,108', '64,108 128,208'] },
  S: { w: 128, d: ['128,32 96,0 32,0 0,32 0,76 32,104 96,104 128,136 128,176 96,208 32,208 0,176'] },
  T: { w: 128, d: ['0,0 128,0', '64,0 64,208'] },
  U: { w: 128, d: ['0,0 0,176 32,208 96,208 128,176 128,0'] },
  V: { w: 128, d: ['0,0 64,208 128,0'] },
  W: { w: 128, d: ['0,0 32,208 64,100 96,208 128,0'] },
  X: { w: 128, d: ['0,0 128,208', '128,0 0,208'] },
  Y: { w: 128, d: ['0,0 64,104 128,0', '64,104 64,208'] },
  Z: { w: 128, d: ['0,0 128,0 0,208 128,208'] },
  x: { w: 116, d: ['0,72 116,208', '116,72 0,208'] },   // «x» minúscula del icono original
  0: { w: 128, d: ['32,0 96,0 128,32 128,176 96,208 32,208 0,176 0,32 32,0', '0,176 128,32'] },
  1: { w: 64,  d: ['0,40 40,0 40,208'] },
  2: { w: 128, d: ['0,32 32,0 96,0 128,32 128,76 0,208 128,208'] },
  3: { w: 128, d: ['0,32 32,0 96,0 128,32 128,76 96,104 40,104', '96,104 128,136 128,176 96,208 32,208 0,176'] },
  4: { w: 128, d: ['96,208 96,0 0,140 128,140'] },
  5: { w: 128, d: ['128,0 16,0 0,100 80,92 128,124 128,176 96,208 32,208 0,176'] },
  6: { w: 128, d: ['112,0 48,0 0,48 0,176 32,208 96,208 128,176 128,132 96,100 32,100 0,132'] },
  7: { w: 128, d: ['0,0 128,0 48,208'] },
  8: { w: 128, d: ['32,0 96,0 128,32 128,72 96,104 32,104 0,72 0,32 32,0', '32,104 0,136 0,176 32,208 96,208 128,176 128,136 96,104'] },
  9: { w: 128, d: ['16,208 80,208 128,160 128,32 96,0 32,0 0,32 0,76 32,108 96,108 128,76'] },
};
const AVATAR = {
  bg: '#0a0a0a',
  bracket: { from: 56, thick: 26, arm: 80 },   // esquinas del «visor» (lienzo de 512 px)
  stroke: 36.8,                                // grosor del trazo de las letras
  gap: 56,                                     // separación entre letras
  offset: [14, 12],                            // desplazamiento de la sombra de color (abajo-derecha)
  maxWidth: 340,                               // ancho máximo del grupo de letras (el de «xB» original)
  maxScale: 1.2,                               // tamaño máximo (una sola letra, como la «J» original)
  fit: 0.8,                                    // reduce todo el dibujo para que las esquinas quepan en el círculo
};

(() => {
  const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Dibuja el avatar de una persona como SVG: esquinas + letras con sombra. Se recorta en círculo desde el CSS */
  const letterSvg = (person, letters) => {
    const { bg, bracket: br, stroke, gap, offset, maxWidth, maxScale, fit } = AVATAR;
    const corner = person.corner || 'color-mix(in srgb, var(--person-color) 70%, #000)';
    const shadow = person.shadow || 'var(--person-color)';

    // Letras: se colocan en fila y se miden para saber cuánto hay que reducirlas
    const chars = [...letters].map((ch) => ({ ch, g: GLYPHS[ch] || GLYPHS[ch.toUpperCase()] })).filter((c) => {
      if (!c.g) console.warn(`participantes.js: no hay dibujo para la letra «${c.ch}» (añádela en GLYPHS)`);
      return c.g;
    });
    let x = 0;
    const shapes = chars.map(({ g }) => {
      const out = g.d.map((d) => d.startsWith('M') ? `<path d="${d}" transform="translate(${x} 0)"/>`
        : `<polyline points="${d.split(' ').map((pt) => { const [px, py] = pt.split(','); return `${+px + x},${py}`; }).join(' ')}"/>`).join('');
      x += g.w + gap;
      return out;
    }).join('');
    const width = Math.max(x - gap, 0);
    const scale = Math.min(maxScale, maxWidth / (width + stroke));

    // Esquinas: L con vértice exterior en (x,y); dx/dy = ±1 apuntan hacia dentro
    const to = 512 - br.from;
    const L = (px, py, dx, dy) => `<path d="M${px} ${py + dy * br.arm}V${py}H${px + dx * br.arm}V${py + dy * br.thick}H${px + dx * br.thick}V${py + dy * br.arm}Z"/>`;
    const corners = L(br.from, br.from, 1, 1) + L(to, br.from, -1, 1) + L(br.from, to, 1, -1) + L(to, to, -1, -1);

    // Letras centradas (contando la sombra) y en el centro vertical de la celda (alto 208)
    const place = `translate(${256 - offset[0] / 2} ${256 - offset[1] / 2}) scale(${scale.toFixed(3)}) translate(${-width / 2} -104)`;
    const ink = (color, move) => `<g transform="translate(${move ? offset.join(' ') : '0 0'})"><g transform="${place}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${shapes}</g></g>`;

    return `<svg class="team-icon" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" focusable="false">`
      + `<rect width="512" height="512" fill="${bg}"/>`
      + `<g transform="translate(256 256) scale(${fit}) translate(-256 -256)">`
      + `<g fill="${corner}">${corners}</g>${ink(shadow, true)}${ink('#f0f0f0', false)}</g></svg>`;
  };

  const card = (person, role) => {
    const classes = ['tile', 'team-card', 'mw2-reveal'];
    if (person.pending) classes.push('is-pending');
    if (person.pending && person.color) classes.push('has-color');
    const style = person.color ? ` style="--person-color: ${esc(person.color)}"` : '';

    const letter = person.letter || ([...String(person.name).trim()][0] || '?').toUpperCase();
    const avatar = person.pending
      ? `<div class="team-avatar" aria-hidden="true"><span class="team-avatar-letter">${esc(letter)}</span></div>`
      : `<div class="team-avatar is-icon" aria-hidden="true">${letterSvg(person, letter)}</div>`;
    const body = `${avatar}
              <p class="team-name">${esc(person.name)}</p>
              <p class="team-handle">${esc(person.handle)}</p>
              <p class="team-role">${esc(role)}</p>`;

    if (person.url) {
      const label = `${person.name} (${person.handle}), perfil de GitHub (se abre en una pestaña nueva)`;
      return `<a class="${classes.join(' ')}"${style} href="${esc(person.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)}">
              ${body}
            </a>`;
    }
    const label = person.pending ? '' : ` aria-label="${esc(person.name)}, participante"`;
    return `<div class="${classes.join(' ')}"${style}${label}>
              ${body}
            </div>`;
  };

  document.querySelectorAll('.team-grid[data-team]').forEach((grid) => {
    const items = grid.dataset.team.split(';').map((entry) => entry.trim()).filter(Boolean);
    grid.innerHTML = items.map((entry) => {
      const [id, ...roleParts] = entry.split('|');
      const person = PARTICIPANTES[id.trim()];
      if (!person) { console.warn(`participantes.js: no existe el participante «${id.trim()}»`); return ''; }
      const role = roleParts.join('|').trim() || person.role;
      return `<li>${card(person, role)}</li>`;
    }).join('\n          ');
  });
})();
