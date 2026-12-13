// RNCWEB · A malha e os mapas de profundidade ficam fora da thread de interação.
function criarRosa(recipiente) {
  let instante = -1
  let largura = recipiente.clientWidth
  window.addEventListener('resize', () => {
    largura = recipiente.clientWidth
  })
  const tela = recipiente.querySelector('canvas')
  let motor,
    desenhar,
    ocupado = false,
    proximo,
    ultimo
  function enviar() {
    if (!proximo || ocupado) return
    ocupado = true
    motor.postMessage(proximo)
    proximo = null
  }
  function reserva() {
    motor?.terminate()
    motor = null
    const nova = tela.cloneNode()
    tela.replaceWith(nova)
    desenhar = criarRosaAlternativa(nova)
    if (ultimo) desenhar(...ultimo)
  }
  if (tela.transferControlToOffscreen && window.Worker && location.protocol !== 'file:') {
    try {
      motor = new Worker('rosa.js')
      motor.onerror = reserva
      motor.onmessage = ({ data }) => {
        if (data === 'perda') return reserva()
        ocupado = false
        enviar()
      }
      const destino = tela.transferControlToOffscreen()
      motor.postMessage({ destino }, [destino])
    } catch {
      reserva()
    }
  } else reserva()
  return (abertura, passo, tempo, x = 0.5, y = 0.5) => {
    const emMovimento = abertura > 0 && abertura < 1
    if (passo >= 4 && emMovimento && tempo - instante < 1 / 32 && tempo > instante) return
    instante = tempo
    const lado = Math.min(
      passo >= 4 && emMovimento ? 424 : passo >= 2 ? 740 : 1100,
      Math.max(280, Math.round(largura * Math.min(devicePixelRatio, 1.7))),
    )
    const u = Math.round(abertura * 300) / 300
    const a = Math.round((x - 0.5) * 100) / 100,
      b = Math.round((y - 0.5) * 100) / 100
    if (ultimo && u === ultimo[0] && lado === ultimo[1] && a === ultimo[2] && b === ultimo[3]) return
    ultimo = [u, lado, a, b]
    if (desenhar) desenhar(...ultimo)
    else {
      proximo = ultimo
      enviar()
    }
  }
}

if (typeof document === 'undefined') {
  importScripts('botanica.js')
  let renderizar
  self.onmessage = ({ data }) => {
    if (data.destino) {
      data.destino.addEventListener('webglcontextlost', () => self.postMessage('perda'))
      renderizar = prepararRosa(data.destino)
      return
    }
    renderizar(...data)
    self.postMessage(true)
  }
}
function prepararRosa(tela) {
  // Emulação de GPU disputa a CPU com a navegação em aparelhos de poucos núcleos.
  if (navigator.hardwareConcurrency <= 4) {
    const teste = new OffscreenCanvas(1, 1).getContext('webgl')
    const info = teste?.getExtension('WEBGL_debug_renderer_info')
    const emulado =
      info && /swiftshader|llvmpipe|softpipe/i.test(teste.getParameter(info.UNMASKED_RENDERER_WEBGL))
    teste?.getExtension('WEBGL_lose_context')?.loseContext()
    if (!teste || emulado) return criarRosaAlternativa(tela)
  }
  const gl = tela.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    depth: true,
    powerPreference: 'low-power',
  })
  if (!gl) return criarRosaAlternativa(tela)
  const vertice = `
 precision highp float;
 attribute vec3 inicio, fim, normalA, normalB;
 attribute vec4 detalhe;
 uniform float abertura, modoSombra;
 uniform vec2 olhar;
 varying vec3 pontoLuz,normal,uv;
 void main(){
  float t=clamp((abertura-detalhe.w)/(1.-detalhe.w),0.,1.);
  vec3 p=mix(inicio,fim,t);
  vec3 n=mix(normalA,normalB,t);
  float giro=.21*abertura+olhar.x*.28;
  float ax=1.064-abertura*.425+olhar.y*.19;
  mat2 rot=mat2(cos(giro),sin(giro),-sin(giro),cos(giro));
  p.xy=rot*p.xy;
  n.xy=rot*n.xy;
  mat2 incl=mat2(cos(ax),-sin(ax),sin(ax),cos(ax));
  n.yz=incl*n.yz;
  normal=n;
  uv=detalhe.xyz;
  p.z-=.53;
  p.yz=incl*p.yz;
  vec3 luz=normalize(vec3(-.50,.68,.58));
  vec3 eixoX=normalize(cross(vec3(0.,1.,0.),luz));
  vec3 eixoY=cross(luz,eixoX);
  vec3 proj=vec3(dot(p,eixoX)*.86,dot(p,eixoY)*.86,-dot(p,luz)*.61);
  pontoLuz=proj*.5+.5;
  float escala=.81+.15*(1.-abertura);
  gl_Position=modoSombra>.5?vec4(proj,1.):vec4(p.xy*escala+vec2(0.,.08+.05*abertura),-p.z*.54,1.);
 }`
  const fragmento = `
 #ifdef GL_FRAGMENT_PRECISION_HIGH
 precision highp float;
 #else
 precision mediump float;
 #endif
 uniform float modoSombra,usarSombra;
 uniform sampler2D mapaSombra;
 varying vec3 pontoLuz,normal,uv;
 float oclusao(){
  if(usarSombra<.5)return 1.;
  float vis=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 tex=texture2D(mapaSombra,pontoLuz.xy+vec2(float(x),float(y))*(1.7/768.)).rg;
   float prof=tex.r+tex.g/255.;
   vis+=smoothstep(-.012,.009,prof-pontoLuz.z+.005);
  }
  return vis/9.;
 }
 void main(){
  if(modoSombra>.5){
   float z=gl_FragCoord.z;
   gl_FragColor=vec4(floor(z*255.)/255.,fract(z*255.),0.,1.);
   return;
  }
  vec3 n=normalize(normal);
  if(n.z<0.)n=-n;
  float u=uv.x,v=uv.y;
  float dif=dot(n,normalize(vec3(-.50,.68,.58)));
  float margem=pow(v,18.);
  float recorte=pow(1.-n.z,3.);
  float vis=oclusao();
  float luz=(.24+.76*vis)*(.28+.72*smoothstep(.23,1.,v));
  float faixa=u*193.+1.5*sin(4.*v+27.*u)+sin(66.*u+6.*v);
  float veios=(sin(faixa)*.012+cos(faixa*1.71)*.009+sin(faixa*.29)*.014)*v;
  float grao=fract(sin(dot(uv.xy,vec2(179.5,83.1)))*14325.)-.5;
  float k=clamp((.36+.34*dif+.24*pow(v,5.)+.12*recorte+veios+grao*.061)*luz+.09*margem,0.,1.);
  vec3 cor=vec3(31.+217.*(1.-pow(1.-k,2.18)),2.+108.*pow(k,2.54),17.+82.*pow(k,1.54));
  float brilho=pow(max(0.,dot(n,normalize(vec3(-.48,.52,.71)))),14.);
  cor+=vec3(30.,42.,44.)*((brilho+.72*recorte)*luz)+vec3(24.,38.,25.)*pow(v,26.)*(.42+.58*luz);
  if(uv.z>.5){
   float nervura=uv.z>1.5?exp(-abs(u)*43.)+.42*pow(abs(sin(45.*v-4.*abs(u))),18.):0.;
   cor=vec3(11.,21.,16.)+vec3(109.,129.,69.)*((.39+.33*dif)*(.35+.65*vis)+.16*nervura+grao*.07);
  }
  gl_FragColor=vec4(cor/255.,1.);
 }`
  function compilar(tipo, fonte) {
    const shader = gl.createShader(tipo)
    gl.shaderSource(shader, fonte)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }
  const vs = compilar(gl.VERTEX_SHADER, vertice),
    fs = compilar(gl.FRAGMENT_SHADER, fragmento)
  if (!vs || !fs) {
    throw new Error('Falha ao preparar a iluminação da rosa')
  }
  const programa = gl.createProgram()
  gl.attachShader(programa, vs)
  gl.attachShader(programa, fs)
  gl.linkProgram(programa)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    throw new Error('Falha ao preparar a iluminação da rosa')
  }
  gl.useProgram(programa)

  const { vertices: dados, faces: indices } = cultivarRosa(58)
  const vertices = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW)
  const faces = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  for (const [nome, tamanho, offset] of [
    ['inicio', 3, 0],
    ['normalA', 3, 12],
    ['fim', 3, 24],
    ['normalB', 3, 36],
    ['detalhe', 4, 48],
  ]) {
    const local = gl.getAttribLocation(programa, nome)
    gl.enableVertexAttribArray(local)
    gl.vertexAttribPointer(local, tamanho, gl.FLOAT, false, 64, offset)
  }
  const uniformes = Object.fromEntries(
    ['abertura', 'olhar', 'modoSombra', 'usarSombra', 'mapaSombra'].map((nome) => [
      nome,
      gl.getUniformLocation(programa, nome),
    ]),
  )
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)
  const tamanhoSombra = 768,
    textura = gl.createTexture(),
    quadro = gl.createFramebuffer(),
    profundidade = gl.createRenderbuffer()
  gl.bindTexture(gl.TEXTURE_2D, textura)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tamanhoSombra, tamanhoSombra, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.bindRenderbuffer(gl.RENDERBUFFER, profundidade)
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, tamanhoSombra, tamanhoSombra)
  gl.bindFramebuffer(gl.FRAMEBUFFER, quadro)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, profundidade)
  const sombras = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.bindTexture(gl.TEXTURE_2D, null)
  gl.uniform1i(uniformes.mapaSombra, 0)

  return (abertura, lado, x, y) => {
    if (tela.width !== lado || tela.height !== lado) tela.width = tela.height = lado
    gl.uniform1f(uniformes.abertura, abertura)
    gl.uniform2f(uniformes.olhar, x, y)
    if (sombras) {
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, quadro)
      gl.viewport(0, 0, tamanhoSombra, tamanhoSombra)
      gl.clearColor(1, 1, 1, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(uniformes.modoSombra, 1)
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, lado, lado)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindTexture(gl.TEXTURE_2D, sombras ? textura : null)
    gl.uniform1f(uniformes.usarSombra, sombras ? 1 : 0)
    gl.uniform1f(uniformes.modoSombra, 0)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
  }
}
// Rasterização em CPU para navegadores sem WebGL. O teste de profundidade
// preserva as dobras, mesmo quando duas pétalas se cruzam durante o arraste.
function criarRosaAlternativa(tela) {
  const ctx = tela.getContext('2d')
  if (!ctx) return () => {}
  const { vertices, faces } = cultivarRosa(36)
  const pontos = new Float32Array(vertices.length / 4)
  let quadro,
    profundidade,
    intensidade,
    textura,
    lado = 0
  const cores = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i++) {
    const k = i / 255
    cores[i * 3] = 31 + 217 * (1 - (1 - k) ** 2.18)
    cores[i * 3 + 1] = 2 + 108 * k ** 2.54
    cores[i * 3 + 2] = 17 + 82 * k ** 1.54
  }
  function projetar(abertura, x, y) {
    const giro = 0.21 * abertura + x * 0.28
    const ax = 1.064 - abertura * 0.425 + y * 0.19
    const c = Math.cos(giro),
      s = Math.sin(giro),
      a = Math.cos(ax),
      b = Math.sin(ax)
    const escala = lado * (0.81 + 0.15 * (1 - abertura)) * 0.5
    for (let i = 0, j = 0; i < vertices.length; i += 16, j += 4) {
      const atraso = vertices[i + 15],
        t = Math.max(0, (abertura - atraso) / (1 - atraso)),
        r = 1 - t
      const px = vertices[i] * r + vertices[i + 6] * t
      const py = vertices[i + 1] * r + vertices[i + 7] * t
      const pz = vertices[i + 2] * r + vertices[i + 8] * t - 0.53
      const dx = vertices[i + 3] * r + vertices[i + 9] * t
      const dy = vertices[i + 4] * r + vertices[i + 10] * t
      const dz = vertices[i + 5] * r + vertices[i + 11] * t
      const u = vertices[i + 12],
        v = vertices[i + 13],
        tipo = vertices[i + 14]
      const ny = dy * c + dx * s
      const nz = dz * a - ny * b
      const sinal = nz < 0 ? -1 : 1
      const luz = (-(dx * c - dy * s) * 0.5 + (ny * a + dz * b) * 0.68 + nz * 0.58) * sinal
      pontos[j] = lado * 0.5 + (px * c - py * s) * escala
      pontos[j + 1] = lado * (0.46 - 0.025 * abertura) - ((py * c + px * s) * a + pz * b) * escala
      pontos[j + 2] = (pz * a - (py * c + px * s) * b) * escala
      pontos[j + 3] = tipo
        ? -(0.44 + 0.33 * luz + 0.13 * Math.exp(-Math.abs(u) * 43))
        : (0.39 + 0.35 * luz + 0.23 * v ** 5 + 0.1 * (1 - Math.abs(nz)) ** 3) * (0.32 + 0.68 * v * v) +
          0.1 * v ** 18
    }
  }
  function triangular(i, j, k) {
    const ax = pontos[i],
      ay = pontos[i + 1]
    const bx = pontos[j] - ax,
      by = pontos[j + 1] - ay,
      cx = pontos[k] - ax,
      cy = pontos[k + 1] - ay
    const area = bx * cy - by * cx
    if (Math.abs(area) < 0.0001) return
    const x0 = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx)))
    const x1 = Math.min(lado - 1, ax + Math.max(0, bx, cx))
    const y0 = Math.max(0, Math.ceil(ay + Math.min(0, by, cy)))
    const y1 = Math.min(lado - 1, ay + Math.max(0, by, cy))
    for (let y = y0; y <= y1; y++) {
      let pos = y * lado + x0
      for (let x = x0; x <= x1; x++, pos++) {
        const v = ((x - ax) * cy - (y - ay) * cx) / area
        const w = ((y - ay) * bx - (x - ax) * by) / area
        const u = 1 - v - w
        if (u < 0 || v < 0 || w < 0) continue
        const z = pontos[i + 2] * u + pontos[j + 2] * v + pontos[k + 2] * w
        if (z <= profundidade[pos]) continue
        profundidade[pos] = z
        if (textura) {
          textura[pos] = vertices[i * 4 + 12] * u + vertices[j * 4 + 12] * v + vertices[k * 4 + 12] * w
        }
        intensidade[pos] = pontos[i + 3] * u + pontos[j + 3] * v + pontos[k + 3] * w
      }
    }
  }
  function iluminar() {
    const pixels = quadro.data
    for (let i = 0; i < profundidade.length; i++) {
      const z = profundidade[i],
        p = i * 4
      if (z === -Infinity) {
        pixels[p + 3] = 0
        continue
      }
      // Distribuir as amostras no cone de luz evita degraus na penumbra.
      const ruido = (Math.imul(i ^ (i >>> 8), 1580030173) >>> 24) / 255
      const grao = (ruido - 0.5) * 0.044
      let sombra = 0
      const amostras = textura ? 16 : 6
      const coluna = i % lado
      for (let n = 0; n < amostras; n++) {
        const t = (n + ruido) / amostras
        const r = 2 + lado * 0.135 * t * t
        const dx = Math.round(r * (0.67 + grao * 6))
        const deslocamento = Math.round(r) * lado + dx
        if (i >= deslocamento && coluna >= dx) {
          const bloqueio = (profundidade[i - deslocamento] - z) / r
          sombra += Math.max(0, Math.min(1, bloqueio - 0.74))
        }
      }
      const luz = 1 - (0.76 * sombra) / amostras
      const valor = intensidade[i]
      if (valor < 0) {
        const k = grao - valor * luz
        pixels[p] = 11 + 109 * k
        pixels[p + 1] = 21 + 129 * k
        pixels[p + 2] = 16 + 69 * k
      } else {
        const u = textura?.[i] || 0
        const nervura = textura
          ? 0.013 * Math.sin(u * 158 + 1.3 * Math.sin(u * 37)) + 0.008 * Math.sin(u * 277)
          : 0
        const indice = Math.round(Math.min(1, Math.max(0, (valor + nervura) * luz + grao)) * 255) * 3
        pixels[p] = cores[indice]
        pixels[p + 1] = cores[indice + 1]
        pixels[p + 2] = cores[indice + 2]
      }
      pixels[p + 3] = 255
    }
  }
  function pintar(abertura, tamanho, x, y, refinar) {
    const largura = refinar ? Math.min(1024, Math.round(tamanho * 1.48)) : Math.min(tamanho, 620)
    if (lado !== largura) {
      tela.width = tela.height = lado = largura
      quadro = ctx.createImageData(lado, lado)
      profundidade = new Float32Array(lado * lado)
      intensidade = new Float32Array(lado * lado)
    }
    textura = refinar ? new Float32Array(lado * lado) : null
    profundidade.fill(-Infinity)
    projetar(abertura, x, y)
    for (let i = 0; i < faces.length; i += 3) triangular(faces[i] * 4, faces[i + 1] * 4, faces[i + 2] * 4)
    iluminar()
    ctx.putImageData(quadro, 0, 0)
  }
  let detalhe
  return (abertura, tamanho, x, y) => {
    clearTimeout(detalhe)
    pintar(abertura, tamanho, x, y, false)
    if (typeof document === 'undefined') {
      detalhe = setTimeout(() => pintar(abertura, tamanho, x, y, true), 180)
    }
  }
}
