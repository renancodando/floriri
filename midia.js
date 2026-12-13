// RNCWEB · Uma pausa escolhida pelo visitante persiste ao alternar abas.
const trilha = document.querySelector('#trilha')
const som = document.querySelector('#som')
let autorizado = false
let pausaManual = false
trilha.volume = 0.52

function sincronizarSom() {
  som.setAttribute('aria-pressed', String(!trilha.paused))
  som.title = trilha.paused ? 'Ouvir a trilha da Dália' : 'Pausar a trilha'
}

function tocarTrilha() {
  if (document.hidden || pausaManual || !trilha.paused) return
  trilha.play().then(() => {
    autorizado = true
  }).catch(sincronizarSom)
}

som.addEventListener('click', () => {
  pausaManual = !trilha.paused
  if (pausaManual) trilha.pause()
  else tocarTrilha()
})
for (const evento of ['playing', 'pause', 'error']) trilha.addEventListener(evento, sincronizarSom)
sincronizarSom()
document.addEventListener('click', evento => {
  if (som.contains(evento.target) || autorizado || pausaManual || evento.target.closest('a')) return
  requestAnimationFrame(() => setTimeout(tocarTrilha, 0))
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) trilha.pause()
  else if (autorizado) tocarTrilha()
})
