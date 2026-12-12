// The centre of the ribbon follows the same path as the bloom.
// Each control point has a depth, so a fold can pass in front of a flower.
function createSilk(back, front) {
  const layers = [back, front].map(canvas => canvas.getContext('2d'))
  // Long fibres share the same edges, even where the silk turns almost edge-on.
  const threads = [
    [1,'#6f1c31'], [.94,'#f6ca97'], [.86,'#ac4050'],
    [.69,'#c35660'], [.49,'#d36c6b'], [.28,'#ed9280'], [.1,'#f7aa8d']
  ]
  // The same knots in all three poses keep every fold continuous in both directions.
  const poses = [
    [[-.2,.94,0],[.16,1.09,0],[.43,.89,0],[.46,.58,0],[.56,.26,0],[.87,.23,0],[.97,.58,0],[.81,.82,1],[.62,.84,1],[.57,.76,1],[.73,.93,1],[1.1,.64,1]],
    [[-.1,.58,0],[.18,.28,0],[.45,.41,0],[.48,.72,1],[.31,.83,1],[.13,.79,1],[.08,.68,1],[.19,.79,1],[.32,.95,0],[.53,1.06,0],[.81,.93,0],[1.12,.63,0]],
    [[-.15,.47,0],[.07,.72,0],[.23,.64,0],[.36,.26,0],[.54,.17,0],[.65,.37,0],[.62,.61,0],[.42,.65,0],[.36,.47,0],[.58,.31,0],[.8,.59,0],[1.17,.4,0]]
  ]
  const mobilePoses = [
    [[-.2,.48,0],[.03,.68,0],[.21,.83,1],[.45,.89,1],[.79,.85,1],[1.05,.68,0],[.89,.55,0],[.61,.54,0],[.3,.63,0],[.27,.82,0],[.75,.91,1],[1.2,.8,1]],
    [[-.15,.21,0],[.16,.32,1],[.37,.36,1],[.79,.35,1],[.9,.27,0],[.68,.16,0],[.3,.17,0],[.14,.28,0],[.42,.38,0],[.84,.41,0],[1.09,.35,0],[1.25,.14,0]],
    [[-.2,.36,0],[.1,.52,0],[.3,.59,0],[.71,.58,0],[.99,.42,0],[.7,.29,0],[.26,.32,0],[.14,.45,0],[.43,.56,0],[.78,.56,0],[1.17,.39,0],[1.3,.34,0]]
  ]
  function cubic(a, b, c, d, u) {
    return b + .5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
  }
  let width, height, density
  function resize(w,h) {
    width = w
    height = h
    density = Math.min(devicePixelRatio, w < 761 ? 1.7 : 1.15)
    for (const ctx of layers) {
      ctx.canvas.width = Math.round(w*density)
      ctx.canvas.height = Math.round(h*density)
    }
  }
  function render(t, story, shop, px, py, turn) {
    const mobile = width < 761
    const flow = Math.sin(Math.PI*story) + Math.sin(Math.PI*shop)
    const knots = mobile ? mobilePoses : poses
    const points = knots[0].map((point,i) => point.map((v,j) => {
      const start = v + (knots[1][i][j]-v)*story
      const mean = start + (knots[2][i][j]-start)*shop
      if (j===2) return mean
      const wave = Math.sin(t*.78+i*1.55+j+turn*.34)
      const motion = (j===0?px:py)-.5
      return (mean+wave*(.013+flow*.065)+motion*.054*Math.cos(i))*(j===0?width:height)
    }))
    for(const ctx of layers){
      ctx.resetTransform()
      ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
      ctx.globalAlpha = 1-shop*.82
    }
    const resolution = mobile ? 22 : 29
    const size = (mobile ? 11 : Math.min(height*.025,28))*(1+flow*1.5)
    const last = points.length-1
    let prev
    let span=[]
    let depth=0
    const drawSpan=()=>{
      if(span.length<2)return
      const ctx=layers[depth]
      const start=span[0], end=span[span.length-1]
      ctx.setTransform(density,0,0,density,0,0)
      const glow=ctx.createLinearGradient(start.x,start.y,end.x,end.y)
      glow.addColorStop(0,'rgba(75,0,27,'+start.shade+')')
      glow.addColorStop(1,'rgba(75,0,27,'+end.shade+')')
      function weave(factor,ink){
        ctx.beginPath()
        for(const q of span)ctx.lineTo(q.x+factor*q.dx,q.y+factor*q.dy)
        for(let j=span.length-1;j>=0;j--){
          const q=span[j]
          ctx.lineTo(q.x-factor*q.dx,q.y-factor*q.dy)
        }
        ctx.closePath()
        ctx.fillStyle=ink
        ctx.fill()
      }
      for(const [factor,ink] of threads)weave(factor,ink)
      weave(1,glow)
    }
    for(let i=0;i<=last*resolution;i++){
      const edge = Math.min(last-1,Math.floor(i/resolution))
      const u = i/resolution-edge
      const a = points[Math.max(0,edge-1)], b=points[edge], c=points[edge+1], d=points[Math.min(last,edge+2)]
      const x = cubic(a[0],b[0],c[0],d[0],u)
      const y = cubic(a[1],b[1],c[1],d[1],u)
      const z = cubic(a[2],b[2],c[2],d[2],u)
      if(prev){
        const dx=x-prev.x, dy=y-prev.y
        const len=Math.hypot(dx,dy)
        if(len>.01){
          const phase = i/resolution*1.27 - t*.64 + story*5 + shop*4 + turn*.35
          const twist=Math.sin(phase)
          const thick=size*(.12+.94*Math.abs(twist))*(.83+z*.45)
          const skew=.62*Math.cos(phase)
          const nextDepth=z>.45?1:0
          const shade=.34+.3*Math.sin(phase*1.86+Math.atan2(dy,dx)*2)
          const scale=thick*.5/len
          const knot={x,y,dx:(dx*skew-dy)*scale,dy:(dy*skew+dx)*scale,shade}
          span.push(knot)
          if(span.length>15||nextDepth!==depth){
            drawSpan()
            span=[knot]
            depth=nextDepth
          }
        }
      }
      prev={x,y}
    }
    drawSpan()
  }
  return {resize,render}
}
// Engraved linework generated once, then rotated with the bouquet dial.
function engrave(canvas){
  const ctx=canvas.getContext('2d')
  const tau=Math.PI*2
  canvas.width=canvas.height=1350
  ctx.translate(675,675)
  ctx.strokeStyle='#ffce92'
  for(let row=0;row<28;row++){
    ctx.beginPath()
    for(let i=0;i<=1000;i++){
      const a=i*tau/1000
      const r=494+row*3.8+40*Math.cos(12*a+row*.17)+9*Math.cos(24*a+row*.1)
      ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    ctx.globalAlpha=.4
    ctx.lineWidth=1.1
    ctx.stroke()
  }
  ctx.globalAlpha=.82
  for(let i=0;i<180;i++){
    ctx.rotate(tau/180)
    ctx.beginPath()
    ctx.moveTo(653,0)
    ctx.lineTo(i%5?658:666,0)
    ctx.stroke()
  }
}
