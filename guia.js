// RNCWEB · O ponto de amarração fica fixo enquanto o leque de hastes se abre.
const guia = $('#guia')
const arranjo = $('#arranjo')
const medida = $('#medida')
const opcoes = $$('#marcas button')
const indiceRosas = catalogo.findIndex((produto) => produto.id === loja.modeloGuia)
const modelo = catalogo[indiceRosas]
const motivos = [
  'Cabe em uma mesa de cabeceira ou de trabalho. Um gesto discreto para agradecer ou surpreender no meio do dia.',
  'O tamanho intermediário cabe nos braços e deixa a dedicatória à vista. É a escolha para entregar pessoalmente em um encontro ou aniversário.',
  'A abertura mais ampla ganha presença em recepções e mesas de destaque. Separe um vaso de boca larga para acomodar as hastes.',
]
let tamanho = 1
let abertura = 1
let anteriorGuia = 0
let quadroGuia = 0
let arrastando = null
let transicaoGuia
let valorDesenhado
const hastes = []
const laco = $('#laco')
const telaFlores = $('#flores')
const pintura = telaFlores.getContext('2d')
const corolas = []

// As pétalas são desenhadas uma única vez. No arraste, só mudam as poses.
function desenharCorola(tons) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = 256
  const ctx = tela.getContext('2d')
  ctx.translate(128, 128)
  const sombra = ctx.createRadialGradient(0, 8, 64, 0, 8, 117)
  sombra.addColorStop(0, '#23071599')
  sombra.addColorStop(1, '#23071500')
  ctx.fillStyle = sombra
  ctx.fillRect(-128, -128, 256, 256)
  const tinta = ctx.createRadialGradient(16, -20, 12, 10, -22, 95)
  tons.forEach((tom, i) => tinta.addColorStop([0, 0.51, 0.86, 1][i], tom))
  ctx.fillStyle = tinta
  ctx.strokeStyle = '#ffb9a47a'
  ctx.lineWidth = 1.4
  percorrerPetalas(3, (angulo, raio) => {
    ctx.save()
    ctx.rotate((angulo * Math.PI) / 180)
    ctx.scale(raio, raio)
    ctx.transform(1, 0, -0.27, 1, 0, 0)
    ctx.beginPath()
    ctx.moveTo(-6, 0)
    ctx.bezierCurveTo(-52, -6, -65, -103, -4, -110)
    ctx.bezierCurveTo(67, -123, 42, -15, -6, 0)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  })
  return tela
}

function montarGuia() {
  if (hastes.length || !modelo) return
  corolas.push(
    desenharCorola(['#520720', '#941234', '#e5455c', '#ff998c']),
    desenharCorola(['#43051f', '#84102e', '#d83650', '#ff9786']),
    desenharCorola(['#380519', '#730d29', '#bd2b46', '#f98177']),
  )
  const grupo = document.createDocumentFragment()
  for (let i = 0; i < loja.hastes.at(-1); i++) {
    const haste = document.createElement('i')
    haste.style.setProperty('--folha', i % 2 ? '17deg' : '-63deg')
    grupo.append(haste)
    const fase = i * 2.39996
    hastes.push({
      haste,
      fase,
      sen: Math.sin(fase),
      cos: Math.cos(fase),
      escala: 0.96 + 0.1 * Math.sin(i * 11),
    })
  }
  $('#hastes').append(grupo)
}
function desenharLeque(valor) {
  const fracao = clamp(valor / 2)
  const quantidade =
    mix(loja.hastes[0], loja.hastes[1], clamp(valor)) + clamp(valor - 1) * (loja.hastes[2] - loja.hastes[1])
  if (valorDesenhado === valor) return
  valorDesenhado = valor
  const lado = telaFlores.width
  pintura.clearRect(0, 0, lado, lado)
  for (let i = hastes.length - 1; i >= 0; i--) {
    const { haste, fase, sen, cos, escala } = hastes[i]
    const crescimento = smooth((quantidade - i) * 0.85)
    if (!crescimento) {
      haste.style.visibility = 'hidden'
      continue
    }
    haste.style.visibility = 'visible'
    const raio = Math.sqrt((i + 0.45) / quantidade)
    const x = sen * raio * (0.23 + 0.086 * fracao) * crescimento
    const y = (0.31 + 0.074 * fracao + cos * raio * (0.12 + 0.055 * fracao)) * crescimento
    const angulo = Math.atan2(x, y)
    haste.style.transform = 'rotate(' + angulo + 'rad) scaleY(' + Math.hypot(x, y) / 0.44 + ')'
    const diametro = lado * 0.256 * crescimento * (escala - 0.07 * fracao)
    pintura.save()
    pintura.translate((0.5 + x) * lado, (0.64 - y) * lado)
    pintura.rotate(fase + angulo * 0.7)
    pintura.drawImage(
      corolas[i % 3 === 0 ? 0 : i % 4 === 1 ? 2 : 1],
      -diametro / 2,
      -diametro / 2,
      diametro,
      diametro,
    )
    pintura.restore()
  }
  laco.style.transform = 'scale(' + (1 + fracao * 0.24) + ') rotate(' + (fracao * 12 - 6) + 'deg)'
}
function moverGuia(agora) {
  const delta = Math.min(70, agora - anteriorGuia)
  anteriorGuia = agora
  const destino = Number(medida.value)
  abertura = mix(abertura, destino, 1 - Math.exp(-delta * 0.011))
  if (Math.abs(destino - abertura) < 0.001) abertura = destino
  desenharLeque(abertura)
  quadroGuia = destino === abertura ? 0 : requestAnimationFrame(moverGuia)
}
function escolher(valor) {
  medida.value = valor
  const proximo = Math.round(Number(medida.value))
  if (tamanho !== proximo || !medida.hasAttribute('aria-valuetext')) {
    tamanho = proximo
    opcoes.forEach((botao, i) => botao.setAttribute('aria-pressed', i === tamanho))
    const descricao = loja.tamanhos[tamanho] + ' · ' + opcoesPadrao[tamanho]
    $('#descricaoMedida').textContent = descricao
    medida.setAttribute('aria-valuetext', descricao)
    $('#ocasiao').textContent = motivos[tamanho]
    $('#personalizarGuia span').textContent =
      modelo.nome + ' ' + loja.tamanhos[tamanho] + ' · R$ ' + modelo.precos[tamanho]
  }
  if (reduced || !guia.open) {
    abertura = +medida.value
    desenharLeque(abertura)
  } else if (!quadroGuia && abertura !== +medida.value) {
    anteriorGuia = performance.now()
    quadroGuia = requestAnimationFrame(moverGuia)
  }
}
function moverDaFlor(e) {
  if (arrastando === null) return
  escolher(arrastando.inicio + ((e.clientX - arrastando.x) * 3) / arrastando.largura)
}
arranjo.onpointerdown = (e) => {
  arrastando = { x: e.clientX, inicio: +medida.value, largura: arranjo.clientWidth }
  arranjo.setPointerCapture(e.pointerId)
}
arranjo.onpointermove = moverDaFlor
arranjo.onlostpointercapture = () => {
  arrastando = null
  escolher(tamanho)
}
opcoes.forEach((b, i) => (b.onclick = () => escolher(i)))
medida.oninput = () => escolher(medida.value)
medida.onchange = () => escolher(tamanho)
medida.onkeydown = (evento) => {
  if (!['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(evento.key)) return
  evento.preventDefault()
  escolher(tamanho + (['ArrowLeft', 'ArrowDown'].includes(evento.key) ? -1 : 1))
}
const origemGuia = $('#saiba')
origemGuia.hidden = !modelo
const posesGuia = [
  { opacity: 0.22, transform: 'translateY(10px)' },
  { opacity: 1, transform: 'none' },
]

function prepararGuia() {
  if (!modelo || guia.open) return
  montarGuia()
  const lado = Math.round(
    Math.min(1080, innerHeight * 0.77 * devicePixelRatio, innerWidth * devicePixelRatio),
  )
  if (telaFlores.width !== lado) {
    telaFlores.width = telaFlores.height = lado
    valorDesenhado = undefined
  }
  if (valorDesenhado !== tamanho) escolher(tamanho)
}
function anteciparGuia() {
  if (window.requestIdleCallback) requestIdleCallback(prepararGuia, { timeout: 800 })
  else setTimeout(prepararGuia, 180)
}
window.addEventListener('scroll', anteciparGuia, { once: true, passive: true })
origemGuia.addEventListener('pointerenter', prepararGuia, { once: true })
origemGuia.addEventListener('focus', prepararGuia, { once: true })
origemGuia.onclick = () => {
  if (guia.open) return
  stopSteering()
  prepararGuia()
  guia.showModal()
  guia.scrollTop = 0
  if (!reduced) {
    transicaoGuia = guia.animate(posesGuia, { duration: 210, easing: 'cubic-bezier(.16,.82,.23,1)' })
  }
}
function fecharGuia() {
  if (guia.dataset.saindo) return
  if (reduced || transicaoGuia?.playState === 'running') return guia.close()
  guia.dataset.saindo = '1'
  transicaoGuia = guia.animate(posesGuia, { direction: 'reverse', duration: 140, easing: 'ease-out' })
  transicaoGuia.onfinish = () => guia.close()
}
$('#voltar').onclick = fecharGuia
guia.oncancel = (evento) => {
  evento.preventDefault()
  fecharGuia()
}
guia.onclose = () => {
  transicaoGuia?.cancel()
  transicaoGuia = null
  delete guia.dataset.saindo
  cancelAnimationFrame(quadroGuia)
  quadroGuia = 0
  arrastando = null
}
$('#personalizarGuia').onclick = () => {
  if (guia.dataset.saindo) return
  guia.close()
  detail(indiceRosas, tamanho)
}
