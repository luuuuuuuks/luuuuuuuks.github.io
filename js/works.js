/* Trabalhos: alterna cartoes/grade e anima o empilhamento (zoom suave da capa; o cartao anterior recua e escurece). */
(function(){
  if(window.__wk){window.__wk.stop()}
  var d=document,de=d.documentElement,b=d.body;
  de.classList.add('js');   // (na navegacao sem recarregar o <head> nao roda de novo)
  var items=[].slice.call(d.querySelectorAll('.list>li'));
  var btns=[].slice.call(d.querySelectorAll('.view button'));
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var raf=0,alive=true;

  function mode(m,keep){
    b.classList.toggle('m-grid',m==='grid');b.classList.toggle('m-cards',m!=='grid');
    de.classList.toggle('m-grid',m==='grid');
    btns.forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-m')===m))});
    fitFoot();
    if(!keep)window.scrollTo(0,0);
    try{history.replaceState(history.state,'',m==='grid'?'#grid':location.pathname+location.search)}catch(e){}
    update();
  }

  /* o box do Behance preenche todo o espaco entre o menu e o rodape: altura do bloco = tela - rodape (--fh).
     Em janelas baixas o respiro entre o box e o texto do rodape (--y0) encolhe antes de o box ficar menor que o necessario para marca + link */
  function fitFoot(){
    var f=d.querySelector('.foot'),el=d.querySelector('.list>li.end'),w=el&&el.firstElementChild,c=d.querySelector('.list>li:not(.end) .w');
    if(!f||!w||!c)return;
    f.style.removeProperty('--y0');el.style.removeProperty('--fh');
    if(!b.classList.contains('m-cards'))return;
    var cs=getComputedStyle(f),cap=parseFloat(cs.getPropertyValue('--y0'))||50,K=parseFloat(cs.getPropertyValue('--k'))||237;
    f.style.setProperty('--y0',0);
    var s=f.offsetHeight/K;                                                       // 1 unidade da grade do rodape, em px
    var wc=getComputedStyle(c),top0=parseFloat(wc.top)||0,bot0=parseFloat(wc.bottom)||0;   // margens de cima e de baixo dos cartoes
    var lg=w.querySelector('.lg'),go=w.querySelector('.go');
    var mt=lg?parseFloat(getComputedStyle(lg).top)||0:0,mb=go?parseFloat(getComputedStyle(go).bottom)||0:0;
    var min=(lg?lg.getBoundingClientRect().height:0)+(go?go.offsetHeight:0)+mt*2+mb;      // altura minima do box: marca + link com as margens do box
    var H=innerHeight;
    var y0=Math.max(10,Math.min(cap,(H-top0-bot0-min)/s-K));
    f.style.setProperty('--y0',y0.toFixed(2));
    var end=Math.max(H-s*(y0+K),top0+bot0+min);
    el.style.setProperty('--fh',(H-end).toFixed(1)+'px');
  }
  /* "travadinha" a cada card: pontos de parada proprios (os cartoes sao sticky, entao nao servem de ancora) */
  var snaps=null,ys=[0];
  function placeSnaps(){
    if(!alive)return;
    fitFoot();
    var on=b.classList.contains('m-cards')&&!reduce;
    if(!on){if(snaps){snaps.remove();snaps=null}return}
    if(!snaps){snaps=d.createElement('div');snaps.className='snaps';snaps.setAttribute('aria-hidden','true');b.appendChild(snaps)}
    ys=[0];var endLi=d.querySelector('.list>li.end');
    var Lb=(d.querySelector('.list')||{}).offsetTop||0,pitch=(items[0]?items[0].offsetHeight:innerHeight)+(items[1]?(parseFloat(getComputedStyle(items[1]).marginTop)||0):0);
    items.forEach(function(li,i){if(li!==endLi)ys.push(Math.round(Lb+i*pitch))});   // posicoes naturais (nao o offsetTop do sticky)
    var max=Math.max(0,d.documentElement.scrollHeight-innerHeight);
    if(endLi&&max>ys[ys.length-1]+2)ys.push(max);          // depois do ultimo projeto vai direto para o fim: barra do Behance + rodape
    snaps.innerHTML=ys.map(function(v){return '<i style="top:'+Math.round(v)+'px"></i>'}).join('');
  }

  /* roda do mouse / trackpad: cada gesto leva ao proximo card, com uma pequena parada; um novo gesto continua a descida.
     (toque e teclado usam a trava nativa do CSS) */
  var anim=0,lastW=0,sraf=0,animEnd=0,hist=[];
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function go(dir){
    var y=scrollY,to=null,i;
    if(dir>0){for(i=0;i<ys.length;i++)if(ys[i]>y+3){to=ys[i];break}}
    else{for(i=ys.length-1;i>=0;i--)if(ys[i]<y-3){to=ys[i];break}}
    if(to===null)return;
    var from=y,dist=Math.abs(to-from),dur=650+Math.min(dist,900)*.3,t0=performance.now();
    anim=1;de.style.scrollSnapType='none';de.style.scrollBehavior='auto';
    (function f(now){
      if(!alive){return}
      var k=Math.min(1,(now-t0)/dur);
      scrollTo(0,from+(to-from)*ease(k));
      if(k<1){sraf=requestAnimationFrame(f)}else{anim=0;sraf=0;animEnd=performance.now();de.style.scrollSnapType='';de.style.scrollBehavior=''}
    })(t0);
  }
  function onWheel(e){
    if(!fine||!b.classList.contains('m-cards')||reduce||e.ctrlKey)return;
    var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    var now=performance.now(),a=Math.abs(dy),gap=now-lastW;
    lastW=now;
    if(gap>160)hist=[];                    // pausa: o historico recomeca
    var recent=hist.length?Math.min.apply(null,hist):0;
    hist.push(a);if(hist.length>8)hist.shift();
    if(anim||now-animEnd<450)return;       // durante a parada, a inercia do gesto anterior e descartada
    // novo gesto = primeiro movimento depois de uma pausa real, ou uma aceleracao nitida (nao a cauda da inercia)
    if(a>=8&&(hist.length<=3||(a>=45&&a>recent*2.6)))go(dy>0?1:-1);
  }
  function clamp(v){return v<0?0:v>1?1:v}
  function update(){
    raf=0;if(!alive)return;
    var cards=b.classList.contains('m-cards');
    var Hs=items[0]?items[0].offsetHeight:innerHeight,                       // altura de um bloco (100svh)
        h=Hs+(items[1]?(parseFloat(getComputedStyle(items[1]).marginTop)||0):0),   // distancia entre blocos (no iPhone inclui a barra recolhida do Safari)
        y=scrollY,base=(d.querySelector('.list')||{}).offsetTop||0;
    var endLi=d.querySelector('.list>li.end');
    var tt=d.querySelector('.ttl');
    if(tt){if(cards&&!reduce){var k=clamp(y/(h*.16));tt.style.opacity=(1-k).toFixed(3);tt.style.visibility=k>=1?'hidden':'';tt.style.transform='translateY('+(y*.32).toFixed(1)+'px)'}else{tt.style.opacity='';tt.style.visibility='';tt.style.transform=''}}
    items.forEach(function(li,i){
      var w=li.firstElementChild;
      var top=base+i*h;   // posicao natural do bloco (offsetTop de um sticky muda quando a lista termina)
      var lastC=endLi&&i===items.indexOf(endLi)-1;      // ultimo projeto: a barra do Behance e o rodape o cobrem ate o fim da pagina
      var out=lastC?clamp((y-top)/Math.max(1,d.documentElement.scrollHeight-innerHeight-top)):clamp((y-top)/h);            // 0..1 enquanto o proximo cartao cobre este
      var inn=clamp(1-(top-y)/h);          // 0..1 enquanto este cartao entra
      if(!cards||reduce){
        w.classList.add('in');
        if(li!==endLi){w.style.opacity='';w.style.transform='';w.style.bottom='';w.style.setProperty('--d',0);w.style.setProperty('--z',1)}
        return;
      }
      if(li===endLi){var et=li.getBoundingClientRect().top;if(et<h*.97)w.classList.add('in');else if(et>h*1.02)w.classList.remove('in');return}
      if(inn>.5)w.classList.add('in');else if(inn<.12)w.classList.remove('in');   // textos entram quando o cartao chega; saem quando ele volta
      if(lastC)w.style.bottom='';
      w.style.transform='scale('+(1-out*.07).toFixed(4)+')';
      w.style.setProperty('--d',(out*.55).toFixed(3));
      w.style.opacity=out>.985?'0':'';   // so some quando o proximo cartao ja o cobre por inteiro
      w.style.setProperty('--z',(1+.14*(1-inn)).toFixed(4));
      w.style.setProperty('--sx',((1-inn)-out*.7).toFixed(3));   // vertical: a capa desliza de lado e assenta com a marca no centro
    });
    if(cards&&!reduce)px();
  }

  /* parallax das capas com o mouse (so em telas com mouse): a imagem desloca contra o cursor, o texto um pouco a favor */
  var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  var tx=0,ty=0,cx=0,cy=0,mraf=0;
  function px(){
    if(!fine)return;
    var h=innerHeight;
    items.forEach(function(li){
      var w=li.firstElementChild;if(li.classList.contains('end'))return;
      var r=w.getBoundingClientRect();if(r.bottom<0||r.top>h)return;
      var cv=w.firstElementChild,p=cv&&cv.firstElementChild,t=w.querySelector('.t');
      if(p){p.style.setProperty('--mx',(-cx*r.width*.03).toFixed(1)+'px');p.style.setProperty('--my',(-cy*r.height*.03).toFixed(1)+'px')}
      if(t)t.style.translate=(cx*r.width*.007).toFixed(1)+'px '+(cy*r.height*.007).toFixed(1)+'px';
    });
  }
  function tick(){
    mraf=0;cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;
    if(b.classList.contains('m-cards')&&!reduce)px();
    if(Math.abs(tx-cx)>.0008||Math.abs(ty-cy)>.0008)mraf=requestAnimationFrame(tick);
  }
  function onMove(e){tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;if(!mraf)mraf=requestAnimationFrame(tick)}
  function onLeave(){tx=0;ty=0;if(!mraf)mraf=requestAnimationFrame(tick)}
  var bar=d.querySelector('.bar');
  function onScroll(){if(bar)bar.classList.toggle('on',scrollY>40);if(!raf)raf=requestAnimationFrame(update)}
  var foot=d.querySelector('.foot'),fio=null;
  d.querySelectorAll('.yr').forEach(function(e){e.textContent=new Date().getFullYear()});
  if(foot){
    [].forEach.call(foot.querySelectorAll('.rv'),function(e,i){e.style.setProperty('--rd',(i*.12).toFixed(2)+'s')});
    if('IntersectionObserver' in window){fio=new IntersectionObserver(function(es){es.forEach(function(x){foot.classList.toggle('in',x.isIntersecting)})},{threshold:.18});fio.observe(foot)}else foot.classList.add('in');
  }
  function onClick(e){
    var tp=e.target.closest&&e.target.closest('.ftop');
    if(tp){e.preventDefault();scrollTo({top:0,behavior:'smooth'});return}
    var t=e.target.closest&&e.target.closest('.view button');if(t)mode(t.getAttribute('data-m'))}

  if(fine){d.addEventListener('mousemove',onMove,{passive:true});d.documentElement.addEventListener('mouseleave',onLeave)}
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',onScroll);
  d.addEventListener('click',onClick);
  window.__wk={stop:function(){alive=false;if(fio)fio.disconnect();removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);removeEventListener('resize',placeSnaps);removeEventListener('wheel',onWheel);if(sraf)cancelAnimationFrame(sraf);de.style.scrollSnapType='';de.style.scrollBehavior='';removeEventListener('load',placeSnaps);if(snaps){snaps.remove();snaps=null}d.removeEventListener('click',onClick);d.removeEventListener('mousemove',onMove);d.documentElement.removeEventListener('mouseleave',onLeave);de.classList.remove('m-grid')}};
  addEventListener('wheel',onWheel,{passive:false});addEventListener('resize',placeSnaps);addEventListener('load',placeSnaps);placeSnaps();
  var intro=d.querySelector('.intro');
  if(intro)requestAnimationFrame(function(){requestAnimationFrame(function(){intro.classList.add('in')})});
  onScroll();
  mode(location.hash==='#grid'?'grid':'cards',true);
})();
