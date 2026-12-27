/* Resultados de clientas: la foto carga primero; el video, solo cuando se ve, sin sonido y con pausa.
   Con ahorro de datos o movimiento reducido queda la foto. */
(function(){
  var n=navigator.connection||{},F=[].slice.call(document.querySelectorAll('.rv[data-v]'));
  if(!F.length||n.saveData||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var cel=matchMedia('(max-width:767px)').matches?'-celular':'';
  function armar(f){
    var v=document.createElement('video'),b=document.createElement('button');
    v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';
    v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
    v.src=f.dataset.v+cel+'.mp4';
    b.type='button';b.textContent='\u275A\u275A';b.setAttribute('aria-label','Pausar el video');
    b.onclick=function(e){e.preventDefault();e.stopPropagation();f._pausa=!f._pausa;if(f._pausa)v.pause();else v.play();
      b.textContent=f._pausa?'\u25BA':'\u275A\u275A';b.setAttribute('aria-label',f._pausa?'Reproducir el video':'Pausar el video')};
    v.addEventListener('playing',function(){v.style.opacity=1;if(!b.parentNode)f.appendChild(b)});
    f.appendChild(v);f._v=v;
  }
  var o=new IntersectionObserver(function(es){es.forEach(function(e){
    var f=e.target;
    if(e.isIntersecting){if(!f._v)armar(f);if(!f._pausa){var p=f._v.play();if(p&&p.catch)p.catch(function(){})}}
    else if(f._v)f._v.pause();
  })},{threshold:.35});
  F.forEach(function(f){o.observe(f)});
})();
