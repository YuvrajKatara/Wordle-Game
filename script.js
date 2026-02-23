

const WORDS = [
  "code",        // 4
  "stack",       // 5
  "logic",       // 5
  "design",      // 6
  "network",     // 7
  "security",    // 8
  "optimize",    // 8
  "clean",       // 5
  "system",      // 6
  "product"      // 7
];

// Pick random word
const ANSWER = WORDS[Math.floor(Math.random() * WORDS.length)];
const WORD_LENGTH = ANSWER.length;
const MAX_GUESSES = 6;


const grid = document.getElementById("grid");
const keyboard = document.getElementById("keyboard");

let currentRow = 0;
let currentCol = 0;
let guesses = Array.from({ length: MAX_GUESSES }, () =>
  Array(WORD_LENGTH).fill("")
);


let stats = JSON.parse(localStorage.getItem("wordleStats")) || {
  played: 0,
  won: 0,
};


grid.innerHTML = "";
grid.style.gridTemplateRows = `repeat(${MAX_GUESSES}, 1fr)`;

for (let r = 0; r < MAX_GUESSES; r++) {
  const row = document.createElement("div");
  row.className = "row";
  row.style.gridTemplateColumns = `repeat(${WORD_LENGTH}, 1fr)`;

  for (let c = 0; c < WORD_LENGTH; c++) {
    const tile = document.createElement("div");
    tile.className = "tile";
    row.appendChild(tile);
  }
  grid.appendChild(row);
}


keyboard.innerHTML = "";
const KEYS = "QWERTYUIOPASDFGHJKLZXCVBNM".split("");
KEYS.push("ENTER", "⌫");

KEYS.forEach(k => {
  const key = document.createElement("div");
  key.className = "key";
  key.textContent = k;
  key.onclick = () => handleInput(k);
  keyboard.appendChild(key);
});


document.addEventListener("keydown", e => {
  if (e.key === "Enter") handleInput("ENTER");
  else if (e.key === "Backspace") handleInput("⌫");
  else if (/^[a-z]$/i.test(e.key)) handleInput(e.key.toUpperCase());
});

function handleInput(key) {
  if (currentRow >= MAX_GUESSES) return;

  if (key === "⌫" && currentCol > 0) {
    currentCol--;
    guesses[currentRow][currentCol] = "";
  }
  else if (key === "ENTER") {
    if (currentCol === WORD_LENGTH) submitGuess();
    return;
  }
  else if (currentCol < WORD_LENGTH && key.length === 1) {
    guesses[currentRow][currentCol] = key;
    currentCol++;
  }

  render();
}


function render() {
  [...document.querySelectorAll(".row")].forEach((row, r) => {
    [...row.children].forEach((tile, c) => {
      tile.textContent = guesses[r][c];
    });
  });
}


function submitGuess() {
  const guess = guesses[currentRow].join("").toLowerCase();

  if (guess.length !== WORD_LENGTH) return;

  const tiles = document.querySelectorAll(".row")[currentRow].children;

  [...guess].forEach((char, i) => {
    let status = "absent";

    if (ANSWER[i] === char) status = "correct";
    else if (ANSWER.includes(char)) status = "present";

    tiles[i].classList.add(status);
    updateKeyboard(char, status);
  });

  if (guess === ANSWER) {
    endGame(true);
    return;
  }

  currentRow++;
  currentCol = 0;

  if (currentRow === MAX_GUESSES) {
    endGame(false);
  }
}


function updateKeyboard(letter, status) {
  document.querySelectorAll(".key").forEach(k => {
    if (k.textContent === letter) {
      if (k.classList.contains("correct")) return;
      if (k.classList.contains("present") && status === "absent") return;

      k.classList.remove("correct", "present", "absent");
      k.classList.add(status);
    }
  });
}


function endGame(win) {
  stats.played++;
  if (win) stats.won++;

  localStorage.setItem("wordleStats", JSON.stringify(stats));

  setTimeout(() => {
    alert(
      win
        ? `You Won! 🎉`
        : `Game Over! Word was: ${ANSWER.toUpperCase()}`
    );
  }, 300);
}


document.getElementById("statsBtn").onclick = () => {
  document.getElementById("statsModal").classList.remove("hidden");
  document.getElementById("gamesPlayed").textContent =
    `Games Played: ${stats.played}`;
  document.getElementById("gamesWon").textContent =
    `Games Won: ${stats.won}`;
  document.getElementById("winRate").textContent =
    `Win Rate: ${stats.played ? Math.round(stats.won / stats.played * 100) : 0}%`;
};

function closeStats() {
  document.getElementById("statsModal").classList.add("hidden");
}

document.getElementById("resetBtn").onclick = () => location.reload();
