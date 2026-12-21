/* ═════════════ v10 · La luz de la portada ═════════════
   El relieve del busto se ilumina según el cursor. Es la misma cuenta que genera la imagen fija (assets/luz/busto.webp), así que
   el cambio de una a otra no se nota. Solo con ratón, pantalla ancha, WebGL y movimiento permitido: en el resto queda la imagen. */
(function(){
  const caja=$('#luz'),sec=$('#intro');if(!caja||!sec)return;
  const cabe=matchMedia('(min-width:801px) and (hover:hover) and (prefers-reduced-motion:no-preference)');
  if(!cabe.matches||ap.quieto||(navigator.connection||{}).saveData)return;
  const REPOSO=[.50,.10];
  const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS=`precision highp float;varying vec2 v;uniform sampler2D T;uniform vec4 uv;uniform vec2 L;uniform vec3 cian;
  float g(vec2 p){return dot(texture2D(T,p).rgb,vec3(.3333));}
  void main(){vec2 p=uv.xy+v*uv.zw,e=vec2(3./1536.,3./1024.);vec3 c=texture2D(T,p).rgb;float m=dot(c,vec3(.3333));
    vec2 n=vec2(g(p+vec2(e.x,0.))-g(p-vec2(e.x,0.))+g(p+e)-g(p-e),g(p+vec2(0.,e.y))-g(p-vec2(0.,e.y))+g(p+e)-g(p-e))*.42;
    vec2 d=vec2((L.x-p.x)*1.5,L.y-p.y);float r=length(d);vec2 k=d/max(r,.05);
    float piedra=pow(clamp((m-.30)/.62,0.,1.),1.55),cae=1./(1.+pow(r/.60,2.6)),losa=.26+.74*smoothstep(.30,.60,p.x);
    float clara=clamp(piedra*(.05+cae)*losa+clamp(-dot(n,k),-.3,.6)*cae*losa,0.,1.);
    float borde=clamp(-n.x*1.9-n.y*.4,0.,1.)*smoothstep(.46,.78,p.x)*.95,pie=1.-smoothstep(.74,1.,p.y);
    vec3 o=(clara*vec3(.93,.945,.96)+borde*cian)*pie+vec3(.055,.059,.067)*(1.-clara*pie);gl_FragColor=vec4(o,1.);}`;
  let g,U,img,L=REPOSO.slice(),M=REPOSO.slice(),rueda=0,viva=true;
  function arranca(){
    const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');g=c.getContext('webgl',{antialias:false,powerPreference:'low-power'});if(!g)return;
    const P=g.createProgram();
    for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))return;g.attachShader(P,o)}
    g.bindAttribLocation(P,0,'a');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);
    for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
    U=n=>g.getUniformLocation(P,n);c.addEventListener('webglcontextlost',()=>{viva=false;c.remove()});
    caja.append(c);medida();pinta();requestAnimationFrame(()=>c.classList.add('on'));
    sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=caja.getBoundingClientRect(),z=vista;M=[z[0]+(e.clientX-b.left)/b.width*z[2],z[1]+(e.clientY-b.top)/b.height*z[3]];pide()});
    sec.addEventListener('pointerleave',()=>{M=REPOSO.slice();pide()});addEventListener('resize',()=>{medida();pide()});
  }
  let vista=[0,0,1,1];
  /* el mismo encaje que object-fit:cover con object-position:right center */
  function medida(){const w=caja.clientWidth,h=caja.clientHeight,q=Math.min(devicePixelRatio||1,1.5);if(!w||!h)return;g.canvas.width=Math.round(w*q);g.canvas.height=Math.round(h*q);
    const s=Math.max(w/1536,h/1024),a=w/s/1536,b=h/s/1024;vista=[1-a,(1-b)/2,a,b];g.viewport(0,0,g.canvas.width,g.canvas.height)}
  function pinta(){g.uniform4fv(U('uv'),vista);g.uniform2fv(U('L'),L);g.uniform3f(U('cian'),.302,.714,.863);g.drawArrays(g.TRIANGLES,0,3)}
  function paso(){rueda=0;if(!viva||vistaActual!=='inicio')return;const x=M[0]-L[0],y=M[1]-L[1];L[0]+=x*.09;L[1]+=y*.09;pinta();if(Math.abs(x)+Math.abs(y)>.0015)pide()}
  function pide(){if(!rueda)rueda=requestAnimationFrame(paso)}
  /* la textura se pide cuando el ratón entra: la primera pintura no la espera */
  sec.addEventListener('pointerenter',()=>{img=new Image();img.onload=arranca;img.src='assets/luz/relieve.webp'},{once:true});
})();
