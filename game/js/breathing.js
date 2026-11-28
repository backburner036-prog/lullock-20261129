// breathing.js — cue napas penutup yang terpacing lambat.
//
// Setelah cincin terakhir terkunci, sesi ditutup empat napas: tarik 6 detik,
// hembus 6 detik. Lingkaran mengembang dan mengecil dengan transisi CSS 6 detik
// (linear), dan kata-katanya berganti seiring arah napas. Tidak ada hitungan
// angka di layar — hanya kata dan lingkaran. Setelah napas keempat, panggil
// onComplete dan sesi berakhir dengan lembut.

export const BREATH_IN_SECONDS = 6;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 4;

const BREATH_WORDS = [
  'Napas pertama dari empat',
  'Napas kedua dari empat',
  'Napas ketiga dari empat',
  'Napas keempat dari empat',
];

export function createBreathing(circleElement, wordElement, countElement, onComplete) {
  let timers = [];
  let running = false;

  function later(fn, ms) {
    timers.push(window.setTimeout(fn, ms));
  }

  function setBreath(index, phase) {
    if (phase === 'in') {
      circleElement.classList.remove('exhale');
      circleElement.classList.add('inhale');
      wordElement.textContent = 'Tarik napas…';
    } else {
      circleElement.classList.remove('inhale');
      circleElement.classList.add('exhale');
      wordElement.textContent = 'Hembus perlahan…';
    }
    countElement.textContent = BREATH_WORDS[index];
  }

  return {
    // Mulai rangkaian napas dari awal.
    start() {
      if (running) return;
      running = true;
      for (let i = 0; i < BREATH_COUNT; i += 1) {
        const breathStart = i * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS) * 1000;
        later(() => setBreath(i, 'in'), breathStart);
        later(() => setBreath(i, 'out'), breathStart + BREATH_IN_SECONDS * 1000);
      }
      const total = BREATH_COUNT * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS) * 1000;
      later(() => {
        running = false;
        onComplete();
      }, total);
    },
    // Langsung ke satu napas tertentu (dipakai mode tangkapan layar).
    showBreath(index, phase) {
      setBreath(index, phase);
    },
    stop() {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
      running = false;
    },
  };
}
