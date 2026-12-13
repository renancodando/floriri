// RNCWEB · A borda e o miolo respondem separadamente à tensão do toque.
const botoesElastico = '#ocasioes, .fita, .pill, .choice, #marcas button, #prev, #next, #switch, #voltar, nav button, #basket, #close, #edit, #scroll, .cart button, .swatch'
const molas = new Map()
let animacaoBotoes = 0

function alvoBotao(evento) {
  return evento.target.closest?.(botoesElastico)
}

function tensionar(botao, x, y, pressao) {
  if (!botao || reduced) return
  let mola = molas.get(botao)
  if (!mola) {
    mola = {x:0,y:0,p:0,vx:0,vy:0,vp:0,tempo:performance.now()}
    molas.set(botao,mola)
  }
  mola.destino = {x,y,p:pressao}
  if (!animacaoBotoes) animacaoBotoes=requestAnimationFrame(atualizarMolas)
}

function atualizarMolas(agora) {
  animacaoBotoes=0
  for (const [botao,mola] of molas) {
    if (!botao.isConnected || reduced) {
      molas.delete(botao)
      botao.removeAttribute('data-tensao')
      continue
    }
    const dt=Math.min(.032,Math.max(0,(agora-mola.tempo)/1000))
    mola.tempo=agora
    let energia=0
    for(const eixo of ['x','y','p']){
      const v='v'+eixo
      const diferenca=mola.destino[eixo]-mola[eixo]
      mola[v]=(mola[v]+diferenca*610*dt)*Math.exp(-18*dt)
      mola[eixo]+=mola[v]*dt
      energia+=Math.abs(diferenca)+Math.abs(mola[v])*.04
    }
    const {x,y,p}=mola
    botao.dataset.tensao=''
    botao.style.setProperty('--desvio-x',x.toFixed(3))
    botao.style.setProperty('--desvio-y',y.toFixed(3))
    botao.style.setProperty('--pressao',p.toFixed(3))
    if(energia>.003){
      if(!animacaoBotoes)animacaoBotoes=requestAnimationFrame(atualizarMolas)
    }else if(!mola.destino.p&&!mola.destino.x&&!mola.destino.y){
      molas.delete(botao)
      botao.removeAttribute('data-tensao')
      for(const propriedade of ['--desvio-x','--desvio-y','--pressao'])botao.style.removeProperty(propriedade)
    }
  }
}

function reagir(evento){
  const botao=alvoBotao(evento)
  if(!botao||reduced)return
  const caixa=botao.getBoundingClientRect()
  const x=clamp((evento.clientX-caixa.left)/caixa.width)*2-1
  const y=clamp((evento.clientY-caixa.top)/caixa.height)*2-1
  tensionar(botao,x,y,evento.buttons?1:.24)
}

function soltar(evento){
  const botao=alvoBotao(evento)
  if(!botao||botao.contains(evento.relatedTarget))return
  tensionar(botao,0,0,0)
}
document.addEventListener('pointermove',reagir,{passive:true})
document.addEventListener('pointerdown',reagir,{passive:true})
document.addEventListener('pointerout',soltar)
document.addEventListener('pointerup',soltar)
document.addEventListener('pointercancel',soltar)
document.addEventListener('focusin',evento=>{
  if(evento.target.matches(':focus-visible'))tensionar(alvoBotao(evento),.22,0,.37)
})
document.addEventListener('focusout',soltar)
window.addEventListener('blur',()=>{
  for(const botao of molas.keys())tensionar(botao,0,0,0)
})


function percorrerPetalas(camadas,desenhar){
  for(let anel=0;anel<camadas;anel++){
    const petalas=anel===0?10:anel===1?7:5
    for(let i=0;i<petalas;i++){
      desenhar(i*360/petalas+anel*26,1-anel*.28+.06*Math.sin(i*7.4),8*i+anel*36)
    }
  }
}
function formarCorola(elemento,camadas=2) {
  const grupo=document.createDocumentFragment()
  percorrerPetalas(camadas,(angulo,raio,atraso)=>{
    const petala=document.createElement('span')
    petala.style.setProperty('--angulo',angulo+'deg')
    petala.style.setProperty('--raio',raio)
    petala.style.setProperty('--atraso',atraso+'ms')
    grupo.append(petala)
  })
  elemento.append(grupo)
}
formarCorola($('.selo .corola'))
formarCorola($('#pointer .corola'),3)
