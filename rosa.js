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
 varying vec3 normal;
 varying vec3 detalhe;
 vec3 superficie(float u,float v){
  float l=a.w, fase=s*6.2831853;
  float abrir=smoothstep(0.,1.,clamp((abertura-(1.-l)*.16)/(.84+l*.16),0.,1.));
  float ond=sin(tempo*1.35+fase)*.012*qualidade*abrir;
  float alcance=mix(.12+.20*l,.12+.76*l,abrir)*(1.+.075*sin(fase*2.7));
  float r=.025+.075*l+alcance*pow(v,1.32);
  float largura=(.115+.34*l)*pow(max(.00001,sin(3.14159*v)),.36)*pow(max(.001,v),.22);
  largura*=mix(.85,1.,abrir);
  float borda=pow(abs(u),2.6)*pow(v,1.7);
  float ondula=sin(u*9.+fase)*.018*pow(v,5.)+sin(u*4.-fase)*.024*pow(v,3.);
  r+=.055*borda*abrir+ondula+ond*pow(v,2.);
  float z=.065+.16*(1.-l)+(.32+.23*(1.-abrir))*sin(v*1.74);
  z+=v*(.12*(1.-l)-.49*l*abrir)+.25*borda+ondula*.8+.055*u*sin(v*3.14+fase);
  float giro=a.z+(.19+.62*(1.-l))*v+(.17+.08*sin(fase))*v*(1.-abrir);
  float lado=u*largura*(1.+.09*u*sin(fase));
  return vec3(cos(giro)*r-sin(giro)*lado,sin(giro)*r+cos(giro)*lado,z);
 }
 void main(){
  vec3 p=superficie(a.x,a.y);
  vec3 du=superficie(a.x+.002,a.y)-superficie(a.x-.002,a.y);
  vec3 dv=superficie(a.x,min(.99999,a.y+.002))-superficie(a.x,max(.00001,a.y-.002));
  normal=normalize(cross(dv,du));detalhe=vec3(a.x,a.y,a.w);
  float ax=.22+olhar.y*.12,ay=olhar.x*.12;
  vec3 q=vec3(p.x,p.y*cos(ax)-p.z*sin(ax),p.y*sin(ax)+p.z*cos(ax));
  q=vec3(q.x*cos(ay)+q.z*sin(ay),q.y,q.z*cos(ay)-q.x*sin(ay));
  gl_Position=vec4(q.x*.98,q.y*.98+.10,-q.z*.72,1.);
 }`;
 const fragmento=`
 precision mediump float;
 varying vec3 normal;
 varying vec3 detalhe;
 void main(){
  vec3 n=normalize(normal);if(!gl_FrontFacing)n=-n;
  vec3 luz=normalize(vec3(-.46,.64,1.));
  float dif=max(dot(n,luz),0.);
  float contra=max(dot(-n,normalize(vec3(.8,-.3,.6))),0.);
  float u=detalhe.x,v=detalhe.y,l=detalhe.z;
  float vinco=sin(u*42.+sin(v*12.)*1.4)*.022+sin(u*93.+v*26.)*.008;
  float margem=smoothstep(.69,.99,abs(u))*.35+smoothstep(.83,1.,v)*.55;
  float sombra=mix(.39,1.,smoothstep(.08,.68,v));
  vec3 base=mix(vec3(.29,.012,.048),vec3(.59,.021,.079),l*.54+v*.46);
  base=mix(base,vec3(.91,.21,.25),margem*.65);
  float brilho=pow(max(dot(n,normalize(luz+vec3(0.,0.,1.))),0.),19.);
  vec3 cor=base*(.29+.78*dif)*sombra+vec3(.27,.018,.055)*contra*.48;
  cor+=vec3(.22,.083,.064)*brilho+vec3(.13,.025,.018)*margem+vinco;
  gl_FragColor=vec4(max(cor,vec3(.018,.003,.01)),1.);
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
 const aneis=[3,4,5,6,7,8,9]
 const colunas=16,linhas=22
 let numeroPetala=0
 for(let anel=0;anel<aneis.length;anel++){
  const n=aneis[anel],nivel=(anel+.45)/aneis.length
  for(let i=0;i<n;i++){
   const semente=(Math.sin(++numeroPetala*127.1)*43758.5453)%1
   const fase=i/n*Math.PI*2+anel*2.399963+semente*.24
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
 const uniformes=Object.fromEntries(['abertura','tempo','qualidade','olhar'].map(nome=>[nome,gl.getUniformLocation(programa,nome)]))
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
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
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(uniformes.abertura,abertura);gl.uniform1f(uniformes.tempo,tempo);gl.uniform1f(uniformes.qualidade,passo>=4?.4:1);gl.uniform2f(uniformes.olhar,x-.5,y-.5)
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
