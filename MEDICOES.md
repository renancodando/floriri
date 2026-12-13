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
