/* Sobre: a foto se move sutilmente na vertical, dentro da propria moldura, conforme a rolagem. */
(function(){
  if(window.__px){window.__px()}                       // limpa a execucao anterior (navegacao sem recarregar)
  var el=document.querySelector('.photo');
  if(!el||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var AMP=.085, raf=0;                                // deslocamento maximo: ~8,5% da altura da foto para cima/baixo (a camada tem 11% de folga)
  function update(){
    raf=0;
    var r=el.getBoundingClientRect(),vh=window.innerHeight;
    if(r.bottom<0||r.top>vh)return;
    var p=(r.top+r.height/2-vh/2)/(vh/2+r.height/2);   // -1 (saindo por cima) ... +1 (entrando por baixo)
    p=Math.max(-1,Math.min(1,p));
    el.style.setProperty('--py',(-p*AMP*100).toFixed(3)+'%');
  }
  function req(){if(!raf)raf=requestAnimationFrame(update)}
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.__px=function(){window.removeEventListener('scroll',req);window.removeEventListener('resize',req);if(raf)cancelAnimationFrame(raf);window.__px=null};
  update();
})();
