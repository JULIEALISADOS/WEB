/* Simulador de precio: la clienta toca o desliza largo y abundancia y ve el total de la promo. */
(function(){
// PRECIOS: cambiar aquí con cada promoción (vigentes del 1-dic-2026 al 31-ene-2027)
var S={saludable:{n:'Alisado Saludable',p:[200000,230000,250000,250000],x:40000},classic:{n:'Alisado Classic',p:[160000,160000,180000,180000],x:30000}};
// Terapias con recargo por largo o abundancia: mismo simulador, pequeño, dentro de su caja de precio (data-lgx)
var T={reposicion:{n:'Reposición de Aminoácidos',p:[160000,160000],x:20000,N:[['Normal',770,''],['Muy largo',1050,'muy largo']]},
emulsion:{n:'Emulsión Zero',p:[170000,170000],x:30000,N:[['Hasta la cintura',890,'hasta la cintura'],['Más largo',1050,'más abajo de la cintura']]},
recode:{n:'Re-Code',p:[150000,150000],x:20000,N:[['Normal',770,''],['Muy largo',1050,'muy largo']]}};
var NA=[['Axila',650,'hasta la axila'],['Mitad de espalda',770,'hasta la mitad de la espalda'],['Cintura',890,'hasta la cintura'],['Más largo',1050,'más abajo de la cintura']];
var pasan=[];
function monta(R,S,N,s,k0){var M=N.length-1,q=function(c){return R.querySelector(c)},F=q('.lgx-f'),C=q('canvas'),g=C.getContext('2d'),LN=q('.lgx-l'),
quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,k=k0,ab=0,L=M<3?N[k0][1]:560,meta=L,v=0,val=S[s].p[k0],cola=[],toco=false,ve=false,raf=0,ult=0,fa=-.25,WA=q('.lgx-w'),brillo=-1,vel=0,arr=false,I=new Image();
var $=function(n){return '$'+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.')};
var B=N.map(function(n,i){var e=document.createElement('button');e.type='button';e.className='lgx-n';e.style.top=n[1]/11.7+'%';e.onclick=function(){mano();ir(i);cuenta('largo_elegido')};F.appendChild(e);return e});
var AB=[['Normal',315],['Muy abundante',430]].map(function(n,i){var e=document.createElement('button');e.type='button';e.className='lgx-n';e.style.top=n[1]/11.7+'%';e.onclick=function(){mano();vol(i);cuenta('largo_abundante')};F.appendChild(e);return e}),vm=0,PA=q('.lgx-a'),YA=500;
function vol(i){vm=ab=i;brillo=0;txt();sigue()}
function ancho(y){return 1+v*(.07+.36*Math.min(1,Math.max(0,(y-150)/900)*2.6))}
function total(z){return S[z].p[k]+(k===M||ab?S[z].x:0)}
function mano(){toco=true;cola=[]}
function ir(i,libre){k=i;if(!libre)meta=N[i][1];brillo=0;txt();sigue()}
function txt(){var c=S[s],n=N[k],mas=k===M||ab;
R.querySelectorAll('.lgx-t button').forEach(function(e){e.setAttribute('aria-pressed',e.dataset.s===s)});
B.forEach(function(e,i){e.innerHTML=N[i][0]+'<b>'+(i===M?'+'+$(c.x):M<3?'sin recargo':$(c.p[i]))+'</b>';e.setAttribute('aria-pressed',i===k)});
AB.forEach(function(e,i){e.innerHTML=(i?'Muy abundante':'Normal')+'<b>'+(i?'+'+$(c.x):'sin recargo')+'</b>';e.setAttribute('aria-pressed',i===ab)});q('.lgx-q').textContent=c.n+(n[2]?', '+n[2]:'')+(ab?', muy abundante':'');
if(toco)q('.lgx-sr').textContent=c.n+' '+n[2]+': '+$(total(s));
q('.lgx-s').textContent=mas?$(c.p[k])+' + '+$(c.x)+' por '+(k===M&&ab?'largo y abundancia':ab?'abundancia':'largo'):'';
if(M<3)return;var cl=s==='classic',dif=total('saludable')-total('classic');
q('.lgx-g').hidden=!cl;q('.lgx-g1').textContent='Con el Alisado Saludable: '+$(total('saludable'));q('.lgx-g2').textContent='Por '+$(dif)+' más, ganas:';
q('.lgx-b').href='https://wa.me/573043588180?text='+encodeURIComponent('Hola, quiero agendar el '+c.n+' de la promo');
q('.lgx-o').innerHTML='Cabello muy abundante o más largo que la cintura: '+$(c.x)+' adicionales. Cabello afro o pago con Addi: tarifa regular de salón. <a href="#aviso-legal">Condiciones</a>. Imagen de referencia.'}
function cuenta(e){try{if(typeof gtag==='function')gtag('event',e,{send_to:'G-2BPKBTDBG5',transport_type:'beacon',alisado:S[s].n,largo:N[k][0],abundante:ab?'si':'no'})}catch(x){}}
function precio(){var c=S[s];q('.lgx-pr').innerHTML=$(Math.round(val/1000)*1000)}
function pinta(t){LN.style.transform='translateY('+(L*F.clientWidth/1000)+'px)';PA.style.transform='translate('+((350+132*ancho(YA))*F.clientWidth/1000)+'px,'+(YA*F.clientWidth/1000)+'px)';;var W=C.width,e=W/696;g.imageSmoothingQuality='high';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,C.height);g.setTransform(e,0,0,e,0,0);if(!I.naturalWidth)return;
var base=Math.max(0,Math.min(1,(L-540)/70)),m1=L-158,h=2/e,Y,y,u,z,w,dx,d;
function fila(Y,sy,al,atras){if(al<=0||sy<0||sy>=1044)return;y=Y/e;u=Math.max(0,(y-150)/900);z=ancho(y);if(!atras)z=1+(z-1)*.5;if(atras===2)z+=.05;w=308*z;dx=(atras===2?-(40+70*Math.sin(fa*Math.PI))*Math.pow(u,1.15)*1.5:0)+(quieto?0:(Math.sin(t/950-u*2.2-(atras?.5:0))*5+Math.sin(t/430-u*4)*1.2+vel*.5)*u*u*1.5);al=Math.min(1,al);g.globalAlpha=base*al*al*(3-2*al)*(atras===2?.42*Math.sin(fa*Math.PI):1);g.drawImage(I,0,sy,308,h,(350-154*z+dx)*e,Y,w*e,2)}
g.setTransform(1,0,0,1,0,0);
var orden=v>.02?[1,0]:[0];if(fa>0&&fa<1)orden.unshift(2); // 2: fantasma del Saludable
for(var o3=0;o3<orden.length;o3++){var c=orden[o3]; // c=1: capa de atrás, da la abundancia
for(Y=Math.round(44*e);Y/e<m1+105;Y+=2)fila(Y,Y/e-44,(m1+105-Y/e)/150,c); // largo base, tamaño real
for(Y=Math.round((m1-110)*e);Y/e<L+28;Y+=2)fila(Y,860+Y/e-m1,(Y/e-m1+110)/110,c);
if(c===2){g.globalAlpha=.5;g.globalCompositeOperation='source-atop';g.fillStyle='#E9A27C';g.fillRect(0,0,W,C.height);g.globalCompositeOperation='source-over'}} // puntas naturales
g.setTransform(e,0,0,e,0,0);
if(WA)WA.style.opacity=fa>0&&fa<1?Math.sin(fa*Math.PI):0;
g.globalAlpha=1;if(brillo>=0&&!quieto){y=60+brillo*(L+120);d=g.createLinearGradient(0,y-110,0,y+110);d.addColorStop(0,'rgba(255,236,224,0)');d.addColorStop(.5,'rgba(255,236,224,.26)');d.addColorStop(1,'rgba(255,236,224,0)');g.globalCompositeOperation='source-atop';g.fillStyle=d;g.fillRect(100,y-110,500,220);g.globalCompositeOperation='source-over'}
}
function paso(t){raf=0;var dt=Math.min(50,t-ult||16);ult=t;var a=L,f=quieto?1:1-Math.pow(.994,dt);L+=(meta-L)*f;if(Math.abs(meta-L)<.3)L=meta;vel+=((L-a)*.6-vel)*.1;v+=(vm-v)*f;if(Math.abs(vm-v)<.004)v=vm;var o=total(s);val+=(o-val)*(quieto?1:1-Math.pow(.988,dt));if(Math.abs(o-val)<2500)val=o;
if(s==='classic'&&!quieto){fa+=dt/3400;if(fa>1)fa=-.55;if(fa>0&&fa<.1&&brillo<0)brillo=0}else if(!quieto)fa=-.15;
if(brillo>=0){brillo+=dt/1300;if(brillo>1)brillo=-1}
if(cola.length&&t>cola[0][0]){var o2=cola.shift()[1];o2>9?vol(o2-10):ir(o2)}
precio();pinta(t);if((ve&&!quieto)||val!==total(s)||L!==meta||v!==vm)sigue()}
function sigue(){if(!raf)raf=requestAnimationFrame(paso)}
function mide(){var d=Math.min(2,devicePixelRatio||1),w=Math.round(F.clientWidth*.696*d);if(w&&C.width!==w){C.width=w;C.height=Math.round(w*1200/696)}sigue()}
R.querySelectorAll('.lgx-t button').forEach(function(e){e.onclick=function(){mano();s=e.dataset.s;ir(k);cuenta('largo_alisado')}});
var ax=0,av=0,aa=false;PA.addEventListener('pointerdown',function(e){mano();aa=true;ax=e.clientX;av=v;PA.setPointerCapture(e.pointerId);e.preventDefault()});
PA.addEventListener('pointermove',function(e){if(!aa)return;vm=Math.max(0,Math.min(1,av+(e.clientX-ax)/(F.clientWidth*.13)));var n=vm>.5?1:0;if(n!==ab){ab=n;brillo=0;txt()}sigue()});
['pointerup','pointercancel'].forEach(function(n){PA.addEventListener(n,function(){if(aa){aa=false;vol(ab);cuenta('largo_abundante')}})});
var H=q('.lgx-h');H.addEventListener('pointerdown',function(e){mano();arr=true;H.setPointerCapture(e.pointerId);e.preventDefault()});
H.addEventListener('pointermove',function(e){if(!arr)return;var r=F.getBoundingClientRect();meta=Math.max(600,Math.min(1050,(e.clientY-r.top)*1000/r.width));var i=0;while(i<M&&N[i][1]<meta-14)i++;if(i!==k)ir(i,true);sigue()});
['pointerup','pointercancel'].forEach(function(n){H.addEventListener(n,function(){if(arr){arr=false;ir(k);cuenta('largo_elegido')}})});
I.onload=function(){mide()};I.src='largo-precio-cabello-v3.webp';addEventListener('resize',mide);
if(M===3)q('.lgx-gb').onclick=function(){mano();s='saludable';ir(k);cuenta('largo_ver_saludable')};
var ya=false;function entra(){if(ya)return;ya=true;if(toco)return;var t=performance.now();if(quieto){L=meta=N[k0][1];ir(k0);return}if(M<3){cola=[[t+300,0],[t+1700,11],[t+3500,10],[t+3900,1],[t+5700,0]];sigue();return}val=S[s].p[0]*.8;cola=[[t+300,0],[t+1900,1],[t+3500,2],[t+5100,11],[t+7000,10],[t+7300,1]];sigue()}
txt();precio();
// Mide la posición: la usan el observador y, de respaldo, el desplazamiento y un reloj corto (una vez el observador no avisó)
function ojo(){var r=F.getBoundingClientRect(),h=innerHeight,a=Math.min(r.bottom,h)-Math.max(r.top,0),antes=ve;ve=r.height>0&&a>=Math.min(r.height,h)*.35;
var p=r.height>0&&r.bottom>h*.8&&r.top<h;pasan=pasan.filter(function(z){return z!==R});if(p)pasan.push(R);document.documentElement.classList.toggle('lgx-paso',pasan.length>0);
if(ve){entra();if(!antes)sigue()}}
var pend=0;function luego(){if(!pend)pend=setTimeout(function(){pend=0;ojo()},120)}
addEventListener('scroll',luego,{passive:true});addEventListener('resize',luego);[300,1200,3000].forEach(function(n){setTimeout(ojo,n)});
if('IntersectionObserver' in window)new IntersectionObserver(ojo,{threshold:[0,.35]}).observe(F);
addEventListener('click',function(e){if(e.target.closest&&R.contains(e.target)&&e.target.closest('.lgx-b,.tc-b a'))cuenta('largo_agendar')},true);
// El botón flotante de WhatsApp se aparta mientras los precios pasan por su esquina: ver ojo()
}
var A=document.getElementById('tu-largo');if(A)monta(A,S,NA,'saludable',1);
document.querySelectorAll('[data-lgx]').forEach(function(e){var z=e.dataset.lgx,o={};if(!T[z])return;o[z]=T[z];monta(e,o,T[z].N,z,0)});
})();
