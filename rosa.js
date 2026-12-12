function criarRosa(recipiente) {
 let tela=recipiente.querySelector('canvas')
 let gl=tela.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,depth:true,powerPreference:'low-power'})
 let alternativa=null
 function usarReserva(){
  if(alternativa)return
  if(gl){const nova=tela.cloneNode();tela.replaceWith(nova);tela=nova;gl=null}
  alternativa=criarRosaAlternativa(tela)
 }
 if(!gl){usarReserva();return (...valores)=>alternativa(...valores)}
 const vertice=`
 precision highp float;
 attribute vec4 a;
 attribute float s;
 uniform float abertura,tempo,qualidade;
 uniform vec2 olhar;
 uniform float modoSombra;
 varying vec3 pontoLuz;
 varying vec3 normal;
 varying vec3 detalhe;
 vec3 superficie(float u,float v){
  float l=a.w, fase=s*6.2831853;
  float abrir=smoothstep(0.,1.,clamp((abertura-(1.-l)*.12)/(.88+l*.12),0.,1.));
  float ponta=mix(.105+.22*l,.10+.85*l,abrir)*(1.+.095*sin(fase*2.7));
  float base=.015+.25*l;
  float arco=(1.28-.65*l+.08*sin(fase*2.))*u*pow(max(.0001,sin(v*1.72)),.8);
  float r=base+(ponta-base)*pow(v,.93);
  r*=1.-.105*pow(abs(u),2.)*pow(v,4.);
  r+=.030*u*pow(v,2.)+.018*sin(u*7.+fase)*pow(v,5.);
  float altura=(.65-.47*l*abrir)*(1.+.07*sin(fase*4.1));
  float z=.035+.04*(1.-l)+(altura-.035)*sin(v*1.85);
  z+=.11*sin(v*3.14159)*l-.10*l*pow(v,5.)*abrir;
  z-=.10*pow(abs(u),2.)*pow(v,2.);
  z+=.024*sin(u*10.+fase*2.)*pow(v,7.)*l;
  z+=.047*u*pow(v,1.5)+.017*sin(u*8.+fase)*pow(v,5.)+.018*sin(fase*3.)*v;
  z+=sin(tempo*.95+fase)*.003*qualidade*abrir*v;
  float giro=a.z+(.41-.19*l)*v+arco+(.10+.13*sin(fase))*v*(1.-abrir);
  return vec3(cos(giro)*r,sin(giro)*r,z);
 }
 void main(){
  vec3 p=superficie(a.x,a.y);
  vec3 du=superficie(a.x+.002,a.y)-superficie(a.x-.002,a.y);
  vec3 dv=superficie(a.x,min(.99999,a.y+.002))-superficie(a.x,max(.00001,a.y-.002));
  normal=normalize(cross(dv,du));detalhe=vec3(a.x,a.y,a.w);
  float ax=.27+olhar.y*.12,ay=olhar.x*.12;
  vec3 q=vec3(p.x,p.y*cos(ax)-p.z*sin(ax),p.y*sin(ax)+p.z*cos(ax));
  q=vec3(q.x*cos(ay)+q.z*sin(ay),q.y,q.z*cos(ay)-q.x*sin(ay));
  vec3 luz=normalize(vec3(-.46,.64,1.));
  vec3 eixoX=normalize(cross(vec3(0.,1.,0.),luz));
  vec3 eixoY=cross(luz,eixoX);
  vec3 proj=vec3(dot(p,eixoX)*.91,dot(p,eixoY)*.91,-dot(p,luz)*.71);
  pontoLuz=proj*.5+.5;
  gl_Position=modoSombra>.5?vec4(proj,1.):vec4(q.x*.98,q.y*.98+.10,-q.z*.72,1.);
 }`;
 const fragmento=`
 #ifdef GL_FRAGMENT_PRECISION_HIGH
 precision highp float;
 #else
 precision mediump float;
 #endif
 uniform float modoSombra,usarSombra;
 uniform sampler2D mapaSombra;
 varying vec3 pontoLuz;
 float oclusao(){
  if(usarSombra<.5)return 1.;
  float vis=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 tex=texture2D(mapaSombra,pontoLuz.xy+vec2(float(x),float(y))*(1.6/768.)).rg;
   float prof=tex.r+tex.g/255.;
   vis+=step(pontoLuz.z-.006,prof);
  }
  return vis/9.;
 }
 varying vec3 normal;
 varying vec3 detalhe;
 void main(){
  if(modoSombra>.5){float z=gl_FragCoord.z;vec2 enc=vec2(floor(z*255.)/255.,fract(z*255.));gl_FragColor=vec4(enc,0.,1.);return;}
  vec3 n=normalize(normal);if(!gl_FrontFacing)n=-n;
  vec3 luz=normalize(vec3(-.46,.64,1.));
  float dif=max(dot(n,luz),0.);
  float contra=max(dot(-n,normalize(vec3(.8,-.3,.6))),0.);
  float u=detalhe.x,v=detalhe.y,l=detalhe.z;
  float vinco=sin(u*39.+sin(v*13.)*1.4)*.002+sin(u*103.+v*57.)*.0015;
  float margem=smoothstep(.83,1.,abs(u))*.12+smoothstep(.90,1.,v)*.34;
  float sombra=mix(.28,1.,smoothstep(.1,.83,v));
  vec3 base=mix(vec3(.27,.008,.028),vec3(.56,.026,.066),l*.37+v*.43);
  base=mix(base,vec3(.82,.14,.19),margem);
  float brilho=pow(max(dot(n,normalize(luz+vec3(0.,0.,1.))),0.),14.);
  float vis=oclusao();
  vec3 cor=base*(.25+.95*dif*mix(.14,1.,vis))*sombra+vec3(.22,.011,.025)*contra*.28;
  cor+=vec3(.09,.021,.014)*brilho*vis+vec3(.08,.013,.01)*margem+vinco;
  gl_FragColor=vec4(pow(max(cor,vec3(.018,.003,.01)),vec3(.83)),1.);
 }`;
 function compilar(tipo,fonte){
  const shader=gl.createShader(tipo);gl.shaderSource(shader,fonte);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
  return shader
 }
 const vs=compilar(gl.VERTEX_SHADER,vertice),fs=compilar(gl.FRAGMENT_SHADER,fragmento)
 if(!vs||!fs){usarReserva();return (...valores)=>alternativa(...valores)}
 const programa=gl.createProgram()
 gl.attachShader(programa,vs);gl.attachShader(programa,fs);gl.linkProgram(programa);gl.deleteShader(vs);gl.deleteShader(fs)
 if(!gl.getProgramParameter(programa,gl.LINK_STATUS)){usarReserva();return (...valores)=>alternativa(...valores)}
 gl.useProgram(programa)
 const dados=[], indices=[]
 const aneis=[3,3,4,5,5,6,7]
 const colunas=22,linhas=30
 let numeroPetala=0
 for(let anel=0;anel<aneis.length;anel++){
  const n=aneis[anel],nivel=(anel+.45)/aneis.length
  for(let i=0;i<n;i++){
   const semente=(Math.sin(++numeroPetala*127.1)*43758.5453)%1
   const fase=i/n*Math.PI*2+anel*2.399963+semente*.48
   const inicio=dados.length/5
   for(let y=0;y<=linhas;y++)for(let x=0;x<=colunas;x++)dados.push(x/colunas*2-1,.0001+y/linhas*.9998,fase,nivel,semente)
   for(let y=0;y<linhas;y++)for(let x=0;x<colunas;x++){
    const a=inicio+y*(colunas+1)+x,b=a+colunas+1
    indices.push(a,b,a+1,a+1,b,b+1)
   }
  }
 }
 const vertices=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dados),gl.STATIC_DRAW)
 const faces=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 for(const [nome,tamanho,offset] of [['a',4,0],['s',1,16]]){
  const local=gl.getAttribLocation(programa,nome);gl.enableVertexAttribArray(local);gl.vertexAttribPointer(local,tamanho,gl.FLOAT,false,20,offset)
 }
 const uniformes=Object.fromEntries(['abertura','tempo','qualidade','olhar','modoSombra','usarSombra','mapaSombra'].map(nome=>[nome,gl.getUniformLocation(programa,nome)]))
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 const tamanhoSombra=768, textura=gl.createTexture(), quadro=gl.createFramebuffer(), profundidade=gl.createRenderbuffer()
 gl.bindTexture(gl.TEXTURE_2D,textura);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tamanhoSombra,tamanhoSombra,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.bindRenderbuffer(gl.RENDERBUFFER,profundidade);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,tamanhoSombra,tamanhoSombra)
 gl.bindFramebuffer(gl.FRAMEBUFFER,quadro);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textura,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,profundidade)
 const sombras=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(uniformes.mapaSombra,0)
 let sombraAnterior=''
 let ultima=''
 tela.addEventListener('webglcontextlost',evento=>{evento.preventDefault();usarReserva()},{once:true})
 return (abertura,passo,tempo=0,x=.5,y=.5)=>{
  if(alternativa){alternativa(abertura,passo,tempo,x,y);return}
  const lado=Math.min(passo>=4?480:passo>=2?640:980,Math.max(280,Math.round(recipiente.clientWidth*Math.min(devicePixelRatio,passo>=4?1:1.65))))
  if(tela.width!==lado||tela.height!==lado){tela.width=tela.height=lado;ultima=''}
  gl.viewport(0,0,lado,lado)
  const estado=[abertura.toFixed(3),tempo.toFixed(passo>=4?1:2),x.toFixed(3),y.toFixed(3)].join(':')
  if(estado===ultima)return
  ultima=estado
  gl.uniform1f(uniformes.abertura,abertura);gl.uniform1f(uniformes.tempo,tempo);gl.uniform1f(uniformes.qualidade,passo>=4?.4:1);gl.uniform2f(uniformes.olhar,x-.5,y-.5)
  const chaveSombra=abertura.toFixed(2)
  if(sombras&&passo<4&&chaveSombra!==sombraAnterior){
   sombraAnterior=chaveSombra
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,quadro);gl.viewport(0,0,tamanhoSombra,tamanhoSombra)
   gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform1f(uniformes.modoSombra,1);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,lado,lado);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.bindTexture(gl.TEXTURE_2D,sombras&&passo<4?textura:null);gl.uniform1f(uniformes.usarSombra,sombras&&passo<4?1:0);gl.uniform1f(uniformes.modoSombra,0)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}
function criarRosaAlternativa(tela){
 const ctx=tela.getContext('2d');if(!ctx)return ()=>{}
 let ultimo=-1
 return (abertura,passo)=>{
  const lado=passo>=4?480:640
  if(tela.width!==lado||tela.height!==lado){tela.width=tela.height=lado;ultimo=-1}
  if(Math.abs(abertura-ultimo)<.003)return;ultimo=abertura
  ctx.clearRect(0,0,lado,lado);ctx.save();ctx.translate(lado*.5,lado*.49);ctx.scale(lado/2,lado/2)
  for(let anel=6;anel>=0;anel--){
   const l=(anel+1)/7,n=3+anel
   for(let i=0;i<n;i++){
    ctx.save();ctx.rotate(i/n*Math.PI*2+anel*2.39996)
    const r=(.22+.67*l)*(.38+.62*abertura)*(1+.065*Math.sin(i*7+anel)),w=.09+.30*l
    const g=ctx.createLinearGradient(0,-r,0,0)
    g.addColorStop(0,'#e16875');g.addColorStop(.16,'#a92143');g.addColorStop(.55,'#74102e');g.addColorStop(1,'#300717');ctx.fillStyle=g
    ctx.beginPath();ctx.moveTo(0,.035);ctx.bezierCurveTo(-w*.9,-r*.24,-w*1.25,-r*.8,-w*.72,-r*.93);ctx.bezierCurveTo(-w*.32,-r*1.04,w*.4,-r*1.07,w*.77,-r*.89);ctx.bezierCurveTo(w*1.14,-r*.65,w*.5,-r*.17,0,.035)
    ctx.fill();ctx.strokeStyle='#eb7c8529';ctx.lineWidth=.003;ctx.stroke();ctx.restore()
   }
  }
  ctx.restore()
 }
}
