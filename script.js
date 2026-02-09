const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const playArea = document.getElementById("playArea");
const taunt = document.getElementById("taunt");
const success = document.getElementById("success");
const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");
const restartBtn = document.getElementById("restartBtn");

const taunts = [
  "Nice try 😌",
  "Bold of you to attempt that.",
  "The 'No' option is currently out of service.",
  "Please select 'Yes' (as instructed).",
  "That button is decorative. Like throw pillows.",
  "Are you fighting the algorithm or the love?",
  "Error 404: 'No' not found.",
  "The audacity… impressive.",
];

let tauntIndex = 0;

function nextTaunt() {
  taunt.textContent = taunts[tauntIndex % taunts.length];
  tauntIndex++;
}

// Keep the No button inside the play area
function moveNoButton() {
  const areaRect = playArea.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const padding = 14;

  // available range for left/top in px (relative to playArea)
  const maxX = areaRect.width - btnRect.width - padding;
  const maxY = areaRect.height - btnRect.height - padding;

  const x = padding + Math.random() * Math.max(0, maxX - padding);
  const y = padding + Math.random() * Math.max(0, maxY - padding);

  // convert to percentages within play area for responsiveness
  const leftPct = (x / areaRect.width) * 100;
  const topPct  = (y / areaRect.height) * 100;

  noBtn.style.left = `${leftPct}%`;
  noBtn.style.top  = `${topPct}%`;

  // tiny “juke” effect
  noBtn.style.transform = `translate(-50%, -50%) rotate(${(Math.random()*8 - 4).toFixed(1)}deg)`;
}

function isPointerNearNoButton(clientX, clientY) {
  const rect = noBtn.getBoundingClientRect();
  const buffer = 80; // how close before it runs away
  return (
    clientX >= rect.left - buffer &&
    clientX <= rect.right + buffer &&
    clientY >= rect.top - buffer &&
    clientY <= rect.bottom + buffer
  );
}

// Mouse: escape when hovered
noBtn.addEventListener("mouseenter", () => {
  nextTaunt();
  moveNoButton();
});

// Touch: escape on touch attempt
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  nextTaunt();
  moveNoButton();
}, { passive: false });

// If they somehow click it: deny and move anyway
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  nextTaunt();
  moveNoButton();
});

// Escape when pointer gets close
window.addEventListener("pointermove", (e) => {
  if (!success.classList.contains("hidden")) return;
  if (isPointerNearNoButton(e.clientX, e.clientY)) {
    nextTaunt();
    moveNoButton();
  }
});

// YES flow
yesBtn.addEventListener("click", () => {
  title.textContent = "Yay! 💖";
  subtitle.textContent = "Excellent choice. I knew you had taste.";
  taunt.textContent = "";
  success.classList.remove("hidden");
  noBtn.style.opacity = "0.15";
  noBtn.style.filter = "grayscale(1)";
  launchConfetti();
});

restartBtn?.addEventListener("click", () => {
  // reset
  success.classList.add("hidden");
  title.textContent = "Will you be my Valentine?";
  subtitle.textContent = "Choose wisely. Your options are “Yes” and “Yes (but with extra steps).”";
  taunt.textContent = "";
  tauntIndex = 0;

  noBtn.style.opacity = "1";
  noBtn.style.filter = "none";
  noBtn.style.transform = "translate(-50%, -50%)";
  noBtn.style.left = "62%";
  noBtn.style.top = "58%";
});

// simple floating hearts in background
const bg = document.querySelector(".bg-hearts");
function spawnHeart() {
  const h = document.createElement("div");
  h.className = "heart";
  h.style.left = `${Math.random() * 100}%`;
  h.style.bottom = `-20px`;
  const dur = 5 + Math.random() * 6;
  h.style.animationDuration = `${dur}s`;
  h.style.transform = `rotate(45deg) scale(${0.7 + Math.random() * 1.2})`;
  bg.appendChild(h);
  setTimeout(() => h.remove(), dur * 1000);
}
setInterval(spawnHeart, 260);

// CONFETTI (canvas)
const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
let confetti = [];
let confettiRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti() {
  confetti = [];
  confettiRunning = true;

  const count = 220;
  for (let i = 0; i < count; i++) {
    confetti.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 3,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.9) * 14,
      g: 0.22 + Math.random() * 0.18,
      s: 4 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      life: 120 + Math.random() * 80,
      // cute palette
      color: ["#ff5c7c", "#38d39f", "#ffd36a", "#8a7dff", "#ffffff"][Math.floor(Math.random() * 5)]
    });
  }

  requestAnimationFrame(tickConfetti);
}

function tickConfetti() {
  if (!confettiRunning) return;

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confetti.forEach(p => {
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    p.life -= 1;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7);
    ctx.restore();
  });

  confetti = confetti.filter(p => p.life > 0 && p.y < window.innerHeight + 40);

  if (confetti.length > 0) {
    requestAnimationFrame(tickConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

// Start with a slight “No” move so it’s alive
setTimeout(moveNoButton, 500);
