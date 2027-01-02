/* Resultados de clientas: la foto carga primero; el video, solo cuando se ve, sin sonido y con pausa.
   Con ahorro de datos o movimiento reducido queda la foto. */
(function(){
  var n=navigator.connection||{},F=[].slice.call(document.querySelectorAll('.rv[data-v]')).filter(function(f){return !f.closest('[data-turno]')}),G=[].slice.call(document.querySelectorAll('[data-turno]'));
  if(!(F.length||G.length)||n.saveData||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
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
  /* Resultado del test: cambia el video de la caja segun la respuesta. */
  window.jaVideo=function(f,n){if(f._v){f._v.remove();f._v=null}[].forEach.call(f.querySelectorAll('button,a.vr'),function(x){x.remove()});f._pausa=false;f.dataset.v=n;if(window.jaRed)jaRed(f);o.unobserve(f);o.observe(f)};
  /* Grupo por turnos: se mueve un solo video a la vez y al terminar sigue el siguiente. */
  G.forEach(function(g){
    var L=[].slice.call(g.querySelectorAll('.rv[data-v]')),i=0,ve=false,pausa=false,b=document.createElement('button');
    if(!L.length)return;
    b.type='button';
    function pinta(){b.textContent=pausa?'\u25BA':'\u275A\u275A';b.setAttribute('aria-label',pausa?'Reproducir los videos':'Pausar los videos')}
    function toca(){
      if(!ve||pausa)return;
      var f=L[i],v=f._v;
      if(!v){
        v=f._v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
        v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.src=f.dataset.v+cel+'.mp4';
        v.addEventListener('playing',function(){v.style.opacity=1;(f.closest('button')?g:f).appendChild(b)});
        v.addEventListener('ended',function(){v.style.opacity=0;i=(i+1)%L.length;toca()});
        v.addEventListener('error',function(){v.remove();L.splice(L.indexOf(f),1);if(L.length){i=i%L.length;toca()}});
        f.appendChild(v);
      }
      var p=v.play();if(p&&p.catch)p.catch(function(){});
    }
    pinta();
    b.onclick=function(e){e.preventDefault();e.stopPropagation();pausa=!pausa;pinta();if(pausa)L[i]._v.pause();else toca()};
    new IntersectionObserver(function(es){ve=es[es.length-1].isIntersecting;if(ve)toca();else if(L[i]&&L[i]._v)L[i]._v.pause()},{threshold:.2}).observe(g);
  });
})();
