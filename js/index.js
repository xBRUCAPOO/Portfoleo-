/* =====================================================================
   js/index.js — SOLO para index.html (la página principal)
   Requiere js/script.js cargado antes (usa el objeto global XB).

   ÍNDICE
    1. Pantalla de arranque (0,5 s; se alarga si la página tarda en cargar)
    2. Hero: roles que se escriben, rotador de código, glitch de P.O.O.
    3. Habilidades: barras y porcentajes animados
    4. Proyectos: giro al tocar y filtro por tecnología
    5. Formulario de contacto (con protección anti-spam)
    6. Arranque
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {

const { $, $$ } = XB;


/* =====================================================================
   1. PANTALLA DE ARRANQUE
   QUÉ ES:        0,5 segundos de terminal "arrancando" al entrar por primera vez.
   CÓMO FUNCIONA: - Escribe BOOT_LINES con typeLines() en BOOT_TYPE_MS (350 ms) y después se
                    desvanece en 150 ms (CSS --dur-boot-out, index.css §2): 0,5 s en total.
                  - NO se va hasta que la página terminó de cargar (XB.ready, ver script.js):
                    si la conexión es lenta, la pantalla se ALARGA y muestra
                    "Esperando recursos" hasta que todo esté listo (máx. 10 s).
                  - Se muestra UNA vez por sesión (sessionStorage) y no si FX está apagado.
                  - Se puede saltar con clic o cualquier tecla.
   CÓMO MODIFICAR: textos → BOOT_LINES; duración → BOOT_TYPE_MS y --dur-boot-out.
                  Para quitarla del todo: borra el <div id="boot-screen"> de index.html.
   ===================================================================== */
const BOOT_LINES = [
  '> x BRUCAP.O.O. // SISTEMA',
  '> Cargando módulos ........ [OK]',
  '> Compilando assets ........ [OK]',
  '> Conectando ............... [OK]',
  ['> ACCESO CONCEDIDO', 'ok'],
];
const BOOT_TYPE_MS = 350;      // tiempo que tarda en escribirse todo el texto
const BOOT_FADE_MS = 150;      // debe coincidir con --dur-boot-out de styles.css

/* Devuelve una Promise que se cumple cuando la intro empieza a irse (o enseguida si no hay intro).
   También avisa con el evento 'intro:done' a js/script.js, que así arranca las animaciones de entrada. */
function initBoot() {
  const screen = $('#boot-screen');
  const announceDone = () => document.dispatchEvent(new Event('intro:done'));
  if (!screen) { announceDone(); return Promise.resolve(); }

  if (XB.sessionStore.get('xb-booted') || !XB.fxOn) {
    screen.remove();
    announceDone();
    return Promise.resolve();
  }
  XB.sessionStore.set('xb-booted', '1');

  return new Promise((resolve) => {
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      screen.classList.add('is-leaving');
      setTimeout(() => screen.remove(), BOOT_FADE_MS + 50);
      announceDone();
      resolve();
    };
    screen.addEventListener('click', leave);
    document.addEventListener('keydown', leave, { once: true });

    const log = $('#boot-log');
    XB.typeLines(log, BOOT_LINES, { duration: BOOT_TYPE_MS }).then(() => {
      /* ¿Ya cargó todo? Entonces se va enseguida. Si no, avisa que está esperando y se va
         apenas termine de cargar. */
      if (!XB.isReady) log.insertBefore(document.createTextNode('> Esperando recursos ......\n'), log.lastChild);
      return XB.ready;
    }).then(leave);
  });
}


/* =====================================================================
   2. HERO
   ===================================================================== */

/* — Roles que se escriben y borran —
   CÓMO MODIFICAR: edita la lista ROLES (el primero es el que se ve al cargar). */
const ROLES = [
  'Frontend Developer',
  'Diseñador Web',
  'Programación Orientada a Objeto',
  'Editor de videos',
  'Programador FULLSTACK',
  'Prompter',
];

function initTypingRoles() {
  const el = $('#typing-role');
  if (!el || !XB.fxOn) return;

  let roleIndex = 0;
  let charIndex = ROLES[0].length;   // arranca con el primer rol ya escrito
  let deleting = false;

  (function tick() {
    const role = ROLES[roleIndex];
    let wait = deleting ? 60 : 110;

    if (!deleting && charIndex === role.length) {          // texto completo: pausa y empieza a borrar
      deleting = true;
      wait = 1800;
    } else if (deleting && charIndex === 0) {              // todo borrado: siguiente rol
      deleting = false;
      roleIndex = (roleIndex + 1) % ROLES.length;
      wait = 250;
    } else {
      charIndex += deleting ? -1 : 1;
      el.textContent = ROLES[roleIndex].slice(0, charIndex);
    }
    setTimeout(tick, wait);
  })();
}

/* — Rotador de código: cambia de bloque cada 5 s con un fundido —
   CÓMO MODIFICAR: edita CODE_BLOCKS (texto libre) o CODE_ROTATE_MS. */
const CODE_ROTATE_MS = 5000;
const CODE_BLOCKS = [
`// SISTEMA x BRUCAP.O.O. — INICIALIZANDO
> Cargando módulos de interfaz...
> Compilando assets visuales... [OK]
> Conectando al servidor......  [OK]

class Portfolio {
  constructor(alias) {
    this.alias  = alias;
    this.status = 'ONLINE';
  }
  render() { return \`\${this.alias} listo.\`; }
}
const app = new Portfolio('BRUCA');
app.render(); // >> OPERACIONAL`,

`/* ANÁLISIS DE NÚCLEO — HABILIDADES */
const skills = {
  HTML:       { level: 50, rank: 'INTER.'    },
  CSS:        { level: 50, rank: 'INTER.'    },
  JavaScript: { level: 30, rank: 'JUNIOR'    },
  Python:     { level: 60, rank: 'INTER.'    },
  Git:        { level: 60, rank: 'INTER.'    },
  SQL:        { level: 60, rank: 'INTER.'    },
  Mermaid:    { level: 80, rank: 'EXPERT'    },
  CapCut:     { level: 90, rank: 'EXPERT'    },
};
// >> Todos los módulos operativos <<`,

`/* PROTOCOLO_DE_REDES — ABIERTO */
const redes = ['GitHub','YouTube','Steam','Gmail'];
redes.forEach(r => console.log(\`[\${r}] ACTIVO\`));

async function openComms(config) {
  const conn = await fetch('/api/redes', {
    method: 'POST',
    body: JSON.stringify(config),
  });
  return conn.ok ? 'TRANSMITIDO' : 'ERROR';
}
// >> LISTO PARA RECIBIR TRANSMISIÓN <<`,

`# ABSOLUTE_SOLVER — INSTANCIA ACTIVA
def identify(entity: dict) -> str:
    alias  = entity.get('alias', 'UNKNOWN')
    role   = entity.get('role',  'None')
    threat = 'NULA' if entity['friendly'] else 'ALTA'
    return f"[{alias}] {role} — threat={threat}"

agent = { 'alias': 'x BRUCAP.O.O.',
          'role': 'Programador — Editor',
          'friendly': True }
print(identify(agent))
# >> FIN_DE_TRANSMISIÓN`,
];

function initCodeRotator() {
  const el = $('#code-display');
  if (!el) return;
  el.textContent = CODE_BLOCKS[0];
  if (!XB.fxOn) return;

  let index = 0;
  setInterval(() => {
    el.classList.add('is-swapping');                     // 1) se desvanece
    setTimeout(() => {
      index = (index + 1) % CODE_BLOCKS.length;
      el.textContent = CODE_BLOCKS[index];               // 2) cambia el texto
      el.classList.remove('is-swapping');                // 3) reaparece
    }, 300);
  }, CODE_ROTATE_MS);
}

/* — Glitch esporádico en "P.O.O." — se desplaza y brilla un instante cada 2-7 s */
function initPooGlitch() {
  const poo = $('.hero-name .poo-neon');
  if (!poo) return;
  (function glitch() {
    if (XB.fxOn) {
      poo.style.transform = `translateX(${(Math.random() - 0.5) * 6}px)`;
      poo.style.filter = 'brightness(1.5) hue-rotate(10deg)';
      setTimeout(() => { poo.style.transform = ''; poo.style.filter = ''; }, 100);
    }
    setTimeout(glitch, 2000 + Math.random() * 5000);
  })();
}


/* =====================================================================
   3. HABILIDADES
   QUÉ ES:        Cuando una tarjeta aparece en pantalla, su barra se llena y el
                  número sube desde 0 hasta el nivel.
   CÓMO FUNCIONA: script.js avisa con el evento 'reveal'. El nivel se lee del texto
                  de .skill-percent ("60%"): ese texto es la ÚNICA fuente del dato.
   CÓMO MODIFICAR: duración → SKILL_ANIM_MS. Cambiar un nivel → editar el texto en index.html.
   ===================================================================== */
const SKILL_ANIM_MS = 1200;

function animateSkill(card, delayMs) {
  const fill  = $('.skill-fill', card);
  const label = $('.skill-percent', card);
  const target = parseInt(label.textContent, 10);
  if (!fill || Number.isNaN(target)) return;

  if (!XB.fxOn) { fill.style.transform = `scaleX(${target / 100})`; return; }

  label.textContent = '0%';
  const start = performance.now() + delayMs + 350;
  (function frame(now) {
    const t = Math.min(Math.max((now - start) / SKILL_ANIM_MS, 0), 1);
    const value = target * (1 - Math.pow(1 - t, 4));        // frena suave al final
    fill.style.transform = `scaleX(${value / 100})`;
    label.textContent = `${Math.round(value)}%`;
    if (t < 1) requestAnimationFrame(frame);
  })(performance.now());
}

function initSkills() {
  document.addEventListener('reveal', (event) => {
    if (event.target.matches('.skill-card')) animateSkill(event.target, event.detail.delayMs);
  });
}


/* =====================================================================
   4. PROYECTOS
   ===================================================================== */

/* — Giro al tocar (celulares) —
   En PC la tarjeta gira con :hover (CSS). En pantallas táctiles no existe hover,
   así que el toque agrega .is-flipped. Tocar un enlace del dorso no la gira. */
function initFlipCards() {
  const touchOnly = window.matchMedia('(hover: none)');
  $$('.flip-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (!touchOnly.matches || event.target.closest('a')) return;
      card.classList.toggle('is-flipped');
    });
  });
}

/* — Filtro por tecnología —
   QUÉ ES:        Botones [TODOS] [PYTHON] [WEB]... sobre las tarjetas.
   CÓMO FUNCIONA: Cada tarjeta declara sus etiquetas en data-tech="python mysql".
                  Los botones se crean solos con las etiquetas que existan.
                  Las tarjetas que no coinciden se desvanecen (CSS .is-filtered-out)
                  y luego se ocultan para que la grilla se reacomode.
   CÓMO AGREGAR UNA ETIQUETA: ponla en data-tech de la tarjeta; el botón aparece solo. */
function initProjectFilter() {
  const box   = $('#projects-filter');
  const cards = $$('.projects-grid .flip-card');
  if (!box || !cards.length) return;

  const hasTech = (card, tech) => tech === 'all' || card.dataset.tech.split(' ').includes(tech);

  function applyFilter(tech) {
    cards.forEach((card) => {
      if (hasTech(card, tech)) {
        card.hidden = false;
        void card.offsetWidth;                              // fuerza el reflow para que la transición corra
        card.classList.remove('is-filtered-out');
      } else {
        card.classList.add('is-filtered-out');
        setTimeout(() => { if (card.classList.contains('is-filtered-out')) card.hidden = true; }, 260);
      }
    });
  }

  const techs = [...new Set(cards.flatMap((card) => card.dataset.tech.split(' ')))];
  const buttons = ['all', ...techs].map((tech) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.dataset.filter = tech;
    btn.textContent = tech === 'all' ? 'TODOS' : tech.toUpperCase();
    btn.setAttribute('aria-pressed', tech === 'all');
    return btn;
  });
  box.append(...buttons);

  box.addEventListener('click', (event) => {
    const clicked = event.target.closest('.chip');
    if (!clicked) return;
    buttons.forEach((btn) => btn.setAttribute('aria-pressed', btn === clicked));
    applyFilter(clicked.dataset.filter);
  });
}


/* =====================================================================
   5. FORMULARIO DE CONTACTO
   QUÉ ES:        Envía el mensaje a tu correo con el servicio gratuito Web3Forms.
   ESTADO ACTUAL: WEB3FORMS_KEY está vacía → el formulario funciona en "modo desarrollo":
                  valida todo pero NO envía y avisa que está en desarrollo.
   PARA ACTIVARLO: 1) Crea tu clave gratis en https://web3forms.com (te la envían al correo).
                   2) Pégala en WEB3FORMS_KEY. (La clave es pública por diseño, no es un secreto.)
                   Pasos completos en el README.

   PROTECCIONES ANTI-SPAM (todas en el navegador):
     1. Campo señuelo (#cf-website): invisible para personas; los bots lo rellenan.
        Si trae algo, se finge éxito y NO se envía.
     2. Tiempo mínimo: un humano tarda más de MIN_FILL_MS en rellenar el formulario.
     3. Límite de envíos: espera entre mensajes (COOLDOWN_MS) y máximo MAX_PER_HOUR por hora.
     4. Validación y limpieza de cada campo, y máximo MAX_LINKS enlaces en el mensaje
        (el spam casi siempre trae enlaces).
     5. Botón bloqueado mientras se envía (evita doble clic).
   IMPORTANTE:    Un bot que ignore la página y envíe directo al servicio no pasa por estas
                  protecciones. Para eso el README explica cómo activar el captcha del servicio.
   CÓMO MODIFICAR: todos los límites están en LIMITS.
   ===================================================================== */
const WEB3FORMS_KEY = '';
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

const LIMITS = {
  minFillMs:   3000,         // tiempo mínimo desde que tocó el primer campo
  cooldownMs:  60_000,       // espera entre dos envíos
  maxPerHour:  3,            // máximo de mensajes por hora
  maxLinks:    2,            // enlaces permitidos en el mensaje
  nameMax:     60,
  messageMin:  10,
  messageMax:  1000,
  timeoutMs:   12_000,       // si el servicio no responde en 12 s, se cancela
};

const SENDS_KEY = 'xb-form-sends';

/* Quita caracteres de control; en el mensaje se conservan los saltos de línea */
const cleanLine = (text) => text.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
const cleanText = (text) => text.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim();
const countLinks = (text) => (text.match(/https?:\/\/|www\./gi) || []).length;

const VALIDATORS = {
  name: (v) => (v.length >= 2 && v.length <= LIMITS.nameMax)
    ? '' : `Escribe tu nombre (entre 2 y ${LIMITS.nameMax} caracteres).`,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 120
    ? '' : 'Escribe un correo válido (ej. nombre@correo.com).',
  message: (v) => {
    if (v.length < LIMITS.messageMin) return `El mensaje es muy corto (mínimo ${LIMITS.messageMin} caracteres).`;
    if (v.length > LIMITS.messageMax) return `El mensaje es muy largo (máximo ${LIMITS.messageMax} caracteres).`;
    if (countLinks(v) > LIMITS.maxLinks) return `Demasiados enlaces (máximo ${LIMITS.maxLinks}).`;
    return '';
  },
};

function recentSends() {
  try { return JSON.parse(XB.store.get(SENDS_KEY) || '[]').filter((t) => Date.now() - t < 3_600_000); }
  catch { return []; }
}

function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  const inputs = { name: $('#cf-name'), email: $('#cf-email'), message: $('#cf-message') };
  const honeypot = $('#cf-website');
  const status = $('#cf-status');
  const counter = $('#cf-count');
  const submitBtn = $('button[type="submit"]', form);
  const submitLabel = $('.btn-label', submitBtn);
  let firstTouchAt = 0;
  let sending = false;

  /* Sin clave: se muestra el aviso de "en desarrollo" */
  $('#cf-dev-notice').hidden = Boolean(WEB3FORMS_KEY);

  const setStatus = (text, type = '') => { status.textContent = text; status.className = `form-status ${type}`; };
  const setBusy = (busy) => {
    sending = busy;
    submitBtn.disabled = busy;
    const text = busy ? '[ ENVIANDO... ]' : '[ ENVIAR ]';
    submitLabel.textContent = text;
    submitBtn.dataset.text = text;                          // el glitch del hover usa este texto
  };
  const setFieldError = (key, message) => {
    $(`#cf-${key}-error`).textContent = message;
    inputs[key].setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  /* Cuenta la primera vez que toca un campo (para el tiempo mínimo) */
  form.addEventListener('focusin', () => { firstTouchAt ||= Date.now(); });

  /* Contador de caracteres + limpia el error de un campo al corregirlo */
  Object.entries(inputs).forEach(([key, input]) => input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') setFieldError(key, VALIDATORS[key](input.value.trim()));
    if (key === 'message') counter.textContent = `${input.value.length}/${LIMITS.messageMax}`;
  }));

  const fail = (message) => { setStatus(message, 'is-error'); XB.playSound('error'); };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    /* 1) Señuelo: es un bot → finge éxito y no envía nada */
    if (honeypot.value) {
      setStatus('¡Mensaje enviado! Gracias por escribir.', 'is-ok');
      form.reset();
      return;
    }

    /* 2) Tiempo mínimo desde el primer toque */
    if (!firstTouchAt || Date.now() - firstTouchAt < LIMITS.minFillMs) {
      return fail('Un momento… revisa tus datos y vuelve a pulsar Enviar.');
    }

    /* 3) Límite de envíos */
    const sends = recentSends();
    if (sends.length && Date.now() - Math.max(...sends) < LIMITS.cooldownMs) {
      return fail('Ya enviaste un mensaje hace poco. Espera un minuto antes de enviar otro.');
    }
    if (sends.length >= LIMITS.maxPerHour) {
      return fail('Alcanzaste el máximo de mensajes por hora. Inténtalo más tarde.');
    }

    /* 4) Validación */
    const values = {
      name: cleanLine(inputs.name.value),
      email: cleanLine(inputs.email.value),
      message: cleanText(inputs.message.value),
    };
    let firstInvalid = null;
    Object.keys(values).forEach((key) => {
      const message = VALIDATORS[key](values[key]);
      setFieldError(key, message);
      if (message && !firstInvalid) firstInvalid = inputs[key];
    });
    if (firstInvalid) { firstInvalid.focus(); return fail('Revisa los campos marcados.'); }

    /* 5) Modo desarrollo: todo es válido pero aún no hay servicio conectado */
    if (!WEB3FORMS_KEY) {
      setStatus(`Hola ${values.name}, el envío está en desarrollo. Si necesitas contactarme, usa el botón CONTACTAR o la página Mis Redes.`);
      return;
    }

    /* 6) Envío real */
    setBusy(true);
    setStatus('Enviando…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LIMITS.timeoutMs);
    try {
      const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: 'Nuevo mensaje desde el portfolio',
          from_name: 'Portfolio x BRUCAP.O.O.',
          ...values,
        }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || `HTTP ${response.status}`);

      XB.store.set(SENDS_KEY, JSON.stringify([...sends, Date.now()]));
      form.reset();
      counter.textContent = `0/${LIMITS.messageMax}`;
      firstTouchAt = 0;
      setStatus('¡Mensaje enviado! Gracias por escribir, te responderé pronto.', 'is-ok');
      XB.playSound('success');
    } catch (error) {
      console.error('[formulario]', error);
      fail('No se pudo enviar el mensaje. Inténtalo de nuevo o usa el botón CONTACTAR.');
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  });
}


/* =====================================================================
   6. ARRANQUE
   Cada módulo se inicia por separado: si uno falla, el resto sigue funcionando.
   ===================================================================== */
const run = (init) => {
  try { init(); } catch (error) { console.error(`[index.js] falló ${init.name}:`, error); }
};

[initSkills, initFlipCards, initProjectFilter, initContactForm].forEach(run);

/* Lo que se anima en el hero espera a que la pantalla de arranque se vaya */
initBoot().then(() => [initTypingRoles, initCodeRotator, initPooGlitch].forEach(run));
})();
