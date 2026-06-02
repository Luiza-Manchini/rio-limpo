# Instruções para o Codex — atualizar visual das lixeiras e área do jogo

## Objetivo
Ajustar o visual do projeto **Rio Limpo** para usar os assets prontos em PNG, sem tentar desenhar as lixeiras ou o rio com CSS.

## Arquivos novos
Copie a pasta `assets` deste ZIP para a raiz do projeto.

Estrutura esperada:

```text
/assets
  /game
    game-river-clean.png
    game-river-clean-1118x930.png
  /lixeiras
    lixeira-papel.png
    lixeira-plastico.png
    lixeira-vidro.png
    lixeira-metal.png
    lixeira-organico.png
```

## 1. Atualizar a imagem da área do jogo
A área do rio deve usar a imagem limpa, sem lixo estático:

```css
.game-area,
.river-area,
#game-container {
  position: relative;
  background-image: url("./assets/game/game-river-clean-1118x930.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  overflow: hidden;
}
```

Importante:
- Remover qualquer imagem antiga do rio que ainda tenha lixo desenhado no fundo.
- Os lixos devem ser elementos separados por cima do cenário, não parte da imagem do fundo.
- Não colocar lixos fixos dentro do PNG do cenário.
- O cenário deve ser apenas o rio limpo.

## 2. Fazer as lixeiras ficarem como no protótipo
As lixeiras devem aparecer como imagens grandes, completas e limpas, iguais aos assets do protótipo.

Não faça:
- Não colocar a imagem pequena dentro de um card colorido.
- Não criar outro botão/label escrito embaixo, porque o próprio PNG já tem a placa com o nome.
- Não usar fundo azul, rosa, verde ou amarelo atrás da imagem.
- Não recortar a lixeira.
- Não deixar o fundo quadriculado aparecer.
- Não tentar redesenhar a lixeira com CSS.

Faça:
- Usar o PNG inteiro da lixeira como imagem principal do botão.
- A imagem deve ocupar quase todo o espaço do card.
- O botão/card deve ter fundo transparente ou madeira/pergaminho neutro.
- A lixeira deve manter a proporção original.
- A placa com o nome dentro do PNG deve ser o texto visual principal.

HTML sugerido:

```html
<div class="bins-row">
  <button class="bin-card" data-type="papel" aria-label="Papel">
    <img src="./assets/lixeiras/lixeira-papel.png" alt="Lixeira de papel">
  </button>

  <button class="bin-card" data-type="plastico" aria-label="Plástico">
    <img src="./assets/lixeiras/lixeira-plastico.png" alt="Lixeira de plástico">
  </button>

  <button class="bin-card" data-type="vidro" aria-label="Vidro">
    <img src="./assets/lixeiras/lixeira-vidro.png" alt="Lixeira de vidro">
  </button>

  <button class="bin-card" data-type="metal" aria-label="Metal">
    <img src="./assets/lixeiras/lixeira-metal.png" alt="Lixeira de metal">
  </button>

  <button class="bin-card" data-type="organico" aria-label="Orgânico">
    <img src="./assets/lixeiras/lixeira-organico.png" alt="Lixeira de orgânico">
  </button>
</div>
```

CSS sugerido:

```css
.bins-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(120px, 1fr));
  gap: 14px;
  align-items: stretch;
}

.bin-card {
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.bin-card img {
  width: 100%;
  max-width: 190px;
  height: auto;
  display: block;
  object-fit: contain;
  image-rendering: auto;
}

.bin-card:hover {
  transform: translateY(-4px) scale(1.03);
  filter: brightness(1.08);
}

.bin-card:active {
  transform: translateY(0) scale(0.98);
}
```

## 3. Ajuste importante no JavaScript
Se o JavaScript atual depende do texto dentro do botão, não use o texto visual para identificar a lixeira. Use o atributo `data-type`.

Exemplo:

```js
const tipoDaLixeira = bin.dataset.type;
```

Assim a lógica continua funcionando mesmo usando imagem.

## 4. Resultado esperado
A parte inferior deve ficar parecida com o protótipo:
- Cinco lixeiras grandes, no mesmo estilo pixel art.
- Sem fundo quadriculado.
- Sem card colorido atrás da imagem.
- Sem texto duplicado fora da imagem.
- Lixeiras ocupando bem o espaço disponível.
- Rio limpo no fundo da área de jogo, com os lixos sendo sprites/elementos separados por cima.
