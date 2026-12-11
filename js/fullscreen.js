/* Botao de tela cheia (canto superior esquerdo). Some sozinho onde o navegador nao suporta (ex.: iPhone). */
(function(){
  var d=document,de=d.documentElement;
  var req=de.requestFullscreen||de.webkitRequestFullscreen;
  var exit=d.exitFullscreen||d.webkitExitFullscreen;
  if(!req||!exit||d.fullscreenEnabled===false)return;
  var en=(d.documentElement.lang||'').toLowerCase().indexOf('en')===0;
  var b=d.createElement('button');
  b.className='fs';b.type='button';
  function label(){b.setAttribute('aria-label',isFs()?(en?'Exit full screen':'Sair da tela cheia'):(en?'Full screen':'Tela cheia'));b.title=b.getAttribute('aria-label')}
  b.innerHTML='<svg class="i-in" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg><svg class="i-out" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/></svg>';
  function isFs(){return !!(d.fullscreenElement||d.webkitFullscreenElement)}
  function sync(){b.classList.toggle('on',isFs());label()}
  b.addEventListener('click',function(){
    try{ if(isFs()) exit.call(d); else req.call(de); }catch(e){}
  });
  d.addEventListener('fullscreenchange',sync);d.addEventListener('webkitfullscreenchange',sync);
  label();
  d.body.appendChild(b);
})();
