// Dificulta o uso casual das imagens: botão direito, arrastar e salvar.
// Não impede captura de tela nem quem usa as ferramentas do navegador.
(function(){
  if(window.__protect)return;window.__protect=true;
  function stop(e){e.preventDefault()}
  document.addEventListener('contextmenu',stop);
  document.addEventListener('dragstart',stop);
  document.addEventListener('selectstart',function(e){if(!/^(INPUT|TEXTAREA)$/.test(e.target.nodeName))stop(e)});
})();
