/* Buscador de la Tienda: por necesidad, cuidado o resultado. Al elegir cambian el hero y los productos.
   Un producto sale en todas las opciones que su ficha nombra. Categorías: se leen de la propia tarjeta.
   Opción: [clave, botón, foto, línea a mano, palabra grande, línea de abajo, ancho en em, productos]. Textos: js/ganchos.js y manual web (200). */
(function(){
var bar=document.getElementById('lcFilterBar'),vit=document.querySelector('.lc-hero'),todo=document.querySelector('.tg-todo');
if(!bar||!vit||!todo)return;
var F={cx:['combo-extractos','#B2E01E','#111','Mujer que ríe y abraza el shampoo y el acondicionador Extractos Naturales JA',33],
ax:['acondicionador-extractos','#B2E01E','#111','Mujer feliz de cabello negro y largo con el Acondicionador Extractos Naturales JA',34],
ac:['aceite-argan','#00B4C8','#111','Mujer de cabello rizado oscuro que ríe con el Aceite de Argán y Macadamia JA',37],
am:['ampolla-sos','#6A1BD1','#FFF7EF','Mujer feliz de cabello castaño y brillante con la Ampolla Hair Life Shot JA',36],
mu:['tratamiento-multiactivo','#6A1BD1','#FFF7EF','Mujer feliz de cabello rizado oscuro con el Tratamiento Multiactivo 12-en-1 JA',33],
te:['termoprotector','#FFC800','#111','Mujer feliz que huele su cabello negro y brillante con el Termoprotector y Perfume Capilar JA',37]};
var se='shampoo-extractos',ae='acondicionador-extractos',ce='combo-extractos',sa='shampoo-argan',aa='acondicionador-argan',ca='combo-argan',ma='mascarilla-oro',mu='tratamiento-multiactivo',am='ampolla-sos',te='termoprotector',ac='aceite-argan';
var O={necesidad:[
['maltratado','Maltratado','mu','¿Maltratado?','restáuralo','Doce activos en una sola aplicación. Tri‑Care Balance¹².',4.4,[mu,ca,sa,aa,ma,am,ac,te]],
['quiebre','Caída por quiebre','mu','¿Caída por quiebre?','fortalécelo','Menos quiebre al peinar, con proteínas y colágeno. Tri‑Care Balance¹².',4.49,[mu,aa,sa,ca,ma,ac,am,te]],
['puntas','Reseco y puntas abiertas','ac','Tus puntas, más','suaves','Nutridas con argán y macadamia. Nutra Glow².',2.83,[ac,ma,am,mu,aa,ca,te]],
['frizz','Frizz','te','Menos frizz y','aroma increíble','Brillo y protección del calor en un spray. Thermo Scent.',7.1,[te,ac,mu,ma,ae,aa,ce,ca]],
['raiz-grasa','Raíz grasa','cx','¿Grasa y nudos?','ligero','Refresca la raíz y suaviza los largos. Botanic Complete¹³.',2.47,[ce,se]],
['opaco','Sin brillo','te','¿Le falta brillo?','ilumínalo','Brillo espejo sin grasa, menos frizz y perfume. Thermo Scent.',4.14,[te,am,ma,ac,mu,ae]],
['enredos','Nudos','ax','¿Nudos al peinar?','suéltalos','Con aloe, aguacate y coco: suave y con brillo. Botanic Silk⁵.',3.77,[ae,aa,ce,ca,sa,mu,ma,ac]],
['sin-cuerpo','Sin volumen','cx','¿Sin volumen? Dale','cuerpo','Raíz limpia, cabello con cuerpo y movimiento. Botanic Fresh⁸.',3.03,[se,sa,mu,ce,ca]],
['calor','Secador y plancha','te','¿Secador o plancha?','protégelo','Brillo y protección del calor en un spray. Thermo Scent.',4.07,[te,ma,mu,aa,sa,ca]]],
cuidado:[
['limpieza','Limpieza','cx','¿Raíz grasa?','refréscala','Con 8 extractos naturales: raíz fresca y cabello liviano. Botanic Fresh⁸.',4.23],
['hidratacion','Hidratación','ax','¿Seco al tacto?','hidrátalo','Con aloe vera y provitamina B5. Botanic Silk⁵.',3.93],
['nutricion','Nutrición','am','¿Cabello opaco?','nútrelo','Con aceite de oliva y nuez de Magdalena. Gold Shot⁴.',3.16],
['restauracion','Restauración','mu','Después del tinte,','restáuralo','Con colágeno, argán y aloe vera. Tri‑Care Balance¹².',4.4],
['proteccion','Protección','te','¿Secador o plancha?','protégelo','Brillo y protección del calor en un spray. Thermo Scent.',4.07],
['acabado','Acabado','ac','Un acabado','pulido','Suave y con brillo, con argán y macadamia. Nutra Glow².',2.79]],
resultado:[
['brillo','Brillo','ac','Tus puntas piden','brillo','Nútrelas con argán y macadamia. Nutra Glow².',2.35,[ac,te,am,ma,mu,ae]],
['suavidad','Suavidad','ax','¿Frizz y aspereza?','suavízalo','Con aceites de aguacate y coco: menos frizz. Botanic Silk⁵.',3.91,[ae,aa,sa,ce,ca]],
['raiz-fresca','Raíz fresca','cx','Cuero cabelludo','fresco','Y raíz limpia después de cada lavado. Botanic Fresh⁸.',2.61,[se,ce]],
['cuerpo','Cuerpo y movimiento','cx','¿Sin volumen? Dale','cuerpo','Raíz limpia, cabello con cuerpo y movimiento. Botanic Fresh⁸.',3.03,[se,sa,mu,ce,ca]],
['facil-de-peinar','Fácil de peinar','mu','Que se peine','fácil','Suave y con más brillo, con 12 activos. Tri‑Care Balance¹².',1.82,[mu,ae,aa,ma,ac,sa,ce,ca,te]],
['aroma','Aroma increíble','te','Menos frizz y','aroma increíble','Brillo y protección del calor en un spray. Thermo Scent.',7.1,[te,se,ae,ce,sa]]]};
/* lo que ya eligió pasa al test, para no preguntárselo otra vez: meta, raíz o calor */
var T={'raiz-grasa':'raiz=graso',limpieza:'meta=diario','raiz-fresca':'raiz=graso','sin-cuerpo':'meta=diario',cuerpo:'meta=diario',calor:'calor=si',proteccion:'calor=si',
maltratado:'meta=nutricion',quiebre:'meta=nutricion',puntas:'meta=nutricion',enredos:'meta=nutricion',hidratacion:'meta=nutricion',nutricion:'meta=nutricion',restauracion:'meta=nutricion',
frizz:'meta=brillo',opaco:'meta=brillo',acabado:'meta=brillo',brillo:'meta=brillo',suavidad:'meta=brillo','facil-de-peinar':'meta=brillo',aroma:'meta=brillo'};
var PRIM={limpieza:se,hidratacion:ae,nutricion:am,restauracion:mu,proteccion:te,acabado:ac};
var cards=[].slice.call(todo.querySelectorAll('.product-card-large')),anchas=cards.filter(function(c){return c.classList.contains('tg-ancha')}),test=todo.querySelector('.lc-test');
var caja=bar.querySelector('.tb-op'),cuenta=bar.querySelector('.tb-n'),tabs=[].slice.call(bar.querySelectorAll('[data-modo]')),modo='necesidad',sel=null;
var hero=document.createElement('section');hero.className='tg tb-hero';hero.hidden=true;hero.setAttribute('aria-live','polite');vit.parentNode.insertBefore(hero,vit);
function lista(m,o){if(m!=='cuidado')return o[7];
  var l=cards.filter(function(c){return c.querySelector('.cat-chips .c-'+o[0])}).map(function(c){return c.id}),p=PRIM[o[0]];
  return l.sort(function(a,b){return (b===p)-(a===p)})}
/* la línea a mano: una línea si cabe; si no, dos */
function mano(){var i=hero.querySelector('i');if(!i)return;i.classList.remove('tb-2l');if(i.scrollWidth>i.clientWidth+1)i.classList.add('tb-2l')}
addEventListener('resize',function(){if(sel)mano()});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(sel)mano()});
function pinta(){tabs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.modo===modo)});
  caja.innerHTML=O[modo].map(function(o){var f=F[o[2]];return '<button type="button" data-op="'+o[0]+'" aria-pressed="'+(sel===o)+'" style="--f:'+f[1]+';--t:'+f[2]+'">'+o[1]+'</button>'}).join('');
  caja.className='tb-op tb-'+O[modo].length}
function dir(k){try{var u=new URL(location.href);if(k)u.searchParams.set('ver',k);else u.searchParams.delete('ver');u.hash='';history.replaceState(null,'',u)}catch(e){}}
var tl=test&&test.querySelector('a'),tp=test&&test.querySelector('p'),t0=tp?tp.innerHTML:'',rut=bar.querySelector('.tb-rut');
function alTest(o){var u='diagnostico-productos.html'+(o?'?'+T[o[0]]+'&de='+encodeURIComponent(o[1]):'');if(tl)tl.href=u;rut.href=u;if(tp)tp.innerHTML=o?t0.replace('4 preguntas','3 preguntas'):t0}
function limpia(){alTest(null);sel=null;hero.hidden=true;document.body.classList.remove('eligio');cards.forEach(function(c){c.classList.remove('tb-no');c.style.order=''});
  anchas.forEach(function(c){c.classList.add('tg-ancha')});cuenta.hidden=true;dir('');pinta()}
function elige(o,mide){sel=o;var f=F[o[2]],l=lista(modo,o),n=l.length;
  hero.style.cssText='--f:'+f[1]+';--t:'+f[2]+';--k:'+o[6]+';--m:'+f[4]+'%;--km:'+(o[6]>5?4.5:o[6]);
  hero.innerHTML='<div class="tg-h"><picture><source media="(max-width:767px)" srcset="hero-feliz-'+f[0]+'-v1-tablet.webp"><img src="hero-feliz-'+f[0]+'-v1-laptop-w1600.webp" width="1600" height="672" alt="'+f[3]+'"></picture><div class="tg-x'+(o[6]>5?' tb-dos':'')+'"><small>'+({quiebre:'Menos quiebre al peinar',maltratado:'Restaura, nutre, hidrata'}[o[0]]||o[1])+'</small><h2><i>'+o[3]+'</i> <b>'+o[4]+'</b></h2><p>'+o[5]+'</p><span class="tb-ver">Ver producto</span></div><a class="tb-ir" href="'+f[0]+'.html" aria-label="Ver el producto de la foto"></a></div>';hero.querySelector('.tb-ir').addEventListener('click',function(){try{if(typeof gtag==='function')gtag('event','tienda_hero_clic',{send_to:'G-2BPKBTDBG5',transport_type:'beacon',opcion:o[0]})}catch(e){}});
  alTest(o);hero.hidden=false;document.body.classList.add('eligio');mano();anchas.forEach(function(c){c.classList.remove('tg-ancha')});
  cards.forEach(function(c){var i=l.indexOf(c.id);c.classList.toggle('tb-no',i<0);c.style.order=i<0?'':i});
  if(test){test.style.setProperty('--l4',4-n%4);test.style.setProperty('--l2',2-n%2)}
  cuenta.hidden=false;cuenta.querySelector('b').textContent=n+(n===1?' producto':' productos')+' para: '+o[1];dir(o[0]);pinta();var on=caja.querySelector('[aria-pressed="true"]');if(on&&caja.scrollWidth>caja.clientWidth)caja.scrollLeft=on.offsetLeft-caja.offsetLeft-(caja.clientWidth-on.offsetWidth)/2;
  if(mide){scrollTo({top:0,behavior:'auto'});try{if(typeof gtag==='function')gtag('event','tienda_buscador',{send_to:'G-2BPKBTDBG5',transport_type:'beacon',busca_por:modo,opcion:o[0]})}catch(e){}}}
bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.modo){modo=b.dataset.modo;sel?limpia():pinta();return}
  if(b.dataset.op){var o=O[modo].filter(function(x){return x[0]===b.dataset.op})[0];if(o===sel){limpia();return}elige(o,true);var q=caja.querySelector('[aria-pressed="true"]');if(q)q.focus({preventScroll:true});return}
  limpia()});
pinta();bar.classList.add('tb-ok');
var v=new URLSearchParams(location.search).get('ver');
if(v)Object.keys(O).some(function(m){return O[m].some(function(o){if(o[0]===v){modo=m;elige(o,false);return true}})});
})();
