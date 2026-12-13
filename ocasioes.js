// RNCWEB · A ocasião seleciona opções do mesmo catálogo usado pela sacola.
const gestos = ocasioes.filter(gesto => catalogo.some(item => item.categoria === gesto.categoria))
const convite = $('#ocasioes')
convite.hidden = !gestos.length

function abrirOcasioes() {
  stopSteering()
  modal(
    '<div id="retrato"></div><div id="legenda" aria-live="polite"><h3></h3><p></p></div>',
    `<small>POR OCASIÃO <i></i> DÁLIA</small>
     <h2>O que você quer <em>dizer?</em></h2>
     <div id="gestos" role="group" aria-label="Intenção">
       ${gestos.map(gesto => '<button>' + gesto.nome + '</button>').join('')}
     </div>
     <div id="sugestoes" role="group" aria-label="Sugestões de buquês no tamanho M"></div>
     <label id="bilhete"><input type="checkbox"><span>Usar esta dedicatória <em></em></span></label>
     <button class="pill" id="escolherSugestao"><span></span><b aria-hidden="true">→</b></button>`,
    '#f6d6d1', 'ocasioes'
  )
  const abas = $$('#gestos button')
  const sugestoes = $('#sugestoes')
  const retrato = $('#retrato')
  const incluir = $('#bilhete input')
  const escolherFlor = $('#escolherSugestao')
  let selecionado, gesto

  function apresentar(indice) {
    if (selecionado === indice) return
    selecionado = indice
    const item = catalogo[indice]
    for (const flor of sugestoes.children) {
      flor.setAttribute('aria-pressed', Number(flor.dataset.indice) === indice)
    }
    retrato.parentElement.style.backgroundColor = item.fundo
    retrato.innerHTML = produto(indice)
    $('#legenda h3').textContent = item.nome
    $('#legenda p').textContent = item.flores
    escolherFlor.firstElementChild.textContent = 'Personalizar ' + item.nome + ' · R$ ' + item.precos[1]
    if (!reduced) {
      retrato.firstElementChild.animate([
        {opacity:0, transform:'translate(9%, 4%) rotate(12deg) scale(.78)'},
        {opacity:1, transform:'none'}
      ], {duration:390, easing:'cubic-bezier(.17,.76,.26,1.15)'})
    }
  }

  function filtrar(indice) {
    if (gesto === gestos[indice]) return
    gesto = gestos[indice]
    abas.forEach((aba, i) => aba.setAttribute('aria-pressed', i === indice))
    incluir.checked = false
    $('#bilhete em').textContent = '“' + gesto.frase + '”'
    sugestoes.innerHTML = catalogo.map((item, i) => item.categoria === gesto.categoria ?
      `<button data-indice="${i}">${produto(i)}<strong>${item.nome}</strong><span>M · R$ ${item.precos[1]}</span></button>`
      : '').join('')
    sugestoes.scrollLeft = 0
    apresentar(Number(sugestoes.firstElementChild.dataset.indice))
  }
  abas.forEach((aba, i) => aba.onclick = () => filtrar(i))
  sugestoes.onclick = evento => {
    const botao = evento.target.closest('button')
    if (botao) apresentar(Number(botao.dataset.indice))
  }
  escolherFlor.onclick = () => detail(selecionado, 1, incluir.checked ? gesto.frase : '')
  filtrar(0)
}
convite.onclick = abrirOcasioes
