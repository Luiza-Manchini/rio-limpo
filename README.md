# Rio Limpo

Rio Limpo é um jogo web de coleta e separação de lixo no rio. A interface geral usa HTML, CSS e JavaScript, enquanto a área principal do rio usa Phaser.js para renderizar o fundo, os lixos, animações, arraste e feedbacks visuais.

O objetivo do projeto é divulgar e valorizar o produto desenvolvido, destacando a conscientização ambiental.

## 💡 Pilares do Projeto

* **Sustentabilidade:** O jogo promove a conscientização ambiental de forma ativa, desafiando o jogador a limpar o rio e aprender a separação correta de resíduos na reciclagem.
* **Criatividade:** Unindo mecânicas dinâmicas de arrastar e soltar (drag and drop) com feedbacks visuais e sistema de combos para tornar o aprendizado sobre o meio ambiente divertido e engajador.

## 🎮 Screenshot do Game

![Rio Limpo Gameplay](assets/game/rio-limpo-tela.PNG)

## 🕹️ Jogue online

- GitHub Pages: https://luiza-manchini.github.io/rio-limpo/
- Repositório: https://github.com/Luiza-Manchini/rio-limpo

## 👥 Equipe (Se Liga Nesses Devs)

| Integrante | GitHub | LinkedIn |
| :--- | :--- | :--- |
| **Luiza Manchini** | [GitHub](https://github.com/Luiza-Manchini) | [LinkedIn](https://www.linkedin.com/in/luiza-manchini) |
| **Lucas Fernando Cobra** | [GitHub](https://github.com/LucasCobraFatec) | [LinkedIn](www.linkedin.com/in/lucascobra) |

## 🛠️ Tecnologias usadas

- HTML5
- CSS3
- JavaScript
- Phaser.js via CDN
- LocalStorage para ranking local

## 🚀 Como rodar localmente

### Com Live Server

1. Abra a pasta do projeto no VS Code.
2. Instale a extensão Live Server, se ainda não tiver.
3. Clique com o botão direito no `index.html`.
4. Escolha "Open with Live Server".
5. O jogo abrirá no navegador.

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
