/* Fale comigo: ajusta o titulo gigante a largura, anima a entrada, valida e envia o formulario (sem recarregar a pagina). */
(function(){
  if(window.__cfx){window.__cfx()}
  var d=document,de=d.documentElement;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var big=d.querySelector('.big'),lt=d.querySelector('.lt'),ct=d.querySelector('.ct');
  var form=d.querySelector('.form');
  if(!big||!form)return;
  var stops=[];

  /* titulo: ocupa toda a largura entre as margens */
  function fit(){
    var cs=getComputedStyle(ct),target=ct.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    big.style.fontSize='100px';
    var w=lt.getBoundingClientRect().width;
    if(w>0&&target>0)big.style.fontSize=(100*target/w).toFixed(2)+'px';
  }
  fit();addEventListener('resize',fit);stops.push(function(){removeEventListener('resize',fit)});
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);

  /* entrada */
  if(!reduce){
    de.classList.add('fx');de.classList.remove('go');
    Array.prototype.forEach.call(d.querySelectorAll('.rv'),function(el,i){el.style.setProperty('--d',(i*.07).toFixed(2))});
    var started=false;
    var go=function(){if(started)return;started=true;fit();requestAnimationFrame(function(){requestAnimationFrame(function(){de.classList.add('go')})})};
    try{Promise.race([d.fonts.load('800 20px Archivo'),new Promise(function(r){setTimeout(r,700)})]).then(go,go)}catch(e){go()}
    setTimeout(go,900);
  }

  /* campo de mensagem cresce conforme o texto */
  var ta=form.querySelector('textarea');
  function grow(){ta.style.height='auto';ta.style.height=ta.scrollHeight+'px'}
  ta.addEventListener('input',grow);

  /* validacao */
  function setErr(name,text){
    var m=form.querySelector('.msg[data-for="'+name+'"]'),f=form.elements[name].closest('.fld');
    if(text){m.textContent=text;m.hidden=false;f.classList.add('err');form.elements[name].setAttribute('aria-invalid','true')}
    else{m.hidden=true;f.classList.remove('err');form.elements[name].removeAttribute('aria-invalid')}
  }
  function check(){
    var ok=true,first=null,v=function(n){return form.elements[n].value.trim()};
    var bad=function(n,t){setErr(n,t);ok=false;if(!first)first=form.elements[n]};
    v('name').length<2?bad('name',form.getAttribute('data-e-name')):setErr('name','');
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))?setErr('email',''):bad('email',form.getAttribute('data-e-email'));
    v('message').length<10?bad('message',form.getAttribute('data-e-msg')):setErr('message','');
    if(first)first.focus();
    return ok;
  }
  ['name','email','message'].forEach(function(n){form.elements[n].addEventListener('input',function(){if(form.elements[n].closest('.fld').classList.contains('err'))check1(n)})});
  function check1(n){
    var v=form.elements[n].value.trim();
    if(n==='name'&&v.length>=2)setErr(n,'');
    if(n==='email'&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))setErr(n,'');
    if(n==='message'&&v.length>=10)setErr(n,'');
  }

  /* envio: pelo servico do formulario (FormSubmit) -> e-mail para luksrdgs@gmail.com.
     Fora do site publicado (previas, testes) o envio e apenas simulado. */
  var simulate=!/(^|\.)lucasrodrigues\.art\.br$|\.github\.io$/.test(location.hostname);   // so envia de verdade no site publicado; em qualquer previa/teste apenas simula
  var btn=form.querySelector('.send'),tx=btn.querySelector('.tx'),status=form.querySelector('.status');
  var sentTimer=0;
  function done(){
    /* o botao encolhe ate virar um circulo branco com o "check" vazado; o texto de agradecimento aparece abaixo */
    var r=btn.getBoundingClientRect();
    btn.style.width=r.width+'px';btn.style.height=r.height+'px';void btn.offsetWidth;   // fixa o tamanho atual para poder animar ate o circulo
    btn.setAttribute('aria-label',form.getAttribute('data-sent-label'));
    btn.classList.add('ok');btn.style.width=r.height+'px';form.classList.add('sent');
    sentTimer=setTimeout(function(){btn.classList.add('ic')},reduce?0:480);
    status.innerHTML='';
    var t=d.createElement('span'),p=d.createElement('span'),again=d.createElement('button');
    t.className='okt';t.textContent=form.getAttribute('data-ok-t');
    p.className='okp';p.textContent=form.getAttribute('data-ok-p');
    again.className='again';again.type='button';again.textContent=form.getAttribute('data-again');
    status.appendChild(t);status.appendChild(p);status.appendChild(again);
    again.addEventListener('click',reset);
  }
  function reset(){
    clearTimeout(sentTimer);
    form.reset();ta.style.height='';status.textContent='';
    btn.classList.remove('ok','ic');btn.style.width='';btn.style.height='';btn.removeAttribute('aria-label');
    btn.disabled=false;tx.textContent=form.getAttribute('data-send');form.classList.remove('sent');
    form.elements.name.focus();
  }
  function fail(){
    status.textContent=form.getAttribute('data-fail')+' ';
    var a=d.createElement('a');a.href='mailto:luksrdgs@gmail.com';a.textContent='luksrdgs@gmail.com';status.appendChild(a);
    btn.disabled=false;tx.textContent=form.getAttribute('data-send');
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(form.elements._honey.value){return}                     // robo: ignora em silencio
    status.textContent='';
    if(!check())return;
    btn.disabled=true;tx.textContent=form.getAttribute('data-sending');
    if(simulate){setTimeout(done,900);return}
    var fd=new FormData(form);fd.delete('_honey');
    var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(over)return;over=true;if(ctl)ctl.abort();fail()},15000),over=false;   // sem resposta em 15 s: avisa em vez de ficar em "Enviando…"
    fetch(form.getAttribute('data-endpoint'),{method:'POST',body:fd,headers:{'Accept':'application/json'},signal:ctl?ctl.signal:undefined})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
      .then(function(x){clearTimeout(tm);if(over)return;over=true;(x.ok&&(x.j.success===true||x.j.success==='true'))?done():fail()})
      .catch(function(){clearTimeout(tm);if(over)return;over=true;fail()});
  });
  window.__cfx=function(){stops.forEach(function(f){f()});de.classList.remove('fx','go');window.__cfx=null};
})();
