/* Portada con clientas reales: la foto carga primero y el video entra al final, sin sonido y con pausa. */
(function(){
  var n=navigator.connection||{},cel=matchMedia('(max-width:767px)').matches?'-celular':'';
  if(n.saveData||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  function monta(c){
    var v=document.createElement('video'),b=document.createElement('button');
    v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
    v.src=c.getAttribute('data-hero')+cel+'.mp4';b.type='button';
    function pinta(){b.textContent=v.paused?'\u25BA':'\u275A\u275A';b.setAttribute('aria-label',v.paused?'Reproducir el video':'Pausar el video')}
    b.onclick=function(){if(v.paused)v.play();else v.pause();pinta()};
    v.addEventListener('playing',function(){v.style.opacity=1;pinta();if(!b.parentNode)c.appendChild(b)});
    v.addEventListener('error',function(){v.remove();b.remove()});
    c.appendChild(v);var p=v.play();if(p&&p.catch)p.catch(function(){if(!b.parentNode)v.remove()});
  }
  function go(){[].forEach.call(document.querySelectorAll('[data-hero]'),monta)}
  if(document.readyState==='complete')go();else addEventListener('load',go);
})();
