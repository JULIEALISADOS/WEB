/* Linea de Cuidado: boton negro "Agregar al carrito" (estilo K18) sobre el selector de cantidad existente.
   Al primer clic suma 1 con la misma funcion del carrito (changeQty); despues aparece el selector - n +.
   Si la cantidad vuelve a 0, regresa el boton. No cambia precios, carrito ni pago.
   6-dic: confirmacion "✓ Agregado al carrito" (1,6 s) y pulso de la barra del carrito cada vez que la cantidad SUBE. */
(function () {
  'use strict';
  function estilos() {
    if (document.getElementById('lc-ok-css')) return;
    var s = document.createElement('style'); s.id = 'lc-ok-css';
    s.textContent =
      '.lc-ok{display:none;color:#1f9d55;font-weight:700;font-size:13px;letter-spacing:.2px}' +
      '.qty-selector-container.lc-hecho .qty-control-label{display:none}' +
      '.qty-selector-container.lc-hecho .lc-ok{display:inline-block;animation:lcOk .25s ease-out}' +
      '@keyframes lcOk{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}' +
      '.cart-floating-bar.lc-pulso{animation:lcPulso .7s ease-out}' +
      '@keyframes lcPulso{0%{box-shadow:0 0 0 0 rgba(255,61,154,.75)}100%{box-shadow:0 0 0 16px rgba(255,61,154,0)}}' +
      '@media (prefers-reduced-motion:reduce){.qty-selector-container.lc-hecho .lc-ok,.cart-floating-bar.lc-pulso{animation:none}}';
    document.head.appendChild(s);
  }
  function pulso() {
    var bar = document.getElementById('cartFloatingBar');
    if (!bar) return;
    bar.classList.remove('lc-pulso'); void bar.offsetWidth; bar.classList.add('lc-pulso');
    setTimeout(function () { bar.classList.remove('lc-pulso'); }, 800);
  }
  function init() {
    estilos();
    Array.prototype.forEach.call(document.querySelectorAll('.qty-selector-container'), function (box) {
      if (box.querySelector('.lc-add')) return;
      var btns = box.querySelectorAll('.qty-btn'), disp = box.querySelector('.qty-display');
      if (btns.length < 2 || !disp) return;
      var plus = btns[1];
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'lc-add'; b.textContent = 'Agregar al carrito';
      b.addEventListener('click', function (e) { e.stopPropagation(); plus.click(); });
      box.insertBefore(b, box.firstChild);
      var ok = document.createElement('span');
      ok.className = 'lc-ok'; ok.setAttribute('role', 'status'); ok.setAttribute('aria-live', 'polite');
      ok.textContent = '✓ Agregado al carrito';
      var lab = box.querySelector('.qty-control-label');
      if (lab) lab.parentNode.insertBefore(ok, lab.nextSibling); else box.appendChild(ok);
      var antes = parseInt(disp.textContent, 10) || 0, t;
      function sync() {
        var n = parseInt(disp.textContent, 10) || 0;
        box.classList.toggle('con-cantidad', n > 0);
        if (n > antes) {
          box.classList.add('lc-hecho'); clearTimeout(t);
          t = setTimeout(function () { box.classList.remove('lc-hecho'); }, 1600);
          setTimeout(pulso, 60);
        }
        antes = n;
      }
      new MutationObserver(sync).observe(disp, { childList: true, characterData: true, subtree: true });
      sync();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
