// main.js — orkestrasi sesi Lullock.
//
// Alur satu sesi: layar mulai → pemain memutar tiga cincin sampai masing-masing
// terkunci → setiap kunci menaikkan satu tingkat redup dan mengecilkan suara →
// setelah cincin ketiga, dial memudar ke cue napas empat kali → "Selamat tidur."
// Query ?scene=start|dim|breathe melompat ke visual state itu untuk tangkapan
// layar; render-nya tetap kode app sendiri, bukan gambar editan.

import { createPuzzle } from './puzzle.js';
import { createDimmer } from './dimmer.js';
import { createSoundscape } from './soundscape.js';
import { createBreathing } from './breathing.js';

const STATUS_AFTER_SETTLE = [
  'Satu cincin terkunci. Malam mulai meredup — lanjutkan dengan pelan.',
  'Dua cincin terkunci. Suara makin hening. Satu bentuk lagi.',
  'Semua bentuk sejajar. Tarik napas… sesi hampir selesai.',
];

const RING_NAMES = ['bulan', 'bintang', 'awan'];

const dial = document.getElementById('moon-dial');
const ringElements = [
  document.getElementById('ring-moon'),
  document.getElementById('ring-star'),
  document.getElementById('ring-cloud'),
];
const phaseDots = Array.from(document.querySelectorAll('.phase-dot'));
const statusLine = document.getElementById('status-line');
const quietNote = document.getElementById('quiet-note');
const puzzleView = document.getElementById('puzzle-view');
const breathingView = document.getElementById('breathing-view');
const goodnightView = document.getElementById('goodnight-view');
const breathCircle = document.getElementById('breath-circle');
const breathWord = document.getElementById('breath-word');
const breathCount = document.getElementById('breath-count');
const startVeil = document.getElementById('start-veil');
const beginButton = document.getElementById('begin-button');
const againButton = document.getElementById('again-button');
const soundNote = document.getElementById('sound-note');

const dimmer = createDimmer(document.body);
const soundscape = createSoundscape();

function paintRings(puzzle) {
  puzzle.rings.forEach((ring, index) => {
    ringElements[index].setAttribute('transform', `rotate(${ring.angle} 200 200)`);
    ringElements[index].classList.toggle('settled', ring.settled);
    ringElements[index].classList.toggle('selected', puzzle.selected === index && !ring.settled);
  });
  phaseDots.forEach((dot, index) => {
    dot.classList.toggle('lit', puzzle.rings[index].settled);
  });
}

function showBreathing(breathing) {
  puzzleView.hidden = true;
  breathingView.hidden = false;
  breathing.start();
}

function finishSession() {
  breathingView.hidden = true;
  goodnightView.hidden = false;
  soundscape.fadeOut();
}

const breathing = createBreathing(breathCircle, breathWord, breathCount, finishSession);

const puzzle = createPuzzle((settledIndex, settledTotal) => {
  paintRings(puzzle);
  const level = dimmer.stepDown();
  soundscape.chime();
  soundscape.quieten(level);
  statusLine.textContent = STATUS_AFTER_SETTLE[settledTotal - 1];
  quietNote.textContent = `Cincin ${RING_NAMES[settledIndex]} terkunci dengan lembut.`;
  if (puzzle.allSettled()) {
    window.setTimeout(() => showBreathing(breathing), 1800);
  }
});

// ---- Memutar dengan seret (mouse / sentuh) ----

function pointerAngle(event) {
  const rect = dial.getBoundingClientRect();
  const x = event.clientX - (rect.left + rect.width / 2);
  const y = event.clientY - (rect.top + rect.height / 2);
  return (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;
}

let drag = null;

dial.addEventListener('pointerdown', (event) => {
  const ringNode = event.target.closest('.ring');
  if (ringNode) {
    const index = Number(ringNode.dataset.ring);
    puzzle.select(index);
    paintRings(puzzle);
  }
  const selected = puzzle.selected;
  drag = {
    ring: selected,
    grabOffset: pointerAngle(event) - puzzle.rings[selected].angle,
  };
  dial.setPointerCapture(event.pointerId);
  dial.classList.add('dragging');
});

dial.addEventListener('pointermove', (event) => {
  if (!drag) return;
  puzzle.rotateTo(drag.ring, pointerAngle(event) - drag.grabOffset);
  paintRings(puzzle);
});

function endDrag() {
  drag = null;
  dial.classList.remove('dragging');
}

dial.addEventListener('pointerup', endDrag);
dial.addEventListener('pointercancel', endDrag);

// ---- Memutar dengan keyboard: Tab pilih cincin, panah putar pelan ----

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    puzzle.selectNext();
    paintRings(puzzle);
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 2 : -2;
    puzzle.rotateSelected(step);
    paintRings(puzzle);
  }
});

// ---- Tombol ----

beginButton.addEventListener('click', () => {
  try {
    soundscape.begin();
    soundNote.textContent = '♪ hum malam menyala, sangat pelan';
  } catch (err) {
    // Suara gagal (browser tanpa WebAudio): game tetap jalan, tanpa suara.
    soundNote.textContent = '♪ suara tidak tersedia di browser ini — game tetap jalan';
  }
  startVeil.classList.add('gone');
  window.setTimeout(() => { startVeil.hidden = true; }, 1300);
});

againButton.addEventListener('click', () => {
  window.location.reload();
});

// ---- Mode tangkapan layar: ?scene=start|dim|breathe ----

const sceneParam = new URLSearchParams(window.location.search).get('scene');
const scene = sceneParam || 'start';
if (scene === 'dim') {
  puzzle.presetDimmed();
  dimmer.setLevel(2);
  soundscape.quieten(2);
  statusLine.textContent = STATUS_AFTER_SETTLE[1];
  quietNote.textContent = 'Cincin bulan dan bintang terkunci dengan lembut.';
  startVeil.hidden = true;
  paintRings(puzzle);
} else if (scene === 'breathe') {
  puzzle.presetDimmed();
  dimmer.setLevel(3);
  puzzleView.hidden = true;
  breathingView.hidden = false;
  startVeil.hidden = true;
  breathing.showBreath(0, 'in');
} else {
  // Mode tangkapan layar (?scene=start eksplisit): sembunyikan layar mulai
  // supaya puzzle-nya yang terlihat. Tanpa param, layar mulai tetap muncul.
  if (sceneParam) startVeil.hidden = true;
  paintRings(puzzle);
}
