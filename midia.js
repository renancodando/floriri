const trilha = document.querySelector('#trilha')
const gestosMusica = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']
let musicaIniciada = false

trilha.volume = 0.52

function confirmarMusica() {
  musicaIniciada = true
  for (const gesto of gestosMusica) {
    document.removeEventListener(gesto, iniciarMusica, true)
  }
}

function iniciarMusica() {
  if (musicaIniciada || document.hidden) return
  trilha.play().then(confirmarMusica).catch(() => {})
}

trilha.addEventListener('playing', confirmarMusica, { once: true })
for (const gesto of gestosMusica) {
  document.addEventListener(gesto, iniciarMusica, { capture: true, passive: true })
}
document.addEventListener('visibilitychange', iniciarMusica)
window.addEventListener('pageshow', iniciarMusica)
iniciarMusica()
