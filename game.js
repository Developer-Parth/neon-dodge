const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");

const W = canvas.width;
const H = canvas.height;
const PLAYER_W = 42;
const PLAYER_H = 14;
const PLAYER_Y = H - 40;

const keys = { left: false, right: false };
const player = { x: W / 2 - PLAYER_W / 2, speed: 5.2 };
let blocks = [];
let score = 0;
let best = Number(localStorage.getItem("neonDodgeBest") || 0);
let spawnTimer = 0;
let spawnEvery = 55;
let running = false;

bestEl.textContent = "Best: " + best;

document.addEventListener("keydown", (e) => {
if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
});
document.addEventListener("keyup", (e) => {
if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

function spawnBlock() {
const size = 18 + Math.random() * 30;
const x = Math.random() * (W - size);
const speed = 2 + Math.random() * 2 + score / 400;
blocks.push({ x: x, y: -size, size: size, speed: speed });
}

function resetGame() {
blocks = [];
score = 0;
spawnTimer = 0;
spawnEvery = 55;
player.x = W / 2 - PLAYER_W / 2;
}
function startGame() {
resetGame();
running = true;
overlay.classList.add("hidden");
requestAnimationFrame(loop);
}

function endGame() {
running = false;
if (score > best) {
best = Math.floor(score);
localStorage.setItem("neonDodgeBest", String(best));
}
bestEl.textContent = "Best: " + best;
overlay.querySelector("h1").textContent = "GAME OVER";
startBtn.textContent = "Restart";
overlay.classList.remove("hidden");
}

function rectsHit(a, b) {
return (
a.x < b.x + b.size &&
a.x + PLAYER_W > b.x &&
a.y < b.y + b.size &&
a.y + PLAYER_H > b.y
);
}

function update() {
if (keys.left) player.x -= player.speed;
if (keys.right) player.x += player.speed;
if (player.x < 0) player.x = 0;
if (player.x > W - PLAYER_W) player.x = W - PLAYER_W;

spawnTimer += 1;
if (spawnTimer >= spawnEvery) {
spawnTimer = 0;
if (spawnEvery > 18) spawnEvery -= 0.5;
spawnBlock();
}

const playerRect = { x: player.x, y: PLAYER_Y };
for (let i = blocks.length - 1; i >= 0; i--) {
const b = blocks[i];
b.y += b.speed;
if (b.y > H) {
blocks.splice(i, 1);
score += 10;
continue;
}
if (rectsHit(playerRect, b)) {
endGame();
return;
}
}
score += 0.05;
scoreEl.textContent = "Score: " + Math.floor(score);
}

function draw() {
ctx.clearRect(0, 0, W, H);
ctx.fillStyle = "#19e3ff";
ctx.shadowColor = "#19e3ff";
ctx.shadowBlur = 12;
ctx.fillRect(player.x, PLAYER_Y, PLAYER_W, PLAYER_H);
ctx.fillStyle = "#ff3860";
ctx.shadowColor = "#ff3860";
for (const b of blocks) {
ctx.fillRect(b.x, b.y, b.size, b.size);
}
ctx.shadowBlur = 0;
}

function loop() {
if (!running) return;
update();
draw();
requestAnimationFrame(loop);
}

startBtn.addEventListener("click", startGame);