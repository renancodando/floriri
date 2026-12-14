// RNCWEB · Dália
const loja = {
  whatsapp: '5528992745086',
  frete: 20,
  modeloGuia:'carmim',
  hastes: [8,12,18],
  alturas: [25,35,45],
  tamanhos: ['P','M','G'],
  papeis: ['Marfim','Rosa','Lavanda'],
  cores: ['#fff8ea','#ffcfce','#e6d9ff']
}
const opcoesPadrao = loja.hastes.map((n,i)=>n+' hastes · '+loja.alturas[i]+' cm')
const catalogo = [
  {id: 'carmim',nome:'Carmim', flores:'Rosas vermelhas e amaranto', categoria:'Românticos', fundo:'#f2ced0', cor:'#9e1835', precos:[179,219,279]},
  {id: 'pessego',nome:'Pêssego', flores:'Peônias e ranúnculos', categoria:'Delicados', fundo:'#ffe0c8', cor:'#f0925d', precos:[199,239,299]},
  {id: 'sol',nome:'Sol', flores:'Girassóis e papoulas', categoria:'Vibrantes', fundo:'#ffeab0', cor:'#eaaa16', precos:[119,159,219]},
  {id: 'violeta',nome:'Violeta', flores:'Lilases e delfínios', categoria:'Delicados', fundo:'#e2daf5', cor:'#8261af', precos:[159,199,259]},
  {id: 'brisa',nome:'Brisa', flores:'Copos-de-leite e orquídeas', categoria:'Delicados', fundo:'#e5edcd', cor:'#81924b', precos:[170,210,270]},
  {id: 'aurora',nome:'Aurora', flores:'Dálias e cosmos', categoria:'Vibrantes', fundo:'#ffd7ca', cor:'#ec5166', precos:[149,189,249]},
  {id: 'afeto',nome:'Afeto', flores:'Tulipas cor-de-rosa', categoria:'Românticos', fundo:'#fce3e4', cor:'#e998a6', precos:[149,189,249]},
  {id: 'bordeaux',nome:'Bordeaux', flores:'Anêmonas e rosas marfim', categoria:'Românticos', fundo:'#edd0d7', cor:'#5e1432', precos:[209,249,309]},
  {id: 'ceu',nome:'Céu', flores:'Hortênsias e margaridas', categoria:'Delicados', fundo:'#dae8ff', cor:'#5388c8', precos:[129,169,229]},
]
if(window.RNCAdmin){const d=window.RNCAdmin;loja.whatsapp=d.config.whatsapp;loja.frete=d.config.freteCentavos===null?null:d.config.freteCentavos/100;catalogo.splice(0,catalogo.length,...d.produtos.filter(p=>p.ativo).map(p=>({id:p.id,nome:p.nome,flores:p.descricao,categoria:p.categoria,fundo:p.fundo,cor:p.cor,precos:p.precos.map(n=>n/100),imagem:p.imagem,foto:p.foto})));}
const categorias = ['Todos', ...new Set(catalogo.map(item => item.categoria))]
const numero = n => String(n).padStart(2,'0')
function produto(i,adiar=false) {
 const {id, flores, imagem, foto} = catalogo[i]
 return '<img class="product" draggable="false" loading="lazy" width="418" height="418" '+(adiar?'data-src':'src')+'="'+(foto||'produtos/'+(imagem||id)+'.webp')+'" alt="'+flores+'">'
}
function linkPedido(texto) {
 return 'https://wa.me/'+loja.whatsapp+'?text='+encodeURIComponent(texto)
}

const ocasioes = [
 {nome:'Declarar', categoria:'Românticos', frase:'Entre tantos lugares no mundo, meu preferido é ao seu lado.'},
 {nome:'Agradecer', categoria:'Delicados', frase:'Você fez diferença no meu dia. Que estas flores façam no seu.'},
 {nome:'Celebrar', categoria:'Vibrantes', frase:'Hoje eu queria te lembrar de tudo o que você conquistou. Que orgulho de você!'}
]
