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
  var slides=FILES.map(function(f){var s=document.createElement('i');s.dataset.src=IMG+f;wrap.appendChild(s);return s}), N=slides.length, cur=0;
  function load(s,cb){
    if(!s.dataset.src){cb&&cb(!!s.style.backgroundImage);return}
    var src=s.dataset.src,im=new Image();delete s.dataset.src;
    im.onload=function(){s.style.backgroundImage='url("'+src+'")';cb&&cb(true)};
    im.onerror=function(){cb&&cb(false)};
    im.src=src;
  }
  function activate(i){
    var s=slides[i];
    s.style.animation='none'; void s.offsetWidth;                 // reinicia o movimento
    if(!reduce)s.style.animation=MOVES[i%MOVES.length]+' '+MOVE+'s linear forwards';
    s.classList.add('on');
  }
  load(slides[0],function(ok){if(ok)activate(0)});load(slides[1]);
  setInterval(function(){
    if(document.hidden)return;
    var nxt=(cur+1)%N;
    load(slides[nxt],function(ok){
      if(!ok){cur=nxt;return}                 // arquivo ausente: pula
      slides[cur].classList.remove('on');activate(nxt);cur=nxt;
      load(slides[(cur+1)%N]);
    });
  },INTERVAL);
})();
