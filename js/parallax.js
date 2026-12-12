/* Sobre: efeito de rolagem na foto, dentro da propria moldura.
   MODE 'zoom'  -> a foto entra ampliada e vai "abrindo" (zoom out) ate o tamanho normal conforme voce desce; ao subir, fecha de novo.
   MODE 'slide' -> a foto desliza na vertical (parallax classico).
   Para trocar, mude a linha MODE abaixo. */
(function(){
  var MODE='zoom';
  var ZOOM=.26;      // ampliacao inicial: 1.26x (zoom)
  var END=.55;       // ponto da rolagem (0 a 1) em que a foto chega ao tamanho normal (zoom)
  var AMP=.085;      // deslocamento maximo (slide)
  if(window.__px){window.__px()}                       // limpa a execucao anterior (navegacao sem recarregar)
  var el=document.querySelector('.photo');
  if(!el||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  el.classList.toggle('pz',MODE==='zoom');
  var raf=0;
  function update(){
    raf=0;
    var r=el.getBoundingClientRect(),vh=window.innerHeight;
    if(r.bottom<0||r.top>vh)return;
    if(MODE==='zoom'){
      var q=(vh-r.top)/(vh+r.height);                  // 0 = comecando a entrar por baixo ... 1 = saindo por cima
      q=Math.max(0,Math.min(1,q/END));
      el.style.setProperty('--sc',(1+ZOOM*(1-q)).toFixed(4));
    }else{
      var p=(r.top+r.height/2-vh/2)/(vh/2+r.height/2);
      p=Math.max(-1,Math.min(1,p));
      el.style.setProperty('--py',(-p*AMP*100).toFixed(3)+'%');
    }
  }
  function req(){if(!raf)raf=requestAnimationFrame(update)}
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.__px=function(){window.removeEventListener('scroll',req);window.removeEventListener('resize',req);if(raf)cancelAnimationFrame(raf);window.__px=null};
  update();
})();
