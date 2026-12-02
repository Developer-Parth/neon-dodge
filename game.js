var SPRITES={};["player","monster-chomper","monster-bat","monster-slime","orb-star","orb-shield","orb-gem","orb-spark","orb-hourglass","orb-magnet","orb-bomb","orb-ghost"].forEach(function(n){var im=new Image();im.src="assets/"+n+".svg";SPRITES[n]=im;});
function spriteFor(b){if(b.bonus)return"orb-star";if(b.shieldItem)return"orb-shield";if(b.mega)return"orb-gem";if(b.doubleItem)return"orb-spark";if(b.slowItem)return"orb-hourglass";if(b.magnetItem)return"orb-magnet";if(b.bombItem)return"orb-bomb";if(b.ghostItem)return"orb-ghost";return b.color==="#ff3860"?"monster-chomper":b.color==="#ff9f1a"?"monster-bat":"monster-slime";}
function drawSprite(n,x,y,w,h,s){var im=SPRITES[n];if(im&&im.complete&&im.naturalWidth>0){s=s||1;var sw=w*s,sh=h*s;ctx.drawImage(im,x+(w-sw)/2,y+(h-sh)/2,sw,sh);return true;}return false;}
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");

const DIFFS = { easy: 0.7, normal: 1, hard: 1.5 };
let diffMult = 1;
let diffName = "normal";
const diffRow = document.createElement("div");
diffRow.id = "diffRow";
const diffStyle = document.createElement("style");
diffStyle.textContent = "#diffRow{display:flex;gap:8px}.diffBtn{padding:6px 14px;font-size:14px;color:#9fd8e8;background:transparent;border:1px solid #19e3ff;border-radius:6px;cursor:pointer}.diffBtn.sel{color:#05050a;background:#19e3ff}#nameRow{display:none;gap:8px}#nameInput{padding:8px 12px;font-size:14px;color:#e8f6ff;background:#0a0a12;border:1px solid #19e3ff;border-radius:6px;width:150px}#saveBtn{padding:8px 14px;font-size:14px;color:#05050a;background:#19e3ff;border:none;border-radius:6px;cursor:pointer}#board{font-size:14px;color:#9fd8e8;text-align:center;line-height:1.6}#newBest{display:none;color:#ffe14d;font-size:18px;margin-top:6px;text-shadow:0 0 12px #ffe14d}";
document.head.appendChild(diffStyle);
["easy", "normal", "hard"].forEach(function (name) {
const b = document.createElement("button");
b.className = "diffBtn" + (name === "normal" ? " sel" : "");
b.textContent = name[0].toUpperCase() + name.slice(1);
b.addEventListener("click", function () {
diffMult = DIFFS[name];
diffName = name;
const all = diffRow.querySelectorAll(".diffBtn");
localStorage.setItem("diff", name);
for (const x of all) x.classList.remove("sel");
b.classList.add("sel");
});
diffRow.appendChild(b);
});
overlay.insertBefore(diffRow, startBtn);
try {
const savedDiff = localStorage.getItem("diff");
if (savedDiff && DIFFS[savedDiff]) {
diffMult = DIFFS[savedDiff];
diffName = savedDiff;
const allBtns = diffRow.querySelectorAll(".diffBtn");
for (const x of allBtns) x.classList.remove("sel");
const idx = ["easy", "normal", "hard"].indexOf(savedDiff);
if (idx >= 0) allBtns[idx].classList.add("sel");
}
} catch (e) {}
const nameRow = document.createElement("div");
nameRow.id = "nameRow";
const nameInput = document.createElement("input");
nameInput.id = "nameInput";
nameInput.placeholder = "Your name";
nameInput.maxLength = 12;
const saveBtn = document.createElement("button");
saveBtn.id = "saveBtn";
saveBtn.textContent = "Save score";
try { nameInput.value = localStorage.getItem("pname") || ""; } catch (e) {}
nameRow.appendChild(nameInput);
nameRow.appendChild(saveBtn);
overlay.appendChild(nameRow);
const board = document.createElement("div");
board.id = "board";
overlay.appendChild(board);
const newBest = document.createElement("div");
newBest.id = "newBest";
newBest.textContent = "NEW BEST!";
overlay.appendChild(newBest);
const statsLine = document.createElement("div");
statsLine.id = "statsLine";
statsLine.style.cssText = "font-size:13px;color:#7fb8c8;margin-top:8px";
overlay.appendChild(statsLine);
let scores = [];
try {
scores = JSON.parse(localStorage.getItem("scores") || "[]");
} catch (e) {}
function renderBoard() {
if (!scores.length) {
board.innerHTML = "";
return;
}
let html = "Top scores<br>";
scores.slice(0, 5).forEach(function (s, i) {
html += (i + 1) + ". " + s.n + " - " + s.s + " (" + s.d + ")<br>";
});
board.innerHTML = html;
}
saveBtn.addEventListener("click", function () {
const n = (nameInput.value || "Player").trim().slice(0, 12) || "Player";
localStorage.setItem("pname", n);
scores.push({ n: n, s: score, d: diffName });
scores.sort(function (a, b2) {
return b2.s - a.s;
});
scores = scores.slice(0, 10);
renderBoard();try { localStorage.setItem("scores", JSON.stringify(scores)); } catch (e) {}
nameRow.style.display = "none";
});
renderBoard();
overlay.querySelector("p").textContent = "Dodge the falling blocks. Survive as long as you can. Move: arrows or A/D, P pause, M mute.";

const W = canvas.width;
const H = canvas.height;
const PLAYER_W = 46;
const PLAYER_H = 14;
const PLAYER_Y = H - 40;

const rand = (a, b) => a + Math.random() * (b - a);

const BLOCK_TYPES = [
{ color: "#ff3860", speedMul: 1 },
{ color: "#ff9f1a", speedMul: 1.35 },
{ color: "#f7d354", speedMul: 0.8 },
];

let player = { x: W / 2 - PLAYER_W / 2, vx: 0 };
let blocks = [];
let particles = [];
let rings = [];
let stars = [];
let floaters = [];
let combo = 0;
let wrapOn = false;
try { wrapOn = localStorage.getItem("wrap") === "1"; } catch (e) {}
let comboTimer = 0;
let bestComboBeaten = false;
let score = 0;
const PLAYER_COLORS = ["#ff3860", "#ff9f1a", "#f7d354", "#4dff88", "#19e3ff", "#b26bff"];
let level = 1;
let prevLevel = 1;
let milestone = 0;
let best = Number(localStorage.getItem("best") || 0);
let sessionBest = 0;
let dayKey = new Date().toDateString();
let todayBest = Number(localStorage.getItem("best_" + dayKey) || 0);
let totalGames = Number(localStorage.getItem("totalGames") || 0);
let totalDodges = Number(localStorage.getItem("totalDodges") || 0);
let running = false;
let paused = false;
let frame = 0;
let spawnEvery = 18;
let flash = 0;
let shake = 0;
let dodged = 0;
let waveClean = true;
let lastWaveCheck = 0;
let waves = 0;
let lastMilestone = 0;
let nearMiss = 0;
let nmStreak = 0;
let orbsCollected = 0;
let shield = false;
let ghostUntil = 0;
let rainUntil = 0;
let nextRainAt = 0;
let invulnUntil = 0;
const trail = [];
let countdown = 0;
let doubleUntil = 0;
let slowUntil = 0;
let magnetUntil = 0;
let lvlFlash = 0;
let musicTimer = null;
let musicStep = 0;
const MUSIC = [220, 0, 330, 0, 262, 0, 392, 0];
const THEMES = [
{ name: "NEON NIGHT", star: "rgba(139, 233, 253, 0.45)", trail: "#8be9fd" },
{ name: "MAGMA", star: "rgba(255, 177, 77, 0.45)", trail: "#ffb14d" },
{ name: "VIRIDIAN", star: "rgba(125, 255, 90, 0.45)", trail: "#7dff5a" },
{ name: "PULSE", star: "rgba(255, 90, 208, 0.45)", trail: "#ff5ad0" },
];
let survived = 0;
let lastSurvMs = 0;
let maxCombo = 0;
let fever = false;
let bestCombo = Number(localStorage.getItem("bestCombo") || 0);
function renderStatsLine() {
statsLine.textContent = "Lifetime: " + totalGames + " games   " + totalDodges + " dodged   Best combo x" + bestCombo;
}
renderStatsLine();
let startTime = 0;
let audioCtx = null;
let muted = localStorage.getItem("muted") === "1";

for (let i = 0; i < 70; i++) {
stars.push({ x: rand(0, W), y: rand(0, H), s: rand(0.5, 2), v: rand(0.2, 1) });
}

bestEl.textContent = best;
const bgm = new Audio("assets/audio/synthwave-house-loop.ogg"); bgm.loop = true; bgm.volume = 0.3;
function sfx(n) { if (muted) return; const a = new Audio("assets/audio/" + n + ".ogg"); a.volume = 0.5; a.play().catch(function () {}); }
function syncMusic() { if (muted || paused || !running) { bgm.pause(); return; } bgm.play().catch(function () {}); }

function startMusic() {
stopMusic();
if (!muted) { bgm.play().catch(function () {}); return; }
musicTimer = setInterval(function () {
if (muted || paused || !running || document.hidden || countdown > 0) return;
const f = MUSIC[musicStep % MUSIC.length];
musicStep++;
if (f > 0) beep(f, 0.12, "triangle", 0.025);
}, Math.max(110, 220 - (level - 1) * 12));
}
function stopMusic() {
bgm.pause();
if (musicTimer) {
clearInterval(musicTimer);
musicTimer = null;
}
}
function beep(freq, dur, type, vol) {
try {
if (!audioCtx || muted) return;
const o = audioCtx.createOscillator();
const g = audioCtx.createGain();
o.type = type || "square";
o.frequency.value = freq;
g.gain.setValueAtTime(vol || 0.06, audioCtx.currentTime);
g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
o.connect(g);
g.connect(audioCtx.destination);
o.start();
o.stop(audioCtx.currentTime + dur);
} catch (e) {}
}

function initAudio() {
if (!audioCtx) {
audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}
if (audioCtx.state === "suspended") audioCtx.resume();
}

const keys = { left: false, right: false };
document.addEventListener("visibilitychange", function () {
if (document.hidden && running && !paused) paused = true;
});
window.addEventListener("blur", function () {
if (running && !paused) paused = true;
});
window.addEventListener("keydown", (e) => {
if (e.key === "ArrowLeft" || e.key === "ArrowRight") e.preventDefault();
if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
if (e.key === "Escape" && running) {
paused = true;
syncMusic();
}
if ((e.key === "p" || e.key === "P") && running) {
paused = !paused;
syncMusic();
}
if (e.key === "x" || e.key === "X") {
wrapOn = !wrapOn;
localStorage.setItem("wrap", wrapOn ? "1" : "0");
beep(wrapOn ? 700 : 400, 0.08);
}
if (e.key === "m" || e.key === "M") {
muted = !muted;
localStorage.setItem("muted", muted ? "1" : "0");
syncMusic();
}
if (!running && e.key === "Enter" && document.activeElement !== nameInput) {
startGame();
}
if (!running && (e.key === "r" || e.key === "R") && document.activeElement !== nameInput) {
startGame();

}
});
window.addEventListener("keyup", (e) => {
if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

function handleTouch(e) {
e.preventDefault();
if (paused && running) { paused = false; syncMusic(); return; }
const t = e.touches[0];
const rect = canvas.getBoundingClientRect();
const x = (t.clientX - rect.left) * (W / rect.width);
player.x = Math.max(0, Math.min(W - PLAYER_W, x - PLAYER_W / 2));
}
canvas.addEventListener("touchstart", handleTouch, { passive: false });
canvas.addEventListener("touchmove", handleTouch, { passive: false });

function startGame() {
initAudio();
player = { x: W / 2 - PLAYER_W / 2, vx: 0 };
blocks = [];
particles = [];
floaters = [];
combo = 0;
fever = false;
comboTimer = 0;
bestComboBeaten = false;
magnetUntil = 0;
lvlFlash = 0;
score = 0;
level = 1;
prevLevel = 1;
milestone = 0;
frame = 0;
spawnEvery = 18;
flash = 0;
dodged = 0;
nearMiss = 0;
survived = 0;
lastSurvMs = 0;
orbsCollected = 0;
shield = false;
waveClean = true; lastWaveCheck = waves;
maxCombo = 0;
startTime = Date.now();
running = true;
paused = false;
countdown = 180;
startMusic();
nameRow.style.display = "none";
newBest.style.display = "none";
overlay.style.display = "none";
}

function spawn() {
const size = rand(18, 34);
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
const bonus = Math.random() < 0.1;
const shieldItem = !bonus && Math.random() < Math.min(0.09, 0.04 + level * 0.004);
const mega = !bonus && !shieldItem && Math.random() < 0.03;
const doubleItem = !bonus && !shieldItem && !mega && Math.random() < 0.04;
const slowItem = !bonus && !shieldItem && !mega && !doubleItem && Math.random() < 0.04;
const magnetItem = !bonus && !shieldItem && !mega && !doubleItem && !slowItem && Math.random() < Math.min(0.08, 0.03 + level * 0.003);
const bombItem = !bonus && !shieldItem && !mega && !doubleItem && !slowItem && !magnetItem && Math.random() < 0.03;
const ghostItem = !bonus && !shieldItem && !mega && !doubleItem && !slowItem && !magnetItem && !bombItem && Math.random() < 0.03;
blocks.push({
x: rand(0, W - size),
y: -size,
size: bonus || shieldItem || mega || doubleItem || slowItem || magnetItem || bombItem || ghostItem ? 18 : size,
color: bonus ? "#ffe14d" : shieldItem ? "#19e3ff" : mega ? "#b26bff" : doubleItem ? "#7dff5a" : slowItem ? "#ffb14d" : magnetItem ? "#ff5ad0" : bombItem ? "#ff3860" : ghostItem ? "#e8f6ff" : type.color,
counted: false,
bonus: bonus,
shieldItem: shieldItem,
mega: mega,
doubleItem: doubleItem,
slowItem: slowItem,
magnetItem: magnetItem,
bombItem: bombItem,
ghostItem: ghostItem,
speed: (2 + Math.random() * 2) * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
if (shieldItem) floaters.push({ x: W / 2 - 130, y: 60, text: "SHIELD ORB INCOMING", life: 1 });
if (magnetItem) floaters.push({ x: W / 2 - 130, y: 80, text: "MAGNET ORB INCOMING", life: 1 });
if (doubleItem) floaters.push({ x: W / 2 - 130, y: 100, text: "2X ORB INCOMING", life: 1 });
if (bombItem) floaters.push({ x: W / 2 - 130, y: 120, text: "BOMB ORB INCOMING", life: 1 });
if (ghostItem) floaters.push({ x: W / 2 - 130, y: 140, text: "GHOST ORB INCOMING", life: 1 });
}

function spawnDiagonal() {
waves += 1;
const goRight = Math.random() < 0.5;
floaters.push({ x: W / 2 - 40, y: 120, text: "DIAGONAL!", life: 1.2 });
for (let i = 0; i < 6; i++) {
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: goRight ? 40 + i * 60 : W - 64 - i * 60,
y: -24 - i * 34,
size: 24,
color: type.color,
counted: false,
speed: 2.3 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(600, 0.12, "triangle");
}
function spawnV() {
const cxv = rand(80, W - 80);
waves += 1;
floaters.push({ x: W / 2 - 40, y: 120, text: "FORMATION!", life: 1.2 });
for (let i = 0; i < 5; i++) {
const off = i - 2;
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: cxv + off * 30,
y: -24 - Math.abs(off) * 26,
size: 24,
color: type.color,
counted: false,
speed: 2.4 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(520, 0.12, "triangle");
}
function spawnWave() {
const gapX = rand(60, W - 60);
waves += 1;
floaters.push({ x: W / 2 - 30, y: 120, text: "WAVE!", life: 1.2 });
for (let x = 0; x < W; x += 34) {
if (Math.abs(x + 12 - gapX) < 70) continue;
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: x,
y: -24,
size: 24,
color: type.color,
counted: false,
speed: 2.2 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(330, 0.12, "triangle");
}

function spawnColumns() {
waves += 1;
floaters.push({ x: W / 2 - 40, y: 120, text: "COLUMNS!", life: 1.2 });
const cols = 3 + Math.floor(Math.random() * 3);
for (let c = 0; c < cols; c++) {
const cx = rand(30, W - 54);
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
for (let i = 0; i < 4; i++) {
blocks.push({
x: cx,
y: -24 - i * 34,
size: 24,
color: type.color,
counted: false,
speed: 2.3 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
}
beep(440, 0.12, "triangle");
}

function spawnWall() {
waves += 1;
floaters.push({ x: W / 2 - 40, y: 120, text: "WALL!", life: 1.2 });
const gapX = rand(60, W - 120);
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
for (let x = 0; x < W; x += 28) {
if (x > gapX - 40 && x < gapX + 40) continue;
blocks.push({
x: x,
y: -24,
size: 24,
color: type.color,
counted: false,
speed: 2.1 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(392, 0.14, "sawtooth");
}

function spawnSpiral() {
waves += 1;
floaters.push({ x: W / 2 - 40, y: 120, text: "SPIRAL!", life: 1.2 });
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
const phase = Math.random() * Math.PI * 2;
for (let i = 0; i < 14; i++) {
blocks.push({
x: W / 2 + Math.sin(phase + i * 0.55) * (W / 3) - 12,
y: -24 - i * 40,
size: 24,
color: type.color,
counted: false,
speed: 2.2 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(494, 0.12, "triangle");
}

function spawnZigzag() {
waves += 1;

floaters.push({ x: W / 2 - 40, y: 120, text: "ZIGZAG!", life: 1.2 });
let zx = 80;
for (let r = 0; r < 5; r++) {
for (let x = 0; x < W; x += 40) {
if (Math.abs(x + 10 - zx) < 60) continue;
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: x,
y: -24 - r * 60,
size: 24,
color: type.color,
counted: false,
speed: 2.3 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});}
zx = zx + (r % 2 === 0 ? 240 : -240);
if (zx < 60) zx = 60;
if (zx > W - 60) zx = W - 60;
}
beep(600, 0.12, "triangle");
}
function spawnTunnel() {
waves += 1;
floaters.push({ x: W / 2 - 40, y: 120, text: "TUNNEL!", life: 1.2 });
const gapX = 120 + Math.random() * (W - 240);
for (let x = 0; x < W; x += 40) {
if (Math.abs(x + 10 - gapX) < 90) continue;
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: x,
y: -24,
size: 24,
color: type.color,
counted: false,
speed: 2.6 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});}
beep(700, 0.12, "square");
}
function spawnGrid() {
waves += 1;
floaters.push({ x: W / 2 - 30, y: 120, text: "GRID!", life: 1.2 });
for (let gy = 0; gy < 4; gy++) {
for (let gx = 0; gx < W; gx += 60) {
if ((gx / 60 + gy) % 3 === 0) continue;
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: gx,
y: -24 - gy * 60,
size: 24,
color: type.color,
counted: false,
speed: 2.4 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
}
beep(587, 0.12, "sawtooth");
}
function spawnRain() {
waves += 1;
floaters.push({ x: W / 2 - 30, y: 120, text: "RAIN!", life: 1.2 });
for (let i = 0; i < 16; i++) {
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: Math.random() * (W - 24),
y: -24 - Math.random() * 300,
size: 24,
color: type.color,
counted: false,
speed: 2.8 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(660, 0.1, "triangle");
}
function spawnCross() {
waves += 1;
floaters.push({ x: W / 2 - 30, y: 120, text: "CROSS!", life: 1.2 });
for (let i = 0; i < 8; i++) {
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: 40 + i * 80,
y: -24 - i * 50,
size: 24,
color: type.color,
counted: false,
speed: 2.5 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
blocks.push({
x: W - 64 - i * 80,
y: -24 - i * 50,
size: 24,
color: type.color,
counted: false,
speed: 2.5 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(720, 0.12, "square");
}

function spawnSine() {
waves += 1;
floaters.push({ x: W / 2 - 30, y: 120, text: "SINE!", life: 1.2 });
for (let i = 0; i < 10; i++) {
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
blocks.push({
x: (Math.sin(i * 0.8) * 0.5 + 0.5) * (W - 24),
y: -24 - i * 70,
size: 24,
color: type.color,
counted: false,
speed: 2.6 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult,
});
}
beep(640, 0.12, "triangle");
}
function spawnFunnel() {
waves += 1;
const gapX = 120 + Math.random() * (W - 240);
floaters.push({ x: W / 2 - 40, y: 120, text: "FUNNEL!", life: 1.2 });
for (let i = 0; i < 8; i++) {
const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
const sp = 2.5 * type.speedMul * (1 + (level - 1) * 0.12) * diffMult;
blocks.push({ x: gapX - 60 - i * 46, y: -24 - i * 60, size: 24, color: type.color, counted: false, speed: sp });
blocks.push({ x: gapX + 60 + i * 46, y: -24 - i * 60, size: 24, color: type.color, counted: false, speed: sp });
}
beep(560, 0.12, "triangle");
}

function burst(bx, by, bcolor) {
for (let i = 0; i < 10; i++) {
particles.push({ x: bx, y: by, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 0.6, color: bcolor });
}
}
function explode() {
const cx = player.x + PLAYER_W / 2;
for (let i = 0; i < 40; i++) {
const a = Math.random() * Math.PI * 2;
const s = rand(1, 5);
particles.push({
x: cx,
y: PLAYER_Y,
vx: Math.cos(a) * s,
vy: Math.sin(a) * s - 1,
life: 1,
});
}
}

function updateParticles() {
for (const p of particles) {
p.x += p.vx;
p.y += p.vy;
p.vy += 0.08;
p.life -= 0.02;
}
particles = particles.filter((p) => p.life > 0);
for (const r of rings) { r.r += 6; r.life -= 0.03; }
rings = rings.filter(function (r) { return r.life > 0; });
}

function updateStars() {
for (const st of stars) {
st.y += st.v * (0.6 + level * 0.15);
if (st.y > H) {
st.y = 0;
st.x = rand(0, W);
}
}
}

function updateFloaters() {
for (const f of floaters) {
f.y -= 0.6;
f.life -= 0.02;
}
floaters = floaters.filter((f) => f.life > 0);
}

function update() {
if (waves !== lastWaveCheck) {
if (lastWaveCheck > 0 && waveClean) { score += 50; floaters.push({ x: W / 2 - 80, y: 180, text: "PERFECT WAVE +50", life: 1.5 }); }
waveClean = true;
lastWaveCheck = waves;
}
if (countdown > 0) {
countdown -= 1;
if (countdown === 0) floaters.push({ x: W / 2 - 20, y: H / 2 - 80, text: "GO!", life: 1 });
return;
}
frame++;
if (frame % spawnEvery === 0) spawn();
if (frame % 900 === 450) spawnWave();
if (frame % 1500 === 750) spawnV();
if (frame % 2100 === 1050) spawnDiagonal();
if (frame % 2400 === 1200) spawnColumns();
if (frame % 3000 === 1500) spawnWall();
if (frame % 3600 === 1800) spawnSpiral();
if (frame % 4200 === 2100) spawnZigzag();
if (frame % 5100 === 2550) spawnTunnel();
if (frame % 5700 === 2850) spawnGrid();
if (frame % 6300 === 3150) spawnRain();
if (frame % 6600 === 3300) spawnCross();
if (frame % 7200 === 3600) spawnSine();
if (frame % 7800 === 3900) spawnFunnel();
if (waves > 0 && waves % 10 === 0 && waves !== lastMilestone) {
lastMilestone = waves;
floaters.push({ x: W / 2 - 60, y: 150, text: waves + " WAVES!", life: 1.5 });
beep(750, 0.15, "square");
}

level = 1 + Math.floor(score / 150);
spawnEvery = Math.max(10, Math.round((20 - level) / diffMult));
if (level > prevLevel) {
startMusic();
beep(660 + level * 60, 0.15, "square");
lvlFlash = 1;
burst(player.x + PLAYER_W / 2, PLAYER_Y, "#ffe14d");
beep(660 + level * 40, 0.12, "square");
floaters.push({ x: W / 2 - 40, y: H / 2 - 40, text: "LEVEL " + level, life: 1.5 });
if ((level - 1) % 5 === 0 && level > 1) floaters.push({ x: W / 2 - 80, y: H / 2 - 64, text: "THEME: " + THEMES[Math.floor((level - 1) / 5) % THEMES.length].name, life: 1.5 });
prevLevel = level;
}

const SPEED = 6;
if (keys.left) player.vx = -SPEED;
else if (keys.right) player.vx = SPEED;
else player.vx = 0;
if (player.vx !== 0 && frame % 3 === 0) {
particles.push({ x: player.x + PLAYER_W / 2, y: PLAYER_Y + PLAYER_H + 2, vx: (Math.random() - 0.5) * 0.6, vy: 0.8 + Math.random() * 0.6, life: 0.5 });
}
if (fever && frame % 4 === 0) {
particles.push({ x: player.x + Math.random() * PLAYER_W, y: PLAYER_Y + PLAYER_H, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, life: 0.7, color: "#ffe14d" });
}
player.x += player.vx;
trail.push(player.x);
const maxTrail = Math.min(30, 6 + level * 3 + (combo >= 10 ? 6 : combo >= 5 ? 3 : 0));
while (trail.length > maxTrail) trail.shift();
if (wrapOn) {
if (player.x < -PLAYER_W) player.x = W;
if (player.x > W) player.x = -PLAYER_W;
} else {
if (player.x < 0) player.x = 0;
if (player.x > W - PLAYER_W) player.x = W - PLAYER_W;
}

const slowMul = Date.now() < slowUntil ? 0.5 : 1;
for (const b of blocks) b.y += b.speed * slowMul;
if (Date.now() < magnetUntil) {
for (const b of blocks) {
if (b.bonus || b.shieldItem || b.mega || b.doubleItem || b.slowItem || b.magnetItem || b.bombItem || b.ghostItem) {
const targetX = player.x + PLAYER_W / 2 - b.size / 2;
b.x += (targetX - b.x) * 0.06;
}
}
}
blocks = blocks.filter((b) => b.y < H + 40);

for (const b of blocks) {
if (
b.x < player.x + PLAYER_W &&
b.x + b.size > player.x &&
b.y < PLAYER_Y + PLAYER_H &&
b.y + b.size > PLAYER_Y
) {
if (b.bonus) {
score += 100;
orbsCollected += 1;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "BONUS +100", life: 1 });
beep(1560, 0.12, "triangle");
burst(b.x, PLAYER_Y, "#ffe14d");
b.y = H + 999;
} else if (b.mega) {
score += 250;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "MEGA +250", life: 1 });
beep(1980, 0.15, "triangle");
burst(b.x, PLAYER_Y, "#b26bff");
b.y = H + 999;
} else if (b.doubleItem) {
doubleUntil = Date.now() + 10000;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "DOUBLE POINTS 10s", life: 1.2 });
beep(880, 0.15, "triangle");
burst(b.x, PLAYER_Y, "#7dff5a");
b.y = H + 999;
} else if (b.slowItem) {
slowUntil = Date.now() + 5000;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "SLOW-MO 5s", life: 1.2 });
beep(440, 0.2, "sine");
burst(b.x, PLAYER_Y, "#ffb14d");
b.y = H + 999;
} else if (b.magnetItem) {
magnetUntil = Date.now() + 8000;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "MAGNET 8s", life: 1.2 });
beep(1100, 0.15, "triangle");
burst(b.x, PLAYER_Y, "#ff5ad0");
b.y = H + 999;
} else if (b.bombItem) {
let blasted = 0;
for (const hb of blocks) {
if (!hb.bonus && !hb.shieldItem && !hb.mega && !hb.doubleItem && !hb.slowItem && !hb.magnetItem && !hb.bombItem && !hb.ghostItem && hb.y > 0 && hb.y < H) {
burst(hb.x, hb.y, hb.color);
hb.y = H + 999;
blasted += 1;
}
}
score += blasted * 10;
floaters.push({ x: W / 2 - 60, y: H / 2 - 60, text: "BOMB! +" + blasted * 10, life: 1.5 });
shake = Math.max(shake, 18);
beep(90, 0.4, "sawtooth");
rings.push({ x: player.x + PLAYER_W / 2, y: PLAYER_Y, r: 10, life: 0.6 });
b.y = H + 999;
} else if (b.ghostItem) {
ghostUntil = Date.now() + 5000;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "GHOST 5s", life: 1.2 });
beep(500, 0.2, "sine");
burst(b.x, PLAYER_Y, "#e8f6ff");
b.y = H + 999;
sfx("pickup");
} else if (b.shieldItem) {
shield = true;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "SHIELD!", life: 1 });
beep(720, 0.15, "sine");
burst(b.x, PLAYER_Y, "#19e3ff");
b.y = H + 999;
sfx("levelup");
} else if (shield) {
shield = false;
invulnUntil = performance.now() + 1500;
waveClean = false;
floaters.push({ x: W / 2 - 40, y: H / 2 - 60, text: "SHIELD LOST", life: 1.2 });
shake = Math.max(shake, 14);
beep(180, 0.25, "sawtooth");
b.y = H + 999;
} else if (performance.now() < invulnUntil) {
b.y = H + 999;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 70, text: "GRACE!", life: 0.8 });
beep(880, 0.1, "triangle");
} else if (Date.now() >= ghostUntil) {
endGame();
return;
}
}
if (!b.counted && b.y > PLAYER_Y + PLAYER_H) {
b.counted = true;
dodged += 1;
const dx = Math.max(player.x - (b.x + b.size), b.x - (player.x + PLAYER_W));
if (dx < 40) {
combo += 1;
comboTimer = 180;
if (combo >= 15 && !fever) {
fever = true;
floaters.push({ x: W / 2 - 60, y: H / 2 - 90, text: "FEVER x3", life: 1.5 });
beep(880, 0.2, "square");
}
if (combo % 5 === 0) {
floaters.push({ x: W / 2 - 60, y: H / 2 - 90, text: "COMBO x" + combo + "!", life: 1.4 });
beep(1560, 0.2, "square");
beep(1560 + combo * 20, 0.12, "triangle", 0.04);
}
maxCombo = Math.max(maxCombo, combo);
if (!bestComboBeaten && bestCombo > 0 && maxCombo > bestCombo) {
bestComboBeaten = true;
floaters.push({ x: W / 2 - 80, y: H / 2 - 70, text: "NEW BEST COMBO!", life: 1.6 });
beep(1320, 0.25, "triangle");
}
if (maxCombo > bestCombo) {
bestCombo = maxCombo;
localStorage.setItem("bestCombo", String(bestCombo));
}
const bonus = 25 * combo;
score += bonus;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 24, text: "+" + bonus + (combo > 1 ? " x" + combo : ""), life: 1 });
shake = Math.max(shake, 5);
beep(990, 0.07, "sine");
}
if (dx < 8) {
nearMiss += 1;
nmStreak += 1;
const nmBonus = 50 * nmStreak;
score += nmBonus;
floaters.push({ x: Math.min(Math.max(b.x, 20), W - 60), y: PLAYER_Y - 50, text: nmStreak > 1 ? "NEAR MISS x" + nmStreak + "! +" + nmBonus : "NEAR MISS! +50", life: 1 });
shake = Math.max(shake, 8);
beep(1100 + nmStreak * 120, 0.12, "square");
}
}
}

if (comboTimer > 0) {
comboTimer -= 1;
if (comboTimer === 0) { combo = 0; nmStreak = 0; fever = false; }
if (comboTimer === 0) beep(220, 0.15, "triangle", 0.04);
}
if (combo >= 5 && comboTimer === 60) beep(440, 0.08, "square", 0.03);
if (combo >= 5 && comboTimer === 30) beep(330, 0.08, "square", 0.03);
score += (Date.now() < doubleUntil ? 2 : 1) * (fever ? 3 : 1);
survived = Math.floor((Date.now() - startTime) / 1000);
const survMs = Math.floor(survived / 30);
if (survMs > lastSurvMs) {
lastSurvMs = survMs;
score += 150;
floaters.push({ x: W / 2 - 60, y: H / 2 - 110, text: "SURVIVED " + survMs * 30 + "s +150", life: 1.4 });
sfx("pickup");
beep(990, 0.15, "triangle");
}
scoreEl.textContent = score;
const m = Math.floor(score / 200);
if (m > milestone) {
milestone = m;
beep(660, 0.1, "triangle");
sfx("levelup");
}
if (running && Date.now() > nextRainAt) {
rainUntil = Date.now() + 8000;
nextRainAt = Date.now() + 45000;
}
}

function endGame() {
stopMusic();
running = false;
paused = false;
explode();
lvlFlash = 1;
shake = 22;
if (score > Number(localStorage.getItem("best_" + diffName) || 0)) localStorage.setItem("best_" + diffName, String(score));
totalGames += 1;
totalDodges += dodged;
if (score > sessionBest) sessionBest = score;
sfx("gameover");
if (score > todayBest) { todayBest = score; localStorage.setItem("best_" + dayKey, todayBest); }
localStorage.setItem("totalGames", String(totalGames));
localStorage.setItem("totalDodges", String(totalDodges));
renderStatsLine();
beep(140, 0.5, "sawtooth");
if (score > best) {
newBest.style.display = "block";
best = score;
localStorage.setItem("best", String(best));
bestEl.textContent = best;
}
overlay.querySelector("h1").textContent = "Game Over";
const totalOrbs = Number(localStorage.getItem("totalOrbs") || 0) + orbsCollected;
localStorage.setItem("totalOrbs", String(totalOrbs));
overlay.querySelector("p").innerHTML += "   Lifetime orbs: " + totalOrbs;
overlay.querySelector("p").innerHTML += "   Best (" + diffName + "): " + (localStorage.getItem("best_" + diffName) || 0);
const secs = Math.floor((Date.now() - startTime) / 1000);
overlay.querySelector("p").innerHTML = "Score: " + score + "   Best: " + best + "   (" + diffName + ")<br>Time: " + secs + "s   Dodged: " + dodged + "   Max combo: x" + maxCombo + "   Near misses: " + nearMiss + "   Orbs: " + orbsCollected + "   Waves: " + waves + "<br>Lifetime: " + totalGames + " games, " + totalDodges + " blocks dodged";
nameInput.value = "";
overlay.querySelector("p").innerHTML += "<br>Today best: " + todayBest;
nameRow.style.display = score > 0 ? "flex" : "none";
startBtn.textContent = "Restart";
overlay.style.display = "flex";
}

function draw() {
ctx.clearRect(0, 0, W, H);
const TINTS = ["rgba(25, 227, 255, 0.03)", "rgba(255, 90, 208, 0.03)", "rgba(125, 255, 90, 0.03)", "rgba(255, 177, 77, 0.03)", "rgba(178, 107, 255, 0.03)"];
ctx.fillStyle = TINTS[(level - 1) % TINTS.length];
ctx.fillRect(0, 0, W, H);
ctx.save();
if (shake > 0) {
ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
shake *= 0.88;
if (shake < 0.4) shake = 0;
}
const theme = THEMES[Math.floor((level - 1) / 5) % THEMES.length];
ctx.fillStyle = theme.star;
for (const st of stars) {
ctx.fillRect(st.x, st.y, st.s, st.s);
}
if (level >= 5) {
ctx.strokeStyle = "rgba(139, 233, 253, 0.18)";
ctx.lineWidth = 2;
const lineCount = Math.min(6, level - 4);
for (let i = 0; i < lineCount; i++) {
const sx = (i * 173 + frame * 7) % W;
const sy = (i * 271 + frame * 22) % H;
ctx.beginPath();
ctx.moveTo(sx, sy);
ctx.lineTo(sx - 6, sy + 26);
ctx.stroke();
}
}
if (Date.now() < rainUntil) {
ctx.strokeStyle = "rgba(139, 233, 253, 0.22)";
ctx.lineWidth = 1;
for (let i = 0; i < 40; i++) {
const rx = (i * 97 + frame * 2) % W;
const ry = (i * 211 + frame * 30) % H;
ctx.beginPath();
ctx.moveTo(rx, ry);
ctx.lineTo(rx - 3, ry + 14);
ctx.stroke();
}
}
const baseColor = PLAYER_COLORS[(level - 1) % PLAYER_COLORS.length];
ctx.fillStyle = theme.trail;
for (let i = 0; i < trail.length; i++) {
ctx.globalAlpha = ((i + 1) / trail.length) * 0.35;
ctx.fillStyle = combo >= 10 ? "#ff5a5a" : combo >= 5 ? "#7dff5a" : baseColor;
if (fever) ctx.fillStyle = "#ffe14d";
if (Date.now() < ghostUntil) ctx.fillStyle = "#e8f6ff";
ctx.fillRect(trail[i], PLAYER_Y, PLAYER_W, PLAYER_H);
}
ctx.globalAlpha = 1;
ctx.shadowBlur = 16;
ctx.fillStyle = combo >= 10 ? "#ff5a5a" : combo >= 5 ? "#7dff5a" : baseColor;
if (fever) ctx.fillStyle = Math.floor(frame / 4) % 2 === 0 ? "#ffe14d" : "#ff5a5a";
if (running) {
const blinkOff = performance.now() < invulnUntil && Math.floor(performance.now() / 120) % 2 === 0;
if (!blinkOff) {
if (!drawSprite("player", player.x + 1, PLAYER_Y - 22, 44, 44)) ctx.fillRect(player.x, PLAYER_Y, PLAYER_W, PLAYER_H);
}
if (shield) {
ctx.strokeStyle = "#19e3ff";
ctx.lineWidth = 3;
ctx.strokeRect(player.x - 4, PLAYER_Y - 4, PLAYER_W + 8, PLAYER_H + 8);
}
if (Date.now() < ghostUntil) {
ctx.strokeStyle = "#e8f6ff";
ctx.lineWidth = 2;
ctx.strokeRect(player.x - 7, PLAYER_Y - 7, PLAYER_W + 14, PLAYER_H + 14);
}
if (Date.now() < magnetUntil) {
ctx.strokeStyle = "rgba(255, 90, 208, 0.5)";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(player.x + PLAYER_W / 2, PLAYER_Y + PLAYER_H / 2, 40 + Math.sin(frame / 8) * 6, 0, Math.PI * 2);
ctx.stroke();
}
}
for (const b of blocks) {
if (b.y < 0 && b.speed > 3.5) {
ctx.shadowBlur = 0;
ctx.fillStyle = "#ff3355";
ctx.beginPath();
ctx.moveTo(b.x + b.size / 2, 2);
ctx.lineTo(b.x + b.size / 2 - 7, 14);
ctx.lineTo(b.x + b.size / 2 + 7, 14);
ctx.closePath();
ctx.fill();
}
if (b.y < 0 && b.speed <= 3.5) {
ctx.fillStyle = "rgba(255, 90, 90, 0.5)";
ctx.fillRect(b.x, 0, b.size, 3);
}
}
for (const b of blocks) {
ctx.shadowBlur = 10;
ctx.shadowColor = b.color;
ctx.fillStyle = b.color;
if (!drawSprite(spriteFor(b), b.x, b.y, b.size, b.size, 1.5)) {
if (b.bonus || b.shieldItem || b.mega || b.bombItem || b.ghostItem) {
ctx.beginPath();
ctx.arc(b.x + b.size / 2, b.y + b.size / 2, b.size / 2, 0, Math.PI * 2);
ctx.fill();
} else {
ctx.fillRect(b.x, b.y, b.size, b.size);
}
}
}
ctx.shadowBlur = 6;
for (const p of particles) {
ctx.globalAlpha = Math.max(0, p.life);
ctx.fillStyle = p.color || "#ff3860";
        ctx.shadowColor = p.color || "#ff3860";
ctx.fillRect(p.x, p.y, 4, 4);
}
ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
for (const r of rings) {
ctx.globalAlpha = Math.max(0, r.life);
ctx.strokeStyle = "#ffe14d";
ctx.shadowColor = "#ffe14d"
ctx.shadowBlur = 8;
ctx.beginPath();
ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
ctx.stroke();
}
ctx.shadowBlur = 0;
ctx.globalAlpha = 1;
for (const f of floaters) {
ctx.globalAlpha = Math.max(0, f.life);
ctx.fillStyle = "#8be9fd";
ctx.shadowColor = "#8be9fd";
ctx.shadowBlur = 8;
ctx.font = "bold 16px sans-serif";
ctx.fillText(f.text, f.x, f.y);
}
ctx.shadowBlur = 0;
ctx.globalAlpha = 1;
if (flash > 0) {
ctx.fillStyle = "rgba(255, 56, 96, " + (flash * 0.35) + ")";
ctx.fillRect(0, 0, W, H);
flash -= 0.03;
}
ctx.fillStyle = "#8be9fd";
ctx.font = "14px sans-serif";
ctx.shadowColor = "#8be9fd";
ctx.shadowBlur = 6;
ctx.fillText("Level " + level + " - " + diffName, 10, 20);
ctx.fillText("Time " + survived + "s", W - 160, 20);
ctx.fillText("Best " + best, W - 160, 40);
ctx.shadowBlur = 0;
ctx.shadowColor = "#ffb14d"; ctx.shadowBlur = 6;
 if (nmStreak > 1) { ctx.fillStyle = "#ffb14d"; ctx.fillText("NM x" + nmStreak, W - 160, 60); ctx.shadowBlur = 0; }
ctx.shadowColor = "#7fb8c8"; ctx.shadowBlur = 6;
if (todayBest > 0) { ctx.fillStyle = "#7fb8c8"; ctx.fillText("Today " + todayBest, W - 160, 80); ctx.shadowBlur = 0; }
ctx.shadowColor = "#9fe08a"; ctx.shadowBlur = 6;
if (dodged > 0) { ctx.fillStyle = "#9fe08a"; ctx.fillText("Dodged " + dodged, W - 160, 100); ctx.shadowBlur = 0; }
ctx.shadowColor = "#c79bff"; ctx.shadowBlur = 6;
if (waves > 0) { ctx.fillStyle = "#c79bff"; ctx.fillText("Wave " + waves, W - 160, 120); ctx.shadowBlur = 0; }
if (combo > 1) {
ctx.fillStyle = "#ffe14d";
ctx.shadowColor = "#ffe14d";
ctx.shadowBlur = 6;
ctx.fillText("Combo x" + combo, 10, 40);
ctx.fillText("Best combo x" + bestCombo, 10, 60);
ctx.shadowBlur = 0;
if (sessionBest > 0) {
ctx.shadowColor = "#ffe14d";
ctx.shadowBlur = 6;
ctx.fillText("Session best " + sessionBest, 10, 80);
ctx.shadowBlur = 0;
}
ctx.fillRect(10, 46, (comboTimer / 180) * 60, 4);
ctx.fillStyle = "#8be9fd";
let py = 100;
if (Date.now() < doubleUntil) { ctx.fillStyle = "#7dff5a"; ctx.fillText("x2 SCORE " + Math.ceil((doubleUntil - Date.now()) / 1000) + "s", 10, py); py += 16; }
if (Date.now() < ghostUntil) { ctx.fillStyle = "#e8f6ff"; ctx.fillText("GHOST " + Math.ceil((ghostUntil - Date.now()) / 1000) + "s", 10, py); py += 16; }
if (Date.now() < magnetUntil) { ctx.fillStyle = "#ff5ad0"; ctx.fillText("MAGNET " + Math.ceil((magnetUntil - Date.now()) / 1000) + "s", 10, py); py += 16; }
if (Date.now() < slowUntil) { ctx.fillStyle = "#ffb14d"; ctx.fillText("SLOW " + Math.ceil((slowUntil - Date.now()) / 1000) + "s", 10, py); py += 16; }
if (shield) { ctx.fillStyle = "#19e3ff"; ctx.fillText("SHIELD", 10, py); }
}
if (Date.now() < slowUntil) {
ctx.fillStyle = "rgba(255, 177, 77, 0.08)";
ctx.fillRect(0, 0, W, H);
}
if (Date.now() < slowUntil) {
ctx.fillStyle = "#ffb14d";
ctx.fillText("SLOW " + Math.ceil((slowUntil - Date.now()) / 1000) + "s", W - 70, 80);
ctx.fillStyle = "#8be9fd";
}
if (Date.now() < doubleUntil) {
ctx.fillStyle = "rgba(125, 255, 90, 0.07)";
ctx.fillRect(0, 0, W, H);
}
if (Date.now() < doubleUntil) {
ctx.fillStyle = "#7dff5a";
ctx.shadowColor = "#7dff5a";
ctx.shadowBlur = 6;
ctx.fillText("x2 " + Math.ceil((doubleUntil - Date.now()) / 1000) + "s", W - 70, 60);
ctx.shadowBlur = 0;
ctx.fillStyle = "#8be9fd";
}
if (Date.now() < magnetUntil) {
ctx.fillStyle = "#ff5ad0";
ctx.shadowColor = "#ff5ad0";
ctx.shadowBlur = 6;
ctx.fillText("MAGNET " + Math.ceil((magnetUntil - Date.now()) / 1000) + "s", W - 70, 100);
ctx.shadowBlur = 0;
ctx.fillStyle = "#8be9fd";
}
if (Date.now() < ghostUntil) {
ctx.fillStyle = "#e8f6ff";
ctx.shadowColor = "#e8f6ff";
ctx.shadowBlur = 6;
ctx.fillText("GHOST " + Math.ceil((ghostUntil - Date.now()) / 1000) + "s", W - 70, 120);
ctx.shadowBlur = 0;
ctx.fillStyle = "#8be9fd";
}
if (shield) {
ctx.fillStyle = "#19e3ff";
ctx.shadowColor = "#19e3ff";
ctx.shadowBlur = 6;
ctx.fillText("SHIELD", W - 70, 140);
ctx.shadowBlur = 0;
ctx.fillStyle = "#8be9fd";
}
if (fever) {
ctx.strokeStyle = "rgba(255, 51, 85, " + (0.4 + Math.sin(frame / 6) * 0.2).toFixed(3) + ")";
ctx.lineWidth = 6;
ctx.strokeRect(3, 3, W - 6, H - 6);
ctx.fillStyle = "#ff5a5a";
ctx.font = "bold 14px sans-serif";
ctx.shadowColor = "#ff5a5a";
ctx.shadowBlur = 8;
ctx.fillText("FEVER x3", W - 70, 160);
ctx.shadowBlur = 0;
}
ctx.textAlign = "right";
ctx.shadowColor = "#8be9fd";
ctx.shadowBlur = 8;
ctx.fillText("Score " + score, W - 10, 20);
ctx.shadowBlur = 0;
ctx.textAlign = "left";
ctx.shadowColor = "#8be9fd";
ctx.shadowBlur = 4;
ctx.fillText("Next level at " + level * 150 + " pts", 10, H - 44);
ctx.shadowBlur = 0;
if (wrapOn) {
ctx.shadowColor = "#8be9fd";
ctx.shadowBlur = 6;
ctx.fillStyle = "#8be9fd";
ctx.fillText("< WRAP >", 10, H - 10);
ctx.fillText("< WRAP >", W - 80, H - 10);
ctx.shadowBlur = 0;
}
if (combo > 1 && comboTimer > 0) {
ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
ctx.fillRect(W - 110, 26, 100, 6);
ctx.fillStyle = comboTimer < 60 && Math.floor(frame / 10) % 2 === 0 ? "#ff3355" : combo >= 10 ? "#ff5a5a" : combo >= 5 ? "#7dff5a" : "#4de3ff";
ctx.fillRect(W - 110, 26, 100 * (comboTimer / 180), 6);
}
if (fever) {
ctx.fillStyle = "#ffe14d";
ctx.fillRect(W - 110, 38, 100 * (comboTimer / 180), 4);
}
if (lvlFlash > 0) {
ctx.fillStyle = "rgba(255, 255, 255, " + (lvlFlash * 0.35).toFixed(3) + ")";
ctx.fillRect(0, 0, W, H);
lvlFlash -= 0.04;
}
ctx.fillText(muted ? "M: muted" : "M: sound", 10, H - 10);
ctx.fillStyle = wrapOn ? "#7dff5a" : "rgba(139, 233, 253, 0.4)";
ctx.fillText("X: wrap " + (wrapOn ? "on" : "off"), 110, H - 10);
ctx.fillStyle = "rgba(139, 233, 253, 0.4)";
ctx.fillText("P: pause   R: restart", 230, H - 10);
if (countdown > 0 && running) {
ctx.fillStyle = "#ffffff";
ctx.font = "bold 64px sans-serif";
ctx.textAlign = "center";
ctx.shadowColor = "#ffffff";
ctx.shadowBlur = 12;
ctx.fillText(String(Math.ceil(countdown / 60)), W / 2, H / 2);
ctx.shadowBlur = 0;
ctx.textAlign = "left";
}
if (paused && running) {
ctx.fillStyle = "rgba(5, 5, 10, 0.7)";ctx.fillRect(0, 0, W, H);
ctx.fillStyle = "#ffffff";
ctx.font = "28px sans-serif";
ctx.shadowColor = "#ffffff";
ctx.shadowBlur = 10;
ctx.fillText("Paused - press P", W / 2 - 90, H / 2);
ctx.shadowBlur = 0;
ctx.font = "16px sans-serif";
ctx.fillText("Score " + score + "   Time " + survived + "s   Dodged " + dodged + "   Best combo x" + maxCombo, W / 2 - 150, H / 2 + 30);
ctx.fillText("Press P or tap to resume", W / 2 - 100, H / 2 + 60);
}
ctx.restore();
}

function loop() {
if (running && !paused) update();
updateParticles();
updateStars();
updateFloaters();
draw();
requestAnimationFrame(loop);
}

startBtn.addEventListener("click", startGame);
requestAnimationFrame(loop);