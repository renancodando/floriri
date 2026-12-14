function lerSacola(){
 try{
 const historico=JSON.parse(sessionStorage.getItem('dalia')||'[]')
 const antigas=['carmim', 'pessego', 'sol', 'violeta', 'brisa', 'aurora', 'afeto', 'bordeaux', 'ceu']
 return historico.flatMap(linha=>{
  const i=catalogo.findIndex(item=>item.id===(linha.id??antigas[linha.i]))
  if(i<0||!loja.tamanhos[linha.size]||!Number.isSafeInteger(linha.qty)||linha.qty<1)return []
  return [{...linha,i,id:catalogo[i].id,price:catalogo[i].precos[linha.size]}]
 })
 }catch{return []}
}
let cart=lerSacola()
let cep='',date='',pickup=false
function update(){
 try{sessionStorage.setItem('dalia',JSON.stringify(cart))}catch{/* A sacola continua disponível na memória. */}
 $('#basket span').textContent=cart.reduce((sum,p)=>sum+p.qty,0)
}
update()
function modal(left,right,color='#f6d6d1',etapa=''){
 dialog.dataset.etapa=etapa
 inside.innerHTML='<div class="visual" style="background:'+color+'">'+left+'</div><div class="form">'+right+'</div>'
 bordarBotoes(inside)
 dialog.setAttribute('aria-label',$('.form h2').textContent)
 dialog.append(pointer)
 pointer.style.display="none"
 if(!dialog.open){
  dialog.showModal()
  if(!reduced)dialog.animate([{opacity:.05,transform:'translateY(45px) scale(.92)'},{opacity:1,transform:'none'}],{duration:310,easing:'cubic-bezier(.2,.72,.24,1)'})
 }
 dialog.scrollTop=0
 if(reduced)return
 const easing='cubic-bezier(.2,.77,.22,1)'
 const visual=$('.visual')
 const picture=$('.visual .product')
 const from=sourceBounds
 sourceBounds=null
 if(from&&picture){
  const to=picture.getBoundingClientRect()
  const x=from.left-to.left+(from.width-to.width)/2
  const y=from.top-to.top+(from.height-to.height)/2
  picture.animate([{transform:'translate('+x+'px,'+y+'px) scale('+from.width/to.width+')'},{}],{duration:520,easing})
  visual.animate([{clipPath:'circle(12% at 50% 50%)'},{clipPath:'circle(80% at 50% 50%)'}],{duration:460,easing})
 }else{
  visual.animate([{opacity:.32,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:660,easing})
 }
 $$('.form > *').forEach((child,index)=>{
  child.animate([{opacity:0,transform:'translate3d(0,20px,0)'},{opacity:1,transform:'none'}],{duration:320,delay:18*index,fill:'backwards',easing})
 })
}
function closePanel(){
 if(reduced)return dialog.close()
 if(dialog.dataset.closing)return
 dialog.dataset.closing='1'
 const hide=dialog.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(28px) scale(.975)'}],{duration:320,easing:'ease-in-out'})
 hide.onfinish=()=>{
  delete dialog.dataset.closing
  dialog.close()
 }
}
$('#close').onclick=closePanel
dialog.oncancel=e=>{e.preventDefault();closePanel()}
dialog.onclose=()=>document.body.append(pointer)
dialog.onclick=e=>{if(e.target===dialog)closePanel()}
const sizes=loja.tamanhos
let sourceBounds=null
function cabecalhoPedido(etapa) {
 const nomes=['Personalizar','Sacola','Revisão']
 return '<div class="passos" aria-label="Etapas do pedido">'+nomes.map((nome,i)=>
   '<span '+(etapa===i?'aria-current="step"':i<etapa?'class="feito"':'')+'>'+nome+'</span>'
 ).join('')+'</div>'
}
function cartao(){
 return '<div class="note"><i class="marca-rosa corola" aria-hidden="true"></i><span></span><em>Dália</em></div>'
}

function detail(i,tamanhoInicial=1,dedicatoria=''){
 if(shop.classList.contains('listing') && scrollY<length){
  window.scrollTo(0,length)
  scrollPos=destinoRolagem=length
 }
 const source=$('#retrato .product')|| (shop.classList.contains('listing')?$('#grid button[data-i="'+i+'"] .product'):orbit[i])
 if(source&&!reduced)sourceBounds=source.getBoundingClientRect()
 const item=catalogo[i]
 let size=tamanhoInicial
 const papers=loja.papeis
 const colors=loja.cores
 let paper=0
 const price=()=>item.precos[size]
 const dims=item.dimensoes||opcoesPadrao
 const vitrine=produto(i)+
  '<div id="prever" role="group" aria-label="Visualização"><button>Buquê</button><button>Cartão</button></div>'
 modal(vitrine,cabecalhoPedido(0)+
  '<div><h2>'+item.nome+'</h2><p>'+item.flores+'</p></div>'+
  '<div class="medidas"><div class="row"><strong>Tamanho</strong><span id="height" aria-live="polite"></span></div>'+
  '<div id="sizes" role="group" aria-label="Tamanho do buquê">'+sizes.map((s,j)=>
   '<button class="choice"><strong>'+s+'</strong><span>R$ '+item.precos[j]+'</span></button>').join('')+'</div></div>'+
  '<div class="papelaria"><div id="papers"><span>Cartão · Marfim</span>'+papers.map((name,k)=>
   '<button aria-label="'+name+'" class="swatch" style="--swatch:'+colors[k]+'"></button>').join('')+'</div>'+
  '<textarea aria-label="Dedicatória" maxlength="160" placeholder="Sua dedicatória (opcional)"></textarea><output id="letras"></output></div>'+
  '<button class="pill" id="add"><span></span><b>+</b></button>',item.fundo,'personalizar')
 const note=$('textarea')
 note.value=dedicatoria
 const pic=$('.visual .product')
 const visual=$('#inside .visual')
 const botoesPrevia=$$('#prever button')
 visual.insertAdjacentHTML('beforeend',cartao())
 const previa=visual.querySelector('.note')
 formarCorola(previa.querySelector('.marca-rosa'),3)
 function escrever(){
  previa.style.backgroundColor=colors[paper]
  previa.querySelector(':scope > span').textContent=note.value||'Com carinho…'
  $('#letras').textContent=note.value.length+' / '+note.maxLength
 }
 function visualizar(cartaoAtivo){
  const anterior=visual.dataset.modo
  const modo=cartaoAtivo?'cartao':'buque'
  if(modo===anterior)return
  visual.dataset.modo=modo
  botoesPrevia.forEach((b,j)=>b.setAttribute('aria-pressed',j===Number(cartaoAtivo)))
  if(anterior&&!reduced){
   const alvo=cartaoAtivo?previa:pic
   alvo.animate([{opacity:.1,translate:'0 14px',rotate:cartaoAtivo?'9deg':'-8deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:360,easing:'cubic-bezier(.2,.8,.23,1)'})
  }
 }
 botoesPrevia.forEach((b,j)=>b.onclick=()=>visualizar(j===1))
 function resize(){
  $$('#sizes button').forEach((b,j)=>{
   b.classList.toggle('active',j===size)
   b.setAttribute('aria-pressed',j===size)
  })
  $('#height').textContent=dims[size]
  pic.style.transform='scale('+(.76+size*.14)+') rotate('+(size-1)*7+'deg)'
  $('#add span').textContent='Adicionar à sacola · R$ '+price()
 }
 $$('#sizes button').forEach((b,j)=>b.onclick=()=>{size=j;resize();visualizar(false)})
 $$('.swatch').forEach((b,k)=>{
  b.setAttribute('aria-pressed',k===0)
  b.onclick=()=>{
   paper=k
   $$('.swatch').forEach((el,j)=>el.setAttribute('aria-pressed',j===paper))
   $('#papers span').textContent='Cartão · '+papers[k]
   escrever()
   visualizar(true)
  }
 })
 note.oninput=()=>{escrever();visualizar(true)}
 note.onfocus=()=>visualizar(true)
 escrever()
 resize()
 visualizar(false)
 $('#add').onclick=()=>{
  const msg=note.value.trim()
  const same=cart.find(p=>p.i===i&&p.size===size&&p.msg===msg&&p.paper===papers[paper])
  if(same)same.qty++
  else cart.push({id:item.id,i,size,price:price(),paper:papers[paper],color:colors[paper],msg,qty:1})
  update()
  bag()
 }
}
$('#basket').onclick=bag
function bag(){
 if(!cart.length){
  modal(produto(0),'<h2>Sacola vazia</h2><button class="pill" id="find">Escolher flores <b>→</b></button>')
  $('#find').onclick=()=>{dialog.close();go(2)}
  return
 }
 const subtotal=()=>cart.reduce((sum,p)=>sum+p.price*p.qty,0)
 const fee=()=>pickup?0:/^[0-9]{8}$/.test(cep)?loja.frete:null
 modal(produto(cart[0].i),cabecalhoPedido(1)+'<h2>Sua sacola</h2><div class="cart">'+cart.map(p=>'<div class="row">'+produto(p.i)+'<span>'+catalogo[p.i].nome+' · '+sizes[p.size]+'</span><div><button aria-label="Diminuir">−</button><output>'+p.qty+'</output><button aria-label="Aumentar">+</button></div><strong>R$ '+p.qty*p.price+'</strong></div>').join('')+'</div><div class="envio"><button class="choice" id="delivery">Entrega</button> <button class="choice" id="pickup">Retirada</button></div><div class="row destino"><label id="zip">CEP<input inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"></label><label>Data<input type="date"></label></div><p id="shipping" aria-live="polite"></p><button class="pill" id="review"><span></span><b>→</b></button><p id="error" role="alert" hidden></p>',catalogo[cart[0].i].fundo,'sacola')
 $$('.cart button').forEach((b,i)=>b.onclick=()=>{
  const j=Math.floor(i/2)
  cart[j].qty+=i%2?1:-1
  if(!cart[j].qty){
   cart.splice(j,1)
   update()
   bag()
   return
  }
  update()
  const linha=b.closest('.row')
  linha.querySelector('output').textContent=cart[j].qty
  linha.querySelector('strong').textContent='R$ '+cart[j].price*cart[j].qty
  calculate()
 })
 const field=$('#zip input'),day=$('input[type=date]')
 day.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
 day.value=date
 day.oninput=()=>date=day.value
 function calculate(){
  field.value=cep.replace(/^(\d{5})(\d+)/,'$1-$2')
  $('#zip').hidden=pickup
  $('#pickup').setAttribute('aria-pressed',pickup)
  $('#delivery').setAttribute('aria-pressed',!pickup)
  $('#pickup').classList.toggle('active',pickup)
  $('#delivery').classList.toggle('active',!pickup)
  $('#shipping').textContent=pickup?'Retirada gratuita no ateliê':fee()===null?(/^[0-9]{8}$/.test(cep)?'Frete a confirmar':'Digite o CEP para simular o frete'):'Frete simulado em São Paulo · R$ '+loja.frete
  $('#review span').textContent=fee()===null?'Revisar · R$ '+subtotal()+' + frete':'Revisar pedido · R$ '+(subtotal()+fee())
  $('#error').hidden=true
 }
 field.oninput=()=>{cep=field.value.replace(/\D/g,'').slice(0,8);calculate()}
 $('#delivery').onclick=()=>{pickup=false;calculate()}
 $('#pickup').onclick=()=>{pickup=true;calculate()}
 calculate()
 $('#review').onclick=()=>{
  if((!pickup&&!/^[0-9]{8}$/.test(cep))||!date||!day.checkValidity()){
   $('#error').textContent=!pickup&&!/^[0-9]{8}$/.test(cep)?'Informe um CEP de oito dígitos.':'Escolha uma data a partir de hoje.'
   $('#error').hidden=false
   ;(!pickup&&!/^[0-9]{8}$/.test(cep)?field:day).focus()
   return
  }
  const entrega=(pickup?'Retirada':'Entrega no CEP '+field.value)+' em '+date.split('-').reverse().join('/')
  const itens=cart.map(p=>({
   nome:p.qty+' × '+catalogo[p.i].nome+' ('+sizes[p.size]+')',
   preco:'R$ '+p.price*p.qty,
   bilhete:p.msg?'Cartão '+p.paper+': '+p.msg:''
  }))
  const frete=fee()===null?'a confirmar':'R$ '+fee()
  const total=fee()===null?'a confirmar':'R$ '+(subtotal()+fee())
  const text=['Olá, Dália! Quero confirmar meu pedido.',
   ...itens.map(item=>item.nome+' · '+item.preco+(item.bilhete?'\n'+item.bilhete:'')),
   entrega,'Frete '+frete+' · Total '+total
  ].join('\n')
  modal(cartao(),cabecalhoPedido(2)+'<h2>Tudo certo?</h2><div id="summary"></div><button id="edit">Editar sacola</button><a target="_blank" rel="noopener" class="pill">Abrir WhatsApp <b>→</b></a><p>Confira a mensagem no WhatsApp antes de enviar. O ateliê confirma a disponibilidade.</p>',catalogo[cart[0].i].fundo,'revisao')
  formarCorola($('.marca-rosa'),3)
  $('.note').style.background=cart.find(p=>p.msg)?.color||'#fff8ea'
  $('.note > span').textContent=cart.find(p=>p.msg)?.msg||'Com carinho, Dália'
  const resumo=$('#summary')
  function linha(rotulo,valor){
   const faixa=document.createElement('div')
   faixa.className='row'
   const titulo=document.createElement('span')
   titulo.textContent=rotulo
   const preco=document.createElement('strong')
   preco.textContent=valor
   faixa.append(titulo,preco)
   resumo.append(faixa)
  }
  for(const item of itens){
   linha(item.nome,item.preco)
   if(item.bilhete){
    const bilhete=document.createElement('p')
    bilhete.textContent=item.bilhete
    resumo.append(bilhete)
   }
  }
  linha(entrega,'')
  linha('Frete',frete)
  linha('Total',total)
  $('#edit').onclick=bag
  const acao=$('dialog a'); acao.href='#'; acao.textContent='Finalizar pedido'; acao.onclick=async e=>{e.preventDefault(); try { const {abrirCheckout}=await import('./rnc-checkout.js'); abrirCheckout({texto:text,telefone:loja.whatsapp,centavos:fee()===null?null:Math.round((subtotal()+fee())*100),entrega:!pickup,dados:{cep:field.value,data:date}}); }catch(err){console.error(err); alert('Não foi possível abrir o checkout. Tente novamente.');}};
 }
}
