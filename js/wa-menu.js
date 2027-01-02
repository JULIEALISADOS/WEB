/* wa-menu.js
 * El boton flotante de WhatsApp abre un menu corto segun lo que busca la persona (cita, productos, estilista o "no se que necesito").
 * Cada opcion pasa por wa.html con su mensaje y su tipo, asi VENTAS sabe quien escribe. El test pide los datos con autorizacion.
 * Si este archivo no carga, el boton sigue abriendo WhatsApp como siempre.
 */
(function () {
  'use strict';
  function iniciar() {
    var caja = document.querySelector('.wa-flot3,.wa-float');
    var boton = caja && caja.querySelector('a');
    if (!boton || document.getElementById('waMenu')) return;
    var pagina = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
    function wa(tipo, texto) {
      return '/wa.html?utm_source=web&utm_medium=menu&utm_campaign=web-' + encodeURIComponent(pagina) + '&tipo=' + tipo + '&text=' + encodeURIComponent(texto);
    }
    var red = 'target="_blank" rel="noopener"';
    var m = document.createElement('div');
    m.id = 'waMenu'; m.className = 'wam sedelocal'; m.hidden = true;
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', '¿En qué te ayudamos?');
    m.innerHTML = '<div class="wam__h"><b>¿en qué te ayudamos?</b><button type="button" aria-label="Cerrar">×</button></div>' +
      '<a href="' + wa('cita', 'Hola, quiero agendar mi cita') + '"><b>Agendar una cita</b><span>Alisados y terapias en Tunja y Moniquirá</span></a>' +
      '<a href="' + wa('producto', 'Hola, quiero comprar productos para mi cabello') + '"><b>Comprar productos</b><span>Te ayudamos a elegir y te los enviamos</span></a>' +
      '<a href="' + wa('mayorista', 'Hola, soy profesional del cabello y me interesa conocer la Línea Profesional de Julie Alisados para implementarla en mi salón. ¿Cómo puedo obtener más información?') + '"><b>Soy estilista o tengo salón</b><span>Línea Profesional para tu trabajo</span></a>' +
      '<a class="wam__t" href="/diagnostico-servicios.html"><b>No sé qué necesita mi cabello</b><span>Haz el test y una asesora te orienta</span></a>' +
      '<p>Únete a la comunidad: <a href="https://www.instagram.com/juliealisados/" ' + red + '>Instagram</a> · <a href="https://www.tiktok.com/@juliealisados?lang=es-419" ' + red + '>TikTok</a> · <a href="https://www.facebook.com/Juliealisados?locale=es_LA" ' + red + '>Facebook</a></p>';
    var css = document.createElement('style');
    css.textContent = 'html body .wam{padding:0!important;margin:0!important}.wam{position:fixed;right:18px;bottom:86px;z-index:901;width:330px;max-width:calc(100vw - 32px);max-height:calc(100vh - 110px);overflow:auto;background:#fff;border:1px solid #111;box-shadow:0 14px 40px -12px rgba(0,0,0,.35);font-family:Lato,Arial,sans-serif;color:#111;text-align:left}' +
      '.wam[hidden]{display:none!important}.wam__h{display:flex;align-items:center;justify-content:space-between;padding:12px 8px 12px 18px}.wam__h b{font:700 20px/1.2 "Playfair Display",Georgia,serif}' +
      '.wam__h button{width:44px;height:44px;border:0;background:none;color:#111;font:400 28px/1 Arial,sans-serif;cursor:pointer}' +
      'html body .wam>a{display:block;padding:12px 18px;border-top:1px solid #E5E8E8;color:#111;text-decoration:none;text-transform:none;letter-spacing:0}' +
      '.wam>a b{display:block;font:700 16px/1.3 Lato,Arial,sans-serif}.wam>a span{display:block;font:400 14px/1.4 Lato,Arial,sans-serif;color:#444}' +
      'html body .wam>a:hover,html body .wam>a:focus-visible{background:#FAF7F3;box-shadow:inset 4px 0 0 #FF3D9A;outline:0}html body .wam>a.wam__t{background:#FAF7F3}' +
      '.wam p{margin:0;padding:12px 18px 14px;border-top:1px solid #E5E8E8;font:400 14px/1.6 Lato,Arial,sans-serif}html body .wam p a{color:#111;font-weight:700;text-decoration:underline}' +
      '.wa-flot3>span,.wa-float>span{cursor:pointer}';
    // En las paginas profesionales, la opcion de estilista va primero.
    if (/^(linea-profesional|kit-alisado|shampoo-antiresiduos|alisado-paso2|mascarilla-paso3|alisado-classic-pro|rcp-|emulsion-zero-pro)/.test(pagina)) m.insertBefore(m.querySelector('a[href*="tipo=mayorista"]'), m.querySelector('a'));
    document.head.appendChild(css); document.body.appendChild(m);
    boton.setAttribute('aria-haspopup', 'dialog'); boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-label', '¿En qué te ayudamos? Abrir opciones de WhatsApp');
    function poner(abrir, foco) {
      m.hidden = !abrir; boton.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      if (abrir) { m.querySelector('a').focus({ preventScroll: true }); try { if (typeof gtag === 'function') gtag('event', 'wa_menu_abierto', { pagina: pagina }); } catch (e) {} }
      else if (foco) boton.focus({ preventScroll: true });
    }
    // Fase de captura en window: corre antes que los demas escuchas del sitio (sede, conversion).
    window.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (caja.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); poner(m.hidden, true); return; }
      if (m.hidden) return;
      if (!m.contains(e.target) || e.target.closest('.wam__h button')) poner(false, m.contains(e.target));
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) poner(false, true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
