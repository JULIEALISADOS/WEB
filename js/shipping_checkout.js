/**
 * Cotizador de Envíos Envía Colvanes & Checkout (Bre-B y Mercado Pago)
 * Julie Alisados By Julie Valencia
 * 
 * Reglas de cálculo:
 * - Origen oficial de despacho: Bodega Central Moniquirá, Boyacá
 * - Líquidos y cremas (ml): 1 g por ml (orden del Director)
 * - Sólidos (g): peso directo en gramos
 * - Flete: aproximado, a pagar contraentrega a Envía Colvanes
 * - Productos: a pagar en la web vía Bre-B o Mercado Pago
 */

let cart = {};

// 00. El carrito se conserva entre paginas (25-dic-2026). Vive solo en el navegador de la clienta, 7 dias desde el ultimo cambio
//     (2 horas despues de enviar el pedido). No guarda datos personales.
//     El precio NUNCA sale de lo guardado: se toma de la tarjeta de esta pagina y, si no esta aqui, de linea-cuidado.html.
const JA_CARRITO = 'ja_carrito_v1';
const JA_CARRITO_DIAS = 7 * 24 * 3600 * 1000;
let jaCarritoListo = false;
let jaCarritoEnviado = false;
let jaSinLeer = {}; // guardados que no se pudieron leer por falta de conexion: se conservan para la proxima pagina

function jaTarjetas(raiz, nombre) {
    return Array.from(raiz.querySelectorAll('.product-card-large[data-name][data-price]')).filter(function (c) { return c.getAttribute('data-name') === nombre; });
}
function jaDatosTarjeta(c, cantidad) {
    return {
        qty: cantidad,
        price: parseInt(c.getAttribute('data-price') || '0', 10),
        weight: parseInt(c.getAttribute('data-weight') || '500', 10),
        img: c.getAttribute('data-img') || '',
        payLink: c.getAttribute('data-pay-link') || ''
    };
}
function jaPintarCantidad(nombre, cantidad) {
    jaTarjetas(document, nombre).forEach(function (c) {
        c.classList.toggle('selected', cantidad > 0);
        const d = c.querySelector('.qty-display');
        if (d) d.textContent = cantidad;
    });
}
function jaGuardarCarrito() {
    if (!jaCarritoListo) return;
    try {
        const q = Object.assign({}, jaSinLeer);
        Object.keys(cart).forEach(function (n) { q[n] = cart[n].qty; });
        if (!Object.keys(q).length) { localStorage.removeItem(JA_CARRITO); return; }
        localStorage.setItem(JA_CARRITO, JSON.stringify({ hasta: Date.now() + (jaCarritoEnviado ? 2 * 3600 * 1000 : JA_CARRITO_DIAS), enviado: jaCarritoEnviado, q: q }));
    } catch (e) { /* navegador sin almacenamiento: el carrito funciona como antes, dentro de la pagina */ }
}
function jaLeerCarrito() {
    try {
        const o = JSON.parse(localStorage.getItem(JA_CARRITO) || 'null');
        if (!o || !o.q || !(o.hasta > Date.now())) { localStorage.removeItem(JA_CARRITO); return { q: {} }; }
        return o;
    } catch (e) { return { q: {} }; }
}
let jaRestauracion = 0;
async function jaRestaurarCarrito() {
    const turno = ++jaRestauracion;
    const o = jaLeerCarrito();
    const pedido = {};
    Object.keys(o.q).forEach(function (n) {
        const c = Math.min(20, Math.floor(Number(o.q[n])));
        if (c > 0) pedido[n] = c;
    });
    const nuevo = {};
    let faltan = Object.keys(pedido).filter(function (n) {
        const t = jaTarjetas(document, n)[0];
        if (t) nuevo[n] = jaDatosTarjeta(t, pedido[n]);
        return !t;
    });
    let tienda = null;
    if (faltan.length) {
        try {
            const r = await fetch('linea-cuidado.html');
            if (r.ok) tienda = new DOMParser().parseFromString(await r.text(), 'text/html');
        } catch (e) { /* sin conexion */ }
        if (turno !== jaRestauracion) return;
        if (tienda) faltan.forEach(function (n) {
            const t = jaTarjetas(tienda, n)[0];
            if (t) nuevo[n] = jaDatosTarjeta(t, pedido[n]);
        });
    }
    // Lo que la clienta haya tocado mientras se leia la tienda se suma, no se pierde
    Object.keys(cart).forEach(function (n) {
        if (!jaCarritoListo) nuevo[n] = Object.assign({}, cart[n], { qty: Math.min(20, cart[n].qty + (nuevo[n] ? nuevo[n].qty : 0)) });
    });
    const antes = Object.keys(cart);
    cart = {};
    Object.keys(nuevo).forEach(function (n) { cart[n] = nuevo[n]; });
    antes.concat(Object.keys(cart)).forEach(function (n) { jaPintarCantidad(n, cart[n] ? cart[n].qty : 0); });
    jaCarritoEnviado = !!o.enviado;
    jaSinLeer = {};
    if (!tienda) faltan.forEach(function (n) { jaSinLeer[n] = pedido[n]; });
    jaCarritoListo = true;
    updateFloatingBar();
}
function jaPedidoEnviado() { jaCarritoEnviado = true; jaGuardarCarrito(); }
document.addEventListener('DOMContentLoaded', jaRestaurarCarrito);
// Volver con el boton "atras" o cambiar el carrito en otra pestana: se vuelve a leer
window.addEventListener('pageshow', function (e) { if (e.persisted) jaRestaurarCarrito(); });
window.addEventListener('storage', function (e) {
    if (e.key !== JA_CARRITO) return;
    const m = document.getElementById('checkoutModalOverlay');
    jaRestaurarCarrito().then(function () {
        if (!m || !m.classList.contains('active')) return;
        if (Object.keys(cart).length) openCheckoutModal(); else closeCheckoutModal();
    });
});

// 0. Medicion de los pasos del carrito en Google Analytics (25-dic-2026). GA4 y, desde el 2-ene-2027, Meta (ver, agregar y abrir el pago). No toca la conversion de Google Ads ni TikTok.
//    view_item -> add_to_cart -> begin_checkout -> pedido_enviado (se envia a WhatsApp; NO es una venta pagada).
const JA_META = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout' };
function jaMedir(evento, items, extra) {
    if (!items.length) return;
    let total = 0;
    items.forEach(function (i) { total += i.price * i.quantity; });
    // Meta respeta el permiso de cookies: sin aceptar, el pixel esta en 'revoke' y no envia.
    if (JA_META[evento] && typeof fbq === 'function') {
        try { fbq('track', JA_META[evento], { content_name: items.map(function (i) { return i.item_name; }).join(', '), num_items: items.reduce(function (s, i) { return s + i.quantity; }, 0), value: total, currency: 'COP' }); } catch (e) {}
    }
    if (typeof gtag !== 'function') return;
    gtag('event', evento, Object.assign({ send_to: 'G-2BPKBTDBG5', currency: 'COP', value: total, items: items }, extra || {}));
}
function jaItem(nombre, precio, cantidad) {
    return { item_name: String(nombre).replace(' By Julie Valencia', ''), price: precio, quantity: cantidad };
}
function jaItemsCarrito() {
    return Object.keys(cart).map(function (n) { return jaItem(n, cart[n].price, cart[n].qty); });
}
document.addEventListener('DOMContentLoaded', function () {
    const ficha = document.querySelector('.pp-top .product-card-large.pp-card');
    if (ficha) jaMedir('view_item', [jaItem(ficha.getAttribute('data-name'), parseInt(ficha.getAttribute('data-price') || '0', 10), 1)]);
});

// 1. Cambiar cantidad de producto en la tarjeta
function changeQty(button, change) {
    const card = button.closest('.product-card-large');
    if (!card) return;

    const productName = card.getAttribute('data-name');
    const productPrice = parseInt(card.getAttribute('data-price') || "0", 10);
    const productWeight = parseInt(card.getAttribute('data-weight') || "500", 10);
    const productImg = card.getAttribute('data-img') || "";
    const productPayLink = card.getAttribute('data-pay-link') || "";
    const displayElement = card.querySelector('.qty-display');
    
    let currentQty = cart[productName] ? cart[productName].qty : 0;
    let newQty = currentQty + change;
    
    if (newQty < 0) newQty = 0;
    if (newQty > 20) newQty = 20;
    
    if (newQty === 0) {
        delete cart[productName];
        card.classList.remove('selected');
    } else {
        cart[productName] = {
            qty: newQty,
            price: productPrice,
            weight: productWeight, // en gramos (1 g por ml)
            img: productImg,
            payLink: productPayLink
        };
        card.classList.add('selected');
    }
    
    if (displayElement) {
        displayElement.textContent = newQty;
    }
    
    jaPintarCantidad(productName, newQty);
    if (newQty !== currentQty) {
        jaCarritoEnviado = false;
        jaMedir(newQty > currentQty ? 'add_to_cart' : 'remove_from_cart', [jaItem(productName, productPrice, Math.abs(newQty - currentQty))]);
    }
    updateFloatingBar();
}

// 2. Actualizar barra flotante inferior
function updateFloatingBar() {
    jaGuardarCarrito();
    const floatingBar = document.getElementById('cartFloatingBar');
    const totalDisplay = document.getElementById('cartBarTotal');
    const qtyDisplay = document.getElementById('cartBarQty');
    const weightBadge = document.getElementById('cartBarWeightBadge');
    
    let totalItems = 0;
    let totalPrice = 0;
    let totalWeightGrams = 0;
    
    for (const item in cart) {
        const p = cart[item];
        totalItems += p.qty;
        totalPrice += p.qty * p.price;
        totalWeightGrams += p.qty * (p.weight || 500);
    }
    
    if (totalItems > 0) {
        const formattedPrice = new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(totalPrice);

        const weightInKg = (totalWeightGrams / 1000).toFixed(2);
        
        if (qtyDisplay) {
            qtyDisplay.textContent = `${totalItems} ${totalItems === 1 ? 'producto seleccionado' : 'productos seleccionados'}`;
        }
        if (totalDisplay) {
            totalDisplay.textContent = formattedPrice;
        }
        if (weightBadge) {
            weightBadge.textContent = `(~${weightInKg} kg)`;
        }
        
        if (floatingBar) {
            floatingBar.classList.add('active');
            floatingBar.classList.toggle('minimized', cartBarMinimized);
        }
        const pill = document.getElementById('cartMiniPill');
        if (pill) {
            pill.classList.toggle('active', cartBarMinimized);
            const pc = document.getElementById('cartMiniCount');
            if (pc) pc.textContent = totalItems;
        }
    } else {
        cartBarMinimized = false;
        if (floatingBar) {
            floatingBar.classList.remove('active');
            floatingBar.classList.remove('minimized');
        }
        const pill = document.getElementById('cartMiniPill');
        if (pill) pill.classList.remove('active');
    }
}

// Minimizar / restaurar la barra del carrito (no borra el carrito)
let cartBarMinimized = false;
function setCartBarMinimized(min) {
    cartBarMinimized = !!min;
    updateFloatingBar();
}

// Editar cantidades desde el resumen del pedido (modal)
function cartAdjust(name, change) {
    const p = cart[name];
    if (!p) return;
    let q = p.qty + change;
    if (q > 20) q = 20;
    const dif = Math.max(q, 0) - p.qty;
    if (dif) jaCarritoEnviado = false;
    if (dif) jaMedir(dif > 0 ? 'add_to_cart' : 'remove_from_cart', [jaItem(name, p.price, Math.abs(dif))]);
    if (q <= 0) {
        delete cart[name];
        jaPintarCantidad(name, 0);
    } else {
        p.qty = q;
        jaPintarCantidad(name, q);
    }
    updateFloatingBar();
    if (Object.keys(cart).length === 0) {
        closeCheckoutModal();
        return;
    }
    openCheckoutModal();
}

// 3. Tarifas: ver js/envia-tarifas.js (simulador oficial de Envia, origen Moniquira)

let currentEstimatedShipping = 12500;
let currentWeightKg = "1.00";

function calculateEnviaShipping() {
    const deptSelect = document.getElementById('shippingDeptSelect');
    const deptKey = deptSelect ? deptSelect.value : 'bogota';

    let totalWeightGrams = 0;
    let totalPrice = 0;
    for (const item in cart) {
        totalWeightGrams += cart[item].qty * (cart[item].weight || 500);
        totalPrice += cart[item].qty * cart[item].price;
    }
    if (totalWeightGrams === 0) totalWeightGrams = 1000;

    const weightInKg = Math.max(0.1, totalWeightGrams / 1000);
    currentWeightKg = weightInKg.toFixed(2);

    // Tarifa real de Envía desde Moniquirá (por kilo completo) + 1 % del valor declarado
    currentEstimatedShipping = window.JulieEnvio.fleteAprox(deptKey, totalWeightGrams, totalPrice);

    const formattedShipping = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
    }).format(currentEstimatedShipping);

    const displayEl = document.getElementById('enviaRateDisplay');
    const refEl = document.getElementById('enviaWeightRef');
    if (displayEl) displayEl.textContent = `~${formattedShipping} aprox.`;
    if (refEl) refEl.textContent = currentWeightKg;
    const tiempoEl = document.getElementById('enviaTiempo');
    if (tiempoEl) tiempoEl.textContent = '⏱️ Entrega estimada por Envía: ' + window.JulieEnvio.tiempoEntrega(deptKey);
    const grandEl = document.getElementById('enviaGrandTotal');
    if (grandEl) grandEl.textContent = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(totalPrice + currentEstimatedShipping);
}

// 4. Abrir y Cerrar Modal de Checkout
function openCheckoutModal() {
    const overlay = document.getElementById('checkoutModalOverlay');
    const listEl = document.getElementById('checkoutItemsList');
    const subtotalEl = document.getElementById('checkoutSubtotalDisplay');
    const weightEl = document.getElementById('checkoutWeightDisplay');
    const payAmountEl = document.getElementById('checkoutPayAmount');
    const brebAmountEl = document.getElementById('brebAmountDisplay');
    const mpAmountEl = document.getElementById('mpAmountDisplay');

    if (!overlay || !listEl) return;

    let totalItems = 0;
    let totalPrice = 0;
    let totalWeightGrams = 0;
    listEl.innerHTML = '';

    for (const item in cart) {
        const p = cart[item];
        totalItems += p.qty;
        const sub = p.qty * p.price;
        totalPrice += sub;
        const itemTotalWeight = p.qty * (p.weight || 500);
        totalWeightGrams += itemTotalWeight;

        const formattedSub = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(sub);
        const weightInKg = (itemTotalWeight / 1000).toFixed(2);

        const li = document.createElement('li');
        li.className = 'order-item-row';
        li.innerHTML = `
            <div class="order-item-title">
                ${item}
                <div class="order-item-meta">Peso: ~${weightInKg} kg</div>
                <div class="order-item-edit">
                    <button type="button" class="oie-btn" aria-label="Quitar una unidad" data-act="minus">&minus;</button>
                    <span class="oie-qty">${p.qty}</span>
                    <button type="button" class="oie-btn" aria-label="Agregar una unidad" data-act="plus">+</button>
                    <button type="button" class="oie-del" data-act="del">Quitar</button>
                </div>
            </div>
            <span class="order-item-price">${formattedSub}</span>
        `;
        li.querySelectorAll('button[data-act]').forEach(b => b.addEventListener('click', () => {
            const a = b.getAttribute('data-act');
            cartAdjust(item, a === 'plus' ? 1 : a === 'minus' ? -1 : -999);
        }));
        listEl.appendChild(li);
    }

    if (totalItems === 0) {
        alert("Por favor selecciona al menos un producto para cotizar tu envío.");
        return;
    }

    const formattedTotal = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(totalPrice);
    const totalKg = (totalWeightGrams / 1000).toFixed(2);

    if (subtotalEl) subtotalEl.textContent = formattedTotal;
    if (weightEl) weightEl.textContent = `${totalKg} kg`;
    if (payAmountEl) payAmountEl.textContent = formattedTotal;
    if (brebAmountEl) brebAmountEl.textContent = formattedTotal;
    if (mpAmountEl) mpAmountEl.textContent = formattedTotal;

    calculateEnviaShipping();
    renderCartSuggestions(listEl);

    if (!overlay.classList.contains('active')) jaMedir('begin_checkout', jaItemsCarrito());
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 4b. "Completa tu rutina": venta sugerida DENTRO del carrito (21-dic-2026).
// Solo sugiere productos que ya estan en esta misma pagina, con su precio y textos en vivo
// (data-price, .ext-tag). Sin regalos, descuentos ni envio gratis.
const CART_SUG_KEYS = [
    ['Shampoo L\u00ednea Arg\u00e1n', 'sa'], ['Acondicionador L\u00ednea Arg\u00e1n', 'aa'], ['Combo L\u00ednea Arg\u00e1n', 'ca'],
    ['Shampoo Extractos', 'se'], ['Acondicionador Extractos', 'ae'], ['Combo Extractos', 'ce'],
    ['Mascarilla Capilar Oro', 'mo'], ['Termoprotector', 'te'], ['Aceite de Arg\u00e1n', 'ac'],
    ['Ampolla S.O.S', 'am'], ['Tratamiento Multiactivo', 'tm']
];
const CART_SUG_MAP = {
    sa: ['aa', 'ac', 'tm'], aa: ['sa', 'tm', 'ac'], ca: ['tm', 'ac', 'mo'],
    se: ['ae', 'te', 'mo'], ae: ['se', 'mo', 'te'], ce: ['mo', 'te'],
    mo: ['am', 'te', 'ac'], te: ['ac', 'mo'], ac: ['te', 'am', 'mo'],
    am: ['tm', 'ac'], tm: ['am', 'sa', 'ac']
};
// Lo que ya cubre un producto del carrito (el combo trae shampoo y acondicionador)
const CART_SUG_CUBRE = { ca: ['sa', 'aa'], ce: ['se', 'ae'], sa: ['ca'], aa: ['ca'], se: ['ce'], ae: ['ce'] };

function cartSugKey(name) {
    const n = (name || '').trim();
    const hit = CART_SUG_KEYS.find(k => n.indexOf(k[0]) === 0);
    return hit ? hit[1] : null;
}

// Aviso corto de que el producto si entro al pedido (se va solo)
function cartSugAviso(listEl, texto) {
    const prev = document.getElementById('cartSugOk');
    if (prev) prev.remove();
    if (!listEl || !listEl.parentNode) return;
    const a = document.createElement('div');
    a.id = 'cartSugOk';
    a.setAttribute('role', 'status');
    a.textContent = texto;
    a.style.cssText = 'margin-top:10px;padding:9px 12px;background:#e9f7ee;border:1px solid #2e8b57;color:#1d5e3a;font-weight:700;font-size:.85rem;transition:opacity .4s';
    const ref = listEl.parentNode.querySelector('.order-weight-summary');
    listEl.parentNode.insertBefore(a, ref ? ref.nextSibling : null);
    setTimeout(() => { a.style.opacity = '0'; }, 2200);
    setTimeout(() => { a.remove(); }, 2700);
}

function renderCartSuggestions(listEl) {
    const old = document.getElementById('cartSugBox');
    if (old) old.remove();
    if (!listEl) return;

    const cards = {};
    document.querySelectorAll('.product-card-large[data-name][data-price]').forEach(c => {
        const k = cartSugKey(c.getAttribute('data-name'));
        if (k && (!cards[k] || c.id)) cards[k] = c; // prefiere la tarjeta con id (la de "Combina bien con")
    });

    const enCarrito = new Set();
    Object.keys(cart).forEach(name => { const k = cartSugKey(name); if (k) enCarrito.add(k); });
    if (!enCarrito.size) return;
    const bloqueado = new Set(enCarrito);
    enCarrito.forEach(k => (CART_SUG_CUBRE[k] || []).forEach(x => bloqueado.add(x)));

    // Si ya lleva shampoo y acondicionador de la misma linea y el combo esta en la pagina y sale mas barato, se le ofrece el cambio
    const pares = [['sa', 'aa', 'ca'], ['se', 'ae', 'ce']];
    let cambio = null;
    pares.forEach(([s, a, co]) => {
        if (cambio || !enCarrito.has(s) || !enCarrito.has(a) || !cards[co] || !cards[s] || !cards[a]) return;
        const pr = el => parseInt(el.getAttribute('data-price') || '0', 10);
        if (pr(cards[co]) < pr(cards[s]) + pr(cards[a])) cambio = { s: s, a: a, co: co, ahorro: pr(cards[s]) + pr(cards[a]) - pr(cards[co]) };
    });

    const elegidos = [];
    enCarrito.forEach(k => (CART_SUG_MAP[k] || []).forEach(s => {
        if (!bloqueado.has(s) && cards[s] && elegidos.indexOf(s) < 0) elegidos.push(s);
    }));
    if (!elegidos.length && !cambio) return;

    if (!document.getElementById('cartSugCss')) {
        const st = document.createElement('style');
        st.id = 'cartSugCss';
        st.textContent = '.csug{margin-top:12px;padding:12px;border:1px dashed var(--gold-dark,#b8975a);background:#fffaf2}' +
            '.csug h5{margin:0 0 8px;font-size:.92rem}' +
            '.csug-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line,#eee)}' +
            '.csug-row:first-of-type{border-top:0}' +
            '.csug-row img{width:44px;height:56px;object-fit:cover;flex:0 0 44px}' +
            '.csug-t{flex:1;min-width:0;font-size:.85rem;line-height:1.3}' +
            '.csug-t b{display:block}.csug-t span{color:#666;font-size:.78rem}' +
            '.csug-t .csug-p{display:block;color:var(--ink,#111);font-weight:700;font-size:.85rem;margin-top:2px}' +
            '.csug-add{border:1px solid var(--ink,#111);background:var(--ink,#111);color:#fff;font-weight:700;font-size:.8rem;padding:8px 10px;cursor:pointer;white-space:nowrap;min-height:36px}';
        document.head.appendChild(st);
    }

    const box = document.createElement('div');
    box.id = 'cartSugBox';
    box.className = 'csug';
    box.innerHTML = '<h5>Completa tu rutina</h5>';
    const fmt = v => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v);

    if (cambio) {
        const nomDe = k => cards[k].getAttribute('data-name');
        const comboCorto = nomDe(cambio.co).replace(/\s*By Julie Valencia/i, '');
        const fila = document.createElement('div');
        fila.className = 'csug-row';
        const cimg = cards[cambio.co].getAttribute('data-img');
        if (cimg) { const im = document.createElement('img'); im.src = cimg; im.alt = ''; im.loading = 'lazy'; fila.appendChild(im); }
        const tx = document.createElement('div');
        tx.className = 'csug-t';
        const tb = document.createElement('b'); tb.textContent = 'Ll\u00e9valos en ' + comboCorto; tx.appendChild(tb);
        const ts = document.createElement('span'); ts.textContent = 'Los mismos dos productos, ' + fmt(cambio.ahorro) + ' menos por cada par.'; tx.appendChild(ts);
        fila.appendChild(tx);
        const cb = document.createElement('button');
        cb.type = 'button'; cb.className = 'csug-add'; cb.textContent = 'Cambiar';
        cb.setAttribute('aria-label', 'Cambiar shampoo y acondicionador por el ' + comboCorto);
        cb.addEventListener('click', () => {
            const n = Math.min(cart[nomDe(cambio.s)].qty, cart[nomDe(cambio.a)].qty);
            for (let i = 0; i < n; i++) { changeQty(cards[cambio.s], -1); changeQty(cards[cambio.a], -1); changeQty(cards[cambio.co], 1); }
            if (typeof gtag === 'function') gtag('event', 'carrito_cambio_a_combo', { item_name: comboCorto });
            openCheckoutModal();
            cartSugAviso(listEl, 'Listo: cambiado a ' + comboCorto);
        });
        fila.appendChild(cb);
        box.appendChild(fila);
    }

    elegidos.slice(0, cambio ? 1 : 2).forEach(k => {
        const c = cards[k];
        const full = c.getAttribute('data-name');
        const corto = full.replace(/\s*By Julie Valencia/i, '');
        const tag = c.querySelector('.ext-tag');
        const row = document.createElement('div');
        row.className = 'csug-row';
        const img = c.getAttribute('data-img');
        if (img) { const im = document.createElement('img'); im.src = img; im.alt = ''; im.loading = 'lazy'; row.appendChild(im); }
        const t = document.createElement('div');
        t.className = 'csug-t';
        const b = document.createElement('b'); b.textContent = corto; t.appendChild(b);
        if (tag && tag.textContent.trim()) { const s = document.createElement('span'); s.textContent = tag.textContent.trim(); t.appendChild(s); }
        row.appendChild(t);
        const p = document.createElement('span'); p.className = 'csug-p';
        p.textContent = fmt(parseInt(c.getAttribute('data-price') || '0', 10)); t.appendChild(p);
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'csug-add'; btn.textContent = '+ Agregar';
        btn.setAttribute('aria-label', 'Agregar ' + corto + ' al pedido');
        btn.addEventListener('click', () => {
            changeQty(c, 1);
            if (typeof gtag === 'function') {
                gtag('event', 'carrito_sugerido_agregar', { item_name: corto, value: parseInt(c.getAttribute('data-price') || '0', 10), currency: 'COP' });
            }
            openCheckoutModal();
            cartSugAviso(listEl, 'Agregado \u2713 ' + corto);
        });
        row.appendChild(btn);
        box.appendChild(row);
    });

    const ref = listEl.parentNode.querySelector('.order-weight-summary');
    listEl.parentNode.insertBefore(box, ref ? ref.nextSibling : null);
}

function closeCheckoutModal(event) {
    const overlay = document.getElementById('checkoutModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// 5. Pestañas de Pago: Bre-B vs Mercado Pago
function switchPayTab(tabKey) {
    const tabButtons = document.querySelectorAll('.pay-tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    const brebContent = document.getElementById('tabContentBreb');
    const mpContent = document.getElementById('tabContentMercadoPago');
    
    if (brebContent) brebContent.classList.remove('active');
    if (mpContent) mpContent.classList.remove('active');

    if (tabKey === 'breb') {
        if (tabButtons[0]) tabButtons[0].classList.add('active');
        if (brebContent) brebContent.classList.add('active');
    } else {
        if (tabButtons[1]) tabButtons[1].classList.add('active');
        if (mpContent) mpContent.classList.add('active');
    }
}

// 6. Copiar Llave Bre-B
function copyBrebKey() {
    const keyEl = document.getElementById('brebKeyText');
    const keyText = keyEl ? keyEl.textContent.trim() : '3150777443';
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(keyText).then(() => {
            showCopyFeedback();
        }).catch(() => {
            prompt("Copia la Llave Bre-B:", keyText);
        });
    } else {
        prompt("Copia la Llave Bre-B:", keyText);
    }
}

function showCopyFeedback() {
    const btn = document.getElementById('btnCopyBreb');
    if (!btn) return;
    const oldText = btn.textContent;
    btn.textContent = "✅ ¡Copiada!";
    btn.style.background = "#2e7d32";
    btn.style.color = "#fff";
    setTimeout(() => {
        btn.textContent = oldText;
        btn.style.background = "";
        btn.style.color = "";
    }, 2500);
}

// 7. Confirmación de Pago Bre-B por WhatsApp
function confirmBrebOrder() {
    const cityInput = document.getElementById('shippingCityInput');
    const cityName = (cityInput && cityInput.value.trim()) ? cityInput.value.trim() : 'Ciudad por confirmar';
    const deptSelect = document.getElementById('shippingDeptSelect');
    const deptLabel = deptSelect ? deptSelect.options[deptSelect.selectedIndex].text : 'Colombia';

    let totalPrice = 0;
    let totalItems = 0;
    let message = "¡Hola, Julie! 💖 Acabo de hacer mi pago por *Bre-B* para mi pedido de Cuidado Capilar:\n\n";
    message += "🛍️ *PRODUCTOS PAGADOS:*\n";

    for (const item in cart) {
        const p = cart[item];
        const sub = p.qty * p.price;
        totalPrice += sub;
        totalItems += p.qty;
        const formattedSub = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(sub);
        message += `• ${p.qty}x ${item} (${formattedSub})\n`;
    }

    const formattedTotal = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(totalPrice);
    const formattedShipping = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(currentEstimatedShipping);

    message += `\n💰 *TOTAL TRANSFERIDO POR BRE-B:* ${formattedTotal} COP ✅\n`;
    message += `----------------------------------------\n`;
    message += `📍 *DATOS PARA DESPACHO CON ENVÍA:*\n`;
    message += `• Origen: Bodega Moniquirá (Boyacá)\n`;
    message += `• Destino: ${cityName} (${deptLabel})\n`;
    message += `• Peso neto estimado: ~${currentWeightKg} kg (1 g por ml)\n`;
    message += `• Flete estimado Envía (Contraentrega aprox.): ~${formattedShipping} COP\n`;
    message += `  _(Se cancela directamente al mensajero de Envía al recibir)_\n`;
    message += `• Entrega estimada por Envía: ${window.JulieEnvio.tiempoEntrega(deptSelect ? deptSelect.value : '')}\n\n`;
    message += `Adjunto mi comprobante de transferencia Bre-B y datos de entrega completos para generar la guía 😊`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/573043588180?text=${encoded}`;
    
    jaMedir('pedido_enviado', jaItemsCarrito(), { forma_pago: 'breb' });
    jaPedidoEnviado();
    if (typeof gtag_report_conversion === 'function') {
        gtag_report_conversion(undefined, totalPrice, 'COP');
    }
    window.open(waUrl, '_blank');
}

// 8. Pago asistido: el pedido se envia al WhatsApp de la linea de atencion (sin tarjetas en la web por ahora)
function proceedMercadoPagoCheckout() {
    const cartKeys = Object.keys(cart);
    const cityInput = document.getElementById('shippingCityInput');
    const cityName = (cityInput && cityInput.value.trim()) ? cityInput.value.trim() : 'Ciudad por confirmar';
    const deptSelect = document.getElementById('shippingDeptSelect');
    const deptLabel = deptSelect ? deptSelect.options[deptSelect.selectedIndex].text : 'Colombia';

    let totalPrice = 0;
    for (const item in cart) {
        totalPrice += cart[item].qty * cart[item].price;
    }

    // Para múltiples productos o unidades: coordinar link unificado de Mercado Pago vía WhatsApp
    let message = "¡Hola, Julie! 💖 Deseo hacer mi pedido de Cuidado Capilar y que me ayuden con el pago:\n\n";
    message += "🛍️ *PRODUCTOS:*\n";

    for (const item in cart) {
        const p = cart[item];
        const sub = p.qty * p.price;
        const formattedSub = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(sub);
        message += `• ${p.qty}x ${item} (${formattedSub})\n`;
    }

    const formattedTotal = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(totalPrice);
    const formattedShipping = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(currentEstimatedShipping);

    message += `\n💰 *TOTAL PRODUCTOS:* ${formattedTotal} COP\n`;
    message += `📍 *DATOS PARA DESPACHO CON ENVÍA:*\n`;
    message += `• Origen: Bodega Moniquirá (Boyacá)\n`;
    message += `• Destino: ${cityName} (${deptLabel})\n`;
    message += `📦 *Peso estimado:* ~${currentWeightKg} kg\n`;
    message += `🚚 *Flete estimado contraentrega Envía:* ~${formattedShipping} COP aprox.\n\n`;
    message += `Por favor confírmenme el total, el envío y las formas de pago disponibles ✨`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/573043588180?text=${encoded}`;

    jaMedir('pedido_enviado', jaItemsCarrito(), { forma_pago: 'asesora' });
    jaPedidoEnviado();
    if (typeof gtag_report_conversion === 'function') {
        gtag_report_conversion(undefined, totalPrice, 'COP');
    }
    window.open(waUrl, '_blank');
}

// Lista completa de departamentos (tarifas de js/envia-tarifas.js)
document.addEventListener('DOMContentLoaded', function () {
    if (window.JulieEnvio) window.JulieEnvio.llenarSelect(document.getElementById('shippingDeptSelect'), '', 'bogota');
});
