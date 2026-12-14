/* Loading da Home: a marca vermelha se completa conforme a primeira imagem carrega; depois a cortina sobe e a Home entra.
   Aparece so na primeira visita da sessao e respeita "reduzir movimento". */
(function(){
  var d=document,de=d.documentElement,cs=d.currentScript;
  function bail(){de.classList.remove('ld');var x=d.getElementById('ld');if(x)x.remove();window.dispatchEvent(new Event('ld:out'))}
  try{
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var SIM=!!window.__ldSim,V=/^[abc]$/.test(window.__ldVariant)?window.__ldVariant:'c';
  if(!SIM){try{if(sessionStorage.getItem('ld'))return;sessionStorage.setItem('ld','1')}catch(e){}}
  var SRC=cs&&cs.getAttribute('data-src'),MIN=SIM?2800:1300;
  var D="M371,117.9c-14.7-34.7-39.1-64.1-69.9-84.9-15.4-10.4-32.4-18.7-50.6-24.3S213,0,193.1,0c-26.6,0-52.1,5.4-75.2,15.2-34.7,14.7-64.1,39.1-84.9,69.9-10.4,15.4-18.7,32.4-24.3,50.6S0,173.2,0,193.1c0,26.6,5.4,52.1,15.2,75.2,14.7,34.7,39.1,64.1,69.9,84.9,15.4,10.4,32.4,18.7,50.6,24.3s37.5,8.7,57.4,8.7c26.6,0,52.1-5.4,75.2-15.2,34.7-14.7,64.1-39.1,84.9-69.9,10.4-15.4,18.7-32.4,24.3-50.6,5.6-18.2,8.7-37.5,8.7-57.4,0-26.6-5.4-52-15.2-75.2h0ZM251.7,54.4c27,11.4,50,30.5,66.2,54.5,8.1,12,14.5,25.2,18.9,39.4,4.4,14.1,6.8,29.1,6.8,44.8,0,4.7-.2,9.3-.6,13.9h-104.6c-4,0-7.6-.7-10.8-2.1-3.3-1.4-6.3-3.4-9.1-6.2s-4.9-5.8-6.2-9.1c-1.4-3.3-2.1-6.9-2.1-10.8V43.6c14.6,1.6,28.5,5.3,41.5,10.8h0ZM238.4,258c-11.1,0-21.3-1.9-30.6-5.8-9.3-3.8-17.8-9.6-25.6-17.3-7.7-7.7-13.5-16.2-17.3-25.6-3.8-9.3-5.8-19.5-5.8-30.6V46.5c1.8-.4,3.7-.8,5.5-1.2v133.5c0,10.1,1.8,19.6,5.3,28.3,3.6,8.7,8.9,16.7,16,23.8,7,7.1,14.9,12.6,23.5,16.2s17.9,5.4,27.8,5.4h94.1c-.8,1.9-1.6,3.7-2.5,5.5h-90.4ZM237.9,336.8c-14.1,4.4-29.1,6.8-44.8,6.8-20.8,0-40.6-4.2-58.6-11.8-27-11.4-50-30.5-66.2-54.5-8.1-12-14.5-25.2-18.9-39.4-4.4-14.1-6.8-29.1-6.8-44.8,0-20.8,4.2-40.6,11.8-58.6,11.4-27,30.5-50,54.5-66.2,1.5-1,3.1-2,4.7-3v113.5c0,17,3,33,9,47.7s15.1,28.2,27.1,40.4c12,12.2,25.4,21.4,40.1,27.5s30.8,9.2,48,9.2h57.5c-5.7,5.2-11.7,10.1-18.1,14.4-12,8-25.2,14.4-39.3,18.8h0Z";
  de.classList.add('ld');
  var st=d.createElement('style');
  st.textContent='html.ld,html.ld body{overflow:hidden}'
   +'#ld{--cor:#ff083a;--sz:clamp(110px,min(17vw,27svh),280px);position:fixed;inset:0;z-index:9999;background:#000;display:grid;place-items:center;clip-path:inset(0 0 0 0);transition:clip-path 1.1s cubic-bezier(.77,0,.18,1)}'
   +'#ld.out{clip-path:inset(0 0 100% 0)}'
   +'#ld .m{position:relative;width:var(--sz);aspect-ratio:1;transition:transform .7s cubic-bezier(.16,.84,.24,1)}'
   +'#ld.full .m{transform:scale(1.05)}#ld.out .m{transform:translate3d(0,-9svh,0) scale(1.05);transition:transform 1.1s cubic-bezier(.77,0,.18,1)}'
   +'#ld svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}'
   +'#ld path{fill:var(--cor)}'
   +'#ld.v-a .b{opacity:.16}'
   +'#ld.v-b .s{fill:none;stroke:var(--cor);stroke-width:3;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}'
   +'#ld.v-b .fl{opacity:0;transition:opacity .6s ease}#ld.v-b.full .fl{opacity:1}'
   +'#ld.v-c canvas{position:absolute;left:-5%;top:-5%;width:110%;height:110%;transition:opacity .35s ease}'
   +'#ld.v-c .fin{opacity:0;transition:opacity .35s ease}#ld.v-c.res .fin{opacity:1}#ld.v-c.res canvas{opacity:0}';
  d.head.appendChild(st);
  var o=d.createElement('div');o.id='ld';o.className='v-'+V;o.setAttribute('role','status');o.setAttribute('aria-label','Carregando');
  var vb='viewBox="0 0 386.2 386.2" aria-hidden="true"';
  o.innerHTML='<div class="m">'+(V==='c'?'<canvas></canvas><svg class="fin" '+vb+'><path d="'+D+'"/></svg>':V==='a'
    ?'<svg class="b" '+vb+'><path d="'+D+'"/></svg><svg class="f" '+vb+' style="clip-path:inset(100% 0 0 0)"><path d="'+D+'"/></svg>'
    :'<svg '+vb+'>'+D.match(/M[^M]*/g).map(function(q){return '<path class="s" pathLength="1" d="'+q+'"/>'}).join('')+'<path class="fl" d="'+D+'"/></svg>')+'</div>';
  d.body.insertBefore(o,d.body.firstChild);
  var fill=o.querySelector('.f'),line=o.querySelectorAll('.v-b .s');
  function paint(p){
    if(fill)fill.style.clipPath='inset('+((1-p)*100).toFixed(2)+'% 0 0 0)';
    for(var i=0;i<line.length;i++)line[i].style.strokeDashoffset=(1-p).toFixed(4);
  }
  var real=0,p=0,t0=performance.now(),over=false;
  function fin(){real=1;if(!window.__ldImg){window.__ldImg=1;window.dispatchEvent(new Event('ld:img'))}}   /* imagem baixada: o carrossel ja pode montar o 1o slide */
  /* versao C: bolinhas de meio-tom. Primeiro um disco de pontos (grandes no centro, pequenos nas bordas) cresce com o carregamento;
     ao completar, cada ponto assume o tamanho que a marca pede naquele ponto e o desenho nitido da marca entra por cima. */
  var G=20,cov=[],cvs,ctx,PX=0,mt0=0,res=false,MORPH=SIM?1100:800;
  function sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  function setupC(){
    cvs=o.querySelector('canvas');
    var dpr=Math.min(window.devicePixelRatio||1,2),sz=o.querySelector('.m').getBoundingClientRect().width||200;
    PX=Math.round(sz*dpr);cvs.width=cvs.height=Math.round(PX*1.1);ctx=cvs.getContext('2d');
    var S=4,N=G*S,c=d.createElement('canvas');c.width=c.height=N;var x=c.getContext('2d');
    x.scale(N/386.2,N/386.2);x.fillStyle='#000';x.fill(new Path2D(D));
    var px=x.getImageData(0,0,N,N).data;cov=[];
    for(var j=0;j<G;j++)for(var i=0;i<G;i++){var a=0;for(var v=0;v<S;v++)for(var u=0;u<S;u++)a+=px[(((j*S+v)*N)+(i*S+u))*4+3];cov.push(a/(255*S*S))}
  }
  function drawC(p,M,t){
    var w=cvs.width,sp=PX/G,off=(w-PX)/2,Rb=.08+.92*sm(p);
    ctx.clearRect(0,0,w,w);ctx.fillStyle='#ff083a';ctx.beginPath();
    for(var j=0;j<G;j++)for(var i=0;i<G;i++){
      var nx=((i+.5)/G-.5)*2,ny=((j+.5)/G-.5)*2,dd=Math.sqrt(nx*nx+ny*ny),rb=0;
      if(dd<Rb){rb=Math.pow(1-dd/Rb,.7)*.56;rb*=1+(1-M)*.14*Math.sin(t*.005-dd*6)}
      var rl=Math.sqrt(cov[j*G+i])*.62,m=sm(M*1.6-dd*.6),r=rb+(rl-rb)*m;
      if(r<.03)continue;
      var cx=off+(i+.5)*sp,cy=off+(j+.5)*sp;ctx.moveTo(cx+r*sp,cy);ctx.arc(cx,cy,r*sp,0,6.2832);
    }
    ctx.fill();
  }
  if(V==='c')setupC();
  /* progresso real: baixa a 1a imagem acompanhando os bytes (fica no cache e o slideshow a usa em seguida) */
  function track(){
    if(SIM||!SRC||!window.fetch){fin();return}
    fetch(SRC).then(function(r){
      var len=+r.headers.get('content-length')||0;
      if(!r.body||!len){return r.blob().then(function(b){try{window.__ldBlob=URL.createObjectURL(b)}catch(e){}fin()})}
      var rd=r.body.getReader(),got=0,parts=[],ct=r.headers.get('content-type')||'image/png';
      (function pump(){rd.read().then(function(x){if(x.done){try{window.__ldBlob=URL.createObjectURL(new Blob(parts,{type:ct}))}catch(e){}fin();return}parts.push(x.value);got+=x.value.length;real=Math.min(.98,got/len);pump()})})();
    }).catch(function(){fin()});
  }
  if(SIM)fin();else track();
  setTimeout(function(){fin()},9000);
  function leave(){
    if(over)return;over=true;
    o.classList.add('full');
    setTimeout(function(){
      o.classList.add('out');de.classList.remove('ld');
      setTimeout(function(){window.dispatchEvent(new Event('ld:out'))},380);
      setTimeout(function(){o.remove();st.remove()},1300);
    },520);
  }
  function frame(now){
    var te=Math.min(1,(now-t0)/MIN),target=Math.min(real,te*te*(3-2*te));
    p+=(target-p)*.14;if(target-p<.0015)p=target;
    if(V==='c'){
      if(p>=.999&&real>=1&&te>=1&&!mt0)mt0=now;
      var Mv=mt0?Math.min(1,(now-mt0)/MORPH):0;
      drawC(p,Mv,now);
      if(Mv>=1){res=true;o.classList.add('res');setTimeout(leave,260);return}
      requestAnimationFrame(frame);return;
    }
    paint(p);
    if(p>=.999&&real>=1&&te>=1){paint(1);leave();return}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(function(){if(d.getElementById('ld')&&!over)bail()},14000);   // rede de seguranca: se algo travar, libera a pagina
  }catch(e){bail()}
})();
