# Rio Limpo

Rio Limpo e um jogo web de coleta e separacao de lixo no rio. A interface geral usa HTML, CSS e JavaScript, enquanto a area principal do rio usa Phaser.js para renderizar o fundo, os lixos, animacoes, arraste e feedbacks visuais.

## Jogue online

- GitHub Pages: https://luiza-manchini.github.io/rio-limpo/
- Repositorio: https://github.com/Luiza-Manchini/rio-limpo

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript
- Phaser.js via CDN
- LocalStorage para ranking local

## Como rodar localmente

### Com Live Server

1. Abra a pasta do projeto no VS Code.
2. Instale a extensao Live Server, se ainda nao tiver.
3. Clique com o botao direito no `index.html`.
4. Escolha "Open with Live Server".
5. O jogo abrira no navegador.

### Pelo terminal

Na pasta do projeto, execute:

```bash
python3 -m http.server 5500
```

Depois acesse no navegador:

```txt
http://localhost:5500
```

Abrir direto pelo arquivo pode funcionar, mas o servidor local e mais seguro para carregar os assets corretamente.

## Estrutura de pastas

```txt
rio-limpo/
  index.html
  style.css
  game.js
  phaserGame.js
  README.md

  assets/
    backgrounds/
      river-clean.webp

    game/
      game-river-clean.webp
      game-river-clean-1118x930.webp

    trash/
      glass.webp
      metal1.webp
      metal2.webp
      metal3.webp
      organico1.webp
      organico2.webp
      organico3.webp
      papel1.webp
      papel2.webp
      papel3.webp
      plastico1.webp
      plastico2.webp
      plastico3.webp
      vidro1.webp
      vidro2.webp
      vidro3.webp

    lixeiras_padronizadasNOVO/
      papel.webp
      plastico.webp
      vidro.webp
      metal.webp
      organico.webp

    ui-feedback/
      +5.webp
      +8.webp
      +10.webp
      +12.webp
      +15.webp
      combo_x2.webp
      combo_x3.webp
      modo_rio_limpo.webp
      erro_-5.webp
      perdido_-2.webp
```

Alguns assets legados e referencias podem permanecer no projeto, mas os caminhos acima sao os usados pela versao atual do jogo.

## Regras do jogo

- A rodada dura 45 segundos.
- Colete os lixos que aparecem no rio.
- Arraste cada lixo para a lixeira correta.
- Acertos somam pontos.
- Erros removem pontos.
- Lixos perdidos pela correnteza removem pontos.
- Combos aparecem com acertos consecutivos.

## Pontuacao

- Papel: +5
- Plastico: +8
- Organico: +10
- Vidro: +12
- Metal: +15
- Erro: -5
- Lixo perdido: -2

## Observacao sobre assets

Os assets do jogo sao WebP. Os lixos, lixeiras e feedbacks visuais devem ser carregados como imagens inteiras, sem recorte e sem substituicao por texto ou CSS puro. Os feedbacks em `assets/ui-feedback/` possuem transparencia e margem interna para aparecerem completos durante as animacoes.
