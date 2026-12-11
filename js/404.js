/* =====================================================================
   js/404.js — SOLO para 404.html (página de error)
   Requiere js/script.js cargado antes (usa el objeto global XB).

   QUÉ ES:        Escribe en el terminal la ruta que la persona intentó abrir
                  y una "búsqueda" simulada que termina en ERROR 404.
   CÓMO FUNCIONA: Toma location.pathname (la ruta pedida). Se inserta como TEXTO
                  (nunca como HTML), así que no hay riesgo de que alguien arme un
                  enlace malicioso que inyecte código en esta página.
   CÓMO MODIFICAR: edita las líneas de abajo.
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {

let requested = location.pathname;
try { requested = decodeURIComponent(requested); } catch { /* ruta mal codificada: se muestra tal cual */ }
requested = requested.slice(0, 60) || '/';

XB.typeLines(XB.$('#status-log'), [
  `> GET ${requested}`,
  '> Buscando en /index.html ......... [NO]',
  '> Buscando en /Redes.html ......... [NO]',
  '> Escaneando sectores ............. [FALLO]',
  ['> ERROR 404: ARCHIVO NO ENCONTRADO', 'err'],
  ['> Sugerencia: volver al inicio', 'ok'],
]);
})();
