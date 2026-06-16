const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let scoreEl = document.getElementById("score");
let coinEl = document.getElementById("coins");
let highEl = document.getElementById("high");

let menu = document.getElementById("menu");
let over = document.getElementById("gameOver");

let state = "menu";

let player, enemies, coins;
let score, coinCount, highScore;
let speed, gravity;
let shake, slowMo;

highScore = localStorage.getItem("high") || 0;
highEl.innerText = "HIGH: " + highScore;

function init() {
  player = {
    x: 80,
    y: 300,
    w: 35,
    h: 35,
    vy: 0,
    jump: false,
    shield: false,
    jumpsLeft: 2
  };

  enemies = [];
  coins = [];

  score = 0;
  coinCount = 0;

  speed = 7;
  gravity = 1.2;

  shake = 0;
  slowMo = 1;

  state = "play";

  menu.classList.add("hidden");
  over.classList.add("hidden");
}

// 🎮 controls
document.addEventListener("keydown", e => {
  if (e.code === "Space") jump();
});

document.addEventListener("touchstart", jump);

function jump() {
  if (player.jumpsLeft > 0) {
    player.vy = -16;
    player.jumpsLeft--;
  }
}

// 🔥 spawn system (AI pattern)
setInterval(() => {
  if (state !== "play") return;

  enemies.push({
    x: 900,
    y: 320,
    w: 30,
    h: 30,
    type: Math.random() < 0.5 ? "ground" : "flying"
  });

  if (Math.random() < 0.3) {
    coins.push({
      x: 900,
      y: 250,
      r: 10
    });
  }

}, 900);

// 🌗 background cycle
function bg() {
  let t = Date.now() * 0.0005;
  let c = Math.sin(t) * 50 + 50;
  return `rgb(${c},${c},${c})`;
}

function loop() {
  if (state !== "play") return;

  ctx.clearRect(0,0,900,400);

  // shake effect
  let sx = shake > 0 ? (Math.random()*8-4) : 0;
  let sy = shake > 0 ? (Math.random()*8-4) : 0;
  if (shake > 0) shake--;

  ctx.save();
  ctx.translate(sx, sy);

  // ground
  ctx.fillStyle = "#00ffcc";
  ctx.fillRect(0, 360, 900, 40);

  // player physics
  player.y += player.vy;
  player.vy += gravity;

  if (player.y >= 300) {
    player.y = 300;
    player.jumpsLeft = 2;
  }

  ctx.fillStyle = "white";
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // enemies
  ctx.fillStyle = "red";
  for (let e of enemies) {
    e.x -= speed * slowMo;

    ctx.fillRect(e.x, e.y, e.w, e.h);

    if (hit(player, e)) die();
  }

  // coins
  ctx.fillStyle = "gold";
  for (let c of coins) {
    c.x -= speed * slowMo;

    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI*2);
    ctx.fill();

    if (hitCircle(player, c)) {
      coinCount++;
      c.x = -999;
    }
  }

  enemies = enemies.filter(e => e.x > -100);
  coins = coins.filter(c => c.x > -100);

  // AI difficulty 🔥
  speed += 0.008;
  slowMo = 1 + Math.sin(Date.now()*0.001)*0.1;

  score++;
  scoreEl.innerText = score;
  coinEl.innerText = coinCount;

  ctx.restore();

  requestAnimationFrame(loop);
}

// 💀 collision box
function hit(a,b){
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

// 🪙 coin collision
function hitCircle(p,c){
  return Math.abs(p.x - c.x) < 30 &&
         Math.abs(p.y - c.y) < 30;
}

function die(){
  state = "dead";
  shake = 30;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("high", highScore);
  }

  highEl.innerText = "HIGH: " + highScore;

  setTimeout(() => over.classList.remove("hidden"), 500);
}

// 🚀 start / restart
function startGame(){
  init();
  loop();
}

function restart(){
  init();
  loop();
}