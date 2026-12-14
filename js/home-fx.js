/* Home: animacao de abertura. Menu e cargo entram palavra por palavra (sobem de uma mascara), a marca sobe da borda de baixo
   e o botao de tela cheia aparece por ultimo. Respeita "reduzir movimento". */
(function(){
  var d=document,de=d.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){de.classList.remove('hfx');return}
  de.classList.add('hfx');de.classList.remove('rdy','go');   // (ao voltar para a Home sem recarregar, recomeca do zero)
  var n=0;
  function split(el,base,step){
    Array.prototype.slice.call(el.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=d.createDocumentFragment();
        c.nodeValue.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(' '));return}
          var w=d.createElement('span'),i=d.createElement('span');
          w.className='wd';i.textContent=p;i.style.setProperty('--d',(base+n++*step).toFixed(2));w.appendChild(i);f.appendChild(w);
        });
        c.parentNode.replaceChild(f,c);
      }else if(c.nodeType===1&&c.tagName!=='BR'){split(c,base,step)}
    });
  }
  var menu=d.querySelectorAll('.menu>a'),i;
  for(i=0;i<menu.length;i++){n=0;split(menu[i],.3+i*.09,.06)}
  var role=d.querySelector('.role');
  if(role){n=0;split(role,.75,.09)}
  de.classList.add('rdy');
  // espera a fonte (evita a troca de fonte no meio da animacao), no maximo 700 ms
  var started=false;
  function go(){if(started)return;if(de.classList.contains('ld'))return;started=true;requestAnimationFrame(function(){requestAnimationFrame(function(){de.classList.add('go')})})}
  try{Promise.race([d.fonts.load('700 20px Archivo'),new Promise(function(r){setTimeout(r,700)})]).then(go,go)}catch(e){go()}
  setTimeout(go,900);
  window.addEventListener('ld:out',function(){go()});
})();
