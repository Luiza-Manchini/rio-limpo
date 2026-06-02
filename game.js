const ROUND_SECONDS = 45;
const MAX_RANKING_ITEMS = 10;
const RANKING_KEY = "rio-limpo-ranking";
const START_SCROLL_EXTRA_OFFSET = 120;
const CLEAR_RANKING_LOGIN = "admin";
const CLEAR_RANKING_PASSWORD = "admin@2026";

const comboFeedbackByStreak = {
  3: "combo_x2",
  5: "combo_x3",
  10: "modo_rio_limpo"
};

const categoryLabels = {
  papel: "papel",
  plastico: "plastico",
  organico: "organico",
  vidro: "vidro",
  metal: "metal"
};

const startForm = document.querySelector("#start-form");
const playerNameInput = document.querySelector("#player-name");
const currentPlayer = document.querySelector("#current-player");
const timerDisplay = document.querySelector("#timer");
const scoreDisplay = document.querySelector("#score");
const messageBar = document.querySelector("#message-bar");
const gameContainer = document.querySelector("#game-container");
const rankingList = document.querySelector("#ranking-list");
const clearRankingButton = document.querySelector("#clear-ranking");
const clearRankingDialog = document.querySelector("#clear-ranking-dialog");
const clearRankingAuthForm = document.querySelector("#clear-ranking-auth-form");
const clearRankingLoginInput = document.querySelector("#clear-ranking-login");
const clearRankingPasswordInput = document.querySelector("#clear-ranking-password");
const clearRankingAuthError = document.querySelector("#clear-ranking-auth-error");
const cancelClearRankingAuthButton = document.querySelector("#cancel-clear-ranking-auth");

let playerName = "";
let score = 0;
let timeLeft = ROUND_SECONDS;
let running = false;
let countdownTimer = null;
let hitStreak = 0;

const phaserGame = createRioLimpoPhaserGame({
  onCorrect: handleCorrectTrash,
  onWrong: handleWrongTrash,
  onLost: handleLostTrash,
  getSpeedBonus
});

renderRanking();

startForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = playerNameInput.value.trim();

  if (!name) {
    setMessage("Digite um nome para entrar no ranking.", "bad");
    playerNameInput.focus();
    return;
  }

  if (!window.Phaser) {
    setMessage("Nao foi possivel carregar o Phaser. Verifique a conexao e tente novamente.", "bad");
    return;
  }

  startGame(name);
});

clearRankingButton.addEventListener("click", () => {
  const hasRanking = getRanking().length > 0;

  if (!hasRanking) {
    return;
  }

  openClearRankingDialog();
});

clearRankingAuthForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const login = clearRankingLoginInput.value.trim();
  const password = clearRankingPasswordInput.value;

  if (login !== CLEAR_RANKING_LOGIN || password !== CLEAR_RANKING_PASSWORD) {
    clearRankingAuthError.textContent = "Login ou senha incorretos.";
    clearRankingPasswordInput.value = "";
    clearRankingPasswordInput.focus();
    return;
  }

  localStorage.removeItem(RANKING_KEY);
  renderRanking();
  closeClearRankingDialog();
  setMessage("Ranking local limpo.", "good");
});

cancelClearRankingAuthButton.addEventListener("click", closeClearRankingDialog);

clearRankingDialog.addEventListener("close", resetClearRankingAuthForm);

function startGame(name) {
  stopGameTimers();
  phaserGame.stopRound();

  playerName = name;
  score = 0;
  timeLeft = ROUND_SECONDS;
  running = true;
  hitStreak = 0;

  currentPlayer.textContent = playerName;
  updateTimerDisplay();
  updateScore(0, false);
  setMessage("Rodada iniciada! Separe o lixo antes que ele va pela correnteza.", "good");

  phaserGame.startRound();
  centerGameInViewport();
  countdownTimer = setInterval(tickCountdown, 1000);
}

function centerGameInViewport() {
  if (!gameContainer) {
    return;
  }

  requestAnimationFrame(() => {
    const rect = gameContainer.getBoundingClientRect();
    const maxScrollY = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    const targetY = window.scrollY + rect.top - (window.innerHeight - rect.height) / 2 + START_SCROLL_EXTRA_OFFSET;

    window.scrollTo({
      top: Math.min(Math.max(targetY, 0), maxScrollY),
      behavior: "smooth"
    });
  });
}

function tickCountdown() {
  timeLeft -= 1;
  updateTimerDisplay();

  if (timeLeft <= 0) {
    finishGame();
  }
}

function finishGame() {
  if (!running) {
    return;
  }

  running = false;
  stopGameTimers();
  phaserGame.stopRound();
  saveRanking(playerName, score);
  renderRanking();
  setMessage(`Fim da rodada! ${playerName} fez ${score} pontos.`, score >= 60 ? "good" : "bad");
}

function stopGameTimers() {
  clearInterval(countdownTimer);
  countdownTimer = null;
}

function openClearRankingDialog() {
  resetClearRankingAuthForm();

  if (typeof clearRankingDialog.showModal === "function") {
    clearRankingDialog.showModal();
    clearRankingLoginInput.focus();
    return;
  }

  const login = prompt("Login para limpar o ranking:");
  const password = prompt("Senha para limpar o ranking:");

  if (login === CLEAR_RANKING_LOGIN && password === CLEAR_RANKING_PASSWORD) {
    localStorage.removeItem(RANKING_KEY);
    renderRanking();
    setMessage("Ranking local limpo.", "good");
    return;
  }

  setMessage("Login ou senha incorretos. Ranking mantido.", "bad");
}

function closeClearRankingDialog() {
  clearRankingDialog.close();
}

function resetClearRankingAuthForm() {
  clearRankingAuthForm.reset();
  clearRankingAuthError.textContent = "";
}

function handleCorrectTrash(trash) {
  if (!running) {
    return {};
  }

  hitStreak += 1;
  updateScore(trash.points);
  setMessage(`Boa! ${getCategoryLabel(trash.category)} foi para a lixeira certa. +${trash.points} pontos`, "good");

  return {
    comboFeedback: comboFeedbackByStreak[hitStreak] || ""
  };
}

function handleWrongTrash(trash) {
  if (!running) {
    return;
  }

  hitStreak = 0;
  updateScore(-5);
  setMessage(`Lixeira errada. Era ${getCategoryLabel(trash.category)}. -5 pontos`, "bad");
}

function handleLostTrash() {
  if (!running) {
    return;
  }

  hitStreak = 0;
  updateScore(-2);
  setMessage("Um lixo foi levado pela correnteza. -2 pontos", "bad");
}

function updateScore(delta, animate = true) {
  score += delta;
  updateScoreDisplay();

  if (animate) {
    scoreDisplay.classList.remove("pop-score");
    void scoreDisplay.offsetWidth;
    scoreDisplay.classList.add("pop-score");
  }
}

function updateScoreDisplay() {
  scoreDisplay.textContent = score;
}

function updateTimerDisplay() {
  timerDisplay.textContent = timeLeft;
}

function setMessage(text, tone = "") {
  messageBar.className = "message-bar";

  if (tone) {
    messageBar.classList.add(tone);
  }

  messageBar.textContent = text;
}

function saveRanking(name, finalScore) {
  const ranking = getRanking();
  ranking.push({
    name,
    score: finalScore,
    date: new Date().toLocaleDateString("pt-BR")
  });

  ranking.sort((a, b) => b.score - a.score);
  localStorage.setItem(RANKING_KEY, JSON.stringify(ranking.slice(0, MAX_RANKING_ITEMS)));
}

function getRanking() {
  try {
    const storedRanking = JSON.parse(localStorage.getItem(RANKING_KEY) || "[]");
    return Array.isArray(storedRanking) ? storedRanking : [];
  } catch {
    return [];
  }
}

function renderRanking() {
  const ranking = getRanking();
  rankingList.innerHTML = "";

  if (ranking.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-ranking";
    emptyItem.textContent = "O ranking ainda esta vazio. Jogue a primeira rodada!";
    rankingList.appendChild(emptyItem);
    return;
  }

  ranking.forEach((entry) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const points = document.createElement("span");

    name.textContent = `${entry.name} - ${entry.date}`;
    points.className = "ranking-score";
    points.textContent = `${entry.score} pts`;

    item.append(name, points);
    rankingList.appendChild(item);
  });
}

function getCategoryLabel(category) {
  return categoryLabels[category] || category;
}

function getSpeedBonus() {
  const positiveScore = Math.max(score, 0);
  const acceleratedScore = Math.max(positiveScore - 30, 0);
  const scoreBonus = Math.min(acceleratedScore * 0.35, 80);
  const tierBonus = Math.floor(acceleratedScore / 60) * 6;

  return scoreBonus + tierBonus;
}
