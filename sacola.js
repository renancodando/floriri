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
 if(!dialog.open){
  dialog.showModal()
  if(!reduced)dialog.animate([{opacity:.05,transform:'translateY(45px) scale(.92)'},{opacity:1,transform:'none'}],{duration:580,easing:'cubic-bezier(.2,.72,.24,1)'})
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
  picture.animate([{transform:'translate('+x+'px,'+y+'px) scale('+from.width/to.width+')'},{}],{duration:840,easing})
  visual.animate([{clipPath:'circle(12% at 50% 50%)'},{clipPath:'circle(80% at 50% 50%)'}],{duration:750,easing})
 }else{
  visual.animate([{opacity:.32,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:660,easing})
 }
 $$('.form > *').forEach((child,index)=>{
  child.animate([{opacity:0,transform:'translate3d(0,20px,0)'},{opacity:1,transform:'none'}],{duration:520,delay:36*index,fill:'backwards',easing})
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
function detail(i,tamanhoInicial=1,dedicatoria=''){
 if(shop.classList.contains('listing') && scrollY<length){
  window.scrollTo(0,length)
  scrollPos=length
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
 modal(produto(i),'<small>'+(item.tipo||'BUQUÊ')+' <i></i> '+numero(i+1)+'</small><h2>'+item.nome+'</h2><p>'+item.flores+'</p><div id="sizes">'+sizes.map(s=>'<button class="choice">'+s+'</button>').join('')+'</div><p id="height"></p><div id="papers"><span>Cartão · Marfim</span>'+papers.map((name,k)=>'<button aria-label="'+name+'" class="swatch" style="--swatch:'+colors[k]+'"></button>').join('')+'</div><textarea aria-label="Dedicatória" maxlength="160" placeholder="Escreva uma dedicatória (opcional)"></textarea><button class="pill" id="add"><span></span><b>+</b></button>',item.fundo)
 function resize(){
  $$('#sizes button').forEach((b,j)=>{
   b.classList.toggle('active',j===size)
   b.setAttribute('aria-pressed',j===size)
   b.onclick=()=>{size=j;resize()}
  })
  $('#height').textContent=dims[size]
  $('.visual .product').style.transform='scale('+(.78+size*.16)+') rotate('+(size-1)*7+'deg)'
  $('#add span').textContent='Adicionar · R$ '+price()
 }
 resize()
 const note=$('textarea')
 note.value=dedicatoria
 const pic=$('.visual .product')
 $$('.swatch').forEach((b,k)=>{
  b.setAttribute('aria-pressed',k===0)
  b.onclick=()=>{
   paper=k
   $$('.swatch').forEach((el,j)=>el.setAttribute('aria-pressed',j===paper))
   $('#papers span').textContent='Cartão · '+papers[k]
   displayCard()
  }
 })
 function displayCard(){

  if(!$('.note')){
   $('.visual').innerHTML='<div class="note"><i class="marca-rosa corola" aria-hidden="true"></i><span></span></div>'
   formarCorola($('.marca-rosa'),3)
   if(!reduced)$('.note').animate([{transform:'rotate(14deg) translateY(90px)',opacity:0},{transform:'rotate(-6deg)',opacity:1}],{duration:540})
  }
  $('.note').style.background=colors[paper]
  $('.note > span').textContent=note.value||'Com carinho…'
 }
 note.oninput=displayCard
 note.onblur=()=>{if(!note.value)$('.visual').replaceChildren(pic)}
 $('#sizes').addEventListener('click',()=>{
  if(pic.isConnected)return
  $('.visual').replaceChildren(pic)
  if(!reduced)pic.animate([{opacity:0,translate:'0 35px'},{opacity:1,translate:'0 0'}],{duration:580,easing:'ease-out'})
 })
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
 const subtotal=cart.reduce((sum,p)=>sum+p.price*p.qty,0)
 const fee=()=>pickup?0:/^[0-9]{8}$/.test(cep)?loja.frete:null
 modal(produto(cart[0].i),'<h2>Sua sacola</h2><div class="cart">'+cart.map(p=>'<div class="row">'+produto(p.i)+'<span>'+catalogo[p.i].nome+' · '+sizes[p.size]+'</span><div><button aria-label="Diminuir">−</button>'+p.qty+'<button aria-label="Aumentar">+</button></div>R$ '+p.qty*p.price+'</div>').join('')+'</div><div><button class="choice" id="delivery">Entrega</button> <button class="choice" id="pickup">Retirada</button></div><div class="row"><label id="zip">CEP<input inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"></label><label>Data<input type="date"></label></div><p id="shipping"></p><button class="pill" id="review"><span></span><b>→</b></button><p id="error" role="alert" hidden></p>',catalogo[cart[0].i].fundo)
 $$('.cart button').forEach((b,i)=>b.onclick=()=>{
  const j=Math.floor(i/2)
  cart[j].qty+=i%2?1:-1
  if(!cart[j].qty)cart.splice(j,1)
  update()
  bag()
 })
 const field=$('#zip input'),day=$('input[type=date]')
 day.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
 day.value=date
 day.oninput=()=>date=day.value
 function calculate(){
  field.value=cep.replace(/^(\d{5})(\d+)/,'$1-$2')
  $('#zip').hidden=pickup
  $('#pickup').classList.toggle('active',pickup)
  $('#delivery').classList.toggle('active',!pickup)
  $('#shipping').textContent=pickup?'Retirada gratuita no ateliê':fee()===null?'Digite o CEP para simular o frete':'Frete simulado em São Paulo · R$ '+loja.frete
  $('#review span').textContent='Revisar pedido · R$ '+(subtotal+fee())
  $('#error').hidden=true
 }
 field.oninput=()=>{cep=field.value.replace(/\D/g,'').slice(0,8);calculate()}
 $('#delivery').onclick=()=>{pickup=false;calculate()}
 $('#pickup').onclick=()=>{pickup=true;calculate()}
 calculate()
 $('#review').onclick=()=>{
  if(fee()===null||!date||!day.checkValidity()){
   $('#error').textContent=fee()===null?'Informe um CEP de oito dígitos.':'Escolha uma data a partir de hoje.'
   $('#error').hidden=false
   return
  }
  const text=['Olá, Dália! Quero confirmar meu pedido.',...cart.map(p=>p.qty+' × '+catalogo[p.i].nome+' ('+sizes[p.size]+') · R$ '+p.price*p.qty+(p.msg?'\nCartão '+p.paper+': '+p.msg:'')),(pickup?'Retirada':'Entrega no CEP '+field.value)+' em '+date.split('-').reverse().join('/'),'Frete R$ '+fee()+' · Total R$ '+(subtotal+fee())].join('\n')
  modal('<div class="note"><i class="marca-rosa corola" aria-hidden="true"></i><span></span></div>','<h2>Tudo certo?</h2><div id="summary"></div><button id="edit">Editar sacola</button><a target="_blank" rel="noopener" class="pill">Abrir WhatsApp <b>→</b></a><p>Confirme a disponibilidade com o ateliê.</p>')
  formarCorola($('.marca-rosa'),3)
  $('.note').style.background=cart.find(p=>p.msg)?.color||'#fff8ea'
  $('.note > span').textContent=cart.find(p=>p.msg)?.msg||'Com carinho, Dália'
  $('#summary').textContent=text
  $('#edit').onclick=bag
  $('dialog a').href=linkPedido(text)
 }
}
