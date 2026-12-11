/* Tela cheia (Home): botao no canto superior esquerdo + navegacao que MANTEM a tela cheia.
   Os navegadores saem da tela cheia quando a pagina recarrega; por isso, enquanto a tela cheia
   esta ativa, os links internos (Home, Sobre, PT/EN) trocam o conteudo sem recarregar a pagina.
   Esc sai da tela cheia e a navegacao volta ao normal. Onde nao ha suporte (ex.: iPhone), nada aparece. */
(function(){
  var d=document,de=d.documentElement;
  var req=de.requestFullscreen||de.webkitRequestFullscreen;
  var exit=d.exitFullscreen||d.webkitExitFullscreen;
  if(!req||!exit||d.fullscreenEnabled===false)return;
  function isFs(){return !!(d.fullscreenElement||d.webkitFullscreenElement)}

  /* ---------- navegacao sem recarregar (instalada uma unica vez) ---------- */
  if(!window.__fsNav){
    window.__fsNav=true;
    var busy=false,pushed=false;
    var abs=function(href,base){return new URL(href,base).href};
    var sheets=function(){return Array.prototype.slice.call(d.querySelectorAll('link[rel~="stylesheet"]'))};
    sheets().forEach(function(l){l.setAttribute('data-abs',l.href)});   // guarda o endereco absoluto (o relativo muda depois de trocar de pagina)
    var runScripts=function(list,base,done){
      var i=0;
      (function next(){
        if(i>=list.length)return done();
        var o=list[i++],s=d.createElement('script');
        Array.prototype.forEach.call(o.attributes,function(a){if(a.name!=='src')s.setAttribute(a.name,a.value)});
        if(o.getAttribute('src')){s.src=abs(o.getAttribute('src'),base);s.onload=s.onerror=next;d.body.appendChild(s)}
        else{s.text=o.textContent;d.body.appendChild(s);next()}
      })();
    };
    var softLoad=function(u,push){
      if(busy)return;busy=true;
      fetch(u.href).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(html){
        var doc=new DOMParser().parseFromString(html,'text/html');
        var want=Array.prototype.slice.call(doc.querySelectorAll('link[rel~="stylesheet"]')).map(function(l){return abs(l.getAttribute('href'),u.href)});
        var have=sheets().map(function(l){return l.getAttribute('data-abs')});
        var loading=want.filter(function(h){return have.indexOf(h)<0}).map(function(h){
          return new Promise(function(ok){var l=d.createElement('link');l.rel='stylesheet';l.href=h;l.setAttribute('data-abs',h);l.onload=l.onerror=ok;d.head.appendChild(l)});
        });
        return Promise.all(loading).then(function(){
          if(push){history.pushState({fs:1},'',u.href);pushed=true}
          d.title=doc.title;de.lang=doc.documentElement.lang||de.lang;
          d.body.className=doc.body.className;
          d.body.innerHTML=doc.body.innerHTML;
          sheets().forEach(function(l){if(want.indexOf(l.getAttribute('data-abs'))<0)l.remove()});
          window.scrollTo(0,0);
          var scripts=Array.prototype.slice.call(doc.body.querySelectorAll('script'));
          Array.prototype.forEach.call(d.body.querySelectorAll('script'),function(s){s.remove()});
          runScripts(scripts,u.href,function(){busy=false});
        });
      }).catch(function(){busy=false;location.href=u.href});
    };
    d.addEventListener('click',function(e){
      if(!isFs()||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      var a=e.target.closest&&e.target.closest('a[href]');
      if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
      var u=new URL(a.href,location.href);
      if(u.origin!==location.origin||!/(\.html|\/)$/.test(u.pathname))return;
      e.preventDefault();softLoad(u,true);
    });
    window.addEventListener('popstate',function(){if(pushed)softLoad(new URL(location.href),false)});
  }

  /* ---------- botao (so existe nas paginas que carregam este arquivo: a Home) ---------- */
  var en=(de.lang||'').toLowerCase().indexOf('en')===0;
  var b=d.createElement('button');
  b.className='fs';b.type='button';
  b.innerHTML='<svg class="i-in" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 9.6V4.6h5M14.4 4.6h5v5M19.4 14.4v5h-5M9.6 19.4h-5v-5"/></svg><svg class="i-out" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 4.6v5h-5M19.4 9.6h-5v-5M14.4 19.4v-5h5M4.6 14.4h5v5"/></svg>';
  function label(){var t=isFs()?(en?'Exit full screen':'Sair da tela cheia'):(en?'Full screen':'Tela cheia');b.setAttribute('aria-label',t);b.title=t}
  function sync(){b.classList.toggle('on',isFs());label()}
  b.addEventListener('click',function(){try{if(isFs())exit.call(d);else req.call(de)}catch(e){}});
  d.addEventListener('fullscreenchange',sync);d.addEventListener('webkitfullscreenchange',sync);
  sync();
  d.body.appendChild(b);
})();
