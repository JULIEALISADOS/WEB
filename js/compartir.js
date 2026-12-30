/* Boton para mandarle la pagina a una amiga. No es un clic de WhatsApp: no cuenta como contacto. */
(function(){
  document.querySelectorAll('[data-compartir]').forEach(function(b){
    b.addEventListener('click',function(){
      var u=location.origin+location.pathname+(b.dataset.compartir?'#'+b.dataset.compartir:''),t=b.dataset.texto;
      if(navigator.share){navigator.share({text:t,url:u}).catch(function(){});return}
      var ok=function(){b.textContent='enlace copiado: p\u00e9gaselo en su chat'};
      if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(ok,function(){prompt('Copia el enlace:',u)});else prompt('Copia el enlace:',u);
    });
  });
})();
