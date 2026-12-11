/* =====================================================================
   js/habilidades.js — SOLO para Habilidades.html (página EN PROCESO)
   Requiere js/script.js cargado antes (usa el objeto global XB).

   QUÉ ES:        Escribe el "log" de terminal de esta página.
   CÓMO FUNCIONA: XB.typeLines(elemento, líneas) — ver js/script.js §8.
                  Una línea puede ser [texto, clase]: 'ok' = verde, 'err' = rojo.
   CÓMO MODIFICAR: edita LOG_LINES. Cuando la página tenga contenido real,
                  puedes borrar esto y el <pre id="status-log"> del HTML.
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {

const LOG_LINES = [
  '> CARGANDO MÓDULO: HABILIDADES ....... [OK]',
  '> ANALIZANDO NIVEL POR TECNOLOGÍA .... [PENDIENTE]',
  ['> ESTADO: EN PROCESO', 'err'],
  '> Mientras tanto, el resumen está en la página principal.',
];

XB.typeLines(XB.$('#status-log'), LOG_LINES);
})();
