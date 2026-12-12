const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const wrap=x=>(x%catalogo.length+catalogo.length)%catalogo.length
const distancia=x=>wrap(x+catalogo.length/2)-catalogo.length/2
const frames=[]
function loadRose(i){
 const img=new Image()
 img.src='rose/'+i+'.webp'
 frames[i]=img
}
loadRose(0)
loadRose(60)
const step=innerWidth<761?2:1
if(!reduced){
 for(let j=step;j<60;j+=step)loadRose(j)
}
let scrub=null
let resumeAt=0
let held=1
const bloom=$('#bloom')
bloom.onpointerdown=e=>{
 if(reduced)return
 bloom.setPointerCapture(e.pointerId)
 scrub={x:e.clientX,initial:Math.max(0,lastFrame)*step/60}
 held=scrub.initial
 bloom.classList.add('held')
}
bloom.onpointermove=e=>{
 if(scrub)held=clamp(scrub.initial+(e.clientX-scrub.x)/(bloom.clientWidth*.5))
}
bloom.onlostpointercapture=()=>{
 scrub=null
 resumeAt=time()+.5
 bloom.classList.remove('held')
}
const ctx=$('#bloom').getContext('2d'),air=$('#air').getContext('2d')
const pointer=$('#pointer'),dialog=$('dialog'),inside=$('#inside')
let mx=.5,my=.5,moveX=.5,moveY=.5,hover=false,lastFrame=-1
let position=0,target=0,drag=null,moved=false,current=-1

const time=()=>performance.now()/1000
const started=time()
$('#compass').innerHTML=catalogo.map((p,i)=>'<button title="'+p.nome+'" aria-label="'+p.nome+'" style="--hue:'+p.cor+'"></button>').join('')
$('#orbit').innerHTML=catalogo.map((p,i)=>'<button aria-label="'+p.nome+'">'+produto(i)+'</button>').join('')
const petals=Array.from({length:17},(_,i)=>({
 x:(i*.618)%1,y:(i*.37)%1,r:5+(i*19)%18,speed:.024+(i%5)*.008
}))
function drawPetal(x,y,r,a){
 air.save()
 air.translate(x,y)
 air.rotate(a)
 air.scale(r,r*(.28+.68*Math.abs(Math.cos(a*.8))))
 const tint=air.createRadialGradient(-.4,-.2,.04,0,0,1.16)
 tint.addColorStop(0,'#9b0b32')
 tint.addColorStop(.76,'#ee3954')
 tint.addColorStop(1,'#ffab98')
 air.fillStyle=tint
 air.beginPath()
 air.moveTo(-1,0)
 air.bezierCurveTo(-.3,-.44,.62,-1.4,1,-.6)
 air.bezierCurveTo(1.48,.48,.29,1.38,-1,0)
 air.fill()
 air.restore()
}
const behind=$('#silkBack'),front=$('#silkFront')
const silk=createSilk(behind,front)
const engraving=$('#rings')
engrave($('#engraving'))
const paper=$('#paper')
const orbit=$$('#orbit button')
const dots=$$('#compass button')
const heroLines=$$('#hero small, #hero h1 span, #hero .pill')
const storyLines=$$('#story section > *')
const shopUI=$$('.shopbar,#prev,#next,#compass,#dragHint')
const hero=$('#hero'),story=$('#story'),shop=$('#shop')
const stage=$('#stage')
const sectionHeight=()=>$('#journey').offsetHeight
const between=(p,a,b)=>smooth((p-a)/(b-a))
const mix=(a,b,t)=>a+(b-a)*t
const tau=Math.PI*2
let width,height,length,mobile,dialSize,ringWidth
let scrollPos=scrollY, autoScroll=null
let velocity=0
let lastPaint=-1, lastPaper=''
let desiredPosition=0
function sizeStage(){
 width=document.documentElement.clientWidth
 height=stage.offsetHeight
 length=sectionHeight()
 ringWidth=engraving.offsetWidth
 mobile=width<=760&&height>=width
 dialSize=mobile?Math.min(width*.72,height*.415):Math.min(width*.34,height*.5)
 for(const el of orbit){
  el.style.width=dialSize+'px'
  el.style.height=dialSize+'px'
 }
 silk.resize(width,height)
 air.canvas.width=width
 air.canvas.height=height
 lastPaint=-1
}
sizeStage()
window.addEventListener('resize',sizeStage)
function setVisible(el,amount){
 el.style.opacity=amount
 el.style.visibility=amount>.001?'visible':'hidden'
}
function steer(y){
 const distance=Math.abs(y-scrollY)/height
 if(reduced||distance<.015){
  window.scrollTo(0,y)
  scrollPos=y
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
 steer([0,length*.50,length][page])
}
function animateScroll(now,dt){
 if(autoScroll){
  const{from,to,start,duration}=autoScroll
  const s=clamp((now-start)/duration)
  scrollPos=mix(from,to,.5-.5*Math.cos(Math.PI*s))
  window.scrollTo(0,scrollPos)
  if(s===1)autoScroll=null
 }else{
  const destination=Math.min(length,scrollY)
  // Exponential settling is independent of the monitor refresh rate.
  const gap=destination-scrollPos
  scrollPos+=reduced||Math.abs(gap)<.2?gap:gap*(1-Math.exp(-dt*12))
 }
 return clamp(scrollPos/length)
}
function animateAir(t,p,sourceX,sourceY){
 air.clearRect(0,0,width,height)
 if(reduced||p>=1)return
 const wind=Math.sin(Math.PI*p*2)**2
 for(const [i,b] of petals.entries()){
  const a=i*2.4+t*b.speed*7
  const x=(b.x+.09*Math.sin(a)+p*.6+1)%1
  const y=(b.y+t*b.speed+.71*p)%1
  const dist=Math.hypot(x*width-sourceX,y*height-sourceY)
  const fade=between(dist,Math.min(width,height)*.25,Math.min(width,height)*.52)
  const zone=mix(between(x,.34,.6),1-between(x,.4,.65),between(p,.12,.4))
  air.globalAlpha=.79*between(y,0,.14)*fade*(zone+(1-zone)*wind)*(1-between(p,.72,1))
  if(air.globalAlpha>.005)drawPetal(x*width,y*height,b.r*(mobile?.6:.86)*(1+wind*1.25),a)
 }
 air.globalAlpha=1
}
function openRose(t,p){
 const opened=reduced?1:smooth((t-.08)/4.2+p*2)
 const progress=scrub?held:resumeAt?mix(held,1,smooth((time()-resumeAt)/1.8)):opened
 const fraction=60*progress/step
 const base=Math.floor(fraction)*step
 const next=Math.min(base+step,60)
 const blend=fraction%1
 if((lastFrame!==fraction||lastFrame<0)&&frames[base].naturalWidth&&frames[next].naturalWidth){
  ctx.clearRect(0,0,820,820)
  ctx.drawImage(frames[base],0,0)
  if(blend>.001){
   ctx.globalAlpha=blend
   ctx.drawImage(frames[next],0,0)
   ctx.globalAlpha=1
  }
  lastFrame=fraction
  bloom.classList.add('ready')
 }
}
const pigments=catalogo.map(item=>item.fundo.match(/\w\w/g).map(x=>parseInt(x,16)))
function paintText(t,p,show){
 hero.inert=p>.17
 story.inert=p<.34||p>.6
 story.style.pointerEvents=story.inert?'none':'auto'
 setVisible(hero,1-between(p,.18,.25))
 setVisible(story,between(p,.22,.29)*(1-between(p,.68,.75)))
 heroLines.forEach((el,i)=>{
  const k=reduced?1:between(t,i*.105,.96+i*.105)
  const out=between(p,.015+i*.013,.155+i*.017)
  const delta=1-k-out
  el.style.transform='translate3d('+(-out*5)+'vw,'+delta*66+'%,0) rotate('+delta*3+'deg)'
  el.style.opacity=k*(1-out)
 })
 storyLines.forEach((el,i)=>{
  const k=between(p,.235+i*.023,.382+i*.022)
  const out=between(p,.53+i*.016,.655+i*.018)
  el.style.opacity=k*(1-out)
  el.style.transform='translate3d('+((1-k+out)*(mobile?0:46))+'px,'+(1-k-out)*44+'px,0)'
 })
 setVisible($('#scroll'),1-between(p,0,.12))
 setVisible($('#scrub'),reduced?0:1-between(p,0,.12))
 const instruction=scrub?'FLORAÇÃO  '+Math.round(held*100)+'%':'←  ARRASTE A ROSA  →'
 if($('#scrub').textContent!==instruction)$('#scrub').textContent=instruction
 const light=between(p,.68,.89)
 paper.style.opacity=light
 $('header').classList.toggle('light',light>.64)
 shop.classList.toggle('browsing',p>.89)
 shop.inert=p<.89
 shopUI.forEach(el=>setVisible(el,show))
 $('#progress').style.transform='scaleX('+p+')'
}
function paintScene(t,p,arrival,unfold){
 const flight=between(p,.015,.37)
 const dissolve=between(p,.20,.37)
 const sway=reduced?0:Math.sin(t*.85)
 const heroX=mobile?.565:.702
 const heroY=mobile?.735:.555
 const sceneX=mobile?.5:.264
 const sceneY=mobile?.263:.54
 const dialY=mobile?.414:.425
 const s=Math.sin(Math.PI*flight)
 const x=mix(heroX,sceneX,flight)*width+(moveX-.5)*22
 const y=(mix(heroY,sceneY-.03,flight)-.06*s)*height+(moveY-.5)*13+sway*5
 if(dissolve<1){
  openRose(t,p)
  const scale=.965+.125*s-.765*dissolve
  bloom.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(sway*1.5-14*s)+'deg) scale('+scale+')'
 }
 setVisible(bloom,1-dissolve)
 bloom.style.pointerEvents=p>.17?'none':'auto'
 const ringX=mix(x, width*.5,arrival)
 const ringY=mix(y,height*dialY,arrival)
 const diameter=mix(mobile?Math.min(width*1.08,height*.54):Math.min(width*.57,height*.94),dialSize*1.33,arrival)
 const rotation=t*1.9+p*148+position*24
 const ringScale=diameter/ringWidth
 engraving.style.transform='translate3d('+ringX+'px,'+ringY+'px,0) scale('+ringScale+') rotate('+rotation+'deg)'
 engraving.style.opacity=.49+.32*s
 engraving.classList.toggle('ink',p>.798)
 animateAir(t,p,ringX,ringY)
 silk.render(t,flight,unfold,moveX,moveY,position)
 return {sceneX,sceneY,dialY}
}
function updateProduct(index){
 current=index
 const item=catalogo[index]
 $('#count').textContent=numero(index+1)+' / '+numero(catalogo.length)
 $('#caption h2').textContent=item.nome
 $('#caption p').textContent=item.flores
 $('#select').innerHTML='Personalizar · R$ '+item.precos[1]+' <b>→</b>'
 dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',index===i))
}
function paintShop(t,p,arrival,unfold,show,pose){
 const index=wrap(Math.round(position))
 if(index!==current)updateProduct(index)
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
 caption.style.transform='translate3d(0,'+((1-show)*62-shift*38)+'px,0)'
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
function tick(){
 const now=time(),dt=Math.min(.08,now-last)
 last=now
 const t=reduced?5:now-started
 const ease=1-Math.exp(-9*dt)
 moveX=mix(moveX,mx,ease)
 moveY=mix(moveY,my,ease)
 pointer.classList.toggle('dragging',!!drag&&moved)
 const p=animateScroll(now,dt)
 if(!dialog.open&&(!shop.classList.contains('listing')||scrollY<length-2)){
  moveOrbit(dt)
  const listing=shop.classList.contains('listing')
  const show=between(p,.784,.958)
  const arrival=between(p,.57,.915)
  const unfold=between(p,.644,.983)
  if(!reduced||p!==lastPaint||wrap(position)!==current){
   paintText(t,p,show)
   const pose=paintScene(t,p,arrival,unfold)
   paintShop(t,p,arrival,unfold,show,pose)
   lastPaint=p
  }
  if(listing&&scrollY<length-2)closeGridOnReturn()
 }
 pointer.style.transform='translate('+mx*width+'px,'+my*height+'px) rotate('+(-26+Math.sin(t*3)*6)+'deg) scale('+(hover?1.15:.96)+')'
 requestAnimationFrame(tick)
}
$$('[data-page]').forEach(el=>el.onclick=()=>go(+el.dataset.page))
window.addEventListener('pointermove',e=>{
 if(drag)dragMove(e.clientX)
 if(e.pointerType==='touch'){pointer.style.display='none';return}
 mx=e.clientX/innerWidth
 my=e.clientY/innerHeight
 hover=!!e.target.closest('button,a')
 const custom=!reduced&&!e.target.matches('input,textarea')
 document.body.classList.toggle('custom',custom)
 pointer.style.display=custom?'block':'none'
 pointer.style.backgroundImage='url(rose/'+(hover?52:26)+'.webp)'
})
document.addEventListener('pointerdown',e=>{
 if(reduced||e.target.matches('textarea,input'))return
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
 if(reduced)position=next
}
function release(){
 if(!drag)return
 const speed=time()-drag.last<.11?drag.speed:0
 if(moved)target=Math.round(desiredPosition+Math.max(-.44,Math.min(.44,speed*.12)))
 drag=null
}
window.addEventListener('blur',release)
document.documentElement.addEventListener('pointerleave',()=>pointer.style.display='none')
document.addEventListener('keydown',e=>{
 if(dialog.open||$('#theatre').hidden||shop.inert)return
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
 scrollPos=length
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
