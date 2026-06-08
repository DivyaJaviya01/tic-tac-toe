// ===================================================
// VARIABLES AND DEFINITIONS
// ===================================================

let stats = {
  wins: 0,
  losses: 0,
  draws: 0
};

const board = [
  "", "", "",
  "", "", "",
  "", "", ""
];

let gameMode = "ai";
let currentPlayer = "X";
let gameActive = true;

const winningCombinations = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row

  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column

  [0, 4, 8], // Main diagonal
  [2, 4, 6]  // Other diagonal
];

// ===================================================
// DOM ELEMENTS - SCREENS
// ===================================================

const mainMenu = document.getElementById("main-menu");
const modeMenu = document.getElementById("mode-menu");
const gameScreen = document.getElementById("game-screen");

// ===================================================
// DOM ELEMENTS - BUTTONS
// ===================================================

const playBtn = document.getElementById("play-btn");
const menuBackBtn = document.getElementById("menu-back-btn");
const playAiBtn = document.getElementById("play-ai-btn");
const playHumanBtn = document.getElementById("play-human-btn");
const backBtn = document.getElementById("back-btn");
const resetButton = document.getElementById("reset-btn");

// ===================================================
// DOM ELEMENTS - GAME BOARD
// ===================================================

const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

// ===================================================
// DOM ELEMENTS - STATISTICS
// ===================================================

const winsCount = document.getElementById("wins-count");
const lossesCount = document.getElementById("losses-count");
const drawsCount = document.getElementById("draws-count");

// ===================================================
// DOM ELEMENTS - CONTROLS
// ===================================================

const difficultySelect = document.getElementById("difficulty");

// ===================================================
// INITIALIZATION - ENSURE CORRECT SCREEN VISIBILITY
// ===================================================

window.addEventListener("DOMContentLoaded", () => {
    mainMenu.classList.remove("hidden");
    modeMenu.classList.add("hidden");
    gameScreen.classList.add("hidden");
});

// ===================================================
// EVENT LISTENERS - MENU NAVIGATION
// ===================================================

playBtn.addEventListener("click", () => {
    mainMenu.classList.add("hidden");
    modeMenu.classList.remove("hidden");
});

menuBackBtn.addEventListener("click", () => {
    modeMenu.classList.add("hidden");
    mainMenu.classList.remove("hidden");
});

playAiBtn.addEventListener("click", () => {
    gameMode = "ai";
    modeMenu.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    resetGame();
});

playHumanBtn.addEventListener("click", () => {
    gameMode = "human";
    modeMenu.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    resetGame();
});

backBtn.addEventListener("click", () => {
    gameScreen.classList.add("hidden");
    modeMenu.classList.remove("hidden");
    resetGame();
    stats.wins = 0;
    stats.losses = 0;
    stats.draws = 0;
    updateStats();
});

// ===================================================
// EVENT LISTENERS - GAME CONTROLS
// ===================================================

cells.forEach(cell => {
  cell.addEventListener("click", handleCellClick);
});

resetButton.addEventListener("click", resetGame);

// ===================================================
// GAME LOGIC - CELL CLICK HANDLER
// ===================================================

function handleCellClick(event) {
  if (!gameActive) return;

  if (gameMode === "ai" && currentPlayer !== "X") {
    return;
  }

  const cell = event.target;
  const index = Number(cell.dataset.index);

  if (board[index] !== "") {
    return;
  }

  board[index] = currentPlayer;
  cell.textContent = currentPlayer;

  if (checkWinner()) {
    if (gameMode === "ai") {
      stats.wins++;
      updateStats();
      statusText.textContent = "You Win!";
    } else {
      statusText.textContent = `Player ${currentPlayer} Wins!`;
    }
    gameActive = false;
    return;
  }

  if (checkDraw()) {
    stats.draws++;
    updateStats();
    statusText.textContent = "Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";

  if (gameMode === "ai" && currentPlayer === "O") {
    statusText.textContent = "AI Thinking...";
    setTimeout(() => {
      if (gameActive) {
        makeAIMove();
      }
    }, 1500);
  } else {
    statusText.textContent = `Current Player: ${currentPlayer}`;
  }
}

// ===================================================
// GAME LOGIC - WINNER CHECK
// ===================================================

function checkWinner() {
  for (let combination of winningCombinations) {
    const [a, b, c] = combination;

    if (
      board[a] !== "" &&
      board[a] === board[b] &&
      board[a] === board[c]
    ) {
      return true;
    }
  }

  return false;
}

function checkWinnerForBoard(testBoard, player) {
  for (let combination of winningCombinations) {
    const [a, b, c] = combination;

    if (
      testBoard[a] === player &&
      testBoard[b] === player &&
      testBoard[c] === player
    ) {
      return true;
    }
  }

  return false;
}

// ===================================================
// GAME LOGIC - DRAW CHECK
// ===================================================

function checkDraw() {
  return board.every(cell => cell !== "");
}

// ===================================================
// GAME LOGIC - RESET GAME
// ===================================================

function resetGame() {
  for (let i = 0; i < board.length; i++) {
    board[i] = "";
  }

  cells.forEach(cell => {
    cell.textContent = "";
  });

  currentPlayer = "X";
  gameActive = true;

  statusText.textContent = "Current Player: X";
}

// ===================================================
// AI - MOVE EXECUTION
// ===================================================

function makeAIMove() {
  const move = getAIMove();

  board[move] = "O";
  cells[move].textContent = "O";

  if (checkWinner()) {
    stats.losses++;
    updateStats();
    statusText.textContent = "AI Wins!";
    gameActive = false;
    return;
  }

  if (checkDraw()) {
    stats.draws++;
    updateStats();
    statusText.textContent = "Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = "X";
  statusText.textContent = "Current Player: X";
}

// ===================================================
// AI - DIFFICULTY LEVELS
// ===================================================

function getAIMove() {
  const difficulty = difficultySelect.value;

  switch (difficulty) {
    case "easy":
      return getRandomMove();

    case "medium":
      const winningMove = findWinningMove("O");
      if (winningMove !== null) {
        return winningMove;
      }

      const blockingMove = findWinningMove("X");
      if (blockingMove !== null) {
        return blockingMove;
      }

      return getRandomMove();

    case "hard":
      return getBestMove();

    default:
      return getRandomMove();
  }
}

// ===================================================
// AI - RANDOM MOVE
// ===================================================

function getRandomMove() {
  const emptyCells = [];

  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      emptyCells.push(i);
    }
  }

  const randomIndex = Math.floor(Math.random() * emptyCells.length);
  return emptyCells[randomIndex];
}

// ===================================================
// AI - WINNING MOVE FINDER
// ===================================================

function findWinningMove(player) {
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      const testBoard = [...board];
      testBoard[i] = player;

      if (checkWinnerForBoard(testBoard, player)) {
        return i;
      }
    }
  }

  return null;
}

// ===================================================
// AI - MINIMAX ALGORITHM
// ===================================================

function minimax(board, depth, isMaximizing) {
  const score = evaluateBoard(board);

  if (score === 10) {
    return score;
  }

  if (score === -10) {
    return score;
  }

  const availableMoves = getAvailableMoves(board);

  if (availableMoves.length === 0) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let move of availableMoves) {
      board[move] = "O";

      const currentScore = minimax(board, depth + 1, false);

      board[move] = "";

      bestScore = Math.max(bestScore, currentScore);
    }

    return bestScore;

  } else {
    let bestScore = Infinity;

    for (let move of availableMoves) {
      board[move] = "X";

      const currentScore = minimax(board, depth + 1, true);

      board[move] = "";

      bestScore = Math.min(bestScore, currentScore);
    }

    return bestScore;
  }
}

// ===================================================
// AI - BEST MOVE CALCULATION
// ===================================================

function getBestMove() {
  let bestScore = -Infinity;
  let bestMove = null;

  const availableMoves = getAvailableMoves(board);

  for (let move of availableMoves) {
    board[move] = "O";

    const score = minimax(board, 0, false);

    board[move] = "";

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

// ===================================================
// AI - HELPER FUNCTIONS
// ===================================================

function getAvailableMoves(board) {
  const moves = [];

  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      moves.push(i);
    }
  }

  return moves;
}

function evaluateBoard(board) {
  if (checkWinnerForBoard(board, "O")) {
    return 10;
  }

  if (checkWinnerForBoard(board, "X")) {
    return -10;
  }

  return 0;
}

// ===================================================
// STATISTICS - UPDATE UI
// ===================================================

function updateStats() {
  winsCount.textContent = stats.wins;
  lossesCount.textContent = stats.losses;
  drawsCount.textContent = stats.draws;
}
