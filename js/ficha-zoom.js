/* Ampliar las fotos de la ficha: un toque abre la foto completa, otro la acerca. Esc o la X cierran. */
(function(){
  var fotos=document.querySelectorAll('.pp-top .pg-s img,.fp-lam .pg-s img');
  if(!fotos.length||!window.HTMLDialogElement)return;
  var d=document.createElement('dialog');d.className='fz';d.setAttribute('aria-label','Foto ampliada del producto');
  var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Cerrar foto');b.textContent='\u00d7';
  var g=document.createElement('img');d.append(b,g);document.body.appendChild(d);
  var origen=null;
  function abrir(i){origen=i;g.src=i.currentSrc||i.src;g.alt=i.alt;d.classList.remove('cerca');d.showModal();b.focus()}
  b.addEventListener('click',function(){d.close()});
  g.addEventListener('click',function(){d.classList.toggle('cerca')});
  d.addEventListener('close',function(){if(origen)origen.focus({preventScroll:true})});
  fotos.forEach(function(i){
    var x=0;i.tabIndex=0;i.setAttribute('role','button');
    i.addEventListener('pointerdown',function(e){x=e.clientX});
    i.addEventListener('click',function(e){if(e.detail&&Math.abs(e.clientX-x)>8)return;e.stopPropagation();abrir(i)});
    i.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir(i)}});
  });
})();
/* celular: listas largas plegadas; en computador siempre abiertas */
if(window.matchMedia('(max-width:767px)').matches)document.querySelectorAll('.pp-d').forEach(function(d){d.open=false;});
