/* Home: o cargo vira uma "catraca" de palavras (areas de atuacao). A palavra atual fica em destaque; a anterior (em cima) e a
   proxima (embaixo) aparecem levemente transparentes. A cada troca a roda gira um passo para cima. Comeca depois da
   animacao de abertura. Respeita "reduzir movimento" (nesse caso fica so o cargo, parado). */
(function(){
  var d=document,de=d.documentElement;
  if(window.__roleT){clearTimeout(window.__roleT);window.__roleT=0}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var role=d.querySelector('.role');
  if(!role)return;
  var en=(de.lang||'').toLowerCase().indexOf('en')===0;
  var label=en?'Art Director':'Diretor de Arte';   // leitores de tela continuam lendo o cargo
  var words=en
    ?['Art Direction','Creative Concept','Branding','Campaigns','Visual Identity','Generative Imagery']
    :['Direção de Arte','Conceito Criativo','Branding','Campanhas','Identidade Visual','Imagens Generativas'];
  var HOLD_FIRST=3200,HOLD=2300,ROLL=950,START_AFTER_GO=2800,FADE_IN_NEIGHBORS=350;
  var rr,ws=[],i=0,n=words.length,hasPrev=false;   // hasPrev: so mostra a palavra de cima depois do primeiro giro

  function layout(showNeighbors){
    ws.forEach(function(w,k){
      var rel=(k-i+n)%n,c;
      if(rel===0)c='on';
      else if(showNeighbors&&rel===1)c='n';
      else if(showNeighbors&&hasPrev&&rel===n-1)c='p';
      else if(rel>n/2)c='ra';        // ja passou: sai por cima
      else c='rb';                   // ainda vai chegar: espera por baixo
      w.className='rw '+c;
    });
  }
  function build(){
    role.textContent='';
    var sr=d.createElement('span');sr.textContent=label;
    sr.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    role.appendChild(sr);
    rr=d.createElement('span');rr.className='rr';rr.setAttribute('aria-hidden','true');
    words.forEach(function(w){var s=d.createElement('span');s.textContent=w;rr.appendChild(s);ws.push(s)});
    role.appendChild(rr);
    layout(false);                                   // so a palavra atual (identico ao cargo da abertura)
    void rr.offsetWidth;rr.classList.add('run');
    window.__roleN=setTimeout(function(){layout(true)},FADE_IN_NEIGHBORS);   // vizinhas aparecem suaves
  }
  function step(){
    window.__roleT=setTimeout(step,HOLD+ROLL);
    if(d.hidden||!role.offsetWidth)return;           // aba em segundo plano ou cargo escondido (celular em pe): pula
    i=(i+1)%n;hasPrev=true;layout(true);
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
