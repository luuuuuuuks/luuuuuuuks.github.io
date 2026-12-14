(function(){
  var IMG=(document.currentScript&&document.currentScript.getAttribute('data-img'))||'img/';
  // Imagens do slideshow (pasta img/), na ordem em que aparecem.
  // Para tirar uma, apague a linha. Para mudar a ordem, mova as linhas.
  var FILES=[
    'hero_1.png','hero_2.jpg','hero_3.jpg','hero_4.jpg','hero_5.jpg','hero_6.jpg','hero_7.jpg',
    'hero_8.jpg','hero_9.jpg','hero_10.jpg','hero_11.jpg','hero_12.jpg','hero_13.jpg','hero_14.jpg',
    'hero_15.png','hero_16.jpg','hero_17.jpg','hero_18.jpg','hero_19.jpg','hero_20.jpg','hero_21.jpg'
  ];
  var INTERVAL=4000, MOVE=9, MOVES=['kbZoom','kbLeft','kbZoomOut','kbRight'], reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches, wrap=document.querySelector('.slides');
  if(!wrap)return;
  var slides=FILES.map(function(f){var s=document.createElement('i');s._src=IMG+f;wrap.appendChild(s);return s}), N=slides.length, cur=0;
  // Carrega a imagem de um slide (se ainda não estiver carregada)
  function load(s,cb){
    if(s.style.backgroundImage){cb&&cb(true);return}
    var src=s._src,im=new Image();
    im.onload=function(){s.style.backgroundImage='url("'+src+'")';cb&&cb(true)};
    im.onerror=function(){cb&&cb(false)};
    im.src=src;
  }
  // Libera da memória a imagem de um slide que já saiu (evita travar/ficar preto com fotos grandes)
  function unload(s){if(!s.classList.contains('on'))s.style.backgroundImage=''}
  function activate(i){
    var s=slides[i];
    s.style.animation='none'; void s.offsetWidth;                 // reinicia o movimento
    if(!reduce)s.style.animation=MOVES[i%MOVES.length]+' '+MOVE+'s linear forwards';
    s.classList.add('on');
  }
  var held=document.documentElement.classList.contains('ld'),started=false,shown=false,timer=0;   // loading da Home na tela: so comeca depois dele
  function start(){
    if(started)return;started=true;
    if(window.__ldBlob)slides[0]._src=window.__ldBlob;   // imagem ja baixada pelo loading: nao baixa de novo
    load(slides[0],function(ok){if(ok)activate(0);shown=true});load(slides[1]);
  }
  function run(){
    start();if(timer)return;
    timer=setInterval(tick,INTERVAL);
  }
  function tick(){
    if(!wrap.isConnected){clearInterval(timer);return}   // pagina trocada sem recarregar (tela cheia): para este slideshow
    if(document.hidden)return;
    if(!shown)return;                                    // o 1o slide ainda nao apareceu: nao pula para o 2o
    var nxt=(cur+1)%N;
    load(slides[nxt],function(ok){
      if(!ok){cur=nxt;return}                 // arquivo ausente: pula
      var prev=slides[cur];prev.classList.remove('on');activate(nxt);cur=nxt;
      setTimeout(function(){unload(prev)},2200);   // depois do fade (1.4s), libera a foto anterior
      load(slides[(cur+1)%N]);
    });
  }
  if(held){
    if(window.__ldImg)start();else window.addEventListener('ld:img',start,{once:true});   // monta o 1o slide assim que a imagem baixou, por tras do loading
    window.addEventListener('ld:out',run,{once:true});                                      // e o relogio so corre depois que a cortina sobe
  }else run();
})();
