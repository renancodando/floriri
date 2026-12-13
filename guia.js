// RNCWEB · O ponto de amarração fica fixo enquanto o leque de hastes se abre.
const guia = $('#guia')
const arranjo = $('#arranjo')
const medida = $('#medida')
const opcoes = $$('#marcas button')
const indiceRosas = catalogo.findIndex(produto => produto.id === loja.modeloGuia)
const modelo = catalogo[indiceRosas]
const motivos = [
  'Cabe em uma mesa de cabeceira ou de trabalho. Um gesto discreto para agradecer ou surpreender no meio do dia.',
  'O tamanho intermediário cabe nos braços e deixa a dedicatória à vista. É a escolha para entregar pessoalmente em um encontro ou aniversário.',
  'A abertura mais ampla ganha presença em recepções e mesas de destaque. Separe um vaso de boca larga para acomodar as hastes.'
]
let tamanho=1
let abertura=1
let anteriorGuia=0
let quadroGuia
let arrastando=null
const hastes=[]
const flores=[]
function montarGuia(){
 if(flores.length)return
 for(let i=0;i<loja.hastes.at(-1);i++){
  const haste=document.createElement('i')
  const flor=document.createElement('i')
  haste.style.setProperty('--folha',i%2?'17deg':'-63deg')
  $('#hastes').append( haste )
  flor.className='corola'
  formarCorola(flor,3)
  $('#flores').append(flor)
  hastes.push(haste)
  flores.push(flor)
 }
}
function desenharLeque(valor){
 const fracao=clamp(valor/2)
 const quantidade=mix(loja.hastes[0],loja.hastes[1],clamp(valor))+clamp(valor-1)*(loja.hastes[2]-loja.hastes[1])
 const largura=arranjo.clientWidth
 for(let i=0;i<flores.length;i++){
  const crescimento=smooth((quantidade-i)*.85)
  const fase=i*2.39996
  const raio=Math.sqrt((i+.45)/quantidade)
  const x=Math.sin(fase)*raio*(.23+.086*fracao)*crescimento
  const y=(.31+.074*fracao+Math.cos(fase)*raio*(.12+.055*fracao))*crescimento
  const angulo=Math.atan2(x,y)
  const altura=Math.hypot(x,y)
  const escala=crescimento*(.96+.1*Math.sin(i*11)-.07*fracao)
  hastes[i].style.transform='rotate('+angulo+'rad) scaleY('+altura/.44+')'
  flores[i].style.transform='translate('+x*largura+'px,'+(.64-y)*largura+'px) rotate('+(fase+angulo*.7)+'rad) scale('+escala+')'
  flores[i].style.zIndex=Math.round(100-60*raio)
 }
 $('#laco').style.transform='scale('+(1+fracao*.24)+') rotate('+(fracao*12-6)+'deg)'
}
function moverGuia(agora){
 const delta=Math.min(70,agora-anteriorGuia)
 anteriorGuia=agora
 const destino=Number(medida.value)
 abertura=mix(abertura,destino,1-Math.exp(-delta*.011))
 if(Math.abs(destino-abertura)<.001)abertura=destino
 desenharLeque(abertura)
 quadroGuia=destino===abertura?0:requestAnimationFrame(moverGuia)
}
function escolher(valor){
 medida.value=valor
 tamanho=Math.round(Number(medida.value))
 opcoes.forEach((botao,i)=>botao.setAttribute('aria-pressed',i===tamanho))
 const descricao=loja.tamanhos[tamanho]+' · '+opcoesPadrao[tamanho]
 $('#descricaoMedida').textContent=descricao
 medida.setAttribute('aria-valuetext',descricao)
 $('#ocasiao').textContent=motivos[tamanho]
 $('#personalizarGuia span').textContent=modelo.nome+' '+loja.tamanhos[tamanho]+' · R$ '+modelo.precos[tamanho]
 if(reduced){
  abertura=+medida.value
  desenharLeque(abertura)
 }else if(!quadroGuia){
  anteriorGuia=performance.now()
  quadroGuia=requestAnimationFrame(moverGuia)
 }
}
function moverDaFlor(e){
 if(arrastando===null)return
 escolher(arrastando.inicio+(e.clientX-arrastando.x)*3/arranjo.clientWidth)
}
arranjo.onpointerdown=e=>{
 arrastando={x:e.clientX,inicio:+medida.value}
 arranjo.setPointerCapture(e.pointerId)
}
arranjo.onpointermove=moverDaFlor
arranjo.onlostpointercapture=()=>{arrastando=null;escolher(tamanho)}
opcoes.forEach((b,i)=>b.onclick=()=>escolher(i))
medida.oninput=()=>escolher(medida.value)
medida.onchange=()=>escolher(tamanho)
medida.onkeydown=evento=>{
 if(!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(evento.key))return
 evento.preventDefault()
 escolher(tamanho+(['ArrowLeft','ArrowDown'].includes(evento.key)?-1:1))
}
const origemGuia=$('#saiba')
origemGuia.hidden=!modelo
function recorteGuia(){
 const caixa=origemGuia.getBoundingClientRect()
 const centro=(caixa.left+caixa.width/2)+'px '+(caixa.top+caixa.height/2)+'px'
 return [{clipPath:'circle(0px at '+centro+')'},{clipPath:'circle(150vmax at '+centro+')'}]
}
origemGuia.onclick=()=>{
 if(guia.open)return
 stopSteering()
 guia.showModal()
 guia.scrollTop=0
 montarGuia()
 abertura=0
 desenharLeque(0)
 escolher(tamanho)
 if(!reduced)guia.animate(recorteGuia(),{duration:870,easing:'cubic-bezier(.24,.64,.24,1)'})
}
function fecharGuia(){
 if(reduced)return guia.close()
 if(guia.dataset.saindo)return
 guia.dataset.saindo='1'
 guia.animate(recorteGuia(),{direction:'reverse',duration:570,easing:'ease-in-out'}).onfinish=()=>guia.close()
}
$('#voltar').onclick=fecharGuia
guia.oncancel=evento=>{evento.preventDefault();fecharGuia()}
guia.onclose=()=>{
 delete guia.dataset.saindo
 cancelAnimationFrame(quadroGuia)
 quadroGuia=0
}
$('#personalizarGuia').onclick=()=>{
 if(guia.dataset.saindo)return
 guia.close()
 detail(indiceRosas,tamanho)
}
window.addEventListener('resize',()=>{if(guia.open)desenharLeque(abertura)})
