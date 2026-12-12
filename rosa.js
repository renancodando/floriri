// Quadros interpolados da malha original. Mantém decodificada só a vizinhança da abertura.
function criarRosa(tela) {
 const contexto=tela.getContext('2d')
 const quadros=new Map()
 const carregando=new Set()
 const limite=navigator.deviceMemory<=4?7:12
 let alvo=0
 let ultimo=-1
 function carregar(n) {
  if(n<0||n>60||quadros.has(n)||carregando.has(n)||carregando.size>=3)return
  const foto=new Image()
  carregando.add(n)
  foto.decoding='async'
  foto.onload=()=>{
   carregando.delete(n)
   quadros.set(n,foto)
   if(quadros.size>limite){
    const distante=[...quadros.keys()].sort((a,b)=>Math.abs(b-alvo)-Math.abs(a-alvo))[0]
    quadros.delete(distante)
   }
   if(ultimo<0||n===alvo)desenhar(alvo)
  }
  foto.onerror=()=>carregando.delete(n)
  foto.src='rose/'+n+'.webp'
 }
 function desenhar(valor){
  let anterior=-1,proximo=61
  for(const n of quadros.keys()){
   if(n<=valor)anterior=Math.max(n,anterior)
   if(n>=valor)proximo=Math.min(n,proximo)
  }
  if(anterior<0&&proximo>60)return
  if(anterior<0)anterior=proximo
  if(proximo>60)proximo=anterior
  const parcela=anterior===proximo?0:(valor-anterior)/(proximo-anterior)
  const atual=anterior+(proximo-anterior)*parcela
  if(ultimo===atual)return
  contexto.clearRect(0,0,tela.width,tela.height)
  contexto.drawImage(quadros.get(anterior),0,0)
  if(parcela>0){
   contexto.globalAlpha=parcela
   contexto.drawImage(quadros.get(proximo),0,0)
   contexto.globalAlpha=1
  }
  ultimo=atual
  tela.classList.add('ready')
 }
 return (abertura,passo)=>{
  const sentido=abertura*60>=alvo?1:-1
  alvo=abertura*60
  if(alvo===ultimo)return
  const inicio=Math.floor(alvo/passo)*passo
  carregar(inicio)
  if(alvo>0&&alvo<60){
   carregar(inicio+passo)
   carregar(inicio+(sentido>0?2:-1)*passo)
  }
  desenhar(alvo)
 }
}
