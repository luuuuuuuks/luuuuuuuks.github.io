/* Home: o cargo (DIRETOR DE ARTE) vira uma "catraca" de palavras: a palavra atual sobe e sai por uma mascara
   enquanto a proxima sobe de baixo, mostrando as areas de atuacao. Comeca depois da animacao de abertura.
   Respeita "reduzir movimento" (nesse caso fica so o cargo, parado). */
(function(){
  var d=document,de=d.documentElement;
  if(window.__roleT){clearTimeout(window.__roleT);window.__roleT=0}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var role=d.querySelector('.role');
  if(!role)return;
  var en=(de.lang||'').toLowerCase().indexOf('en')===0;
  var words=en
    ?['Art Director','Concept','Branding','Campaigns','Visual Identity','Generative Imagery']
    :['Diretor de Arte','Conceito','Branding','Campanha','Identidade Visual','Imagem Generativa'];
  var HOLD_FIRST=3200,HOLD=2300,ROLL=950,START_AFTER_GO=2800;
  var built=false,rr,ws=[],i=0;

  function build(){
    var label=words[0];
    role.textContent='';
    var sr=d.createElement('span');sr.textContent=label;
    sr.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    role.appendChild(sr);
    rr=d.createElement('span');rr.className='rr';rr.setAttribute('aria-hidden','true');
    words.forEach(function(w,k){
      var s=d.createElement('span');s.className='rw'+(k===0?' on':'');s.textContent=w;rr.appendChild(s);ws.push(s);
    });
    role.appendChild(rr);
    void rr.offsetWidth;rr.classList.add('run');
    built=true;
  }
  function reset(w){w.style.transition='none';w.classList.remove('out');void w.offsetWidth;w.style.transition=''}
  function step(){
    window.__roleT=setTimeout(step,HOLD+ROLL);
    if(d.hidden||!role.offsetWidth)return;           // aba em segundo plano ou cargo escondido (celular em pe): pula
    var cur=ws[i],nx=ws[(i+1)%ws.length];
    cur.classList.remove('on');cur.classList.add('out');nx.classList.add('on');
    setTimeout(function(){reset(cur)},ROLL+50);
    i=(i+1)%ws.length;
  }
  function start(){
    if(!d.body.contains(role))return;
    build();
    window.__roleT=setTimeout(step,HOLD_FIRST);
  }
  // espera a abertura da Home terminar (classe "go" + tempo das animacoes)
  var tries=0;
  (function wait(){
    if(de.classList.contains('go')||!de.classList.contains('hfx')){window.__roleT=setTimeout(start,START_AFTER_GO);return}
    if(++tries>100){window.__roleT=setTimeout(start,START_AFTER_GO);return}
    window.__roleT=setTimeout(wait,100);
  })();
})();
