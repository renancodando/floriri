// RNCWEB · A faixa é a mesma gravação do filme.
const trilha = document.querySelector('#trilha')
const som = document.querySelector('#som')
const filme = document.querySelector('#filme')
const video = filme.querySelector('video')
const aviso = document.querySelector('#avisoSom')
let continuarMusica = false
let musicaAtiva = false

function atualizarSom() {
  const tocando = !trilha.paused
  som.setAttribute('aria-pressed', tocando)
  som.title = tocando ? 'Pausar trilha' : 'Ouvir trilha'
}

async function ouvir() {
  aviso.textContent = ''
  try {
    await trilha.play()
  } catch (erro) {
    if (erro.name !== 'AbortError') {
      musicaAtiva = false
      aviso.textContent = 'Toque em Som para tentar iniciar a música novamente.'
    }
  }
  atualizarSom()
}

som.onclick = () => {
  musicaAtiva = !musicaAtiva
  if (musicaAtiva) ouvir()
  else trilha.pause()
}
trilha.onplay = trilha.onpause = atualizarSom
trilha.volume = 0.52
atualizarSom()

document.querySelector('#assistir').onclick = () => {
  continuarMusica = musicaAtiva
  trilha.pause()
  filme.showModal()
  video.play().catch(() => video.focus())
}
filme.querySelector('button').onclick = () => filme.close()
filme.onclick = evento => {
  if (evento.target === filme) filme.close()
}
filme.onclose = () => {
  video.pause()
  if (continuarMusica && !document.hidden) ouvir()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    trilha.pause()
    video.pause()
  } else if (musicaAtiva && !filme.open) ouvir()
})
