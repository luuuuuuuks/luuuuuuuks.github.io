/* Sobre: textos entram palavra por palavra (subindo de uma mascara), logos das marcas em sequencia, foto se revela e
   se move com o mouse (parallax). Tudo some se o visitante pediu "reduzir movimento". */
(function(){
  if(window.__afx){window.__afx()}
  var d=document,de=d.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var pg=d.querySelector('.pg');if(!pg)return;
  var stops=[];

  /* 1) divide os textos em palavras (mantem <br>, <b>, <a> e <span>) */
  var idx;
  function split(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var parts=n.nodeValue.split(/(\s+)/),f=d.createDocumentFragment();
        parts.forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(' '));return}
          var w=d.createElement('span'),i=d.createElement('span');
          w.className='wd';i.textContent=p;i.style.setProperty('--i',idx++);w.appendChild(i);f.appendChild(w);
        });
        n.parentNode.replaceChild(f,n);
      }else if(n.nodeType===1&&n.tagName!=='BR'){split(n)}
    });
  }
  Array.prototype.forEach.call(pg.querySelectorAll('.t'),function(el){
    if(el.querySelector('.wd'))return;
    idx=0;split(el);
  });

  /* indice de cada logo para a entrada em sequencia */
  Array.prototype.forEach.call(pg.querySelectorAll('.brands img'),function(im,i){im.style.setProperty('--n',i)});

  de.classList.add('fx');

  /* 2) entra ao aparecer na tela e entra de novo se voltar (fica escondido de novo ao sair por completo) */
  var targets=Array.prototype.slice.call(pg.querySelectorAll('.t,.logo,.photo,.rule,.gray,.brands'));
  var io=new IntersectionObserver(function(es){
    var k=0;
    es.sort(function(a,b){return a.boundingClientRect.top-b.boundingClientRect.top});
    es.forEach(function(e){
      if(e.isIntersecting){e.target.style.setProperty('--d0',(k++*.12).toFixed(2)+'s');e.target.classList.add('in')}
      else if(e.boundingClientRect.top>0||e.boundingClientRect.bottom<0){e.target.style.setProperty('--d0','0s');e.target.classList.remove('in')}
    });
  },{rootMargin:'0px 0px -10% 0px',threshold:0});
  targets.forEach(function(t){io.observe(t)});
  stops.push(function(){io.disconnect()});

  /* 3) parallax da foto com o mouse (so com mouse): a imagem desloca contra o cursor, com suavidade */
  var photo=d.querySelector('.photo');
  if(photo&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    var tx=0,ty=0,cx=0,cy=0,raf=0;
    var tick=function(){
      raf=0;cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;
      photo.style.setProperty('--mx',(-cx*2.8).toFixed(3)+'%');
      photo.style.setProperty('--my',(-cy*2.8).toFixed(3)+'%');
      if(Math.abs(tx-cx)>.0008||Math.abs(ty-cy)>.0008)raf=requestAnimationFrame(tick);
    };
    var mv=function(e){tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;if(!raf)raf=requestAnimationFrame(tick)};
    var lv=function(){tx=0;ty=0;if(!raf)raf=requestAnimationFrame(tick)};
    d.addEventListener('mousemove',mv,{passive:true});de.addEventListener('mouseleave',lv);
    stops.push(function(){d.removeEventListener('mousemove',mv);de.removeEventListener('mouseleave',lv);if(raf)cancelAnimationFrame(raf)});
  }


  /* 4) "travadinha" por bloco: roda do mouse / trackpad leva ao proximo bloco com uma pequena parada (toque e teclado usam a trava nativa do CSS) */
  var snaps=null,ys=[0],anim=0,lastW=0,animEnd=0,hist=[],sraf=0,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function place(){
    if(!pg.isConnected)return;
    var h=innerHeight,max=Math.max(0,de.scrollHeight-h),list=[0],prev=d.querySelector('.lede');
    ['.photo','.belief','.brands-h'].forEach(function(sel){
      var e=d.querySelector(sel);if(!e||!prev)return;
      var r=e.getBoundingClientRect(),top=r.top+scrollY,pb=prev.getBoundingClientRect().bottom+scrollY;
      var off=Math.min(h*.14,Math.max(0,(top-pb)*.6));
      list.push(Math.round(top-off));prev=e;
    });
    var out=[0];
    list.slice(1).sort(function(a,b){return a-b}).forEach(function(y){if(y>out[out.length-1]+h*.2&&y<max-h*.12)out.push(y)});
    if(max>out[out.length-1]+8)out.push(max);
    var fin=[out[0]];
    for(var i=1;i<out.length;i++){                       // nenhum passo maior que uma tela
      var a=fin[fin.length-1],b=out[i],n=Math.ceil((b-a)/(h*.95));
      for(var k=1;k<n;k++)fin.push(Math.round(a+(b-a)*k/n));
      fin.push(b);
    }
    ys=fin;
    if(!snaps){snaps=d.createElement('div');snaps.className='snaps';snaps.setAttribute('aria-hidden','true');d.body.appendChild(snaps)}
    snaps.innerHTML=ys.map(function(v){return '<i style="top:'+v+'px"></i>'}).join('');
  }
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function go(dir){
    var y=scrollY,to=null,i;
    if(dir>0){for(i=0;i<ys.length;i++)if(ys[i]>y+3){to=ys[i];break}}
    else{for(i=ys.length-1;i>=0;i--)if(ys[i]<y-3){to=ys[i];break}}
    if(to===null)return;
    var from=y,dist=Math.abs(to-from),dur=650+Math.min(dist,900)*.3,t0=performance.now();
    anim=1;de.style.scrollSnapType='none';de.style.scrollBehavior='auto';
    (function f(now){
      if(!pg.isConnected){anim=0;de.style.scrollSnapType='';de.style.scrollBehavior='';return}
      var k=Math.min(1,(now-t0)/dur);
      scrollTo(0,from+(to-from)*ease(k));
      if(k<1){sraf=requestAnimationFrame(f)}else{anim=0;sraf=0;animEnd=performance.now();de.style.scrollSnapType='';de.style.scrollBehavior=''}
    })(t0);
  }
  function onWheel(e){
    if(!pg.isConnected){off();return}
    if(!fine||e.ctrlKey)return;
    var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    var now=performance.now(),a=Math.abs(dy),gap=now-lastW;
    lastW=now;
    if(gap>160)hist=[];
    var recent=hist.length?Math.min.apply(null,hist):0;
    hist.push(a);if(hist.length>8)hist.shift();
    if(anim||now-animEnd<450)return;
    if(a>=8&&(hist.length<=3||(a>=45&&a>recent*2.6)))go(dy>0?1:-1);
  }
  function off(){removeEventListener('wheel',onWheel);removeEventListener('resize',place);removeEventListener('load',place);if(sraf)cancelAnimationFrame(sraf);de.style.scrollSnapType='';de.style.scrollBehavior=''}
  addEventListener('wheel',onWheel,{passive:false});addEventListener('resize',place);addEventListener('load',place);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(place);
  place();
  stops.push(off);

  window.__afx=function(){stops.forEach(function(f){f()});de.classList.remove('fx');window.__afx=null};
})();
