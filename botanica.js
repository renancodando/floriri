// RNCWEB · Cada vértice guarda a posição e a normal nos dois extremos da floração.
function cultivarRosa(resolucao) {
  const { sin, cos, exp, sqrt, PI } = Math
  const vertices = [],
    faces = []
  const passo = 16
  function superficie(colunas, linhas, tipo, atraso, ponto) {
    const inicio = vertices.length / passo
    for (let j = 0; j <= linhas; j++) {
      for (let i = 0; i <= colunas; i++) {
        const u = (2 * i) / colunas - 1,
          v = j / linhas
        for (const abertura of [0, 1]) {
          vertices.push(...ponto(u, v, abertura), 0, 0, 0)
        }
        vertices.push(u, v, tipo, atraso)
        const a = inicio + j * (colunas + 1) + i
        if (i && j) faces.push(a - colunas - 2, a - colunas - 1, a, a - colunas - 2, a, a - 1)
      }
    }
    for (let j = 0; j <= linhas; j++)
      for (let i = 0; i <= colunas; i++) {
        for (let k = 0; k <= 6; k += 6) {
          const a = (inicio + j * (colunas + 1) + i) * passo + k
          const esq = i ? a - passo : a,
            dir = i < colunas ? a + passo : a
          const baixo = j ? a - passo * (colunas + 1) : a,
            alto = j < linhas ? a + passo * (colunas + 1) : a
          const dx = vertices[dir] - vertices[esq],
            dy = vertices[dir + 1] - vertices[esq + 1],
            dz = vertices[dir + 2] - vertices[esq + 2]
          const ax = vertices[alto] - vertices[baixo],
            ay = vertices[alto + 1] - vertices[baixo + 1],
            az = vertices[alto + 2] - vertices[baixo + 2]
          const x = dy * az - dz * ay,
            y = dz * ax - dx * az,
            z = dx * ay - dy * ax
          const escala = 1 / sqrt(x * x + y * y + z * z + 1e-20)
          vertices[a + 3] = x * escala
          vertices[a + 4] = y * escala
          vertices[a + 5] = z * escala
        }
      }
  }
  superficie(14, 30, 1, 0, (u, v) => [
    0.095 * sin(v * 4) + 0.024 * cos(u * PI),
    0.024 * sin(u * PI),
    0.15 - 2.4 * v,
  ])
  for (const lado of [-1, 1]) {
    superficie(14, 96, 2, 0, (u, v) => {
      const largura = sin(v * PI) * (0.21 + 0.007 * sin(v * 148))
      return [
        0.08 + lado * v * (lado > 0 ? 0.78 : 0.92),
        0.34 * v + largura * u,
        -0.56 + 0.18 * lado + v * 0.27 + 0.16 * sin(5 * v) - 0.11 * u * u * sin(v * PI),
      ]
    })
  }
  for (let i = 0; i < 6; i++) {
    superficie(10, 18, 1, 0, (u, v, t) => {
      const angulo = (i * PI) / 3 + u * 0.55 * (1 - v)
      const raio = 0.04 + (0.47 - 0.2 * t) * v
      return [raio * cos(angulo), raio * sin(angulo), 0.02 + 0.19 * v - 0.25 * v ** 4 - 0.03 * u * u]
    })
  }
  // Receptáculo escuro sob a espiral, visível nas frestas entre pétalas.
  superficie(32, 10, 0, 0, (u, v, t) => {
    const raio = (0.19 + 0.11 * t) * sin(v * PI)
    return [raio * cos(u * PI), raio * sin(u * PI), 0.045 + 0.26 * v]
  })
  for (let i = 0; i < 40; i++) {
    const f = exp(-0.081 * i),
      fase = i * 2.399963 + 0.17 * sin(i * 7.43)
    const atraso = 0.15 * (1 - f) + 0.045 * (1 + sin(fase * 5))
    const dobra = 0.73 + 0.27 * sin(i * 8.24)
    const colunas = Math.round(resolucao * (0.45 + 0.55 * sqrt(f)))
    superficie(colunas, Math.round(colunas * 0.61), 0, atraso, (u, v, t) => {
      const arco = f * (0.075 + 0.925 * t)
      const angulo =
        fase +
        u * (1.22 + 0.85 * (1 - f)) +
        0.42 * (1 - v) +
        0.19 * sin(fase) * v +
        0.12 * v * v * sin(fase + u * 2.1)
      const onda = 0.029 * sin(7 * u + fase) + 0.013 * sin(15 * u + i) + 0.005 * sin(39 * u + fase)
      const borda = v ** 14 * (0.38 + 0.62 * t) * dobra
      const curva = v ** 6
      let raio = (0.015 + f * 0.43 + 0.18 * arco) * (0.18 + 0.82 * sin(v * 1.98)) + arco * v ** 2.9 * 0.39
      raio *= 1 + 0.185 * u - 0.15 * u * u + 0.05 * sin(4 * u + fase) + onda * curva
      raio += curva * (0.018 + 0.05 * f) * (0.7 + cos(4 * u + i)) * (1 - exp(-f * 9))
      raio *= 1 - 0.115 * u ** 6 * v * v
      raio += 0.053 * borda * (1 - u * u) * sqrt(f)
      const altura = 0.716 + 0.15 * sin(4 * f) - 0.34 * arco + 0.022 * cos(i * 23) - 0.06 * (1 - t) * f
      let z = 0.035 + altura * v * (1 - 0.56 * u ** 4 - 0.084 * u * u + 0.057 * u)
      z +=
        curva *
        (onda * (0.46 + f) + 0.045 * sin(u * 5 + fase) - 0.065 * arco + 0.014 * sin(24 * u + fase) * f)
      z -= 0.092 * borda * f * (1 - u * u) * (0.75 + 0.25 * sin(fase + 6 * u))
      z += 0.021 * sin(fase * 4) * v - 0.032 * f * v ** 11 * exp(-70 * (u - 0.14 * sin(i)) ** 2)
      return [raio * cos(angulo), raio * sin(angulo), z]
    })
  }
  return { vertices: new Float32Array(vertices), faces: new Uint16Array(faces) }
}
