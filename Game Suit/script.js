// suara game
let ctx = null;
let muted = false;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function beep(freq, type, duration, volume, delay = 0, fadeOut = true) {
  if (muted) return;
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + delay);
  gain.gain.setValueAtTime(volume, c.currentTime + delay);
  if (fadeOut)
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      c.currentTime + delay + duration,
    );
  osc.start(c.currentTime + delay);
  osc.stop(c.currentTime + delay + duration + 0.01);
}

function playClick() {
  beep(600, "square", 0.04, 0.15);
}

function playShuffleTick() {
  const freq = 200 + Math.random() * 400;
  beep(freq, "square", 0.03, 0.08);
}

function playWin() {
  // Nada naik ceria: C E G C
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => beep(f, "triangle", 0.18, 0.25, i * 0.1));
}

function playLose() {
  // Nada turun sedih: G Eb C
  const notes = [392, 311, 261];
  notes.forEach((f, i) => beep(f, "sawtooth", 0.2, 0.18, i * 0.12));
}

function playDraw() {
  // Dua nada paralel flat
  beep(440, "sine", 0.25, 0.18);
  beep(444, "sine", 0.25, 0.12, 0.02); // sedikit detuned → efek "hmm"
}

function toggleMute() {
  muted = !muted;
  const btn = document.getElementById("mute-btn");
  btn.textContent = muted ? "🔇 Bisu" : "🔊 Suara";
  btn.classList.toggle("muted", muted);
}

// logika game
const emojis = { gunting: "✂️", kertas: "📄", batu: "🪨" };
const beats = { gunting: "kertas", kertas: "batu", batu: "gunting" };
const labels = { gunting: "Gunting", kertas: "Kertas", batu: "Batu" };
const score = { you: 0, com: 0, draw: 0 };
let busy = false;

function play(p) {
  if (busy) return;
  busy = true;

  playClick(); // suara klik tombol

  const options = ["gunting", "kertas", "batu"];
  const c = options[Math.floor(Math.random() * 3)];

  const emYou = document.getElementById("em-you");
  const emCom = document.getElementById("em-com");
  const rt = document.getElementById("result-text");
  const rd = document.getElementById("result-detail");

  rt.className = "result-text";
  rd.className = "result-detail";
  emYou.textContent = "⏳";
  emCom.textContent = "⏳";

  let flashes = 0;
  const flash = setInterval(() => {
    emYou.textContent = emojis[options[Math.floor(Math.random() * 3)]];
    emCom.textContent = emojis[options[Math.floor(Math.random() * 3)]];
    playShuffleTick(); // suara shuffle
    flashes++;
    if (flashes >= 6) {
      clearInterval(flash);
      emYou.textContent = emojis[p];
      emCom.textContent = emojis[c];
      emYou.classList.add("pop");
      emCom.classList.add("pop");
      setTimeout(() => {
        emYou.classList.remove("pop");
        emCom.classList.remove("pop");
      }, 400);

      let res, cls, detail;
      if (p === c) {
        res = "SERI!";
        cls = "draw";
        score.draw++;
        detail = `${labels[p]} vs ${labels[c]}`;
        playDraw(); // suara seri
      } else if (beats[p] === c) {
        res = "MENANG! 🎉";
        cls = "win";
        score.you++;
        detail = `${labels[p]} mengalahkan ${labels[c]}`;
        playWin(); // suara menang
      } else {
        res = "KALAH! 😢";
        cls = "lose";
        score.com++;
        detail = `${labels[c]} mengalahkan ${labels[p]}`;
        playLose(); // suara kalah
      }

      rt.textContent = res;
      rt.className = "result-text show " + cls;
      rd.textContent = detail;
      rd.className = "result-detail show";

      document.getElementById("s-you").textContent = score.you;
      document.getElementById("s-com").textContent = score.com;
      document.getElementById("s-draw").textContent = score.draw;

      if (cls === "lose") {
        document.getElementById("arena").classList.add("shake");
        setTimeout(
          () => document.getElementById("arena").classList.remove("shake"),
          400,
        );
      }

      busy = false;
    }
  }, 80);
}

function reset() {
  playClick(); // suara reset
  score.you = 0;
  score.com = 0;
  score.draw = 0;
  document.getElementById("s-you").textContent = 0;
  document.getElementById("s-com").textContent = 0;
  document.getElementById("s-draw").textContent = 0;
  document.getElementById("em-you").textContent = "🤔";
  document.getElementById("em-com").textContent = "🤔";
  const rt = document.getElementById("result-text");
  const rd = document.getElementById("result-detail");
  rt.className = "result-text";
  rt.textContent = "Pilih senjatamu!";
  rd.className = "result-detail";
  rd.textContent = "Tekan salah satu di bawah";
  setTimeout(() => {
    rt.className = "result-text show";
    rd.className = "result-detail show";
  }, 50);
  busy = false;
}

window.onload = () => {
  const rt = document.getElementById("result-text");
  const rd = document.getElementById("result-detail");
  setTimeout(() => {
    rt.className = "result-text show";
    rd.className = "result-detail show";
  }, 200);
};
