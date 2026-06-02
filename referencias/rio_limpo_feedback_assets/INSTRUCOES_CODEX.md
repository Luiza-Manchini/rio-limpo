# Instruções para implementar os feedbacks visuais no jogo Rio Limpo

## Objetivo
Adicionar feedback visual com PNGs prontos em estilo pixel art, em vez de tentar desenhar os textos com CSS puro.

## Assets incluídos neste ZIP
- `+5.png`
- `+8.png`
- `+10.png`
- `+12.png`
- `+15.png`
- `combo_x2.png`
- `combo_x3.png`
- `modo_rio_limpo.png`
- `erro_-5.png`
- `perdido_-2.png`

## Regras do jogo discutidas
### Pontuação por tipo de lixo
- Papel: +5
- Plástico: +8
- Orgânico: +10
- Vidro: +12
- Metal: +15

### Penalidades
- Erro: -5
- Lixo perdido: -2

### Combos
- 3 acertos seguidos: ativar `combo_x2.png`
- 5 acertos seguidos: ativar `combo_x3.png`
- 10 acertos seguidos: ativar `modo_rio_limpo.png`

## Mecânicas sugeridas
### Peso dos lixos
Não usar drag/drop nativo se isso impedir sensação de peso. Preferir drag customizado com pointer events, canvas ou Phaser.

Sugestão de dificuldade/peso:
- Papel: muito leve, acompanha rápido o cursor
- Plástico: leve/médio
- Orgânico: médio
- Vidro: pesado
- Metal: muito pesado

### Efeito de peso
Cada lixo deve ter propriedades como:
- `category`
- `points`
- `weight`
- `speed`
- `sprite`

Exemplo de ideia:
- papel: `points: 5`, `weight: 0.95`
- plastico: `points: 8`, `weight: 0.85`
- organico: `points: 10`, `weight: 0.75`
- vidro: `points: 12`, `weight: 0.65`
- metal: `points: 15`, `weight: 0.45`

Quanto menor o `weight`, mais pesado o item parece ao seguir o cursor.

## Como usar os PNGs de feedback
### Regra importante
- Não criar os textos de feedback com CSS puro.
- Usar os PNGs acima como sprites/overlays.
- O CSS deve apenas posicionar, animar e controlar opacidade/escala.

### Quando exibir cada PNG
- Acertou papel: mostrar `+5.png`
- Acertou plástico: mostrar `+8.png`
- Acertou orgânico: mostrar `+10.png`
- Acertou vidro: mostrar `+12.png`
- Acertou metal: mostrar `+15.png`
- Combo x2: mostrar `combo_x2.png`
- Combo x3: mostrar `combo_x3.png`
- Combo especial: mostrar `modo_rio_limpo.png`
- Errou a lixeira: mostrar `erro_-5.png`
- Lixo saiu da tela / foi perdido: mostrar `perdido_-2.png`

## Comportamento visual sugerido
### Feedback de pontuação
Quando um evento acontecer:
1. criar um elemento `img`
2. posicionar próximo do lixo ou do centro da área de jogo
3. animar subindo levemente
4. fazer fade out
5. remover do DOM no final da animação

### Exemplo de pedido para implementar
Quero usar PNGs prontos para os feedbacks flutuantes do jogo.
Não gere os textos com CSS.
Use as imagens do diretório `assets/ui-feedback/` como overlays temporários.

Para cada acerto, erro ou combo, renderize um `img` temporário acima da área do jogo.
O CSS deve apenas animar:
- `transform: translateY(...) scale(...)`
- `opacity`
- `filter: drop-shadow(...)` se necessário

As imagens devem aparecer por cerca de 700ms a 1200ms e depois sumir.

### Sugestão de animação CSS
Pode usar algo nessa linha:
```css
.feedback-popup {
  position: absolute;
  pointer-events: none;
  image-rendering: pixelated;
  transform: translate(-50%, 0) scale(0.85);
  opacity: 0;
  animation: floatPopup 900ms ease-out forwards;
  z-index: 30;
}

@keyframes floatPopup {
  0% {
    opacity: 0;
    transform: translate(-50%, 10px) scale(0.75);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -4px) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -32px) scale(1.06);
  }
}
```

## Pedido completo para o Codex
Quero adicionar feedbacks visuais com PNGs prontos no jogo Rio Limpo.

1. Use os arquivos PNG do diretório `assets/ui-feedback/`.
2. Não renderize os textos com CSS puro.
3. Mostre os feedbacks como imagens temporárias sobre a área do jogo.
4. Use estes mapeamentos:
   - papel => `+5.png`
   - plastico => `+8.png`
   - organico => `+10.png`
   - vidro => `+12.png`
   - metal => `+15.png`
   - combo 3 acertos => `combo_x2.png`
   - combo 5 acertos => `combo_x3.png`
   - combo 10 acertos => `modo_rio_limpo.png`
   - erro => `erro_-5.png`
   - perdido => `perdido_-2.png`
5. Faça os feedbacks surgirem com animação flutuante, subirem e desaparecerem.
6. Mantenha o restante da lógica do jogo.
7. Se possível, implemente também a mecânica de peso dos lixos e pontuação variável por categoria.
8. Atualize a área de jogo para usar a imagem limpa do rio, sem lixo estático no cenário.
9. Não tente desenhar os efeitos do feedback com CSS; use os assets.

## Observação sobre a área de jogo
Também atualizar o cenário principal para a versão do rio sem lixo embutido na imagem de fundo.
O lixo deve aparecer somente como sprite/elemento separado e interativo.
