const WINS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let current = "X";
let gameOver = false;
let vsAI = false;
let scores = { X: 0, O: 0, D: 0 };

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const winCanvas = document.getElementById("win-canvas");

function buildBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";

    const mark = document.createElement("div");
    mark.className = "mark";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.style.width = "100%";
    svg.style.height = "100%";

    mark.appendChild(svg);
    cell.appendChild(mark);
    cell.addEventListener("click", () => handleClick(i));
    boardEl.appendChild(cell);
  }
  const ctx = winCanvas.getContext("2d");
  ctx.clearRect(0, 0, winCanvas.width, winCanvas.height);
}

function renderMark(i, player) {
  const cell = boardEl.children[i];
  const mark = cell.querySelector(".mark");
  const svg = mark.querySelector("svg");
  svg.innerHTML = "";

  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  if (player === "X") {
    g.className.baseVal = "mark-x";
    [
      [15, 15, 85, 85],
      [85, 15, 15, 85],
    ].forEach(([x1, y1, x2, y2]) => {
      const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l.setAttribute("x1", x1);
      l.setAttribute("y1", y1);
      l.setAttribute("x2", x2);
      l.setAttribute("y2", y2);
      g.appendChild(l);
    });
  } else {
    g.className.baseVal = "mark-o";
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", "50");
    c.setAttribute("cy", "50");
    c.setAttribute("r", "35");
    g.appendChild(c);
  }
  svg.appendChild(g);
  cell.classList.add("taken");
  requestAnimationFrame(() => mark.classList.add("show"));
  playSound(player === "X" ? "x" : "o");
}

function handleClick(i) {
  if (gameOver || board[i]) return;
  if (vsAI && current === "O") return;
  makeMove(i);
  if (!gameOver && vsAI && current === "O") setTimeout(aiMove, 350);
}

function makeMove(i) {
  board[i] = current;
  renderMark(i, current);
  const w = checkWin();
  if (w !== null) endGame(w);
  else if (board.every((c) => c)) endGame(null);
  else {
    current = current === "X" ? "O" : "X";
    setStatus();
  }
}

function checkWin() {
  for (let i = 0; i < WINS.length; i++) {
    const [a, b, c] = WINS[i];
    if (board[a] && board[a] === board[b] && board[b] === board[c]) return i;
  }
  return null;
}

function drawWinLine(winIdx) {
  const wrap = document.querySelector(".board-wrap");
  const wr = wrap.getBoundingClientRect();
  // account for device pixel ratio for crisp line on HiDPI
  const dpr = window.devicePixelRatio || 1;
  winCanvas.width = wr.width * dpr;
  winCanvas.height = wr.height * dpr;
  winCanvas.style.width = wr.width + "px";
  winCanvas.style.height = wr.height + "px";

  const [a, , c] = WINS[winIdx];
  const rA = boardEl.children[a].getBoundingClientRect();
  const rC = boardEl.children[c].getBoundingClientRect();
  const x1 = (rA.left - wr.left + rA.width / 2) * dpr;
  const y1 = (rA.top - wr.top + rA.height / 2) * dpr;
  const x2 = (rC.left - wr.left + rC.width / 2) * dpr;
  const y2 = (rC.top - wr.top + rC.height / 2) * dpr;

  const ctx = winCanvas.getContext("2d");
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 5 * dpr;
  ctx.lineCap = "round";

  let p = 0;
  (function draw() {
    p = Math.min(p + 0.07, 1);
    ctx.clearRect(0, 0, winCanvas.width, winCanvas.height);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
    ctx.stroke();
    if (p < 1) requestAnimationFrame(draw);
  })();
}

function endGame(winIdx) {
  gameOver = true;
  if (winIdx !== null) {
    const winner = current;
    scores[winner]++;
    updateScores();
    WINS[winIdx].forEach((ci) => boardEl.children[ci].classList.add("winner"));
    setTimeout(() => drawWinLine(winIdx), 50);
    statusEl.textContent = winner + " Menang! 🎉";
    statusEl.className = "status win " + winner.toLowerCase();
    playSound("win");
  } else {
    scores.D++;
    updateScores();
    statusEl.textContent = "SERI!";
    statusEl.className = "status";
    playSound("draw");
  }
}

function setStatus() {
  statusEl.textContent = "Giliran " + current;
  statusEl.className = "status " + current.toLowerCase();
}

function updateScores() {
  document.getElementById("score-x").textContent = scores.X;
  document.getElementById("score-o").textContent = scores.O;
  document.getElementById("score-draw").textContent = scores.D;
}

function resetBoard() {
  board = Array(9).fill("");
  current = "X";
  gameOver = false;
  buildBoard();
  setStatus();
  if (vsAI && current === "O") setTimeout(aiMove, 400);
}

function resetAll() {
  scores = { X: 0, O: 0, D: 0 };
  updateScores();
  resetBoard();
}

function toggleMode() {
  vsAI = !vsAI;
  document.getElementById("mode-btn").textContent = vsAI ? "2 Pemain" : "vs AI";
  document.getElementById("mode-label").textContent = vsAI
    ? "Mode: vs AI"
    : "2 Pemain";
  document.getElementById("label-o").textContent = vsAI
    ? "Komputer"
    : "Pemain O";
  resetAll();
}

// ── AI ──
function aiMove() {
  if (gameOver) return;
  makeMove(bestMove());
}
function bestMove() {
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = "O";
      if (checkWin() !== null) {
        board[i] = "";
        return i;
      }
      board[i] = "";
    }
  }
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = "X";
      if (checkWin() !== null) {
        board[i] = "";
        return i;
      }
      board[i] = "";
    }
  }
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length)
    return corners[Math.floor(Math.random() * corners.length)];
  const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

// ── Sound ──
let actx = null;
function getActx() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === "suspended") actx.resume();
  return actx;
}
function tone(freq, type, dur, vol, delay = 0) {
  try {
    const c = getActx(),
      o = c.createOscillator(),
      g = c.createGain();
    o.connect(g);
    g.connect(c.destination);
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(vol, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    o.start(c.currentTime + delay);
    o.stop(c.currentTime + delay + dur + 0.01);
  } catch (e) {}
}
function playSound(type) {
  if (type === "x") tone(440, "square", 0.06, 0.12);
  else if (type === "o") tone(330, "sine", 0.08, 0.12);
  else if (type === "win")
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(f, "triangle", 0.2, 0.2, i * 0.1),
    );
  else if (type === "draw") {
    tone(440, "sine", 0.3, 0.15);
    tone(443, "sine", 0.3, 0.1, 0.02);
  }
}

// Init
buildBoard();
setStatus();
