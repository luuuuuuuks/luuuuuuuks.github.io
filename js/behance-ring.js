/* Trabalhos: anel 3D de capas curvas girando dentro do box do Behance (WebGL2, sem bibliotecas).
   - 9 imagens 4:3 (img/behance/01.jpg ... 09.jpg) em volta de um cilindro; capas da frente grandes, as de tras menores
   - camera um pouco acima do anel; ao entrar na tela o anel gira rapido e desacelera ate uma rotacao lenta continua
   - nas bordas, leve desfoque e franja colorida (aberracao cromatica) que aumenta com a velocidade
   - o anel e enquadrado automaticamente: na horizontal ocupa a altura do box; na vertical fica entre o logo e o botao */
(function(){
  if(window.__rg){window.__rg.stop()}
  var cv=document.querySelector('canvas.rg');if(!cv)return;
  var box=cv.parentNode,d=document;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var gl=null;
  try{gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'})}catch(e){}
  if(!gl){cv.hidden=true;return}

  var N=9,R=1,FILL=.9,SEG=28,ARC=Math.PI*2/N,PW=R*ARC*FILL,PH=PW*3/4;   // 9 paineis 4:3 (a corda e o arco quase iguais)
  var CAMD=3.1,CAMH=.72,FOV=32*Math.PI/180;                           // camera: distancia, altura, campo de visao
  var ROLL=6.5*Math.PI/180;                                            // leve inclinacao do anel: lado direito mais alto
  var IDLE=.22,V0=5.4,TAU=.8,ROT0=.35;                                 // rad/s: giro continuo, giro inicial e tempo de desaceleracao
  var dir=cv.getAttribute('data-dir')||'img/behance/';

  /* ---------- shaders ---------- */
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){throw new Error(gl.getShaderInfoLog(o))}return o}
  function prog(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){throw new Error(gl.getProgramInfoLog(p))}return p}
  var pS,pP;
  try{
    pS=prog('#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aPos;layout(location=1) in vec2 aUv;uniform mat4 uVP;uniform float uRot;out vec2 vUv;\n'+
      'void main(){float c=cos(uRot),s=sin(uRot);vec3 p=vec3(c*aPos.x+s*aPos.z,aPos.y,-s*aPos.x+c*aPos.z);gl_Position=uVP*vec4(p,1.);vUv=aUv;}',
      '#version 300 es\nprecision highp float;\nuniform sampler2D uTex;in vec2 vUv;out vec4 o;\n'+
      'void main(){vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;o=vec4(texture(uTex,uv).rgb,1.);}');
    pP=prog('#version 300 es\nprecision highp float;\nout vec2 vUv;\n'+
      'void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}',
      '#version 300 es\nprecision highp float;\nuniform sampler2D uT;uniform vec2 uPx;uniform float uV;in vec2 vUv;out vec4 o;\n'+
      'void main(){float x=vUv.x*2.-1.;float e=x*x;'+
      'float sh=(.9+8.*uV)*e;float bl=(.3+4.*uV)*e;vec2 dx=vec2(uPx.x,0.);vec4 r=vec4(0.),g=vec4(0.),b=vec4(0.);\n'+
      'for(int i=-3;i<=3;i++){float k=float(i)/3.;float w=1.-abs(k)*.5;vec2 off=dx*bl*k;'+
      'r+=texture(uT,vUv+off+dx*sh)*w;g+=texture(uT,vUv+off)*w;b+=texture(uT,vUv+off-dx*sh)*w;}'+
      'float W=0.;for(int i=-3;i<=3;i++){W+=1.-abs(float(i)/3.)*.5;}r/=W;g/=W;b/=W;'+
      'o=vec4(r.r,g.g,b.b,(r.a+g.a+b.a)/3.);}');
  }catch(err){cv.hidden=true;return}
  var uVP=gl.getUniformLocation(pS,'uVP'),uRot=gl.getUniformLocation(pS,'uRot'),uTex=gl.getUniformLocation(pS,'uTex');
  var uT=gl.getUniformLocation(pP,'uT'),uPx=gl.getUniformLocation(pP,'uPx'),uV=gl.getUniformLocation(pP,'uV');

  /* ---------- geometria: N paineis curvos em volta do eixo Y (painel 0 de frente; os seguintes vem pela esquerda) ---------- */
  var vs=[],ix=[],per=(SEG+1)*2;
  for(var p=0;p<N;p++){
    var a0=-p*ARC;
    for(var s=0;s<=SEG;s++){var u=s/SEG,a=a0+(u-.5)*ARC*FILL,x=R*Math.sin(a),z=R*Math.cos(a);vs.push(x,PH/2,z,u,1,x,-PH/2,z,u,0)}
    for(var s2=0;s2<SEG;s2++){var v0=p*per+2*s2,v1=v0+1,v2=v0+2,v3=v0+3;ix.push(v1,v3,v2,v1,v2,v0)}
  }
  var vao=gl.createVertexArray();gl.bindVertexArray(vao);
  var vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vs),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
  var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  var vaoE=gl.createVertexArray();

  /* ---------- texturas ---------- */
  var tex=[],loaded=0,started=false,aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  for(var i=0;i<N;i++){
    var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([232,232,232,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    tex.push(t);
  }
  function load(){
    if(started)return;started=true;
    tex.forEach(function(t,i){
      var im=new Image();im.decoding='async';
      im.onload=function(){
        if(dead)return;
        gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        loaded++;draw();
      };
      im.src=dir+(i<9?'0':'')+(i+1)+'.jpg';
    });
  }

  /* ---------- matrizes ---------- */
  function persp(f,a,n,fa){var t=1/Math.tan(f/2);return[t/a,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]}
  function look(e,c){var z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot(z[0],z[1],z[2]);z=z.map(function(v){return v/l});
    var x=[z[2],0,-z[0]];l=Math.hypot(x[0],x[1],x[2]);x=x.map(function(v){return v/l});
    var y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
    return[x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]}
  function mul(a,b){var o=new Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
  function xf(m,p){var x=p[0],y=p[1],z=p[2];return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[3]*x+m[7]*y+m[11]*z+m[15]]}

  /* ---------- tamanho, enquadramento e buffers ---------- */
  var W=0,H=0,cssW=0,cssH=0,VP=null,fbM=null,rbC=null,rbD=null,fbR=null,txR=null,dead=false;
  var portrait=window.matchMedia&&matchMedia('(max-aspect-ratio:1/1)');
  function buffers(){
    [fbM,rbC,rbD,fbR].forEach(function(o,i){if(!o)return;if(i===0||i===3)gl.deleteFramebuffer(o);else gl.deleteRenderbuffer(o)});
    if(txR)gl.deleteTexture(txR);
    var S=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
    rbC=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rbC);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,gl.RGBA8,W,H);
    rbD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rbD);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,gl.DEPTH_COMPONENT24,W,H);
    fbM=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbM);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rbC);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rbD);
    txR=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,txR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    fbR=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbR);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,txR,0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function rel(sel){var e=box.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect(),c=cv.getBoundingClientRect();return{l:r.left-c.left,t:r.top-c.top,r:r.right-c.left,b:r.bottom-c.top}}
  function fit(){
    cssW=cv.clientWidth;cssH=cv.clientHeight;
    var dpr=Math.min(window.devicePixelRatio||1,2),nw=Math.max(2,Math.round(cssW*dpr)),nh=Math.max(2,Math.round(cssH*dpr));
    if(nw!==W||nh!==H){W=nw;H=nh;cv.width=W;cv.height=H;buffers()}
    var cR=Math.cos(ROLL),sR=Math.sin(ROLL),RZ=[cR,sR,0,0, -sR,cR,0,0, 0,0,1,0, 0,0,0,1];
    var P=persp(FOV,W/H,.1,30),V=mul(RZ,look([0,CAMH,CAMD],[0,-.04,0])),M=mul(P,V);
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(var k=0;k<180;k++){var a=k/180*Math.PI*2;for(var yy=-1;yy<=1;yy+=2){var q=xf(M,[R*Math.sin(a),yy*PH/2,R*Math.cos(a)]),nx=q[0]/q[2],ny=q[1]/q[2];if(nx<x0)x0=nx;if(nx>x1)x1=nx;if(ny<y0)y0=ny;if(ny>y1)y1=ny}}
    var bw=(x1-x0)*W/2,bh=(y1-y0)*H/2,bcx=(x0+x1)/2,bcy=(y0+y1)/2,top,bot,s,cx=cssW/2;
    if(portrait&&portrait.matches){                                    // vertical: o anel comeca logo depois do logo e sai pela lateral direita do box; fica entre o logo e o botao
      var lg=rel('.lg'),go=rel('.go'),gap=Math.max(8,cssW*.03);
      top=(lg?lg.t+(lg.b-lg.t)*.4:0);bot=(go?go.t:cssH)-gap*1.5;if(bot-top<cssH*.3){top=cssH*.12;bot=cssH*.88}
      var hh=Math.min(bot-top,cssH*.62);s=(hh*dpr)/bh;                 // altura do anel ~62% do box
      var mid=(top+bot)/2;top=mid-hh/2;bot=mid+hh/2;
      var wd=bw*s/dpr;cx=Math.max(((lg?lg.r:0)+gap)+wd/2,cssW*.93-wd/2);  // borda esquerda do anel ao lado do logo
    }else{                                                             // horizontal: centrado entre o logo e o botao, ocupando a altura do box (sangra um pouco em cima e embaixo)
      var lg2=rel('.lg'),go2=rel('.go'),g2=Math.max(14,cssW*.03),pad=-Math.min(cssW,cssH)*.02;top=pad;bot=cssH-pad;
      var zl=(lg2?lg2.r:0)+g2,zr=(go2?go2.l:cssW)-g2;if(zr-zl<cssW*.35){zl=cssW*.11;zr=cssW*.89}
      s=Math.min(((bot-top)*dpr)/bh,((zr-zl)*dpr)/bw);cx=(zl+zr)/2;
      var hh2=bh*s/dpr,mid2=(top+bot)/2;top=mid2-hh2/2;bot=mid2+hh2/2;
    }
    var tcx=2*cx/cssW-1,tcy=1-(top+bot)/cssH;                                    // centro alvo em NDC
    var F=[s,0,0,0, 0,s,0,0, 0,0,1,0, tcx-s*bcx,tcy-s*bcy,0,1];
    VP=new Float32Array(mul(F,M));
  }

  /* ---------- desenho ---------- */
  var rot=ROT0,vel=0;
  function draw(){
    if(dead||!VP)return;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbM);gl.viewport(0,0,W,H);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pS);gl.uniformMatrix4fv(uVP,false,VP);gl.uniform1f(uRot,rot);gl.uniform1i(uTex,0);
    gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE0);
    for(var p=0;p<N;p++){gl.bindTexture(gl.TEXTURE_2D,tex[p]);gl.drawElements(gl.TRIANGLES,SEG*6,gl.UNSIGNED_SHORT,p*SEG*6*2)}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fbM);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fbR);
    gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pP);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,txR);gl.uniform1i(uT,0);
    gl.uniform2f(uPx,1/W,1/H);gl.uniform1f(uV,Math.max(0,Math.min(1,.1+(vel-IDLE)/V0)));
    gl.bindVertexArray(vaoE);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  /* giro: rapido ao entrar na tela e desacelerando ate a rotacao lenta (t = segundos desde a entrada) */
  var base=ROT0,T=0;
  function pose(t){var k=Math.exp(-t/TAU);rot=base+IDLE*t+(V0-IDLE)*TAU*(1-k);vel=IDLE+(V0-IDLE)*k}

  var raf=0,run=false,last=0,frozen=false;
  function tick(now){
    raf=0;if(!run||dead)return;
    var dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;pose(T);draw();
    raf=requestAnimationFrame(tick);
  }
  function play(){if(reduce||run||dead||frozen)return;run=true;last=performance.now();if(!raf)raf=requestAnimationFrame(tick)}
  function pause(){run=false;if(raf){cancelAnimationFrame(raf);raf=0}}
  function replay(){base=rot;T=0}

  /* ---------- visibilidade e tamanho ---------- */
  var io=null,pre=null,ro=null,seen=false;
  function onResize(){fit();if(!run)draw()}
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&e.intersectionRatio>=.3){if(!seen){seen=true;replay();play()}}   // entrou na tela: novo giro inicial
      else if(!e.isIntersecting){seen=false;pause()}
    })},{threshold:[0,.3]});
    io.observe(box);
    pre=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){load();pre.disconnect()}})},{rootMargin:'250% 0px'});pre.observe(box);   // as imagens carregam um pouco antes de chegar
  }else{load();seen=true;play()}
  if(window.ResizeObserver){ro=new ResizeObserver(onResize);ro.observe(cv)}else addEventListener('resize',onResize);
  if(portrait&&portrait.addEventListener)portrait.addEventListener('change',onResize);
  function vis(){if(d.hidden)pause();else if(seen)play()}
  d.addEventListener('visibilitychange',vis);
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();pause()});

  fit();pose(0);draw();
  if(reduce){pose(1.2);vel=0;draw()}

  window.__rg={
    stop:function(){dead=true;pause();if(io)io.disconnect();if(pre)pre.disconnect();if(ro)ro.disconnect();removeEventListener('resize',onResize);d.removeEventListener('visibilitychange',vis)},
    seek:function(t){load();frozen=true;pause();base=ROT0;T=t;pose(t);draw()},   // (so para testes e gravacao: pose determinista)
    loaded:function(){return loaded}
  };
})();
