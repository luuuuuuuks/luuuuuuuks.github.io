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

  window.__afx=function(){stops.forEach(function(f){f()});de.classList.remove('fx');window.__afx=null};
})();
