const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
const preferenciaMovimento=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=preferenciaMovimento.matches
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const wrap=x=>(x%catalogo.length+catalogo.length)%catalogo.length
const distancia=x=>wrap(x+catalogo.length/2)-catalogo.length/2
const economia=navigator.connection?.saveData||navigator.hardwareConcurrency<=3
let leve=!!economia
let passoRosa=leve?4:innerWidth<761?2:1
let scrub=null
let resumeAt=0
let held=1
const bloom=$('#bloom')
let porTeclado=false
function ajustarAbertura(valor){
 held=clamp(valor)
 lastPaint=-1
 requisitar()
}
function devolverFlor(){
 porTeclado=false
 resumeAt=reduced?0:time()+.5
 bloom.classList.remove('held')
 lastPaint=-1
 requisitar()
}
bloom.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 porTeclado=false
 bloom.setPointerCapture(e.pointerId)
 scrub={x:e.clientX,initial:Math.max(0,lastFrame),largura:bloom.clientWidth}
 ajustarAbertura(scrub.initial)
 bloom.classList.add('held')
}
bloom.onpointermove=e=>{
 if(scrub&&e.isPrimary)ajustarAbertura(scrub.initial+(e.clientX-scrub.x)/(scrub.largura*.5))
}
bloom.onlostpointercapture=()=>{
 scrub=null
 devolverFlor()
}
bloom.onkeydown=e=>{
 const valor=porTeclado?held:lastFrame
 const opcoes={ArrowLeft:valor-.05,ArrowDown:valor-.05,ArrowRight:valor+.05,ArrowUp:valor+.05,Home:0,End:1}
 if(!Object.hasOwn(opcoes,e.key))return
 e.preventDefault()
 porTeclado=true
 ajustarAbertura(opcoes[e.key])
}
bloom.onblur=()=>{if(porTeclado)devolverFlor()}
const rosa=criarRosa(bloom)
const arabesco=$('#arabesco')

const pointer=$('#pointer'),dialog=$('dialog'),inside=$('#inside')
let mx=.5,my=.5,moveX=.5,moveY=.5,hover=false,lastFrame=-1
let position=0,target=0,drag=null,moved=false,current=-1

const time=()=>performance.now()/1000
const started=time()
$('#compass').innerHTML=catalogo.map((p,i)=>'<button title="'+p.nome+'" aria-label="'+p.nome+'" style="--hue:'+p.cor+'"></button>').join('')
$('#orbit').innerHTML=catalogo.map((p,i)=>'<button aria-label="'+p.nome+'">'+produto(i,true)+'</button>').join('')
const engraving=$('#rings')

const paper=$('#paper')
const orbit=$$('#orbit button')
const fotos=orbit.map(el=>el.firstElementChild)
function prepararFlores(indice){
 for(const vizinha of [indice,indice+1,indice-1]){
  const foto=fotos[wrap(vizinha)]
  if(foto.dataset.src){
   foto.src=foto.dataset.src
   delete foto.dataset.src
  }
 }
}
const dots=$$('#compass button')
function prepararCamadas(){
 const telas=['#silkBack','#silkFront','#engraving','#air'].map($)
 const tamanho=Math.min(1350, Math.max(720,Math.round(innerWidth*devicePixelRatio)))
 if(typeof Worker==='undefined'||!telas[0].transferControlToOffscreen||location.protocol==='file:'){
  return criarDesenho(telas,tamanho)
 }
 let motor
 try{motor=new Worker('seda.js')}catch{return criarDesenho(telas,tamanho)}
 const buffers=telas.map(c=>c.transferControlToOffscreen())
 let anterior=-1
 let ocupado=true
 let local
 motor.postMessage({telas:buffers,tamanho},buffers)
 motor.onmessage=()=>{ocupado=false}
 motor.onerror=()=>{
  motor.terminate()
  local=criarDesenho(telas.map(c=>{
    const copia=c.cloneNode()
    c.replaceWith(copia)
    return copia
  }),tamanho)
 }
 return cena=>{
  if(local)return local(cena)
  if(ocupado||(cena.leve&&cena.t-anterior<1/32&&cena.t>anterior))return
  anterior=cena.t
  ocupado=true
  motor.postMessage(cena)
 }
}
let desenharCena=reduced?null:prepararCamadas()
const heroLines=$$('#hero small, #hero h1 span, #atalhos')
const storyLines=$$('#story section > *')
const shopUI=$$('.shopbar,#prev,#next,#compass,#dragHint')
const hero=$('#hero'),story=$('#story'),shop=$('#shop')
const stage=$('#stage')
const sectionHeight=()=>$('#journey').offsetHeight
const between=(p,a,b)=>smooth((p-a)/(b-a))
const mix=(a,b,t)=>a+(b-a)*t

let width,height,length,mobile,dialSize,ringWidth
let scrollPos=scrollY, autoScroll=null
let destinoRolagem=scrollPos
let velocity=0
let lastPaint=-1, lastPaper=''
let desiredPosition=0
function sizeStage(){
 width=document.documentElement.clientWidth
 height=stage.offsetHeight
 const alturaAnterior=length
 length=sectionHeight()
 if(alturaAnterior&&length!==alturaAnterior){
  const antes=scrollPos/alturaAnterior
  stopSteering()
  scrollPos=antes*length
  destinoRolagem=scrollPos
  window.scrollTo(0,scrollPos)
 }
 ringWidth=engraving.offsetWidth
 mobile=getComputedStyle(stage).getPropertyValue('--vertical').trim()==='1'
 dialSize=mobile?Math.min(width*.78,height*.41,Math.max(height*.284,height*.67-218)):Math.min(width*.34,height*.5)
 for(const el of orbit){
  el.style.width=dialSize+'px'
  el.style.height=dialSize+'px'
 }

 lastPaint=-1
}
sizeStage()
window.addEventListener('resize',()=>{sizeStage();requisitar()})
const estaVisivel=opacidade=>opacidade>.001
function setVisible(el,amount){
 const visivel=estaVisivel(amount)
 el.style.opacity=amount
 el.style.visibility=visivel?'visible':'hidden'
 return visivel
}
function steer(y){
 const distance=Math.abs(y-scrollY)/height
 if(reduced||distance<.015){
  window.scrollTo(0,y)
  scrollPos=destinoRolagem=y
  autoScroll=null
  return
 }
 autoScroll={from:scrollY,to:y,start:time(),duration:Math.min(2.45,.75+distance*.78)}
}
function stopSteering(){autoScroll=null}
for(const type of ['wheel','touchstart','pointerdown','keydown']){
 window.addEventListener(type,stopSteering,{passive:true})
}
function go(page){
 requisitar()
 steer([0,length*.50,length][page])
}
function animateScroll(now,dt){
 if(autoScroll){
  const{from,to,start,duration}=autoScroll
  const s=clamp((now-start)/duration)
  scrollPos=mix(from,to,.5-.5*Math.cos(Math.PI*s))
  destinoRolagem=scrollPos
  window.scrollTo(0,scrollPos)
  if(s===1)autoScroll=null
 }else{
  const destination=Math.min(length,destinoRolagem)
  // Exponential settling is independent of the monitor refresh rate.
  const gap=destination-scrollPos
  scrollPos+=reduced||Math.abs(gap)<.2?gap:gap*(1-Math.exp(-dt*12))
 }
 return clamp(scrollPos/length)
}
function openRose(t,p){
 const opened=reduced?held:smooth((t-.08)/4.2+p*2)
 const retorno=resumeAt?smooth((time()-resumeAt)/1.8):1
 const progress=scrub||porTeclado?held:mix(held,opened,retorno)
 if(!scrub&&retorno===1)resumeAt=0
 if(Math.round(lastFrame*100)!==Math.round(progress*100)){
  bloom.setAttribute('aria-valuenow',Math.round(progress*100))
  arabesco.style.strokeDashoffset=1-progress
 }
 lastFrame=progress
 rosa(progress,passoRosa,t,reduced?.5:moveX,reduced?.5:moveY)
}
const pigments=catalogo.map(item=>item.fundo.match(/\w\w/g).map(x=>parseInt(x,16)))
function paintText(p,show){
 setVisible(hero,1-between(p,.18,.25))
 setVisible(story,between(p,.22,.29)*(1-between(p,.68,.75)))
 heroLines.forEach((el,i)=>{
  const out=between(p,.015+i*.013,.155+i*.017)
  const delta=-out
  el.style.transform='translate3d('+(-out*5)+'vw,'+delta*66+'%,0) rotate('+delta*3+'deg)'
  const visivel=setVisible(el,1-out)
  if(el.id==='atalhos'&&hero.inert===visivel)hero.inert=!visivel
 })
 storyLines.forEach((el,i)=>{
  const k=between(p,.235+i*.023,.382+i*.022)
  const out=between(p,.53+i*.016,.655+i*.018)
  const visivel=setVisible(el,k*(1-out))
  if(el.id==='convites'&&story.inert===visivel)story.inert=!visivel
  el.style.transform='translate3d('+((1-k+out)*(mobile?0:46))+'px,'+(1-k-out)*44+'px,0)'
 })
 setVisible($('#scroll'),1-between(p,0,.12))
 setVisible($('#scrub'),1-between(p,0,.12))
 const instruction=scrub||porTeclado?'FLORAÇÃO  '+Math.round(held*100)+'%':width<360?'← ARRASTE →':'←  ARRASTE A ROSA  →'
 if($('#scrub').textContent!==instruction)$('#scrub').textContent=instruction
 const light=between(p,.68,.89)
 paper.style.opacity=light
 $('header').classList.toggle('light',light>.64)
 shopUI.forEach(el=>setVisible(el,show))
 const navegavel=estaVisivel(show)
 if(shop.inert===navegavel)shop.inert=!navegavel
 shop.classList.toggle('browsing',!shop.inert)
 $('#progress').style.transform='scaleX('+p+')'
}
let posicaoAnterior,olharX=.5,olharY=.5
function paintScene(t,p,arrival,unfold){
 const flight=between(p,.015,.37)
 const dissolve=between(p,.20,.37)
 const reposicionar=p!==lastPaint||position!==posicaoAnterior||Math.abs(moveX-olharX)>.0005||Math.abs(moveY-olharY)>.0005
 const heroX=mobile?.556:.725
 const heroY=mobile?.735:.56
 const sceneX=mobile?.5:.264
 const sceneY=mobile?Math.max(.262,.17+62/height):.54
 const dialY=mobile?Math.min(.46,.39+22/height):.425
 const s=Math.sin(Math.PI*flight)
 const x=mix(heroX,sceneX,flight)*width+(moveX-.5)*22
 const y=(mix(heroY,sceneY-.03,flight)-.06*s)*height+(moveY-.5)*13
 if(dissolve<1){
  openRose(t,p)
  const escalaInicial=mobile?.944:Math.min(.965,.89+.075*(width/height-1.23))
  const scale=escalaInicial+.125*s-.765*dissolve
  if(reposicionar)bloom.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(-14*s+(moveX-.5)*3)+'deg) scale('+scale+')'
 }
 if(p!==lastPaint){
  setVisible(bloom,1-dissolve)
  if(bloom.inert!==(p>.17))bloom.inert=p>.17
 }
 const ringX=mix(x, width*.5,arrival)
 const ringY=mix(y,height*dialY,arrival)
 const diameter=mix(mobile?Math.min(width*1.08,height*.54):Math.min(width*.57,height*.94),dialSize*1.33,arrival)
 const rotation=p*148+position*24
 const ringScale=diameter/ringWidth
 if(reposicionar)engraving.style.transform='translate3d('+ringX+'px,'+ringY+'px,0) scale('+ringScale+') rotate('+rotation+'deg)'
 if(p!==lastPaint){
  engraving.style.opacity=.49+.32*s
  engraving.classList.toggle('ink',p>.798)
 }
 if(reposicionar){
  posicaoAnterior=position
  olharX=moveX
  olharY=moveY
 }
 if(!reduced)desenharCena({w:width,h:height,escala:leve?1:devicePixelRatio,t,p,ringX,ringY,flight,unfold,moveX,moveY,position,leve,mobile})
 return {sceneX,sceneY,dialY}
}
function updateProduct(index){
 current=index
 const item=catalogo[index]
 $('#count').textContent=numero(index+1)+' / '+numero(catalogo.length)
 $('#caption h2').textContent=item.nome
 $('#caption p').textContent=item.flores
 $('#select span').textContent='Personalizar · R$ '+item.precos[1]
 dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',index===i))
}
function paintShop(t,p,arrival,unfold,show,pose){
 const index=wrap(Math.round(position))
 if(index!==current)updateProduct(index)
 if(p>.04)prepararFlores(index)
 const base=Math.floor(position)
 const color=pigments[wrap(base)].map((c,j)=>Math.round(mix(c,pigments[wrap(base+1)][j],position-base)))
 const tone='rgb('+color.join(',')+')'
 if(tone!==lastPaper){
  paper.style.setProperty('--petal',tone)
  lastPaper=tone
 }
 const shift=position-Math.round(position)
 const hide=between(Math.abs(shift),.055,.48)
 const caption=$('#caption')
 caption.style.transform='translate3d(0,'+((1-show)*Math.min(height*.025,32)-shift*38)+'px,0)'
 setVisible(caption,(1-hide)*show)
 const {sceneX,sceneY,dialY}=pose
 const centerX=width*mix(sceneX,.5,arrival)
 const centerY=height*mix(sceneY,dialY,arrival)
 const spread=mobile?.75:.382
 const twist=Math.sin(unfold*Math.PI)
 const build=between(p,.207,.44)
 const initialSize=mobile?Math.min(width*.53,height*.24):Math.min(width*.33,height*.62)
 orbit.forEach((el,i)=>{
  const d=distancia(i-position)
  const distance=Math.abs(d)
  const fade=1-between(distance,1.1,1.72)
  if(!fade||!build){
   el.style.visibility='hidden'
   return
  }
  const side=clamp(distance)
  const depth=smooth(side)
  const place=between(p,.218+side*.047,.402+side*.077)
  const drift=reduced?0:Math.sin(t*1.18+i)*.006
  const arc=twist*height*.093*Math.sign(d)*depth
  const offset=initialSize*.33
  const x=centerX+d*mix(offset*place,width*spread,unfold)
  const y=centerY+height*(drift+mix((mobile?.06:.12)*(1-place)-depth*(mobile?.025:.079),depth*.065,unfold))+arc
  const tilt=d*mix(24,10,unfold)+(1-place)*(-21)+twist*9
  const scale=mix(initialSize/dialSize*(1-depth*.19),1-depth*.38,arrival)*(.36+.64*place)
  el.style.zIndex=String(Math.round(16-distance*6))
  setVisible(el,place*fade*(1-depth*.28*unfold))
  el.style.transform='translate3d('+(x-width/2)+'px,'+(y-height/2)+'px,0) rotate('+tilt+'deg) scale('+scale+')'
 })
}
function moveOrbit(dt){
 if(reduced){position=target;velocity=0;return}
 const dest=drag?desiredPosition:target
 const omega=drag?34:10
 const offset=position-dest
 const decay=Math.exp(-omega*dt)
 const impulse=velocity+omega*offset
 position=dest+(offset+impulse*dt)*decay
 velocity=(velocity-omega*impulse*dt)*decay
 if(Math.abs(position-dest)<.0002&&Math.abs(velocity)<.002){
  position=dest
  velocity=0
 }
}
let last=time()
let custoMedio=1/60, proximaAvaliacao=last+1, pendente=0
const painelGuia=$('#guia')
function requisitar(){
 if(!pendente&&!document.hidden)pendente=requestAnimationFrame(tick)
}
function atualizarPonteiro(t){
 pointer.style.transform='translate('+mx*width+'px,'+my*height+'px) rotate('+(-26+Math.sin(t*3)*6)+'deg) scale('+(hover?1.15:.96)+')'
}
function ajustarCusto(dt,agora){
 if(dt>0)custoMedio=mix(custoMedio,Math.min(dt,.06),.08)
 if(agora<proximaAvaliacao)return
 proximaAvaliacao=agora+1.6
 leve=economia||custoMedio>(leve?.020:.026)
 passoRosa=leve?4:mobile?2:1
}
function tick(){
 pendente=0
 if(document.hidden)return
 const now=time(),dt=Math.min(.08,now-last)
 ajustarCusto(dt,now)
 last=now
 const t=reduced?5:now-started
 const ease=1-Math.exp(-9*dt)
 moveX=mix(moveX,mx,ease)
 moveY=mix(moveY,my,ease)
 pointer.classList.toggle('dragging',!!drag&&moved)
 if(painelGuia.open||dialog.open)return
 const p=animateScroll(now,dt)
 if(!shop.classList.contains('listing')||destinoRolagem<length-2||autoScroll){
  moveOrbit(dt)
  const listing=shop.classList.contains('listing')
  const show=between(p,.784,.958)
  const arrival=between(p,.57,.915)
  const unfold=between(p,.644,.983)
  if(!reduced||p!==lastPaint||wrap(position)!==current){
   if(p!==lastPaint)paintText(p,show)
   const pose=paintScene(t,p,arrival,unfold)
   if(p>.02||lastPaint>.02||current<0)paintShop(t,p,arrival,unfold,show,pose)
   lastPaint=p
  }
  if(listing&&destinoRolagem<length-2)closeGridOnReturn()
 if(!reduced||autoScroll)requisitar()
 }
}
window.addEventListener('scroll',()=>{destinoRolagem=scrollY;requisitar()},{passive:true})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  cancelAnimationFrame(pendente)
  pendente=0
  stopSteering()
  release()
 }else requisitar()
})
for(const painel of [dialog,painelGuia])painel.addEventListener('close',requisitar)
preferenciaMovimento.addEventListener('change',()=>{
 reduced=preferenciaMovimento.matches
 if(!reduced&&!desenharCena)desenharCena=prepararCamadas()
 lastPaint=-1
 resumeAt=0
 if(reduced){
  document.body.classList.remove('custom')
  pointer.style.display='none'
 }
 requisitar()
})
$$('[data-page]').forEach(el=>el.onclick=()=>go(+el.dataset.page))
window.addEventListener('pointermove',e=>{
 if(drag)dragMove(e.clientX)
 if(e.pointerType==='touch'){pointer.style.display='none';return}
 mx=e.clientX/innerWidth
 my=e.clientY/innerHeight
 hover=!!e.target.closest('button,a')
 const custom=!painelGuia.open&&!dialog.open&&!reduced&&!e.target.matches('input,textarea')
 document.body.classList.toggle('custom',custom)
 pointer.style.display=custom?'block':'none'
 if(custom)atualizarPonteiro(time())
 pointer.classList.toggle('sobre-controle',hover)
})
document.addEventListener('pointerdown',e=>{
 if(reduced||dialog.open||painelGuia.open||e.target.closest('button,a,textarea,input'))return
 for(let i=0;i<8;i++){
  const petal=document.createElement('i')
  const a=i*.7854
  petal.style.cssText='position:fixed;pointer-events:none;z-index:99;left:'+e.clientX+'px;top:'+e.clientY+'px;width:13px;height:9px;border-radius:80% 0;background:linear-gradient(45deg,#96032c,#ff988c)'
  ;(dialog.open?dialog:document.body).append(petal)
  petal.animate([{transform:'scale(.5)'},{transform:'translate('+Math.cos(a)*85+'px,'+Math.sin(a)*85+'px) rotate(190deg)',opacity:0}],{duration:660,easing:'ease-out'}).onfinish=()=>petal.remove()
 }
})
$('#orbit').onpointerdown=e=>{
 moved=false
 desiredPosition=position
 drag={x:e.clientX,start:position,last:time(),speed:0}
}
function dragMove(x){
 const diff=x-drag.x
 const now=time()
 const next=drag.start-diff/(width*(mobile?.67:.39))
 moved=moved||Math.abs(diff)>5
 drag.speed=mix(drag.speed,(next-desiredPosition)/Math.max(.012,now-drag.last),.52)
 drag.last=now
 desiredPosition=next
 if(reduced){position=next;requisitar()}
}
function release(){
 requisitar()
 if(!drag)return
 const speed=time()-drag.last<.11?drag.speed:0
 if(moved)target=Math.round(desiredPosition+Math.max(-.44,Math.min(.44,speed*.12)))
 drag=null
}
window.addEventListener('blur',release)
document.documentElement.addEventListener('pointerleave',()=>pointer.style.display='none')
document.addEventListener('click',requisitar)
document.addEventListener('keydown',e=>{
 requisitar()
 if(painelGuia.open||dialog.open||$('#theatre').hidden||shop.inert)return
 if(e.key==='ArrowLeft')target--
 if(e.key==='ArrowRight')target++
})
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
orbit.forEach((el,i)=>el.onclick=e=>{
 if(moved&&e.detail)return
 if(i===current)detail(i)
 else target+=distancia(i-target)
})
dots.forEach((dot,i)=>dot.onclick=()=>{target+=distancia(i-target)})
$('#prev').onclick=()=>target--
$('#next').onclick=()=>target++
$('#select').onclick=()=>detail(current)
function grid(tag='Todos'){
 $('#filters').innerHTML=categorias.map(s=>'<button class="choice '+(s===tag?'active':'')+'">'+s+'</button>').join('')
 $$('#filters button').forEach(b=>b.onclick=()=>grid(b.textContent))
 $('#grid').innerHTML=catalogo.map((item,i)=>tag==='Todos'||item.categoria===tag?'<button style="--tone:'+item.fundo+'" data-i="'+i+'">'+produto(i)+'<div class="row"><h3>'+item.nome+'</h3>R$ '+item.precos[1]+'  →</div></button>':'').join('')
 $$('#grid button').forEach((b,i)=>{
  b.onclick=()=>detail(+b.dataset.i)
  if(!reduced)b.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:620,delay:i*45,easing:'cubic-bezier(.23,.72,.25,1)',fill:'backwards'})
 })
}
function changeView(list){
 shop.classList.toggle('listing',list)
 $('#collection').hidden=!list
 $('#theatre').hidden=list
 $('#switch').textContent=list?'◌  Carrossel':'⊞  Ver todos'
 if(list)grid()
}
function closeGridOnReturn(){
 changeView(false)
 if(!reduced)$('#theatre').animate([{opacity:0},{opacity:1}],{duration:460})
}
function photoBounds(){
 const rects=new Map()
 if(shop.classList.contains('listing')){
  $$('#grid button').forEach(el=>rects.set(+el.dataset.i,el.firstElementChild.getBoundingClientRect()))
 }else{
  orbit.forEach((el,i)=>{
   if(el.style.visibility==='visible')rects.set(i,el.getBoundingClientRect())
  })
 }
 return rects
}
function floatBetween(i,from,to){
 const image=document.createElement('div')
 image.className='traveller'
 image.innerHTML=produto(i)
 image.style.width=from.width+'px'
 image.style.left=from.left+'px'
 image.style.top=from.top+'px'
 document.body.append(image)
 const dx=to.left-from.left,dy=to.top-from.top
 const scale=to.width/from.width
 const motion=image.animate([
  {transform:'translate(0,0) scale(1)',opacity:1},
  {transform:'translate('+dx*.52+'px,'+(dy*.5-40)+'px) rotate(-7deg) scale('+mix(1,scale,.5)+')',opacity:1,offset:.5},
  {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:1}
 ],{duration:820,easing:'cubic-bezier(.42,0,.18,1)'})
 motion.onfinish=()=>image.remove()
}
$('#switch').onclick=()=>{
 const show=$('#collection').hidden
 const initial=photoBounds()
 changeView(show)
 window.scrollTo(0,length)
 scrollPos=destinoRolagem=length
 if(show)paintText(1,1)
 if(reduced)return
 const final=photoBounds()
 const panel=show?$('#collection'):$('#theatre')
 const images=show?$$('#grid .product'):orbit.map(el=>el.firstElementChild)
 initial.forEach((bounds,i)=>{
  if(!final.has(i))return
  const end=final.get(i)
  if(end.top>height||bounds.bottom<0||bounds.top>height)return
  floatBetween(i,bounds,end)
  images[i].animate([{opacity:0},{opacity:0,offset:.89},{opacity:1}],{duration:840})
 })
 panel.animate([{opacity:.08},{opacity:1}],{duration:610,easing:'ease-out'})
}
tick()
