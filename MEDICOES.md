# Dália · validação da abertura RNCWEB

Versão medida em `e7115e5`. Os ensaios usaram Chromium 156 sem interface gráfica, em Linux com dois núcleos disponíveis. O site foi servido localmente por HTTP. As medições são de laboratório e podem variar em outras redes, navegadores e aparelhos.

## Carregamento

Uma execução do Lighthouse 12.8.2 com o perfil mobile padrão, tela emulada de 412 × 823, DPR 1,75, latência simulada de 150 ms e CPU com desaceleração de 4 vezes.

| Métrica | Resultado |
| --- | ---: |
| Desempenho | 99/100 |
| Acessibilidade automática | 100/100 |
| LCP | 2,03 s |
| CLS | 0 |
| FCP | 1,42 s |
| Tempo total de bloqueio | 8 ms |
| Transferência inicial | 143.323 bytes |

A medição de LCP cobre os elementos elegíveis do navegador. O desenho da rosa em canvas continua depois dessa marca. Para repetir, sirva a raiz com `python3 -m http.server 4173 --bind 127.0.0.1` e execute em outro terminal.

```sh
npx --yes lighthouse@12.8.2 http://127.0.0.1:4173/ --chrome-flags="--headless" --only-categories=performance,accessibility
```

## Interação

Três sessões independentes de Playwright com toque, 390 × 844, DPR 2, animação normal, sem limitação sintética de rede ou CPU. A biblioteca web-vitals 5.3.0 registrou o INP até a revisão do pedido. A sequência passou pelo ateliê, guia de tamanhos, coleção, próximo produto, tamanho G, cartão Lavanda, dedicatória, sacola, retirada e data.

| Ensaio | INP | CLS | Chamadas de requestAnimationFrame em 3,2 s |
| --- | ---: | ---: | ---: |
| 1 | 120 ms | 0 | 192 |
| 2 | 128 ms | 0 | 193 |
| 3 | 96 ms | 0 | 192 |

A mediana de INP foi 120 ms. Antes do ajuste para renderização por software, uma execução chegou a 440 ms. A frequência de chamadas do navegador durante a abertura e a primeira transição se aproximou de 60 Hz. Isso não comprova 60 quadros distintos exibidos por segundo. No modo econômico os cálculos da malha e da seda durante o movimento são limitados a 32 atualizações por segundo. A flor recebe uma passagem adicional de iluminação ao estabilizar no modo Canvas em worker.

## Testes funcionais e visuais

- Foram verificadas as posições dos controles na abertura, no ateliê e na coleção, com movimento reduzido, em 19 dimensões de viewport.
- Retrato em 320 × 480, 320 × 568, 360 × 640, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 820 × 1180.
- Paisagem em 568 × 320, 667 × 375, 844 × 390, 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080, 2560 × 1080, 3440 × 1440 e 3840 × 2160.
- Foram comparadas as etapas da floração em WebGL e Canvas, incluindo arraste, inversão rápida da rolagem e controle por setas, Home e End.
- Foram conferidos o total com entrega e retirada e o link de confirmação para o número de teste sem envio de mensagens.
- O vídeo original de 60 s foi mantido. Foram testados o início da reprodução, a volta à loja e o controle da música.

O resultado de acessibilidade é do Lighthouse. A cobertura não inclui testes com leitores de tela nem aparelhos físicos.

## Correção dos cliques e do guia em `3daa459`

No desktop de 1280 × 720 e no celular emulado de 390 × 844 com DPR 2, o teste anterior encontrou botões do ateliê com 96% de opacidade e a interação desativada a 61% do percurso. Os controles da coleção também bloqueavam cliques a 89% do percurso. Após a correção, o teste do centro dos botões visíveis passou nos 33 pontos de rolagem amostrados em cada tela.

Com movimento reduzido, os testes usaram cliques de mouse e toques no centro dos controles do ateliê a 35%, 50%, 61%, 65% e 69% do percurso. Na coleção, as verificações a 82%, 86%, 89% e 96% incluíram avançar, personalizar e alternar entre grade e carrossel.

Com animações ativas, a duração do evento de clique em “Saiba mais” foi medida pela API Event Timing do Chromium. A medição inclui o tempo até a próxima pintura. A transição completa tem duração configurada separadamente, de 210 ms, contra 870 ms na versão anterior.

| Tela | Primeira abertura | Quatro reaberturas |
| --- | ---: | --- |
| Desktop | 112 ms | 40, 40, 40 e 48 ms |
| Celular emulado | 72 ms | 32, 32, 32 e 32 ms |

O guia passou de 459 para 45 elementos descendentes. Foram conferidos arraste do buquê, fechamento durante a entrada, tecla Escape, retorno à posição de leitura e revisão do pedido de um Carmim P. Também foi testado o Carmim G por teclado em 1280 × 720, 390 × 844 e 320 × 568.

## Interface por ocasião e revisão do pedido

Na rodada de refinamento visual, a versão de referência b4d4022 marcou 84/100 em desempenho no Lighthouse mobile. Após transferir a brisa para CSS e evitar recálculos em repouso, uma execução marcou 95/100. A última execução, já com a revisão discriminada dos valores, marcou 88/100 em desempenho, 100/100 em acessibilidade, LCP de 2,22 s e CLS de 0. A meta de desempenho superior a 90 não se sustentou em todas as execuções.

No fluxo com toque emulado em 390 × 844, o tempo registrado para “Saiba mais” passou de 256 para 152 ms após a preparação antecipada do guia. O INP do fluxo até a revisão foi de 184 ms nessa execução, anterior ao último ajuste da apresentação dos totais.

Foram testadas a escolha por ocasião, a dedicatória opcional, a personalização, a alteração das quantidades e a geração da mensagem para o WhatsApp. Para um Carmim G, a revisão mostrou R$ 279 na retirada e R$ 299 com o frete simulado de R$ 20. A conferência final dos totais incluiu 320 × 480, 390 × 844 e 1366 × 768. Nenhuma mensagem foi enviada. Os testes usaram Chromium com telas emuladas.
