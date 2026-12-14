/* Menu da versao vertical: icone de 3 barras que abre uma tela cheia com os itens entrando em cascata.
   Usa os mesmos links do menu normal (clonados), entao funciona em todas as paginas e nos dois idiomas. */
(function(){
  if(window.__mm)return;window.__mm=1;
  var d=document,de=d.documentElement,mq=window.matchMedia('(max-aspect-ratio:1/1)');
  var en=(de.lang||'').toLowerCase().indexOf('en')===0;
  de.classList.add('mm');
  function build(menu){
    if(menu.querySelector('.burger'))return;
    var links=[].filter.call(menu.children,function(c){return c.tagName==='A'}),lang=menu.querySelector('.lang');
    var b=d.createElement('button');b.type='button';b.className='burger';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','mnav');
    b.setAttribute('aria-label',en?'Open menu':'Abrir menu');b.innerHTML='<i></i><i></i><i></i>';
    var nav=d.createElement('div');nav.className='mnav';nav.id='mnav';nav.setAttribute('aria-hidden','true');nav.inert=true;
    var ul=d.createElement('ul');
    links.forEach(function(a,i){
      var li=d.createElement('li'),c=d.createElement('a');
      li.style.setProperty('--i',i);c.className='mi';c.href=a.getAttribute('href');
      if(a.target)c.target=a.target;if(a.rel)c.rel=a.rel;
      var t=d.createElement('span');t.className='mt';t.textContent=a.textContent.replace(/\s+/g,' ').trim();c.appendChild(t);li.appendChild(c);ul.appendChild(li);
    });
    nav.appendChild(ul);
    if(lang){var ml=d.createElement('div');ml.className='ml';ml.innerHTML=lang.innerHTML;nav.appendChild(ml)}
    menu.appendChild(b);menu.appendChild(nav);
  }
  function set(open){
    de.classList.toggle('mopen',open);
    var b=d.querySelector('.burger'),n=d.getElementById('mnav');
    if(b){b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',en?(open?'Close menu':'Open menu'):(open?'Fechar menu':'Abrir menu'))}
    if(n){n.setAttribute('aria-hidden',String(!open));n.inert=!open}
  }
  function all(){[].forEach.call(d.querySelectorAll('.menu'),build)}
  d.addEventListener('click',function(e){
    var t=e.target;
    if(t.closest&&t.closest('.burger')){set(!de.classList.contains('mopen'));return}
    if(de.classList.contains('mopen')&&t.closest&&(t.closest('.mnav a')||t.classList.contains('mnav')))set(false);
  });
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&de.classList.contains('mopen')){set(false);var b=d.querySelector('.burger');if(b)b.focus()}});
  var onq=function(){if(!mq.matches)set(false)};
  if(mq.addEventListener)mq.addEventListener('change',onq);else mq.addListener(onq);
  all();
  // paginas trocadas sem recarregar (tela cheia): refaz o menu na pagina nova e fecha o aberto
  var start=function(){
    all();
    new MutationObserver(function(){all();if(!d.querySelector('.burger'))de.classList.remove('mopen')}).observe(d.body,{childList:true});
  };
  if(d.body)start();else d.addEventListener('DOMContentLoaded',start);
})();
