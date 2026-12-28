/* Portada de terapias: cuenta por separado los clics de la tarjeta de producto y del botón principal.
   Va antes de wa-menu.js, que detiene el clic de los enlaces de WhatsApp. */
addEventListener('click',function(e){
  var c=e.target.closest;if(!c)return;
  var t=e.target.closest('.jh--tj .tj'),b=e.target.closest('.jh--tj .jh__btn');
  if(!t&&!b)return;
  try{if(typeof gtag==='function')gtag('event',t?'portada_tarjeta_clic':'portada_boton_clic',{send_to:'G-2BPKBTDBG5',transport_type:'beacon',pagina:location.pathname,producto:t?t.querySelector('.tj__n').textContent:''})}catch(x){}
},true);
