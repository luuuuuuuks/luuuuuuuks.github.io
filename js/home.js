(function(){
  var IMG=(document.currentScript&&document.currentScript.getAttribute('data-img'))||'img/';
  // Imagens do slideshow (pasta img/). Para tirar uma, apague a linha. Para adicionar, inclua o nome do arquivo.
  var FILES=[
    'hero_1.png','hero_2.jpg','hero_3.jpg','hero_4.jpg','hero_5.jpg','hero_6.jpg','hero_7.jpg',
    'hero_8.jpg','hero_9.jpg','hero_10.jpg','hero_11.jpg','hero_12.jpg','hero_13.jpg','hero_14.jpg',
    'hero_15.png','hero_16.jpg','hero_17.jpg','hero_18.jpg','hero_19.jpg','hero_20.jpg','hero_21.jpg'
  ];
  var STEP=1700;          // ms entre uma troca e outra (cada caixa troca a cada ~5 x STEP)
  var PAN=11;             // segundos do movimento de câmera dentro da caixa
  var ORDER=[0,3,1,4,2];  // ordem em que as caixas trocam
  var mq=window.matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
  var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var timer=null, cache={};

  function preload(f,cb){
    if(cache[f]===true)return cb(true);
    if(cache[f]===false)return cb(false);
    var im=new Image();
    im.onload=function(){cache[f]=true;cb(true)};
    im.onerror=function(){cache[f]=false;cb(false)};
    im.src=IMG+f;
  }
  function show(box,f){
    var layers=box.querySelectorAll('b'), cur=box._cur||0, nxt=layers[1-cur];
    box._dir=!box._dir;                                   // alterna o sentido a cada troca
    nxt.style.backgroundImage='url("'+IMG+f+'")';
    nxt.style.animation='none'; void nxt.offsetWidth;
    if(!reduce)nxt.style.animation=(box._dir?'panR ':'panL ')+PAN+'s linear forwards';
    nxt.classList.add('on'); layers[cur].classList.remove('on');
    box._cur=1-cur;
  }
  function start(){
    clearInterval(timer);
    var stage=document.querySelector(mq.matches?'.stage.mob':'.stage.desk');
    var boxes=[].slice.call(stage.querySelectorAll('.box')).map(function(b,k){
      if(!b.querySelector('b'))b.innerHTML='<b></b><b></b>';
      b._dir=k%2===0; return b;
    });
    var total=FILES.length, n=boxes.length, spread=Math.max(1,Math.floor(total/n));
    var shown=[], pool=[], used={};
    for(var i=0;i<n;i++){var x=(i*spread)%total;shown.push(x);used[x]=1}
    for(var j=0;j<total;j++){if(!used[j])pool.push(j)}
    shown.forEach(function(idx,k){preload(FILES[idx],function(ok){if(ok)show(boxes[k],FILES[idx])})});
    var step=0;
    timer=setInterval(function(){
      if(document.hidden||!pool.length)return;
      var k=ORDER[step%ORDER.length]%n; step++;
      var cand=pool[0];
      preload(FILES[cand],function(ok){
        if(!ok){pool.shift();return}          // arquivo ausente: pula
        if(pool[0]!==cand)return;
        pool.shift();
        pool.push(shown[k]);                   // a imagem que sai volta pro fim da fila
        shown[k]=cand;                         // nunca há duas caixas com a mesma imagem
        show(boxes[k],FILES[cand]);
      });
    },STEP);
  }
  start();
  (mq.addEventListener?mq.addEventListener('change',start):mq.addListener(start));
})();
