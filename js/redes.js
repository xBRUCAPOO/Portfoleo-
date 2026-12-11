/* =====================================================================
   js/redes.js — SOLO para Redes.html
   Requiere js/script.js cargado antes (usa el objeto global XB).

   CORREO PROTEGIDO CONTRA BOTS DE SPAM
   QUÉ ES:        La tarjeta de Gmail necesita un enlace mailto:, pero si el correo
                  estuviera escrito completo en el HTML, los bots que rastrean
                  páginas buscando "algo@algo.com" lo recolectarían.
   CÓMO FUNCIONA: En el HTML el correo va partido en dos atributos:
                    data-email-user="usuario"  data-email-domain="gmail.com"
                  y este script los une y crea el enlace mailto: al cargar la página.
                  Mientras tanto (o si el JS falla) el enlace lleva a la sección Contacto.
   CÓMO MODIFICAR: cambia los dos atributos en la tarjeta de Redes.html.
                  Puedes usar el mismo truco en cualquier otro enlace de correo.
   ===================================================================== */
'use strict';
/* Todo el archivo va dentro de una función que se ejecuta sola, para que sus variables
   no choquen con las de otros archivos (por eso el código no está indentado: es a propósito). */
(() => {

XB.$$('[data-email-user]').forEach((link) => {
  link.href = `mailto:${link.dataset.emailUser}@${link.dataset.emailDomain}`;
  link.removeAttribute('target');   // mailto: no necesita pestaña nueva
});
})();
