/* Videos que salieron de nuestras redes: al tocarlos se abre la publicación original.
   T = TikTok, F = Facebook, P = varias clientas en un mismo video, abre el perfil.
   Los crudos del salón no van aquí: no tienen publicación. */
(function(){
  var T={'acceso-alisados-v1':'7699228677787159826','acceso-terapias-v2':'7203525779626528005','caso-emulsion-zero-mechas-v1':'7692218689394887943','caso-emulsion-zero-rubia-v1':'7529638705984818438','caso-retoque-puntas-lisas-v1':'7223850406571429126','diagnostico-paso-a-paso-v1':'7714121233444375816','julie-secador-v1':'7491357747687083269','laura-multiactivo-ampolla-v1':'7528180883933711672','pro-cabello-rizado-v1':'7607637177001856277','pro-estilista-florida-v1':'7649094260582550805','hero-profesional-enjuague-v1':'7563411106673216776','hero-cine-lavado-v5':'7563411106673216776','hero-promo-brillo-v1':'7696648501496892680','tarjeta-saludable-negro-v2':'7326004136472890629','tarjeta-retoque-raiz-v2':'7307344828671610117','terapia-disciplinantes-clienta-v1':'7310751900658437381','terapia-hidratantes-clienta-v1':'7265868593148038406','terapia-nutritivas-clienta-v1':'7328892721509305606','terapia-restauradoras-clienta-v1':'7404175138100481286','video-alisado-saludable-v2':'7452805658195348741','video-proteinas-gold-v2':'7266218968732486917','ugc-aceite-manos-v1':'7523402313885617464','ugc-acondicionador-argan-ducha-v1':'7523402313885617464','ugc-combo-argan-casa-v1':'7523402313885617464','ugc-multiactivo-ducha-v1':'7523402313885617464','ugc-shampoo-argan-ducha-v1':'7523402313885617464','ugc-aceite-puntas-v1':'7480243606620589367','ugc-mascarilla-oro-casa-v1':'7480243606620589367','ugc-termoprotector-secador-v1':'7480243606620589367','ugc-shampoo-extractos-espuma-v1':'7480243606620589367','ugc-acondicionador-extractos-ducha-v1':'7584677022874766612','ugc-combo-extractos-casa-v1':'7584677022874766612','ugc-shampoo-extractos-ducha-v1':'7584677022874766612','ugc-mascarilla-oro-rutina-v1':'7502606291387288887','ugc-ampolla-laura-v1':'7528180883933711672','ugc-termoprotector-creadora-v1':'7544182165521632568'},
  F={'caso-real-50-50-v1':'1461587395065014','caso-decolorada-v1':'412401881424505','caso-muy-rizada-v1':'1387662068746898','caso-rubia-crespa-v1':'1228019038208039','caso-seco-puntas-v1':'1004757377454129','caso-real-1-ano-v1':'3522837914519051','caso-real-1-ano-3-meses-v1':'263695840056465','caso-real-2-anos-v1':'326866933234725','caso-real-clienta-4-anos-v1':'2000313893649486'},
  P=['hero-alisados-resultados-v1','hero-disciplinantes-clientas-v1','hero-hidratantes-clientas-v1','hero-nutritivas-clientas-v1','hero-restauradoras-clientas-v1','hero-retoque-clientas-v1','hero-saludable-clientas-v1','tarjeta-classic-negro-v3'];
  function red(n){
    if(T[n])return['TikTok','https://www.tiktok.com/@juliealisados/video/'+T[n]];
    if(F[n])return['Facebook','https://www.facebook.com/reel/'+F[n]];
    if(P.indexOf(n)>-1)return['TikTok','https://www.tiktok.com/@juliealisados'];
  }
  var s=document.createElement('style');
  s.textContent='.vr{position:absolute;inset:0;z-index:1;display:block;text-decoration:none!important}'
   +'html body .vr.vr.vr>span{position:absolute;left:0;bottom:0;display:block;width:auto;height:auto;margin:0;padding:9px 11px;background:#ff3d9a;color:#111;font:700 13px/1.2 Lato,Arial,sans-serif;letter-spacing:0;text-shadow:none;text-transform:none}'
   +'html body .vr.vr--c{inset:auto auto auto 0;top:0;z-index:4;padding:0 10px 10px 0}'
   +'html body .vr.vr--c.vr--c>span{position:static;padding:8px 10px;background:rgba(255,255,255,.9);font-size:12px}'
   +'html body .alv .vr.vr--c{left:auto;right:0;padding:0 0 10px 10px}'
   +'html body .mz__v .vr.vr--c{top:auto;bottom:0;padding:10px 10px 0 0}'
   +'html body [data-hero] .vr.vr--c,html body #heroRes .vr.vr--c{top:10px}'
   +'html body .te-vi .vr.vr.vr>span{bottom:auto;top:0}'
   +'.vr:focus-visible{outline:3px solid #ff3d9a;outline-offset:-3px}'
   +'html body .vr-ok.vr-ok.vr-ok>button{left:auto!important;right:8px!important;top:8px!important;bottom:auto!important;z-index:3}';
  document.head.appendChild(s);
  function poner(f){
    if('sinRed' in f.dataset)return;
    var n=(f.dataset.v||f.dataset.hero||'hero-cine-lavado-v5').replace(/^\.\.\//,''),r=red(n);
    if(!r||(f.parentNode.querySelector&&f.parentNode.querySelector('.cv-tt')))return;
    var chico=f.tagName!=='FIGURE'||f.classList.contains('te-vi')&&/^hero-/.test(n)||f.classList.contains('cl-v'),
        a=document.createElement('a'),t=document.createElement('span');
    a.className='vr'+(chico?' vr--c':'');a.href=r[1];a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label','Ver el video en '+r[0]);
    t.textContent=(chico?'':'Ver en ')+r[0]+' \u2197';a.appendChild(t);
    a.addEventListener('click',function(e){
      e.stopPropagation();
      try{if(typeof gtag==='function')gtag('event','video_red_clic',{send_to:'G-2BPKBTDBG5',transport_type:'beacon',red:r[0],video:n})}catch(x){}
    });
    if(!chico)f.classList.add('vr-ok');
    f.appendChild(a);
  }
  [].forEach.call(document.querySelectorAll('[data-v],[data-hero],#heroRes'),poner);
  window.jaRed=poner;
})();
