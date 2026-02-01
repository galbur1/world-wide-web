//גזע

const canvas = document.getElementById('treeRings');
const ctx = canvas.getContext('2d');

// =========================
// Load custom fonts
// =========================
document.fonts.load('60px FrankG').then(() => {
resizeCanvas();
animate();
});


// =========================
// Constants
// =========================
const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת";
const FONT_SIZE = 60;
const BG_COLOR = "#EAEAEA";
const TEXT_COLOR = "#037738";

// =========================
// Utilities
// =========================
function randomLetter() {
return LETTERS[Math.floor(Math.random() * LETTERS.length)];
}

function generateLetters(count) {
return Array.from({ length: count }, randomLetter);
}

function getTreeRadius(angle, base, wave) {
return base +
Math.sin(angle * 5) * wave +
Math.sin(angle * 8 + 0.5) * wave * 0.8 +
Math.sin(angle * 13 + 1.2) * wave * 0.5;
}

// =========================
// Sounds
// =========================
const sounds = [
new Audio('Sequence 01.mp3'),
new Audio('Sequence 02.mp3'),
new Audio('Sequence 03.mp3'),
new Audio('Sequence 04.mp3'),
new Audio('Sequence 05.mp3'),
new Audio('Sequence 06.mp3'),
new Audio('Sequence 08.mp3'),
new Audio('Sequence 09.mp3'),
new Audio('Sequence 10.mp3')
];

let playingSequence = [];
let currentPlayingIndex = -1;
let rotatingRings = []; // טבעות שמסתובבות בזמן סאונד פעיל

// =========================
// Rings (persist letters so they stay constant across renders)
// =========================
const RING_COUNT = 21;
const STORAGE_KEY = 'treeRings_letters_v1';

let storedLetters = null;
try {
storedLetters = JSON.parse(localStorage.getItem(STORAGE_KEY));
if (!Array.isArray(storedLetters)) storedLetters = null;
} catch (e) {
storedLetters = null;
}

const rings = Array.from({ length: RING_COUNT }, (_, i) => {
const count = 0 + i * 50;
let letters;
if (storedLetters && Array.isArray(storedLetters[i]) && storedLetters[i].length === count) {
letters = storedLetters[i];
} else {
letters = generateLetters(count);
if (!storedLetters) storedLetters = [];
storedLetters[i] = letters;
}

return {
pos: 0.1 + i * 0.05,
wave: 3 + i * 2,
start: i === RING_COUNT - 1 ? 320 : 0,
letters
};
});

try {
localStorage.setItem(STORAGE_KEY, JSON.stringify(storedLetters));
} catch (e) {
// ignore storage errors
}

// =========================
// Canvas setup
// =========================
function resizeCanvas() {
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);

// =========================
// Mouse state
// =========================
let isDragging = false;
let draggedRings = [];
let hoverRing = -1;

canvas.addEventListener('mousedown', e => {
const i = getRingUnderMouse(e);
if (i !== -1) {
draggedRings = [i]; // tracking בלבד
isDragging = true;
canvas.classList.add('dragging'); // Add dragging class
}
});

canvas.addEventListener('mousemove', e => {
if (!isDragging) {
hoverRing = getRingUnderMouse(e);
} else {
const i = getRingUnderMouse(e);
if (i !== -1 && !draggedRings.includes(i)) {
draggedRings.push(i); // במהלך drag
}
}
});

canvas.addEventListener('mouseup', () => {
if (draggedRings.length) {
// מתחילים סאונד + סיבוב אחרי שהלחיצה הסתיימה
draggedRings.forEach(idx => {
if (!rotatingRings.includes(idx)) rotatingRings.push(idx);
});
playSequence(draggedRings);
}
draggedRings = [];
isDragging = false;
canvas.classList.remove('dragging'); // Remove dragging class
});

// =========================
// Hit test
// =========================
function getRingUnderMouse(e) {
const cx = canvas.width * 0.25;
const cy = canvas.height / 2;
const maxR = canvas.width - cx;

const dx = e.offsetX - cx;
const dy = e.offsetY - cy;
const dist = Math.hypot(dx, dy);
const angle = Math.atan2(dy, dx);

for (let i = 0; i < rings.length; i++) {
const base = rings[i].pos * maxR;
const r = getTreeRadius(angle, base, rings[i].wave);
if (Math.abs(dist - r) < FONT_SIZE * 0.7) return i;
}
return -1;
}

// =========================
// Play sequence
// =========================
function playSequence(sequence) {
playingSequence = [...sequence];
currentPlayingIndex = 0;

function playNext() {
if (currentPlayingIndex >= playingSequence.length) {
playingSequence = [];
return;
}

const idx = playingSequence[currentPlayingIndex];
const audio = sounds[idx % sounds.length];
audio.currentTime = 0;
audio.play();

// כשנגמר הסאונד → מסירים מהסיבוב
audio.onended = () => {
const removeIdx = rotatingRings.indexOf(idx);
if (removeIdx !== -1) rotatingRings.splice(removeIdx, 1);
currentPlayingIndex++;
playNext();
};
}

playNext();
}

// =========================
// Draw text ring
// =========================
function drawTextRing(cx, cy, radius, ring, index, time) {
const isTrackingActive = draggedRings.includes(index) || hoverRing === index;
const isRotating = rotatingRings.includes(index);

ctx.font = `${FONT_SIZE}px FrankG`;
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillStyle = TEXT_COLOR;

// tracking מוגבר אם נבחר / hover / מסתובב
let tracking = 1 + (radius / 900) * 0.25;
if (isTrackingActive || isRotating) tracking *= 1.5;

// סיבוב אם הטבעת ב-rotatingRings
let rotationOffset = isRotating ? time * 0.0005 : 0;

let angle = ring.start * Math.PI / 180 + rotationOffset;
let traveled = 0;
const maxLen = 2 * Math.PI * radius - 10;

for (let i = 0; i < ring.letters.length && traveled < maxLen; i++) {
const char = ring.letters[i]; // תמיד אותיות קבועות
const w = ctx.measureText(char).width * tracking;

const mid = angle + (w / 2) / radius;
const r = getTreeRadius(mid, radius, ring.wave);

const x = cx + Math.cos(mid) * r;
const y = cy + Math.sin(mid) * r;

const d = 0.03;
const r2 = getTreeRadius(mid + d, radius, ring.wave);
const x2 = cx + Math.cos(mid + d) * r2;
const y2 = cy + Math.sin(mid + d) * r2;

const tangent = Math.atan2(y2 - y, x2 - x);

ctx.save();
ctx.translate(x, y);
ctx.rotate(tangent + Math.PI);
ctx.fillText(char, 0, 0);
ctx.restore();

angle += w / radius;
traveled += w;
}
}


// =========================
// Animate
// =========================
function animate(time) {
draw(time);
requestAnimationFrame(animate);
}

// =========================
// Main draw
// =========================
function draw(time = 0) {
const cx = canvas.width * 0.25;
const cy = canvas.height / 2;
const maxR = canvas.width - cx;

ctx.fillStyle = BG_COLOR;
ctx.fillRect(0, 0, canvas.width, canvas.height);

rings.forEach((ring, i) => {
drawTextRing(cx, cy, ring.pos * maxR, ring, i, time);
});

canvas.style.cursor = "pointer";
}