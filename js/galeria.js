/* Tarjetas: foto y texto llevan a la pagina del producto; el precio va dentro del boton */
/* Dolores por producto (solo lo que dice cada ficha; mapa en BANCO_DOLORES). Frizz primero */
var DOLORES={
'shampoo-extractos':['Sin cuerpo','Sin movimiento','Cabello pesado'],
'acondicionador-extractos':['Frizz','Enredos','Sin brillo'],
'combo-extractos':['Frizz','Enredos','Sin cuerpo'],
'shampoo-argan':['Quiebre al peinar','Sin cuerpo','Enredos'],
'acondicionador-argan':['Frizz','Quiebre','Puntas secas'],
'combo-argan':['Frizz','Quiebre','Sin cuerpo'],
'mascarilla-oro':['Frizz','Quiebre','Puntas abiertas'],
'tratamiento-multiactivo':['Frizz','Quiebre','Sin brillo'],
'ampolla-sos':['Quiebre','Puntas secas','Sin brillo'],
'termoprotector':['Frizz','Calor','Puntas abiertas'],
'aceite-argan':['Frizz','Puntas opacas','Quiebre']};
function tarjetas(){document.querySelectorAll('.product-card-large:not(.pp-card)').forEach(function(c){
  if(!c.id)return;var u=c.id+'.html',p=c.querySelector('.product-price'),b=c.querySelector('.lc-add'),f=c.querySelector('.product-image-container');
  if(p&&b)b.textContent='Agregar \u00b7 '+p.textContent.trim();
  if(f)f.onclick=null;
  var t=c.querySelector('.ext-motto'),x=t&&t.textContent.trim().match(/^(.*?\?)[\s\S]*?(?:con |\. )([^,.]+)\.$/);
  if(x){t.textContent=x[1];var a=document.createElement('a');a.className='lc-cx';a.href=u;a.textContent='Conoce '+x[2]+'\u00a0\u2192';a.style.order=getComputedStyle(t).order;t.after(a);
    if(DOLORES[c.id]){var d=document.createElement('p');d.className='lc-dol';d.textContent='Para: '+DOLORES[c.id].join(' \u00b7 ');d.style.order=a.style.order;a.before(d);}}
  c.addEventListener('click',function(e){if(e.target.closest('a,button,.qty-selector-container'))return;e.stopPropagation();location.href=u},true);
});}
if(document.readyState==='complete')tarjetas();else addEventListener('load',tarjetas);
document.querySelectorAll('.pg').forEach(function(g){
  var t=g.querySelector('.pg-t'),m=[].slice.call(g.querySelectorAll('.pg-m'));
  function marca(){var i=Math.round(t.scrollLeft/t.clientWidth);m.forEach(function(b,k){b.setAttribute('aria-current',k===i?'true':'false')})}
  m.forEach(function(b,k){b.addEventListener('click',function(e){e.stopPropagation();t.scrollTo({left:k*t.clientWidth,behavior:'smooth'})})});
  t.addEventListener('scroll',function(){requestAnimationFrame(marca)},{passive:true});
  var x=null,s=0;
  t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;x=e.clientX;s=t.scrollLeft;t.style.scrollSnapType='none';e.preventDefault()});
  addEventListener('pointermove',function(e){if(x!==null)t.scrollLeft=s-(e.clientX-x)});
  addEventListener('pointerup',function(e){if(x===null)return;var d=e.clientX-x,w=t.clientWidth,i=Math.round(s/w)+(d<-40?1:d>40?-1:0);x=null;t.scrollTo({left:i*w,behavior:'smooth'});setTimeout(function(){t.style.scrollSnapType=''},500)});
});
